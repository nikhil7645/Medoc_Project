import { Router } from 'express';
import { SampleController } from '../controllers/sampleController';
import { authenticate, authorizeAgent } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { getSamplesQuerySchema } from '../validators/sampleValidators';

const router = Router();

// All agent routes require authentication
router.use(authenticate);

// Get samples assigned to specific agent
router.get(
  '/:agentId/samples',
  authorizeAgent,
  validate(getSamplesQuerySchema),
  SampleController.getAgentSamples
);

export const agentRoutes = router;