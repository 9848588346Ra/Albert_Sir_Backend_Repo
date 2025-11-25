import {
	CreateUserInput,
	UpdateUserInput,
	User,
	PublicUser,
} from '../types/user.types';
import { userRepository, IUserRepository } from '../repositories/user.repository';
import { CreateUserDTO, UpdateUserDTO, PublicUserDTO } from '../dtos/user.dtos';

/**
 * Service layer for user-related business logic.
 * - Encapsulates repository usage
 * - Implements duplicate checking
 */
export class UserService {
	private repo: IUserRepository;

	constructor(repo?: IUserRepository) {
		this.repo = repo ?? userRepository;
	}

	private toPublic(user: User): PublicUserDTO {
		const { password, ...rest } = user as any;
		return rest as PublicUserDTO;
	}

	async create(input: CreateUserDTO): Promise<PublicUserDTO> {
		// duplicate email check
		const existing = await this.repo.findByEmail(input.email);
		if (existing) {
			throw new Error('User with this email already exists');
		}

		// For now we pass password through — swap in hashing later
		const created = await this.repo.create(input as CreateUserInput);
		return this.toPublic(created);
	}

	async getById(id: string): Promise<PublicUserDTO | null> {
		const user = await this.repo.findById(id);
		if (!user) return null;
		return this.toPublic(user);
	}

	async getAll(filters?: Partial<Record<string, string>>): Promise<PublicUserDTO[]> {
		// map incoming filters to UserFilters if provided
		const users = await this.repo.findAll(filters as any);
		return users.map(u => this.toPublic(u));
	}

	async update(id: string, data: UpdateUserDTO): Promise<PublicUserDTO | null> {
		// if email is being updated, ensure it's not used by another user
		if (data.email) {
			const byEmail = await this.repo.findByEmail(data.email);
			if (byEmail && byEmail.id !== id) {
				throw new Error('Another user already uses this email');
			}
		}

		const updated = await this.repo.update(id, data as UpdateUserInput);
		if (!updated) return null;
		return this.toPublic(updated);
	}

	async delete(id: string): Promise<boolean> {
		return this.repo.delete(id);
	}
}

export const userService = new UserService();

export default UserService;

