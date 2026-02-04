import { Request, Response } from 'express';
import { AIService } from '../services/aiService';
import { Vendor } from '../models/Vendor';
import { Assessment } from '../models/Assessment';
import { Question } from '../models/Question';

export class AIController {
  private aiService: AIService;

  constructor() {
    this.aiService = new AIService();
  }

  // Analyze vendor risk with AI
  async analyzeVendorRisk(req: Request, res: Response) {
    try {
      const { vendorId, assessmentId } = req.params;

      // Fetch required data
      const vendor = await Vendor.findByPk(vendorId);
      if (!vendor) {
        return res.status(404).json({ error: 'Vendor not found' });
      }

      const assessment = await Assessment.findByPk(assessmentId);
      if (!assessment) {
        return res.status(404).json({ error: 'Assessment not found' });
      }

      const questions = await Question.findAll();

      // Perform AI analysis
      const analysis = await this.aiService.analyzeVendorRisk(vendor, assessment, questions);

      // Update assessment with AI summary
      await assessment.update({ ai_summary: analysis.summary });

      res.json({
        analysis,
        aiEnabled: this.aiService.isAvailable()
      });
    } catch (error: any) {
      res.status(500).json({ 
        error: error.message,
        aiEnabled: this.aiService.isAvailable()
      });
    }
  }

  // Chat with AI assistant
  async chatWithAI(req: Request, res: Response) {
    try {
      const { message, context } = req.body;

      if (!message) {
        return res.status(400).json({ error: 'Message is required' });
      }

      // Fetch context data if requested
      let contextData: any = {};
      if (context?.includeVendors) {
        contextData.vendors = await Vendor.findAll({ limit: 10 });
      }
      if (context?.includeAssessments) {
        contextData.assessments = await Assessment.findAll({ limit: 10 });
      }
      if (context?.includeQuestions) {
        contextData.questions = await Question.findAll({ limit: 5 });
      }

      const response = await this.aiService.chatWithAI(message, contextData);

      res.json({
        response: response.response,
        confidence: response.confidence,
        sources: response.sources,
        aiEnabled: this.aiService.isAvailable()
      });
    } catch (error: any) {
      res.status(500).json({ 
        error: error.message,
        aiEnabled: this.aiService.isAvailable()
      });
    }
  }

  // Generate assessment summary
  async generateSummary(req: Request, res: Response) {
    try {
      const { assessmentId } = req.params;
      const { responses } = req.body;

      const assessment = await Assessment.findByPk(assessmentId);
      if (!assessment) {
        return res.status(404).json({ error: 'Assessment not found' });
      }

      const questions = await Question.findAll();

      const summary = await this.aiService.summarizeAssessment(assessment, questions, responses);

      // Update assessment with AI summary if not already present
      if (!assessment.ai_summary) {
        await assessment.update({ ai_summary: summary });
      }

      res.json({
        summary,
        aiEnabled: this.aiService.isAvailable()
      });
    } catch (error: any) {
      res.status(500).json({ 
        error: error.message,
        aiEnabled: this.aiService.isAvailable()
      });
    }
  }

  // Batch analyze multiple vendors
  async batchAnalyze(req: Request, res: Response) {
    try {
      const { vendorIds } = req.body;

      if (!Array.isArray(vendorIds) || vendorIds.length === 0) {
        return res.status(400).json({ error: 'Vendor IDs array is required' });
      }

      if (vendorIds.length > 10) {
        return res.status(400).json({ error: 'Maximum 10 vendors per batch' });
      }

      const results: any[] = [];

      for (const vendorId of vendorIds) {
        try {
          const vendor = await Vendor.findByPk(vendorId);
          if (!vendor) continue;

          // Get latest assessment for this vendor
          const assessment = await Assessment.findOne({
            where: { vendor_id: vendorId },
            order: [['created_at', 'DESC']]
          });

          if (!assessment) continue;

          const questions = await Question.findAll();
          const analysis = await this.aiService.analyzeVendorRisk(vendor, assessment, questions);

          results.push({
            vendorId: vendor.id,
            vendorName: vendor.name,
            analysis
          });
        } catch (error) {
          results.push({
            vendorId,
            error: 'Analysis failed'
          });
        }
      }

      res.json({
        results,
        aiEnabled: this.aiService.isAvailable(),
        processed: results.length
      });
    } catch (error: any) {
      res.status(500).json({ 
        error: error.message,
        aiEnabled: this.aiService.isAvailable()
      });
    }
  }

  // Get AI service status
  async getStatus(req: Request, res: Response) {
    res.json({
      enabled: this.aiService.isAvailable(),
      service: this.aiService.getServiceName(),
      serviceType: this.aiService.getServiceType(),
      fallbackMode: !this.aiService.isAvailable()
    });
  }
}