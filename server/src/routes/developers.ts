import { Router } from 'express';
import { DeveloperController } from '../controllers/developerController';

const router = Router();

// 1. GET all developers with their skills
router.get('/', DeveloperController.getAllDevelopers);

// 7. GET developers who have a given skill (by-skill route alias)
router.get('/by-skill/:skillId', DeveloperController.getDevelopersBySkill);

// 5. GET a developer by ID with their skills and projects
router.get('/:id', DeveloperController.getDeveloperById);

// 9. GET developer recommendations based on shared skills
router.get('/:id/recommendations', DeveloperController.getDeveloperRecommendations);

export default router;
