import { Request, Response } from 'express';
import { Vendor } from '../models/Vendor';
import { v4 as uuidv4 } from 'uuid';

export class VendorController {
  async getAll(req: Request, res: Response) {
    try {
      const vendors = await Vendor.findAll({
        order: [['created_at', 'DESC']]
      });
      res.json(vendors);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const vendor = await Vendor.findByPk(id);
      
      if (!vendor) {
        return res.status(404).json({ error: 'Vendor not found' });
      }
      
      res.json(vendor);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const vendorData = {
        ...req.body,
        id: `vendor_${uuidv4()}`,
        last_assessment: new Date().toISOString().split('T')[0],
        risk_score: 50,
        risk_level: 'medium'
      };

      const vendor = await Vendor.create(vendorData);
      res.status(201).json(vendor);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const vendor = await Vendor.findByPk(id);
      
      if (!vendor) {
        return res.status(404).json({ error: 'Vendor not found' });
      }

      await vendor.update(req.body);
      res.json(vendor);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const vendor = await Vendor.findByPk(id);
      
      if (!vendor) {
        return res.status(404).json({ error: 'Vendor not found' });
      }

      await vendor.destroy();
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}