import express from 'express';
import { getResearchPapers, createResearchPaper, updateResearchPaper, deleteResearchPaper } from '../controllers/researchController.js';

const router = express.Router();

router.route('/').get(getResearchPapers).post(createResearchPaper);
router.route('/:id').put(updateResearchPaper).delete(deleteResearchPaper);

export default router;
