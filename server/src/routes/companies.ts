import { Router } from 'express';
import { CompaniesController } from '../controllers/companiesController';

const router = Router();

router.get('/', CompaniesController.getAllCompanies);
router.get('/:id', CompaniesController.getCompanyById);
router.get('/:id/required-skills', CompaniesController.getCompanyRequiredSkills);

export default router;
