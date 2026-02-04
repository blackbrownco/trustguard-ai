import { Request, Response } from 'express';
import { Vendor } from '../models/Vendor';
import { Assessment } from '../models/Assessment';
import { Question } from '../models/Question';
import { Parser } from 'json2csv';
import { Op } from 'sequelize';

export const reportController = {
  // Generate comprehensive report
  generateComprehensiveReport: async (req: Request, res: Response) => {
    try {
      const filters = req.body.filters || {};
      const { dateFrom, dateTo, riskLevels, statuses, categories, industries } = filters;

      // Build where clauses
      const vendorWhere: any = {};
      const assessmentWhere: any = {};

      if (riskLevels && riskLevels.length) {
        vendorWhere.risk_level = { [Op.in]: riskLevels };
      }
      if (statuses && statuses.length) {
        vendorWhere.status = { [Op.in]: statuses };
      }
      if (categories && categories.length) {
        vendorWhere.category = { [Op.in]: categories };
      }
      if (industries && industries.length) {
        vendorWhere.industry = { [Op.in]: industries };
      }
      if (dateFrom || dateTo) {
        assessmentWhere.created_at = {};
        if (dateFrom) assessmentWhere.created_at[Op.gte] = new Date(dateFrom);
        if (dateTo) assessmentWhere.created_at[Op.lte] = new Date(dateTo);
      }

      // Fetch data
      const vendors = await Vendor.findAll({ where: vendorWhere });
      const assessments = await Assessment.findAll({ where: assessmentWhere });

      // Calculate summary
      const totalVendors = vendors.length;
      const totalAssessments = assessments.length;
      const averageRiskScore = vendors.length > 0
        ? vendors.reduce((sum, v) => sum + (v.risk_score || 0), 0) / vendors.length
        : 0;
      const highRiskVendors = vendors.filter(v => 
        v.risk_level === 'high' || v.risk_level === 'critical'
      ).length;

      // Calculate risk distribution
      const riskDistribution = ['low', 'medium', 'high', 'critical'].map(level => {
        const levelVendors = vendors.filter(v => v.risk_level === level);
        return {
          riskLevel: level,
          count: levelVendors.length,
          percentage: totalVendors > 0 ? (levelVendors.length / totalVendors) * 100 : 0,
          vendors: levelVendors.slice(0, 5).map(v => ({
            id: v.id,
            name: v.name,
            score: v.risk_score
          }))
        };
      });

      // Calculate trends (last 6 months)
      const trends = await calculateTrends(6);

      const report = {
        summary: {
          totalVendors,
          totalAssessments,
          averageRiskScore: Math.round(averageRiskScore * 10) / 10,
          highRiskVendors,
          completedThisMonth: assessments.filter(a => {
            const createdDate = new Date(a.created_at);
            const now = new Date();
            return createdDate.getMonth() === now.getMonth() &&
                   createdDate.getFullYear() === now.getFullYear();
          }).length
        },
        riskDistribution,
        trends,
        vendors: vendors.map(v => ({
          id: v.id,
          name: v.name,
          category: v.category,
          industry: v.industry,
          status: v.status,
          riskScore: v.risk_score,
          riskLevel: v.risk_level,
          assessmentCount: assessments.filter(a => a.vendor_id === v.id).length,
          lastAssessment: v.last_assessment,
          contactEmail: v.contact_email,
          contactPerson: v.contact_person
        })),
        assessments: assessments.map(a => ({
          id: a.id,
          vendorId: a.vendor_id,
          vendorName: a.vendor_name,
          status: a.status,
          overallScore: a.overall_score,
          riskLevel: a.risk_level,
          createdAt: a.created_at,
          submittedAt: a.submitted_at,
          reviewedAt: a.reviewed_at,
          responseCount: a.responses ? a.responses.length : 0,
          aiSummary: a.ai_summary
        })),
        generatedAt: new Date().toISOString(),
        filters
      };

      res.json(report);
    } catch (error: any) {
      console.error('Error generating comprehensive report:', error);
      res.status(500).json({ error: 'Failed to generate report', details: error.message });
    }
  },

  // Export data in various formats
  exportData: async (req: Request, res: Response) => {
    try {
      const { format, type, filters, includeDetails } = req.body;

      let data: any[] = [];
      let filename = '';
      let fields: string[] = [];

      // Fetch data based on type
      switch (type) {
        case 'vendors':
          data = await Vendor.findAll();
          filename = `vendors_export_${Date.now()}`;
          fields = ['id', 'name', 'category', 'industry', 'status', 'risk_score', 'risk_level', 
                   'contact_email', 'contact_person', 'last_assessment'];
          data = data.map((v: any) => ({
            id: v.id,
            name: v.name,
            category: v.category,
            industry: v.industry,
            status: v.status,
            risk_score: v.risk_score,
            risk_level: v.risk_level,
            contact_email: v.contact_email,
            contact_person: v.contact_person,
            last_assessment: v.last_assessment
          }));
          break;

        case 'assessments':
          data = await Assessment.findAll();
          filename = `assessments_export_${Date.now()}`;
          fields = ['id', 'vendor_id', 'vendor_name', 'status', 'overall_score', 'risk_level',
                   'created_at', 'submitted_at', 'reviewed_at'];
          data = data.map((a: any) => ({
            id: a.id,
            vendor_id: a.vendor_id,
            vendor_name: a.vendor_name,
            status: a.status,
            overall_score: a.overall_score,
            risk_level: a.risk_level,
            created_at: a.created_at,
            submitted_at: a.submitted_at,
            reviewed_at: a.reviewed_at
          }));
          break;

        case 'questions':
          data = await Question.findAll();
          filename = `questions_export_${Date.now()}`;
          fields = ['id', 'category', 'question', 'type', 'options', 'weight', 'risk_impact'];
          data = data.map((q: any) => ({
            id: q.id,
            category: q.category,
            question: q.question,
            type: q.type,
            options: q.options ? q.options.join('|') : '',
            weight: q.weight,
            risk_impact: q.risk_impact
          }));
          break;

        default:
          return res.status(400).json({ error: 'Invalid export type' });
      }

      // Generate export based on format
      switch (format) {
        case 'csv':
          const parser = new Parser({ fields });
          const csv = parser.parse(data);
          res.setHeader('Content-Type', 'text/csv');
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
          res.send(csv);
          break;

        case 'json':
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.json"`);
          res.json(data);
          break;

        default:
          return res.status(400).json({ error: 'Invalid export format' });
      }
    } catch (error: any) {
      console.error('Error exporting data:', error);
      res.status(500).json({ error: 'Failed to export data', details: error.message });
    }
  },

  // Import questions from CSV
  importQuestionsFromCSV: async (req: Request, res: Response) => {
    try {
      const { csvData } = req.body;

      if (!csvData || !Array.isArray(csvData)) {
        return res.status(400).json({ error: 'Invalid CSV data' });
      }

      const results = {
        success: 0,
        failed: 0,
        errors: [] as any[],
        imported: [] as any[]
      };

      for (let i = 0; i < csvData.length; i++) {
        const row = csvData[i];
        try {
          // Validate required fields
          if (!row.category || !row.question || !row.type || !row.weight || !row.riskImpact) {
            results.errors.push({
              row: i + 2, // +2 because CSV row 1 is header, array is 0-indexed
              error: 'Missing required fields'
            });
            results.failed++;
            continue;
          }

          // Validate question type
          const validTypes = ['single-choice', 'multiple-choice', 'text', 'boolean'];
          if (!validTypes.includes(row.type)) {
            results.errors.push({
              row: i + 2,
              error: `Invalid type: ${row.type}. Must be one of: ${validTypes.join(', ')}`
            });
            results.failed++;
            continue;
          }

          // Validate risk impact
          const validImpacts = ['low', 'medium', 'high'];
          if (!validImpacts.includes(row.riskImpact)) {
            results.errors.push({
              row: i + 2,
              error: `Invalid riskImpact: ${row.riskImpact}. Must be one of: ${validImpacts.join(', ')}`
            });
            results.failed++;
            continue;
          }

          // Parse options if present
          let options = null;
          if (row.options) {
            options = row.options.split('|').map((opt: string) => opt.trim()).filter((opt: string) => opt);
          }

          // Create question
          const question = await Question.create({
            category: row.category.trim(),
            question: row.question.trim(),
            type: row.type,
            options: options,
            weight: parseFloat(row.weight),
            risk_impact: row.riskImpact
          });

          results.imported.push(question);
          results.success++;
        } catch (error: any) {
          results.errors.push({
            row: i + 2,
            error: error.message
          });
          results.failed++;
        }
      }

      res.json(results);
    } catch (error: any) {
      console.error('Error importing questions:', error);
      res.status(500).json({ error: 'Failed to import questions', details: error.message });
    }
  },

  // Download CSV template
  downloadCSVTemplate: async (req: Request, res: Response) => {
    try {
      const { type } = req.params;

      let template = '';
      let filename = '';

      switch (type) {
        case 'questions':
          template = `category,question,type,options,weight,riskImpact
Security,Do you have an information security policy?,boolean,,1,high
Compliance,Are you ISO 27001 certified?,boolean,,0.8,medium
Data Protection,What encryption standards do you use?,single-choice,AES-256|AES-128|DES|None,1,high
Incident Response,Do you have an incident response plan?,boolean,,0.9,high
Access Control,What authentication methods are supported?,multiple-choice,Password|MFA|SSO|Biometric,0.8,medium`;
          filename = 'questions_template.csv';
          break;

        default:
          return res.status(400).json({ error: 'Invalid template type' });
      }

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(template);
    } catch (error: any) {
      console.error('Error downloading template:', error);
      res.status(500).json({ error: 'Failed to download template', details: error.message });
    }
  }
};

async function calculateTrends(months: number) {
  const trends = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const startDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);

    const assessments = await Assessment.findAll({
      where: {
        created_at: {
          [Op.gte]: startDate,
          [Op.lte]: endDate
        }
      }
    });

    const vendors = await Vendor.findAll();
    
    trends.push({
      period: startDate.toLocaleString('default', { month: 'short', year: 'numeric' }),
      totalAssessments: assessments.length,
      averageRiskScore: assessments.length > 0
        ? assessments.reduce((sum, a) => sum + (a.overall_score || 0), 0) / assessments.length
        : 0,
      highRiskCount: assessments.filter(a => 
        a.risk_level === 'high' || a.risk_level === 'critical'
      ).length,
      completedCount: assessments.filter(a => a.status === 'reviewed').length
    });
  }

  return trends;
}
