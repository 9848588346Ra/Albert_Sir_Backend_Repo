/**
 * User types and interfaces
 *
 * - `User`: persisted user record
 * - `PublicUser`: user record safe to send in responses (no password)
 * - `CreateUserInput`: payload required to create a user
 * - `UpdateUserInput`: payload allowed to update a user (partial)
 */

export type Role = 'user' | 'admin';

export interface User {
	id: string;
	name: string;
	email: string;
	/** Hashed password */
	password: string;
	role?: Role;
	createdAt: string; // ISO timestamp
	updatedAt?: string; // ISO timestamp
}

export type PublicUser = Omit<User, 'password'>;

export interface CreateUserInput {
	name: string;
	email: string;
	password: string;
	role?: Role;
}

export interface UpdateUserInput {
	name?: string;
	email?: string;
	password?: string;
	role?: Role;
}

export interface UserFilters {
	email?: string;
	name?: string;
	role?: Role;
}

export default User;
