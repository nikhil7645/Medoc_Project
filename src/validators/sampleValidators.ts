import { z } from 'zod';
import { SampleStatus } from '../types/common';

export const createSampleSchema = z.object({
  body: z.object({
    patientInfo: z.object({
      patientId: z.string().min(1, 'Patient ID is required'),
      name: z.string().min(2, 'Patient name must be at least 2 characters'),
      dateOfBirth: z.string().datetime('Invalid date format'),
      phone: z.string().optional(),
    }),
    hospitalId: z.string().min(1, 'Hospital ID is required'),
    testType: z.string().min(1, 'Test type is required'),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    location: z.object({
      address: z.string().min(5, 'Address must be at least 5 characters'),
      city: z.string().min(2, 'City must be at least 2 characters'),
      state: z.string().min(2, 'State must be at least 2 characters'),
      zipCode: z.string().min(5, 'ZIP code must be at least 5 characters'),
      coordinates: z.object({
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180),
      }).optional(),
    }),
    preferredPickupTime: z.string().datetime().optional(),
    notes: z.string().optional(),
    metadata: z.object({
      containerType: z.string().optional(),
      storageRequirements: z.string().optional(),
      labInstructions: z.string().optional(),
    }).optional(),
  }),
});

export const collectSampleSchema = z.object({
  body: z.object({
    collectionNotes: z.string().optional(),
  }),
});

export const assignSampleSchema = z.object({
  body: z.object({
    agentId: z.string().min(1, 'Agent ID is required'),
    scheduledTime: z.string().datetime().optional(),
  }),
});

export const updateSampleStatusSchema = z.object({
  body: z.object({
    status: z.nativeEnum(SampleStatus),
    notes: z.string().optional(),
  }),
});

export const getSamplesQuerySchema = z.object({
  query: z.object({
    status: z.string().optional(),
    limit: z.string().optional(),
    skip: z.string().optional(),
  }),
});