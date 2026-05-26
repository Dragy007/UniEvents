import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { asyncHandler } from '../../shared/middleware/error-handler';
import { z } from 'zod';
import { UserRole } from '@prisma/client';

const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().optional(),
  universityId: z.string().optional(),
  departmentId: z.string().uuid().optional(),
  role: z.nativeEnum(UserRole).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export class AuthController {
  static signup = asyncHandler(async (req: Request, res: Response) => {
    const data = signupSchema.parse(req.body);
    const result = await AuthService.signup(data);

    res.status(201).json({
      success: true,
      data: result,
    });
  });

  static login = asyncHandler(async (req: Request, res: Response) => {
    const data = loginSchema.parse(req.body);
    const result = await AuthService.login(data);

    res.json({
      success: true,
      data: result,
    });
  });

  static refresh = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(400).json({ success: false, error: 'Refresh token required' });
      return;
    }

    const tokens = await AuthService.refreshToken(refreshToken);

    res.json({
      success: true,
      data: tokens,
    });
  });

  static logout = asyncHandler(async (req: Request, res: Response) => {
    await AuthService.logout(req.user!.userId);

    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  });

  static getProfile = asyncHandler(async (req: Request, res: Response) => {
    const profile = await AuthService.getProfile(req.user!.userId);

    res.json({
      success: true,
      data: profile,
    });
  });

  static updateProfile = asyncHandler(async (req: Request, res: Response) => {
    const updateSchema = z.object({
      name: z.string().min(2).optional(),
      phone: z.string().optional(),
      bio: z.string().max(500).optional(),
      avatarUrl: z.string().url().optional(),
    });

    const data = updateSchema.parse(req.body);
    const profile = await AuthService.updateProfile(req.user!.userId, data);

    res.json({
      success: true,
      data: profile,
    });
  });
}
