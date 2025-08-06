import { Response, NextFunction } from 'express';
import { SampleService } from '../services/sampleService';
import { AuthRequest } from '../types/auth';
import { SampleStatus } from '../types/common';
import { logger } from '../utils/logger';

export class SampleController {
  static async createSample(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const sampleData = {
        ...req.body,
        patientInfo: {
          ...req.body.patientInfo,
          dateOfBirth: new Date(req.body.patientInfo.dateOfBirth),
        },
        preferredPickupTime: req.body.preferredPickupTime 
          ? new Date(req.body.preferredPickupTime) 
          : undefined,
      };

      const sample = await SampleService.createSample(sampleData, req.user.userId);

      res.status(201).json({
        message: 'Sample created successfully',
        data: { sample },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAgentSamples(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { agentId } = req.params;
      const { status, limit = '50', skip = '0' } = req.query;

      const statusFilter = status 
        ? (status as string).split(',') as SampleStatus[]
        : [SampleStatus.PENDING, SampleStatus.SCHEDULED];

      const { samples, total } = await SampleService.getSamplesByAgent(
        agentId,
        statusFilter,
        parseInt(limit as string, 10),
        parseInt(skip as string, 10)
      );

      res.json({
        message: 'Agent samples retrieved successfully',
        data: { 
          samples,
          pagination: {
            total,
            limit: parseInt(limit as string, 10),
            skip: parseInt(skip as string, 10),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async collectSample(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { sampleId } = req.params;
      const { collectionNotes } = req.body;

      // Extract agentId from user context
      const agentId = req.user.agentId;
      if (!agentId) {
        res.status(403).json({ error: 'Only agents can collect samples' });
        return;
      }

      const sample = await SampleService.collectSample(sampleId, agentId, collectionNotes);

      res.json({
        message: 'Sample collected successfully',
        data: { sample },
      });
    } catch (error) {
      next(error);
    }
  }

  static async assignSample(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { sampleId } = req.params;
      const { agentId, scheduledTime } = req.body;

      const sample = await SampleService.assignSampleToAgent(
        sampleId,
        agentId,
        scheduledTime ? new Date(scheduledTime) : undefined
      );

      res.json({
        message: 'Sample assigned successfully',
        data: { sample },
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateSampleStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { sampleId } = req.params;
      const { status, notes } = req.body;

      const sample = await SampleService.updateSampleStatus(
        sampleId,
        status,
        req.user.userId,
        notes
      );

      res.json({
        message: 'Sample status updated successfully',
        data: { sample },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getHospitalSamples(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { hospitalId } = req.params;
      const { status, limit = '50', skip = '0' } = req.query;

      const statusFilter = status 
        ? (status as string).split(',') as SampleStatus[]
        : undefined;

      const { samples, total } = await SampleService.getSamplesByHospital(
        hospitalId,
        statusFilter,
        parseInt(limit as string, 10),
        parseInt(skip as string, 10)
      );

      res.json({
        message: 'Hospital samples retrieved successfully',
        data: { 
          samples,
          pagination: {
            total,
            limit: parseInt(limit as string, 10),
            skip: parseInt(skip as string, 10),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
}