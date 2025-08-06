export enum SampleStatus {
  PENDING = 'pending',
  SCHEDULED = 'scheduled',
  COLLECTED = 'collected',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  RESCHEDULED = 'rescheduled',
}

export enum AgentStatus {
  AVAILABLE = 'available',
  BUSY = 'busy',
  OFFLINE = 'offline',
}

export interface Location {
  address: string;
  city: string;
  state: string;
  zipCode: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface TimeWindow {
  startTime: Date;
  endTime: Date;
}