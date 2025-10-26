import express from 'express';
import { askAI, uploadFile } from '../controllers/aiController.js';

const router = express.Router();

// Chat endpoint
router.post('/ask', askAI);

// File upload endpoint
router.post('/upload', uploadFile);

export default router;