import { Request, Response, NextFunction } from 'express';
import { RolesService } from '../services/rolesService';
import { AppError } from '../middleware/errorHandler';

export class RolesController {
  static async getAllRoles(req: Request, res: Response, next: NextFunction) {
    try {
      const roles = await RolesService.getAllRoles();
      res.json({ success: true, data: roles });
    } catch (error) {
      next(error);
    }
  }

  static async getRoleById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const role = await RolesService.getRoleById(id);
      if (!role) {
        return next(new AppError(`Role with ID ${id} not found`, 404));
      }
      res.json({ success: true, data: role });
    } catch (error) {
      next(error);
    }
  }

  static async getRoleSkills(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const role = await RolesService.getRoleById(id);
      if (!role) {
        return next(new AppError(`Role with ID ${id} not found`, 404));
      }
      const skills = await RolesService.getRoleSkills(id);
      res.json({ success: true, data: skills });
    } catch (error) {
      next(error);
    }
  }
}
