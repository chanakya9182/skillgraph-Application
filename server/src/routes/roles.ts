import { Router } from 'express';
import { RolesController } from '../controllers/rolesController';

const router = Router();

router.get('/', RolesController.getAllRoles);
router.get('/:id', RolesController.getRoleById);
router.get('/:id/skills', RolesController.getRoleSkills);

export default router;
