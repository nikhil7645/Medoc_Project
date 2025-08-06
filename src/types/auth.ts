export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  companyId?: string;
  agentId?: string;
}

export enum UserRole {
  ADMIN = 'admin',
  HOSPITAL_STAFF = 'hospital_staff',
  AGENT = 'agent',
  LAB_STAFF = 'lab_staff',
}

export interface AuthRequest extends Request {
  user?: JWTPayload;
}