import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User';
import { Agent } from '../models/Agent';
import { config } from '../config/environment';
import { JWTPayload, UserRole } from '../types/auth';
import { logger } from '../utils/logger';

export class AuthService {
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, config.bcrypt.rounds);
  }

  static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  static generateToken(payload: JWTPayload): string {
    return jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
    });
  }

  static async registerUser(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    companyId?: string;
    agentId?: string;
    hospitalId?: string;
  }): Promise<{ user: IUser; token: string }> {
    try {
      // Check if user already exists
      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Hash password
      const passwordHash = await this.hashPassword(userData.password);

      // Create user
      const user = new User({
        email: userData.email,
        passwordHash,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: userData.role,
        companyId: userData.companyId,
        agentId: userData.agentId,
        hospitalId: userData.hospitalId,
      });

      await user.save();
      logger.info(`User registered: ${user.email} with role ${user.role}`);

      // Generate token
      const tokenPayload: JWTPayload = {
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
        companyId: user.companyId?.toString(),
        agentId: user.agentId?.toString(),
      };

      const token = this.generateToken(tokenPayload);

      return { user, token };
    } catch (error) {
      logger.error('User registration failed:', error);
      throw error;
    }
  }

  static async loginUser(email: string, password: string): Promise<{ user: IUser; token: string }> {
    try {
      // Find user
      const user = await User.findOne({ email, isActive: true });
      if (!user) {
        throw new Error('Invalid credentials');
      }

      // Verify password
      const isPasswordValid = await this.comparePassword(password, user.passwordHash);
      if (!isPasswordValid) {
        throw new Error('Invalid credentials');
      }

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      logger.info(`User logged in: ${user.email}`);

      // Generate token
      const tokenPayload: JWTPayload = {
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
        companyId: user.companyId?.toString(),
        agentId: user.agentId?.toString(),
      };

      const token = this.generateToken(tokenPayload);

      return { user, token };
    } catch (error) {
      logger.error('User login failed:', error);
      throw error;
    }
  }

  static async getUserProfile(userId: string): Promise<IUser | null> {
    try {
      const user = await User.findById(userId)
        .select('-passwordHash')
        .populate('companyId', 'name')
        .populate('agentId', 'agentId firstName lastName')
        .populate('hospitalId', 'name hospitalId');

      return user;
    } catch (error) {
      logger.error('Failed to get user profile:', error);
      throw error;
    }
  }
}