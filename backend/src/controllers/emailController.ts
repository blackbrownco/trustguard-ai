import { Request, Response } from 'express';
import { EmailService } from '../services/emailService';
import { EmailConfig } from '../models/EmailConfig';
import { Vendor } from '../models/Vendor';
import { Assessment } from '../models/Assessment';
import { v4 as uuidv4 } from 'uuid';

export class EmailController {
  private emailService: EmailService;

  constructor() {
    this.emailService = new EmailService();
  }

  // Get email configuration
  async getConfig(req: Request, res: Response) {
    try {
      const config = await this.emailService.getConfig();
      
      if (!config) {
        return res.status(404).json({ error: 'Email configuration not found' });
      }

      // Return config without password for security
      const configWithoutPassword = {
        id: config.id,
        service: config.service,
        host: config.host,
        port: config.port,
        secure: config.secure,
        user: config.user,
        from_name: config.from_name,
        from_email: config.from_email,
        is_active: config.is_active,
        created_at: config.created_at,
        updated_at: config.updated_at
      };

      res.json(configWithoutPassword);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // Create or update email configuration
  async updateConfig(req: Request, res: Response) {
    try {
      const { 
        service, 
        host, 
        port, 
        secure, 
        user, 
        password, 
        from_name, 
        from_email 
      } = req.body;

      // Validate required fields
      if (!service || !host || !port || !user || !password || !from_email) {
        return res.status(400).json({
          error: 'Service, host, port, user, password, and from_email are required'
        });
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(from_email)) {
        return res.status(400).json({
          error: 'Invalid email format'
        });
      }

      const configData = {
        service,
        host,
        port: parseInt(port),
        secure: Boolean(secure),
        user,
        password,
        from_name: from_name || 'TrustGuard AI',
        from_email
      };

      const config = await this.emailService.updateConfig(configData);

      // Return config without password
      const configWithoutPassword = {
        id: config.id,
        service: config.service,
        host: config.host,
        port: config.port,
        secure: config.secure,
        user: config.user,
        from_name: config.from_name,
        from_email: config.from_email,
        is_active: config.is_active,
        created_at: config.created_at,
        updated_at: config.updated_at
      };

      res.json({
        message: 'Email configuration updated successfully',
        config: configWithoutPassword
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // Test email configuration
  async testConfig(req: Request, res: Response) {
    try {
      const { test_email } = req.body;

      if (!test_email) {
        return res.status(400).json({
          error: 'Test email address is required'
        });
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(test_email)) {
        return res.status(400).json({
          error: 'Invalid email format'
        });
      }

      const success = await this.emailService.sendTestEmail(test_email);

      if (success) {
        res.json({
          message: 'Test email sent successfully',
          recipient: test_email
        });
      } else {
        res.status(500).json({
          error: 'Failed to send test email. Please check your configuration.'
        });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // Send questionnaire invitation
  async sendQuestionnaire(req: Request, res: Response) {
    try {
      const { vendorId } = req.params;
      const { senderName } = req.body;

      // Find vendor
      const vendor = await Vendor.findByPk(vendorId);
      if (!vendor) {
        return res.status(404).json({ error: 'Vendor not found' });
      }

      // Create new assessment
      const assessment = await Assessment.create({
        id: `assessment_${uuidv4()}`,
        vendor_id: vendorId,
        vendor_name: vendor.name,
        status: 'not-started',
        responses: '[]',
        overall_score: 0,
        risk_level: 'medium'
      });

      // Send email
      const success = await this.emailService.sendQuestionnaireInvitation(
        vendor,
        assessment,
        senderName || 'TrustGuard AI Team'
      );

      if (success) {
        res.json({
          message: 'Questionnaire invitation sent successfully',
          assessmentId: assessment.id,
          vendorEmail: vendor.contact_email
        });
      } else {
        // Clean up assessment if email failed
        await assessment.destroy();
        res.status(500).json({
          error: 'Failed to send questionnaire email'
        });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // Send bulk questionnaire invitations
  async sendBulkQuestionnaires(req: Request, res: Response) {
    try {
      const { vendorIds, senderName } = req.body;

      if (!Array.isArray(vendorIds) || vendorIds.length === 0) {
        return res.status(400).json({
          error: 'Vendor IDs array is required'
        });
      }

      if (vendorIds.length > 50) {
        return res.status(400).json({
          error: 'Maximum 50 vendors per batch'
        });
      }

      const results: any[] = [];
      let successCount = 0;
      let failureCount = 0;

      for (const vendorId of vendorIds) {
        try {
          // Find vendor
          const vendor = await Vendor.findByPk(vendorId);
          if (!vendor) {
            results.push({
              vendorId,
              status: 'failed',
              error: 'Vendor not found'
            });
            failureCount++;
            continue;
          }

          // Create assessment
          const assessment = await Assessment.create({
            id: `assessment_${uuidv4()}`,
            vendor_id: vendorId,
            vendor_name: vendor.name,
            status: 'not-started',
            responses: '[]',
            overall_score: 0,
            risk_level: 'medium'
          });

          // Send email
          const success = await this.emailService.sendQuestionnaireInvitation(
            vendor,
            assessment,
            senderName || 'TrustGuard AI Team'
          );

          if (success) {
            results.push({
              vendorId,
              vendorName: vendor.name,
              vendorEmail: vendor.contact_email,
              assessmentId: assessment.id,
              status: 'sent'
            });
            successCount++;
          } else {
            // Clean up assessment
            await assessment.destroy();
            results.push({
              vendorId,
              vendorName: vendor.name,
              status: 'failed',
              error: 'Email delivery failed'
            });
            failureCount++;
          }
        } catch (error: any) {
          results.push({
            vendorId,
            status: 'failed',
            error: error.message
          });
          failureCount++;
        }
      }

      res.json({
        message: `Bulk email operation completed: ${successCount} sent, ${failureCount} failed`,
        results,
        summary: {
          total: vendorIds.length,
          sent: successCount,
          failed: failureCount
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get email service status
  async getStatus(req: Request, res: Response) {
    try {
      const config = await this.emailService.getConfig();
      
      res.json({
        configured: !!config,
        active: config?.is_active || false,
        service: config?.service || null,
        from_email: config?.from_email || null
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}