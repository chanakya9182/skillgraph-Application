import { Request, Response, NextFunction } from 'express';
import { TechnologyService } from '../services/technologyService';
import { TraversalService } from '../services/traversalService';

export class TechnologyController {
  /**
   * GET /api/technologies
   * 4. GET all technologies
   */
  static async getAllTechnologies(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const technologies = await TechnologyService.getAllTechnologies();
      res.json({
        success: true,
        count: technologies.length,
        data: technologies
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/technologies/:id
   */
  static async getTechnologyById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const technology = await TechnologyService.getTechnologyById(id);
      if (!technology) {
        res.status(404).json({
          success: false,
          error: `Technology with ID '${id}' was not found.`
        });
        return;
      }
      res.json({
        success: true,
        data: technology
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/technologies/:techId/traversal
   * 8. GET graph traversal results for a given technology using:
   * Developer -> HAS_SKILL -> Skill <- REQUIRES <- Project -> USES -> Technology
   */
  static async getTechnologyTraversal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { techId } = req.params;
      const result = await TraversalService.getTechnologyTraversal(techId);
      if (!result) {
        res.status(404).json({
          success: false,
          error: `Technology with ID '${techId}' was not found.`
        });
        return;
      }
      res.json({
        success: true,
        technology: result.technology,
        count: result.traversals.length,
        data: result.traversals
      });
    } catch (error) {
      next(error);
    }
  }
}
