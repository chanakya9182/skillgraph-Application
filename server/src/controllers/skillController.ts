import { Request, Response, NextFunction } from 'express';
import { SkillService } from '../services/skillService';

export class SkillController {
  /**
   * GET /api/skills
   * 2. GET all skills
   */
  static async getAllSkills(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const skills = await SkillService.getAllSkills();
      res.json({
        success: true,
        count: skills.length,
        data: skills
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/skills/:id
   */
  static async getSkillById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const skill = await SkillService.getSkillById(id);
      if (!skill) {
        res.status(404).json({
          success: false,
          error: `Skill with ID '${id}' was not found.`
        });
        return;
      }
      res.json({
        success: true,
        data: skill
      });
    } catch (error) {
      next(error);
    }
  }
}
