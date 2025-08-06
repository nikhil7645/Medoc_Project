import { Schema, model, Document } from 'mongoose';
import { SampleStatus, Location, TimeWindow } from '../types/common';

export interface ISample extends Document {
  sampleId: string;
  patientInfo: {
    patientId: string;
    name: string;
    dateOfBirth: Date;
    phone?: string;
  };
  hospitalId: Schema.Types.ObjectId;
  companyId: Schema.Types.ObjectId;
  assignedAgentId?: Schema.Types.ObjectId;
  testType: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: SampleStatus;
  location: Location;
  preferredPickupTime?: Date;
  timeWindow?: TimeWindow;
  scheduledPickupTime?: Date;
  collectedAt?: Date;
  deliveredAt?: Date;
  notes?: string;
  collectionNotes?: string;
  createdBy: Schema.Types.ObjectId;
  statusHistory: Array<{
    status: SampleStatus;
    timestamp: Date;
    updatedBy: Schema.Types.ObjectId;
    notes?: string;
  }>;
  metadata: {
    containerType?: string;
    storageRequirements?: string;
    labInstructions?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const sampleSchema = new Schema<ISample>({
  sampleId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    index: true,
  },
  patientInfo: {
    patientId: { type: String, required: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    phone: { type: String, trim: true },
  },
  hospitalId: {
    type: Schema.Types.ObjectId,
    ref: 'Hospital',
    required: true,
    index: true,
  },
  companyId: {
    type: Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
    index: true,
  },
  assignedAgentId: {
    type: Schema.Types.ObjectId,
    ref: 'Agent',
    index: true,
  },
  testType: {
    type: String,
    required: true,
    trim: true,
    index: true,
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium',
    index: true,
  },
  status: {
    type: String,
    enum: Object.values(SampleStatus),
    default: SampleStatus.PENDING,
    required: true,
    index: true,
  },
  location: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    coordinates: {
      latitude: { type: Number },
      longitude: { type: Number },
    },
  },
  preferredPickupTime: {
    type: Date,
    index: true,
  },
  timeWindow: {
    startTime: { type: Date },
    endTime: { type: Date },
  },
  scheduledPickupTime: {
    type: Date,
    index: true,
  },
  collectedAt: {
    type: Date,
    index: true,
  },
  deliveredAt: {
    type: Date,
    index: true,
  },
  notes: {
    type: String,
    trim: true,
  },
  collectionNotes: {
    type: String,
    trim: true,
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  statusHistory: [{
    status: { type: String, enum: Object.values(SampleStatus), required: true },
    timestamp: { type: Date, default: Date.now },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    notes: { type: String, trim: true },
  }],
  metadata: {
    containerType: { type: String, trim: true },
    storageRequirements: { type: String, trim: true },
    labInstructions: { type: String, trim: true },
  },
}, {
  timestamps: true,
});

// Compound indexes for efficient queries
sampleSchema.index({ assignedAgentId: 1, status: 1 });
sampleSchema.index({ hospitalId: 1, status: 1 });
sampleSchema.index({ companyId: 1, status: 1 });
sampleSchema.index({ status: 1, priority: 1, createdAt: -1 });
sampleSchema.index({ 'location.coordinates': '2dsphere' });

// Pre-save middleware to update status history
sampleSchema.pre('save', function(next) {
  if (this.isModified('status') && !this.isNew) {
    this.statusHistory.push({
      status: this.status,
      timestamp: new Date(),
      updatedBy: this.get('updatedBy') || this.createdBy,
      notes: this.get('statusChangeNotes'),
    });
  }
  next();
});

export const Sample = model<ISample>('Sample', sampleSchema);