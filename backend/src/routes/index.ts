import { Router } from 'express';
import translationRoutes from './translation.routes';
import aiRoutes from './ai.routes';
import adminRoutes from './admin.routes';
import documentRoutes from './document.routes';
import ocrRoutes from './ocr.routes';

const router = Router();

router.use('/translations', translationRoutes);
router.use('/ai', aiRoutes);
router.use('/admin', adminRoutes);
router.use('/documents', documentRoutes);
router.use('/ocr', ocrRoutes);

export default router;
