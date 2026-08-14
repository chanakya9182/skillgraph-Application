import { Router } from 'express';
import { PeopleController } from '../controllers/peopleController';

const router = Router();

router.get('/', PeopleController.getAllPeople);
router.get('/:id', PeopleController.getPersonById);
router.get('/:id/skills', PeopleController.getPersonSkills);
router.get('/:id/similar', PeopleController.getSimilarPeople);

export default router;
