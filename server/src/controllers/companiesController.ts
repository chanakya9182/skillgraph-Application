import { Request, Response, NextFunction } from 'express';
import { CompaniesService } from '../services/companiesService';
import { AppError } from '../middleware/errorHandler';

export class CompaniesController {
  static async getAllCompanies(req: Request, res: Response, next: NextFunction) {
    try {
      const companies = await CompaniesService.getAllCompanies();
      res.json({ success: true, data: companies });
    } catch (error) {
      next(error);
    }
  }

  static async getCompanyById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const company = await CompaniesService.getCompanyById(id);
      if (!company) {
        return next(new AppError(`Company with ID ${id} not found`, 404));
      }
      res.json({ success: true, data: company });
    } catch (error) {
      next(error);
    }
  }

  static async getCompanyRequiredSkills(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const company = await CompaniesService.getCompanyById(id);
      if (!company) {
        return next(new AppError(`Company with ID ${id} not found`, 404));
      }
      const skills = await CompaniesService.getCompanyRequiredSkills(id);
      res.json({ success: true, data: skills });
    } catch (error) {
      next(error);
    }
  }
}
