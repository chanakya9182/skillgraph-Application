import { Router } from 'express';
import { SkillController } from '../controllers/skillController';
import { DeveloperController } from '../controllers/developerController';
import { ProjectController } from '../controllers/projectController';

const router = Router();

// 2. GET all skills
router.get('/', SkillController.getAllSkills);

// 7. GET developers who have a given skill
router.get('/:skillId/developers', DeveloperController.getDevelopersBySkill);

// 6. GET projects that require a given skill
router.get('/:skillId/projects', ProjectController.getProjectsByRequiredSkill);

// GET a skill by ID
router.get('/:id', SkillController.getSkillById);

export default router;
