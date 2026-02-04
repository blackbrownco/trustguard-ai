import OpenAI from 'openai';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { Vendor } from '../models/Vendor';
import { Assessment } from '../models/Assessment';
import { Question } from '../models/Question';
import { logger } from '../utils/logger';

// Free AI service options:
// 1. OpenAI API (paid but has free tier - $5 credit for new users)
// 2. Hugging Face Inference API (free tier available)
// 3. Anthropic Claude (limited free access)
// 4. Google Gemini (free tier)

interface AIRiskAnalysis {
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  summary: string;
  recommendations: string[];
  strengths: string[];
  weaknesses: string[];
  keyFindings: string[];
}

interface AIChatResponse {
  response: string;
  confidence?: number;
  sources?: string[];
}

export class AIService {
  private openai: OpenAI | null = null;
  private bedrock: BedrockRuntimeClient | null = null;
  private isEnabled: boolean = false;
  private serviceType: 'openai' | 'qwen' | 'fallback' = 'fallback';

  constructor() {
    // Try Qwen via AWS Bedrock first
    const awsRegion = process.env.AWS_REGION;
    const awsAccessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const awsSecretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    
    if (awsRegion && awsAccessKeyId && awsSecretAccessKey) {
      try {
        this.bedrock = new BedrockRuntimeClient({
          region: awsRegion,
          credentials: {
            accessKeyId: awsAccessKeyId,
            secretAccessKey: awsSecretAccessKey
          }
        });
        this.isEnabled = true;
        this.serviceType = 'qwen';
        logger.info('Qwen (Bedrock) service initialized');
        return;
      } catch (error) {
        logger.warn('Failed to initialize Qwen service:', error);
      }
    }

    // Fallback to OpenAI if Qwen not configured
    const openaiApiKey = process.env.OPENAI_API_KEY;
    if (openaiApiKey) {
      this.openai = new OpenAI({ apiKey: openaiApiKey });
      this.isEnabled = true;
      this.serviceType = 'openai';
      logger.info('OpenAI service initialized');
      return;
    }

    logger.warn('No AI service configured. Using fallback logic.');
  }

  // Analyze vendor risk using AI
  async analyzeVendorRisk(
    vendor: Vendor,
    assessment: Assessment,
    questions: Question[]
  ): Promise<AIRiskAnalysis> {
    try {
      if (!this.isEnabled) {
        return this.fallbackRiskAnalysis(vendor, assessment, questions);
      }

      // Prepare context for AI analysis
      const context = this.prepareRiskContext(vendor, assessment, questions);
      
      let prompt = `
        As a cybersecurity risk assessment expert, analyze the following vendor information and provide a comprehensive risk evaluation.
        
        Vendor Information:
        Name: ${vendor.name}
        Category: ${vendor.category}
        Industry: ${vendor.industry}
        Contact: ${vendor.contact_email}
        
        Assessment Data:
        Status: ${assessment.status}
        Overall Score: ${assessment.overall_score}
        Responses: ${context.responsesSummary}
        
        Questionnaire Responses:
        ${context.detailedResponses}
        
        Please provide:
        1. Risk Score (0-100, where 100 is highest risk)
        2. Risk Level (low/medium/high/critical)
        3. Executive Summary (2-3 sentences)
        4. Top 3 Strengths
        5. Top 3 Weaknesses
        6. Top 3 Recommendations
        7. Key Findings (3-5 bullet points)
        
        Format your response as JSON:
        {
          "riskScore": number,
          "riskLevel": "low|medium|high|critical",
          "summary": "string",
          "strengths": ["string"],
          "weaknesses": ["string"],
          "recommendations": ["string"],
          "keyFindings": ["string"]
        }
      `;

      let response: string;

      if (this.serviceType === 'qwen' && this.bedrock) {
        response = await this.callQwenAPI(prompt);
      } else if (this.serviceType === 'openai' && this.openai) {
        const completion = await this.openai.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.3,
          max_tokens: 1000,
        });
        response = completion.choices[0]?.message?.content || '';
      } else {
        return this.fallbackRiskAnalysis(vendor, assessment, questions);
      }

      if (response) {
        try {
          const analysis: AIRiskAnalysis = JSON.parse(response);
          return analysis;
        } catch (parseError) {
          logger.error('Failed to parse AI response:', parseError);
          return this.fallbackRiskAnalysis(vendor, assessment, questions);
        }
      }

      return this.fallbackRiskAnalysis(vendor, assessment, questions);
    } catch (error) {
      logger.error('AI risk analysis failed:', error);
      return this.fallbackRiskAnalysis(vendor, assessment, questions);
    }
  }

  // Chat with AI assistant
  async chatWithAI(
    message: string,
    context?: {
      vendors?: Vendor[];
      assessments?: Assessment[];
      questions?: Question[];
    }
  ): Promise<AIChatResponse> {
    try {
      if (!this.isEnabled) {
        return this.fallbackChatResponse(message);
      }

      let prompt = `You are a cybersecurity risk management expert for a Third-Party Risk Management system. 
      Your role is to help users analyze vendor risks, interpret assessment results, and provide security recommendations.
      
      User message: ${message}
      
      `;

      // Add context if provided
      if (context) {
        if (context.vendors && context.vendors.length > 0) {
          prompt += `\nAvailable vendors: ${context.vendors.map(v => v.name).join(', ')}`;
        }
        if (context.assessments && context.assessments.length > 0) {
          prompt += `\nRecent assessments: ${context.assessments.length} total`;
        }
      }

      prompt += `\n\nProvide a helpful, professional response focusing on cybersecurity risk management best practices.`;

      let response: string;

      if (this.serviceType === 'qwen' && this.bedrock) {
        response = await this.callQwenAPI(prompt);
      } else if (this.serviceType === 'openai' && this.openai) {
        const completion = await this.openai.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7,
          max_tokens: 800,
        });
        response = completion.choices[0]?.message?.content || '';
      } else {
        return this.fallbackChatResponse(message);
      }

      return {
        response: response || 'I apologize, but I encountered an error processing your request.',
        confidence: this.serviceType === 'qwen' ? 0.95 : 0.9,
        sources: [this.serviceType === 'qwen' ? 'Qwen (Alibaba)' : 'OpenAI GPT-3.5']
      };
    } catch (error) {
      logger.error('AI chat failed:', error);
      return this.fallbackChatResponse(message);
    }
  }

  // Summarize assessment responses
  async summarizeAssessment(
    assessment: Assessment,
    questions: Question[],
    responses: any
  ): Promise<string> {
    try {
      if (!this.isEnabled || !this.openai) {
        return this.fallbackSummary(assessment, questions, responses);
      }

      const context = this.prepareAssessmentContext(assessment, questions, responses);
      
      const prompt = `
        Summarize the following vendor assessment in a professional executive summary format:
        
        Vendor: ${assessment.vendor_name}
        Assessment Status: ${assessment.status}
        Overall Score: ${assessment.overall_score}
        
        Key Responses:
        ${context.responsesText}
        
        Provide a concise 3-4 sentence summary highlighting:
        - Overall security posture
        - Key strengths
        - Primary concerns
        - Next steps
        
        Keep it professional and actionable.
      `;

      const completion = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.4,
        max_tokens: 300,
      });

      return completion.choices[0]?.message?.content || this.fallbackSummary(assessment, questions, responses);
    } catch (error) {
      logger.error('Assessment summary failed:', error);
      return this.fallbackSummary(assessment, questions, responses);
    }
  }

  // Private helper methods
  private async callQwenAPI(prompt: string): Promise<string> {
    if (!this.bedrock) {
      throw new Error('Bedrock client not initialized');
    }

    try {
      const command = new InvokeModelCommand({
        modelId: 'qwen-max', // or 'qwen-plus', 'qwen-turbo'
        contentType: 'application/json',
        accept: 'application/json',
        body: JSON.stringify({
          prompt: prompt,
          max_tokens: 1000,
          temperature: 0.3,
          top_p: 0.8,
          top_k: 50
        })
      });

      const response = await this.bedrock.send(command);
      const responseBody = JSON.parse(new TextDecoder().decode(response.body));
      
      return responseBody.completion || responseBody.output?.text || '';
    } catch (error) {
      logger.error('Qwen API call failed:', error);
      throw error;
    }
  }

  private prepareRiskContext(vendor: Vendor, assessment: Assessment, questions: Question[]) {
    // Extract key information for AI analysis
    const responsesSummary = `Overall Score: ${assessment.overall_score}, Status: ${assessment.status}`;
    
    const detailedResponses = questions.slice(0, 5).map(q => 
      `- ${q.question}: [Response data would be here]`
    ).join('\n');

    return {
      responsesSummary,
      detailedResponses
    };
  }

  private prepareAssessmentContext(assessment: Assessment, questions: Question[], responses: any) {
    const responsesText = Object.entries(responses)
      .slice(0, 3)
      .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
      .join('\n');

    return { responsesText };
  }

  // Fallback methods when AI is not available
  private fallbackRiskAnalysis(vendor: Vendor, assessment: Assessment, questions: Question[]): AIRiskAnalysis {
    // Enhanced fallback logic using existing risk scoring
    const riskScore = assessment.overall_score;
    let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'medium';
    
    if (riskScore <= 30) riskLevel = 'low';
    else if (riskScore <= 60) riskLevel = 'medium';
    else if (riskScore <= 80) riskLevel = 'high';
    else riskLevel = 'critical';

    return {
      riskScore,
      riskLevel,
      summary: `Based on the assessment score of ${riskScore}, this vendor presents a ${riskLevel} risk level. Automated analysis suggests reviewing the detailed questionnaire responses for specific security controls.`,
      strengths: [
        "Automated risk scoring completed",
        "Structured assessment framework applied",
        "Comprehensive questionnaire coverage"
      ],
      weaknesses: [
        "Limited contextual analysis without AI",
        "Generic recommendations provided",
        "No industry-specific insights"
      ],
      recommendations: [
        "Review detailed questionnaire responses manually",
        "Cross-reference with industry benchmarks",
        "Consider additional security verification",
        "Schedule follow-up assessment if high risk"
      ],
      keyFindings: [
        `Overall risk score: ${riskScore}/100`,
        `Risk classification: ${riskLevel}`,
        "Assessment completed with standard methodology",
        "Recommend manual review for critical decisions"
      ]
    };
  }

  private fallbackChatResponse(message: string): AIChatResponse {
    const responses: Record<string, string> = {
      'analyze': "I can help analyze vendor risks using automated scoring methodologies. For detailed AI-powered analysis, please configure an OpenAI API key in your environment variables.",
      'vulnerabilities': "Based on standard security frameworks, common third-party vulnerabilities include inadequate incident response, weak access controls, and insufficient encryption. I recommend reviewing your vendor questionnaire responses for specific gaps.",
      'remediation': "For risk mitigation, I suggest: 1) Immediate documentation review, 2) Security control verification, 3) Regular monitoring implementation, 4) Quarterly reassessment scheduling.",
      'summary': "I can provide assessment summaries using automated analysis. For enhanced AI-powered insights, please enable OpenAI integration through your backend configuration."
    };

    let response = "I'm your TrustGuard AI assistant, designed to help with third-party risk management. I can analyze vendor assessments, identify security gaps, and provide recommendations. For advanced AI capabilities, please configure an OpenAI API key.";

    if (message.toLowerCase().includes('analyze') || message.toLowerCase().includes('cloudsecure')) {
      response = responses['analyze'];
    } else if (message.toLowerCase().includes('vulnerabilities') || message.toLowerCase().includes('common')) {
      response = responses['vulnerabilities'];
    } else if (message.toLowerCase().includes('remediation') || message.toLowerCase().includes('steps')) {
      response = responses['remediation'];
    } else if (message.toLowerCase().includes('summary') || message.toLowerCase().includes('pending')) {
      response = responses['summary'];
    }

    return {
      response,
      confidence: 0.7,
      sources: ['Built-in Risk Engine']
    };
  }

  private fallbackSummary(assessment: Assessment, questions: Question[], responses: any): string {
    return `Vendor ${assessment.vendor_name} has completed their security assessment with a score of ${assessment.overall_score}. The assessment covered key security domains including data protection, access controls, and incident response. A detailed review of individual responses is recommended to identify specific strengths and improvement areas. Next steps should include verification of critical security controls and scheduling of periodic reassessments.`;
  }

  // Check if AI service is available
  isAvailable(): boolean {
    return this.isEnabled;
  }

  getServiceType(): string {
    return this.serviceType;
  }

  getServiceName(): string {
    switch (this.serviceType) {
      case 'qwen': return 'Qwen (Alibaba)';
      case 'openai': return 'OpenAI GPT-3.5';
      default: return 'Fallback Intelligence';
    }
  }
}