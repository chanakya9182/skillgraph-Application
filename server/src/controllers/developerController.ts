import { Request, Response, NextFunction } from 'express';
import { DeveloperService } from '../services/developerService';

export class DeveloperController {
  /**
   * GET /api/developers
   * 1. GET all developers with their skills
   */
  static async getAllDevelopers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const developers = await DeveloperService.getAllDevelopers();
      res.json({
        success: true,
        count: developers.length,
        data: developers
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/developers/:id
   * 5. GET a developer by ID with their skills and projects
   */
  static async getDeveloperById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const developer = await DeveloperService.getDeveloperById(id);
      if (!developer) {
        res.status(404).json({
          success: false,
          error: `Developer with ID '${id}' was not found.`
        });
        return;
      }
      res.json({
        success: true,
        data: developer
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/developers/by-skill/:skillId
   * 7. GET developers who have a given skill
   */
  static async getDevelopersBySkill(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { skillId } = req.params;
      const result = await DeveloperService.getDevelopersBySkill(skillId);
      if (!result) {
        res.status(404).json({
          success: false,
          error: `Skill with ID '${skillId}' was not found.`
        });
        return;
      }
      res.json({
        success: true,
        skill: result.skill,
        count: result.developers.length,
        data: result.developers
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/developers/:id/recommendations
   * 9. GET developer recommendations based on shared skills
   */
  static async getDeveloperRecommendations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const result = await DeveloperService.getDeveloperRecommendations(id);
      if (!result) {
        res.status(404).json({
          success: false,
          error: `Developer with ID '${id}' was not found.`
        });
        return;
      }
      res.json({
        success: true,
        developerId: result.developerId,
        count: result.recommendations.length,
        data: result.recommendations
      });
    } catch (error) {
      next(error);
    }
  }
}
