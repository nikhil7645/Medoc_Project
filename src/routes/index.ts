import { Router } from 'express';
import { authRoutes } from './authRoutes';
import { sampleRoutes } from './sampleRoutes';
import { agentRoutes } from './agentRoutes';
import { hospitalRoutes } from './hospitalRoutes';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API routes
router.use('/auth', authRoutes);
router.use('/samples', sampleRoutes);
router.use('/agents', agentRoutes);
router.use('/hospitals', hospitalRoutes);

export { router as apiRoutes };