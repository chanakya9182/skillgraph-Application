import { Router } from 'express';
import { GraphController } from '../controllers/graphController';
import { TechnologyController } from '../controllers/technologyController';

const router = Router();

router.get('/traversal/technology/:techId', TechnologyController.getTechnologyTraversal);
router.get('/career-match', GraphController.getCareerMatch);
router.get('/career-paths/:personId', GraphController.getCareerPaths);
router.get('/similar-people/:personId', GraphController.getSimilarPeople);
router.get('/companies-by-skills/:personId', GraphController.getCompaniesBySkills);
router.get('/stats', GraphController.getDashboardStats);

export default router;

