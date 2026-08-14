import { Request, Response, NextFunction } from 'express';
import { PeopleService } from '../services/peopleService';
import { AppError } from '../middleware/errorHandler';

export class PeopleController {
  static async getAllPeople(req: Request, res: Response, next: NextFunction) {
    try {
      const people = await PeopleService.getAllPeople();
      res.json({ success: true, data: people });
    } catch (error) {
      next(error);
    }
  }

  static async getPersonById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const person = await PeopleService.getPersonById(id);
      if (!person) {
        return next(new AppError(`Person with ID ${id} not found`, 404));
      }
      res.json({ success: true, data: person });
    } catch (error) {
      next(error);
    }
  }

  static async getPersonSkills(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const person = await PeopleService.getPersonById(id);
      if (!person) {
        return next(new AppError(`Person with ID ${id} not found`, 404));
      }
      const skills = await PeopleService.getPersonSkills(id);
      res.json({ success: true, data: skills });
    } catch (error) {
      next(error);
    }
  }

  static async getSimilarPeople(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const person = await PeopleService.getPersonById(id);
      if (!person) {
        return next(new AppError(`Person with ID ${id} not found`, 404));
      }
      const similar = await PeopleService.getSimilarPeople(id);
      res.json({ success: true, data: similar });
    } catch (error) {
      next(error);
    }
  }
}
