import { z } from 'zod';
import { Role } from '../types/user.types';

/**
 * Zod schemas for user DTOs
 * - CreateUserSchema: required fields for creating a user
 * - UpdateUserSchema: partial fields allowed for updates
 * - PublicUserSchema: user shape safe to return in responses
 */

export const CreateUserSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.nativeEnum({ user: 'user', admin: 'admin' } as const).optional(),
});

export const UpdateUserSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  role: z.nativeEnum({ user: 'user', admin: 'admin' } as const).optional(),
});

export const PublicUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: z.union([z.literal('user'), z.literal('admin')]).optional(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
});

export type CreateUserDTO = z.infer<typeof CreateUserSchema>;
export type UpdateUserDTO = z.infer<typeof UpdateUserSchema>;
export type PublicUserDTO = z.infer<typeof PublicUserSchema>;

export default {
  CreateUserSchema,
  UpdateUserSchema,
  PublicUserSchema,
};
