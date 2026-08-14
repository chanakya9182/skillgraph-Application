import { Request, Response, NextFunction } from 'express';
import { GraphService } from '../services/graphService';
import { PeopleService } from '../services/peopleService';
import { AppError } from '../middleware/errorHandler';

export class GraphController {
  static async getCareerMatch(req: Request, res: Response, next: NextFunction) {
    try {
      const { personId, roleId } = req.query;
      if (!personId || !roleId) {
        return next(new AppError('Both personId and roleId are required query parameters', 400));
      }
      
      const result = await GraphService.getCareerMatch(String(personId), String(roleId));
      if (!result) {
        return next(new AppError('Person or Role not found', 404));
      }
      
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  static async getCareerPaths(req: Request, res: Response, next: NextFunction) {
    try {
      const { personId } = req.params;
      const person = await PeopleService.getPersonById(personId);
      if (!person) {
        return next(new AppError(`Person with ID ${personId} not found`, 404));
      }
      
      const paths = await GraphService.getCareerPaths(personId);
      res.json({ success: true, data: paths });
    } catch (error) {
      next(error);
    }
  }

  static async getSimilarPeople(req: Request, res: Response, next: NextFunction) {
    try {
      const { personId } = req.params;
      const person = await PeopleService.getPersonById(personId);
      if (!person) {
        return next(new AppError(`Person with ID ${personId} not found`, 404));
      }
      
      const similar = await PeopleService.getSimilarPeople(personId);
      res.json({ success: true, data: similar });
    } catch (error) {
      next(error);
    }
  }

  static async getCompaniesBySkills(req: Request, res: Response, next: NextFunction) {
    try {
      const { personId } = req.params;
      const person = await PeopleService.getPersonById(personId);
      if (!person) {
        return next(new AppError(`Person with ID ${personId} not found`, 404));
      }
      
      const companies = await GraphService.getCompaniesBySkills(personId);
      res.json({ success: true, data: companies });
    } catch (error) {
      next(error);
    }
  }


  static async getDashboardStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await GraphService.getDashboardStats();
      res.json({ success: true, data: stats });
    } catch (error) {
      next(error);
    }
  }
}
