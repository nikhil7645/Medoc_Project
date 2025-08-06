import { Router } from 'express';
import { SampleController } from '../controllers/sampleController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { UserRole } from '../types/auth';
import { getSamplesQuerySchema } from '../validators/sampleValidators';

const router = Router();

// All hospital routes require authentication
router.use(authenticate);

// Get samples for specific hospital
router.get(
  '/:hospitalId/samples',
  authorize(UserRole.HOSPITAL_STAFF, UserRole.ADMIN),
  validate(getSamplesQuerySchema),
  SampleController.getHospitalSamples
);

export const hospitalRoutes = router;