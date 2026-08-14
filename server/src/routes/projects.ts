import { Router } from 'express';
import { ProjectController } from '../controllers/projectController';

const router = Router();

// 3. GET all projects with their technologies
router.get('/', ProjectController.getAllProjects);

// 6. GET projects that require a given skill (by-skill route alias)
router.get('/by-skill/:skillId', ProjectController.getProjectsByRequiredSkill);

export default router;
