import nodemailer, { Transporter } from 'nodemailer';
import { EmailConfig } from '../models/EmailConfig';
import { Vendor } from '../models/Vendor';
import { Assessment } from '../models/Assessment';
import { logger } from '../utils/logger';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

interface QuestionnaireTemplateData {
  vendorName: string;
  companyName: string;
  assessmentLink: string;
  dueDate?: string;
  senderName: string;
}

export class EmailService {
  private transporter: Transporter | null = null;
  private config: EmailConfig | null = null;

  async initialize() {
    try {
      // Get active email configuration
      this.config = await EmailConfig.findOne({ where: { is_active: true } });
      
      if (!this.config) {
        logger.warn('No active email configuration found');
        return false;
      }

      // Create transporter
      this.transporter = nodemailer.createTransporter({
        service: this.config.service,
        host: this.config.host,
        port: this.config.port,
        secure: this.config.secure,
        auth: {
          user: this.config.user,
          pass: this.config.password
        },
        tls: {
          rejectUnauthorized: false
        }
      });

      // Verify connection
      await this.transporter.verify();
      logger.info('Email service initialized successfully');
      return true;
    } catch (error) {
      logger.error('Failed to initialize email service:', error);
      return false;
    }
  }

  async sendQuestionnaireInvitation(
    vendor: Vendor,
    assessment: Assessment,
    senderName: string = 'TrustGuard AI Team'
  ): Promise<boolean> {
    try {
      if (!this.transporter || !this.config) {
        const initialized = await this.initialize();
        if (!initialized) {
          throw new Error('Email service not configured');
        }
      }

      const templateData: QuestionnaireTemplateData = {
        vendorName: vendor.name,
        companyName: 'Your Organization',
        assessmentLink: `${process.env.CLIENT_URL || 'http://localhost:5173'}/questionnaire/${assessment.id}`,
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        senderName
      };

      const html = this.generateQuestionnaireHTML(templateData);
      const text = this.generateQuestionnaireText(templateData);

      const mailOptions: EmailOptions = {
        to: vendor.contact_email,
        subject: `[TrustGuard AI] Security Questionnaire for ${vendor.name}`,
        html,
        text
      };

      const result = await this.transporter!.sendMail({
        from: `"${this.config!.from_name}" <${this.config!.from_email}>`,
        ...mailOptions
      });

      logger.info(`Questionnaire email sent to ${vendor.contact_email}`, {
        messageId: result.messageId,
        vendorId: vendor.id,
        assessmentId: assessment.id
      });

      return true;
    } catch (error) {
      logger.error('Failed to send questionnaire email:', error);
      return false;
    }
  }

  async sendTestEmail(to: string): Promise<boolean> {
    try {
      if (!this.transporter || !this.config) {
        const initialized = await this.initialize();
        if (!initialized) {
          throw new Error('Email service not configured');
        }
      }

      const mailOptions: EmailOptions = {
        to,
        subject: '[TrustGuard AI] Test Email Configuration',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #3b82f6;">📧 Email Configuration Test</h2>
            <p>Hello,</p>
            <p>This is a test email from TrustGuard AI to confirm that your SMTP configuration is working correctly.</p>
            <div style="background-color: #f3f4f6; padding: 16px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0;">Configuration Details:</h3>
              <ul>
                <li><strong>Service:</strong> ${this.config!.service}</li>
                <li><strong>Host:</strong> ${this.config!.host}</li>
                <li><strong>Port:</strong> ${this.config!.port}</li>
                <li><strong>Secure:</strong> ${this.config!.secure ? 'Yes' : 'No'}</li>
              </ul>
            </div>
            <p>If you received this email, your email configuration is working properly!</p>
            <hr style="margin: 20px 0;">
            <p style="color: #6b7280; font-size: 14px;">
              This is an automated message from TrustGuard AI - Third-Party Risk Management System
            </p>
          </div>
        `,
        text: `Email Configuration Test

This is a test email from TrustGuard AI to confirm that your SMTP configuration is working correctly.

If you received this email, your email configuration is working properly!

---
This is an automated message from TrustGuard AI`
      };

      const result = await this.transporter!.sendMail({
        from: `"${this.config!.from_name}" <${this.config!.from_email}>`,
        ...mailOptions
      });

      logger.info(`Test email sent to ${to}`, { messageId: result.messageId });
      return true;
    } catch (error) {
      logger.error('Failed to send test email:', error);
      return false;
    }
  }

  private generateQuestionnaireHTML(data: QuestionnaireTemplateData): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #3b82f6; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background-color: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px; }
          .button { display: inline-block; background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px; }
          .highlight { background-color: #fef3c7; padding: 16px; border-radius: 8px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔒 Security Questionnaire</h1>
            <p>Third-Party Risk Assessment</p>
          </div>
          
          <div class="content">
            <h2>Hello ${data.vendorName} Team,</h2>
            
            <p>We're reaching out as part of our ongoing third-party risk management program. As a valued partner, we'd like to assess your organization's security posture to ensure alignment with our security standards.</p>
            
            <div class="highlight">
              <h3>📋 Assessment Details</h3>
              <p><strong>Organization:</strong> ${data.companyName}</p>
              <p><strong>Due Date:</strong> ${data.dueDate || '2 weeks from receipt'}</p>
            </div>
            
            <p>Please complete the security questionnaire by clicking the button below:</p>
            
            <a href="${data.assessmentLink}" class="button">Complete Questionnaire</a>
            
            <p>If you have any questions about this assessment or need assistance, please don't hesitate to reach out to our team.</p>
            
            <div class="footer">
              <p>Best regards,<br>${data.senderName}</p>
              <p><em>This is an automated message from TrustGuard AI</em></p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  private generateQuestionnaireText(data: QuestionnaireTemplateData): string {
    return `Security Questionnaire for ${data.vendorName}

Hello ${data.vendorName} Team,

We're reaching out as part of our ongoing third-party risk management program. As a valued partner, we'd like to assess your organization's security posture to ensure alignment with our security standards.

Assessment Details:
- Organization: ${data.companyName}
- Due Date: ${data.dueDate || '2 weeks from receipt'}

Please complete the security questionnaire using the link below:
${data.assessmentLink}

If you have any questions about this assessment or need assistance, please don't hesitate to reach out to our team.

Best regards,
${data.senderName}

---
This is an automated message from TrustGuard AI - Third-Party Risk Management System
`;
  }

  async getConfig(): Promise<EmailConfig | null> {
    return await EmailConfig.findOne({ where: { is_active: true } });
  }

  async updateConfig(configData: Partial<EmailConfig>): Promise<EmailConfig> {
    const config = await this.getConfig();
    
    if (config) {
      await config.update(configData);
      // Reinitialize email service with new config
      await this.initialize();
      return config;
    } else {
      const newConfig = await EmailConfig.create({
        id: `email_config_${Date.now()}`,
        ...configData
      });
      await this.initialize();
      return newConfig;
    }
  }
}