import { Request, Response, NextFunction } from 'express';
import { ProjectService } from '../services/projectService';

export class ProjectController {
  /**
   * GET /api/projects
   * 3. GET all projects with their technologies
   */
  static async getAllProjects(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const projects = await ProjectService.getAllProjects();
      res.json({
        success: true,
        count: projects.length,
        data: projects
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/projects/by-skill/:skillId
   * 6. GET projects that require a given skill
   */
  static async getProjectsByRequiredSkill(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { skillId } = req.params;
      const result = await ProjectService.getProjectsByRequiredSkill(skillId);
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
        count: result.projects.length,
        data: result.projects
      });
    } catch (error) {
      next(error);
    }
  }
}
