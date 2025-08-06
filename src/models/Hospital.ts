import { Schema, model, Document } from 'mongoose';
import { Location } from '../types/common';

export interface IHospital extends Document {
  name: string;
  hospitalId: string;
  location: Location;
  contactEmail: string;
  contactPhone: string;
  companyId: Schema.Types.ObjectId;
  departments: string[];
  operatingHours: {
    open: string;
    close: string;
    timezone: string;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const hospitalSchema = new Schema<IHospital>({
  name: {
    type: String,
    required: true,
    trim: true,
    index: true,
  },
  hospitalId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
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
  contactEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  contactPhone: {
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
  departments: [{
    type: String,
    trim: true,
  }],
  operatingHours: {
    open: { type: String, required: true },
    close: { type: String, required: true },
    timezone: { type: String, default: 'UTC' },
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true,
  },
}, {
  timestamps: true,
});

// Geospatial index for location-based queries
hospitalSchema.index({ 'location.coordinates': '2dsphere' });

export const Hospital = model<IHospital>('Hospital', hospitalSchema);