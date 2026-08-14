import { Router } from 'express';
import { TechnologyController } from '../controllers/technologyController';

const router = Router();

// 4. GET all technologies
router.get('/', TechnologyController.getAllTechnologies);

// 8. GET graph traversal results for a given technology
router.get('/:techId/traversal', TechnologyController.getTechnologyTraversal);

// GET technology by ID
router.get('/:id', TechnologyController.getTechnologyById);

export default router;
