import { Request, Response } from 'express';
import { Assessment } from '../models/Assessment';
import { Vendor } from '../models/Vendor';
import { v4 as uuidv4 } from 'uuid';

export class AssessmentController {
  async getAll(req: Request, res: Response) {
    try {
      const assessments = await Assessment.findAll({
        order: [['created_at', 'DESC']],
        include: [{ model: Vendor, as: 'vendor' }]
      });
      res.json(assessments);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const assessment = await Assessment.findByPk(id, {
        include: [{ model: Vendor, as: 'vendor' }]
      });
      
      if (!assessment) {
        return res.status(404).json({ error: 'Assessment not found' });
      }
      
      res.json(assessment);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getByVendorId(req: Request, res: Response) {
    try {
      const { vendorId } = req.params;
      const assessments = await Assessment.findAll({
        where: { vendor_id: vendorId },
        order: [['created_at', 'DESC']]
      });
      res.json(assessments);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const assessmentData = {
        ...req.body,
        id: `assessment_${uuidv4()}`,
        overall_score: 0,
        risk_level: 'medium'
      };

      const assessment = await Assessment.create(assessmentData);
      res.status(201).json(assessment);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const assessment = await Assessment.findByPk(id);
      
      if (!assessment) {
        return res.status(404).json({ error: 'Assessment not found' });
      }

      await assessment.update(req.body);
      res.json(assessment);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const assessment = await Assessment.findByPk(id);
      
      if (!assessment) {
        return res.status(404).json({ error: 'Assessment not found' });
      }

      await assessment.destroy();
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}