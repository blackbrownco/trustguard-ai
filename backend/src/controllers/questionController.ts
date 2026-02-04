import { Request, Response } from 'express';
import { Question } from '../models/Question';
import { v4 as uuidv4 } from 'uuid';

export class QuestionController {
  async getAll(req: Request, res: Response) {
    try {
      const questions = await Question.findAll({
        order: [['created_at', 'DESC']]
      });
      res.json(questions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const question = await Question.findByPk(id);
      
      if (!question) {
        return res.status(404).json({ error: 'Question not found' });
      }
      
      res.json(question);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const questionData = {
        ...req.body,
        id: `question_${uuidv4()}`
      };

      const question = await Question.create(questionData);
      res.status(201).json(question);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const question = await Question.findByPk(id);
      
      if (!question) {
        return res.status(404).json({ error: 'Question not found' });
      }

      await question.update(req.body);
      res.json(question);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const question = await Question.findByPk(id);
      
      if (!question) {
        return res.status(404).json({ error: 'Question not found' });
      }

      await question.destroy();
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}