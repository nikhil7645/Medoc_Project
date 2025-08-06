import { Schema, model, Document } from 'mongoose';
import { AgentStatus } from '../types/common';

export interface IAgent extends Document {
  agentId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  companyId: Schema.Types.ObjectId;
  status: AgentStatus;
  currentLocation?: {
    latitude: number;
    longitude: number;
    lastUpdated: Date;
  };
  serviceAreas: string[];
  specializations: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const agentSchema = new Schema<IAgent>({
  agentId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    index: true,
  },
  firstName: {
    type: String,
    required: true,
    trim: true,
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
    index: true,
  },
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  companyId: {
    type: Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
    index: true,
  },
  status: {
    type: String,
    enum: Object.values(AgentStatus),
    default: AgentStatus.AVAILABLE,
    index: true,
  },
  currentLocation: {
    latitude: { type: Number },
    longitude: { type: Number },
    lastUpdated: { type: Date },
  },
  serviceAreas: [{
    type: String,
    trim: true,
  }],
  specializations: [{
    type: String,
    trim: true,
  }],
  isActive: {
    type: Boolean,
    default: true,
    index: true,
  },
}, {
  timestamps: true,
});

// Compound indexes for efficient queries
agentSchema.index({ companyId: 1, status: 1, isActive: 1 });
agentSchema.index({ 'currentLocation': '2dsphere' });

export const Agent = model<IAgent>('Agent', agentSchema);