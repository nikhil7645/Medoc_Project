import { Sample, ISample } from '../models/Sample';
import { Hospital } from '../models/Hospital';
import { Agent } from '../models/Agent';
import { SampleStatus } from '../types/common';
import { logger } from '../utils/logger';
import { Types } from 'mongoose';

export interface CreateSampleData {
  patientInfo: {
    patientId: string;
    name: string;
    dateOfBirth: Date;
    phone?: string;
  };
  hospitalId: string;
  testType: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  location: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  preferredPickupTime?: Date;
  notes?: string;
  metadata?: {
    containerType?: string;
    storageRequirements?: string;
    labInstructions?: string;
  };
}

export class SampleService {
  static async createSample(
    sampleData: CreateSampleData,
    createdBy: string
  ): Promise<ISample> {
    try {
      // Verify hospital exists
      const hospital = await Hospital.findById(sampleData.hospitalId);
      if (!hospital) {
        throw new Error('Hospital not found');
      }

      // Generate unique sample ID
      const sampleId = await this.generateSampleId();

      const sample = new Sample({
        ...sampleData,
        sampleId,
        companyId: hospital.companyId,
        createdBy: new Types.ObjectId(createdBy),
        status: SampleStatus.PENDING,
        statusHistory: [{
          status: SampleStatus.PENDING,
          timestamp: new Date(),
          updatedBy: new Types.ObjectId(createdBy),
          notes: 'Sample created',
        }],
      });

      await sample.save();
      logger.info(`Sample created: ${sample.sampleId} for hospital ${hospital.name}`);

      return sample;
    } catch (error) {
      logger.error('Sample creation failed:', error);
      throw error;
    }
  }

  static async getSamplesByAgent(
    agentId: string,
    status?: SampleStatus[],
    limit: number = 50,
    skip: number = 0
  ): Promise<{ samples: ISample[]; total: number }> {
    try {
      const query: any = { assignedAgentId: new Types.ObjectId(agentId) };
      
      if (status && status.length > 0) {
        query.status = { $in: status };
      }

      const [samples, total] = await Promise.all([
        Sample.find(query)
          .populate('hospitalId', 'name hospitalId location contactPhone')
          .populate('assignedAgentId', 'agentId firstName lastName phone')
          .sort({ priority: -1, createdAt: 1 })
          .limit(limit)
          .skip(skip)
          .lean(),
        Sample.countDocuments(query),
      ]);

      return { samples: samples as ISample[], total };
    } catch (error) {
      logger.error('Failed to get samples by agent:', error);
      throw error;
    }
  }

  static async collectSample(
    sampleId: string,
    agentId: string,
    collectionNotes?: string
  ): Promise<ISample> {
    try {
      const sample = await Sample.findOne({ 
        sampleId,
        assignedAgentId: new Types.ObjectId(agentId),
        status: { $in: [SampleStatus.SCHEDULED, SampleStatus.PENDING] }
      });

      if (!sample) {
        throw new Error('Sample not found or not assigned to this agent');
      }

      sample.status = SampleStatus.COLLECTED;
      sample.collectedAt = new Date();
      sample.collectionNotes = collectionNotes;
      sample.set('updatedBy', agentId);
      sample.set('statusChangeNotes', collectionNotes || 'Sample collected successfully');

      await sample.save();
      logger.info(`Sample collected: ${sample.sampleId} by agent ${agentId}`);

      return sample;
    } catch (error) {
      logger.error('Sample collection failed:', error);
      throw error;
    }
  }

  static async assignSampleToAgent(
    sampleId: string,
    agentId: string,
    scheduledTime?: Date
  ): Promise<ISample> {
    try {
      const [sample, agent] = await Promise.all([
        Sample.findOne({ sampleId, status: SampleStatus.PENDING }),
        Agent.findById(agentId),
      ]);

      if (!sample) {
        throw new Error('Sample not found or already assigned');
      }

      if (!agent) {
        throw new Error('Agent not found');
      }

      sample.assignedAgentId = new Types.ObjectId(agentId);
      sample.status = scheduledTime ? SampleStatus.SCHEDULED : SampleStatus.PENDING;
      sample.scheduledPickupTime = scheduledTime;
      sample.set('updatedBy', agentId);
      sample.set('statusChangeNotes', `Sample assigned to agent ${agent.firstName} ${agent.lastName}`);

      await sample.save();
      logger.info(`Sample assigned: ${sample.sampleId} to agent ${agent.agentId}`);

      return sample;
    } catch (error) {
      logger.error('Sample assignment failed:', error);
      throw error;
    }
  }

  static async updateSampleStatus(
    sampleId: string,
    newStatus: SampleStatus,
    updatedBy: string,
    notes?: string
  ): Promise<ISample> {
    try {
      const sample = await Sample.findOne({ sampleId });
      if (!sample) {
        throw new Error('Sample not found');
      }

      sample.status = newStatus;
      sample.set('updatedBy', updatedBy);
      sample.set('statusChangeNotes', notes);

      // Set specific timestamps based on status
      if (newStatus === SampleStatus.COLLECTED) {
        sample.collectedAt = new Date();
      } else if (newStatus === SampleStatus.DELIVERED) {
        sample.deliveredAt = new Date();
      }

      await sample.save();
      logger.info(`Sample status updated: ${sample.sampleId} to ${newStatus}`);

      return sample;
    } catch (error) {
      logger.error('Sample status update failed:', error);
      throw error;
    }
  }

  static async getSamplesByHospital(
    hospitalId: string,
    status?: SampleStatus[],
    limit: number = 50,
    skip: number = 0
  ): Promise<{ samples: ISample[]; total: number }> {
    try {
      const query: any = { hospitalId: new Types.ObjectId(hospitalId) };
      
      if (status && status.length > 0) {
        query.status = { $in: status };
      }

      const [samples, total] = await Promise.all([
        Sample.find(query)
          .populate('assignedAgentId', 'agentId firstName lastName phone')
          .populate('hospitalId', 'name hospitalId')
          .sort({ createdAt: -1 })
          .limit(limit)
          .skip(skip)
          .lean(),
        Sample.countDocuments(query),
      ]);

      return { samples: samples as ISample[], total };
    } catch (error) {
      logger.error('Failed to get samples by hospital:', error);
      throw error;
    }
  }

  private static async generateSampleId(): Promise<string> {
    const prefix = 'SMP';
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}${timestamp}${random}`;
  }
}