import { Request, Response } from 'express';
import { CreateUserSchema, UpdateUserSchema, PublicUserSchema } from '../dtos/user.dtos';
import { userService } from '../services/user.service';

/**
 * Controller handlers for user routes.
 * - Validate incoming data using Zod schemas
 * - Translate service errors into HTTP responses
 */
export const listUsers = async (req: Request, res: Response) => {
	try {
		const filters = req.query as any;
		const users = await userService.getAll(filters);
		return res.json(users);
	} catch (err: any) {
		return res.status(500).json({ error: err?.message ?? 'Internal error' });
	}
};

export const getUser = async (req: Request, res: Response) => {
	try {
		const id = req.params.id;
		const user = await userService.getById(id);
		if (!user) return res.status(404).json({ error: 'User not found' });
		return res.json(user);
	} catch (err: any) {
		return res.status(500).json({ error: err?.message ?? 'Internal error' });
	}
};

export const createUser = async (req: Request, res: Response) => {
	try {
		const parsed = CreateUserSchema.parse(req.body);
		const created = await userService.create(parsed);
		// validate response shape (optional)
		PublicUserSchema.parse(created);
		return res.status(201).json(created);
	} catch (err: any) {
		if (err?.name === 'ZodError') {
			return res.status(400).json({ error: err.errors });
		}
		if (err?.message && err.message.includes('exists')) {
			return res.status(409).json({ error: err.message });
		}
		return res.status(500).json({ error: err?.message ?? 'Internal error' });
	}
};

export const updateUser = async (req: Request, res: Response) => {
	try {
		const id = req.params.id;
		const parsed = UpdateUserSchema.parse(req.body);
		const updated = await userService.update(id, parsed);
		if (!updated) return res.status(404).json({ error: 'User not found' });
		return res.json(updated);
	} catch (err: any) {
		if (err?.name === 'ZodError') {
			return res.status(400).json({ error: err.errors });
		}
		if (err?.message && err.message.includes('Another user')) {
			return res.status(409).json({ error: err.message });
		}
		return res.status(500).json({ error: err?.message ?? 'Internal error' });
	}
};

export const deleteUser = async (req: Request, res: Response) => {
	try {
		const id = req.params.id;
		const deleted = await userService.delete(id);
		if (!deleted) return res.status(404).json({ error: 'User not found' });
		return res.status(204).send();
	} catch (err: any) {
		return res.status(500).json({ error: err?.message ?? 'Internal error' });
	}
};

export default {
	listUsers,
	getUser,
	createUser,
	updateUser,
	deleteUser,
};

