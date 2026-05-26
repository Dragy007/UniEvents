import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../config/database';
import { config } from '../../config/env';
import { AppError } from '../../shared/middleware/error-handler';
import { UserRole } from '@prisma/client';

interface SignupInput {
  email: string;
  password: string;
  name: string;
  phone?: string;
  universityId?: string;
  role?: UserRole;
  departmentId?: string;
}

interface LoginInput {
  email: string;
  password: string;
}

export class AuthService {
  static async signup(input: SignupInput) {
    const existingUser = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existingUser) {
      throw new AppError('Email already registered.', 409);
    }

    if (input.universityId) {
      const existingUniId = await prisma.user.findUnique({
        where: { universityId: input.universityId },
      });
      if (existingUniId) {
        throw new AppError('University ID already in use.', 409);
      }
    }

    const passwordHash = await bcrypt.hash(input.password, 12);

    const user = await prisma.user.create({
      data: {
        email: input.email,
        passwordHash,
        name: input.name,
        phone: input.phone,
        universityId: input.universityId,
        role:
          input.role && input.role !== UserRole.SUPER_ADMIN && input.role !== UserRole.ADMIN
            ? input.role
            : UserRole.STUDENT,
        departmentId: input.departmentId,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        departmentId: true,
        createdAt: true,
      },
    });

    const tokens = this.generateTokens(user.id, user.email, user.role);

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: tokens.refreshToken },
    });

    return { user, ...tokens };
  }

  static async login(input: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password.', 401);
    }

    const tokens = this.generateTokens(user.id, user.email, user.role);

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: tokens.refreshToken },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatarUrl: user.avatarUrl,
        departmentId: user.departmentId,
      },
      ...tokens,
    };
  }

  static async refreshToken(token: string) {
    try {
      const decoded = jwt.verify(token, config.jwt.refreshSecret) as { userId: string; email: string; role: UserRole; };

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
      });

      if (!user || user.refreshToken !== token) {
        throw new AppError('Invalid refresh token.', 401);
      }

      const tokens = this.generateTokens(user.id, user.email, user.role);

      await prisma.user.update({
        where: { id: user.id },
        data: { refreshToken: tokens.refreshToken },
      });

      return tokens;
    } catch (error) {
      throw new AppError('Invalid refresh token.', 401);
    }
  }

  static async logout(userId: string) {
    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
  }

  static async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        avatarUrl: true,
        universityId: true,
        role: true,
        bio: true,
        department: { select: { id: true, name: true, code: true } },
        emailVerified: true,
        createdAt: true,
        _count: {
          select: {
            registrations: true,
            organizedEvents: true,
            certificates: true,
          },
        },
      },
    });

    if (!user) {
      throw new AppError('User not found.', 404);
    }

    return user;
  }

  static async updateProfile(userId: string, data: { name?: string; phone?: string; bio?: string; avatarUrl?: string }) {
    const user = await prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        avatarUrl: true,
        bio: true,
        role: true,
      },
    });

    return user;
  }

  private static generateTokens(userId: string, email: string, role: UserRole) {
    const accessToken = jwt.sign(
      { userId, email, role },
      config.jwt.accessSecret,
      { expiresIn: config.jwt.accessExpiry as string }
    );

    const refreshToken = jwt.sign(
      { userId, email, role },
      config.jwt.refreshSecret,
      { expiresIn: config.jwt.refreshExpiry as string }
    );

    return { accessToken, refreshToken };
  }
}
