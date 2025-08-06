import { Router } from 'express';
import { SampleController } from '../controllers/sampleController';
import { authenticate, authorize, authorizeAgent } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { UserRole } from '../types/auth';
import {
  createSampleSchema,
  collectSampleSchema,
  assignSampleSchema,
  updateSampleStatusSchema,
  getSamplesQuerySchema,
} from '../validators/sampleValidators';

const router = Router();

// All sample routes require authentication
router.use(authenticate);

// Create sample - Hospital staff and admins
router.post(
  '/',
  authorize(UserRole.HOSPITAL_STAFF, UserRole.ADMIN),
  validate(createSampleSchema),
  SampleController.createSample
);

// Assign sample to agent - Admins only
router.patch(
  '/:sampleId/assign',
  authorize(UserRole.ADMIN),
  validate(assignSampleSchema),
  SampleController.assignSample
);

// Collect sample - Agents only
router.patch(
  '/:sampleId/collect',
  authorize(UserRole.AGENT),
  validate(collectSampleSchema),
  SampleController.collectSample
);

// Update sample status - Admins and authorized users
router.patch(
  '/:sampleId/status',
  authorize(UserRole.ADMIN, UserRole.LAB_STAFF),
  validate(updateSampleStatusSchema),
  SampleController.updateSampleStatus
);

export const sampleRoutes = router;