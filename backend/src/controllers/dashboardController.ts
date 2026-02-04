import { Request, Response } from 'express';
import { Vendor } from '../models/Vendor';
import { Assessment } from '../models/Assessment';

export class DashboardController {
  async getStats(req: Request, res: Response) {
    try {
      // Get total vendors count
      const totalVendors = await Vendor.count();
      
      // Get pending assessments count
      const pendingAssessments = await Assessment.count({
        where: {
          status: ['not-started', 'in-progress']
        }
      });
      
      // Get high risk vendors count
      const highRiskVendors = await Vendor.count({
        where: {
          risk_level: ['high', 'critical']
        }
      });
      
      // Get completed this month
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      
      const completedThisMonth = await Assessment.count({
        where: {
          status: 'reviewed',
          reviewed_at: {
            [require('sequelize').Op.gte]: startOfMonth
          }
        }
      });
      
      // Calculate average risk score
      const vendorsWithScores = await Vendor.findAll({
        attributes: ['risk_score']
      });
      
      const totalScore = vendorsWithScores.reduce((sum, vendor) => sum + vendor.risk_score, 0);
      const averageRiskScore = vendorsWithScores.length > 0 
        ? Math.round(totalScore / vendorsWithScores.length) 
        : 0;

      const stats = {
        totalVendors,
        pendingAssessments,
        highRiskVendors,
        completedThisMonth,
        averageRiskScore
      };

      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}