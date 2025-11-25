import { randomUUID } from 'crypto';
import {
  CreateUserInput,
  UpdateUserInput,
  User,
  UserFilters,
} from '../types/user.types';

/**
 * Storage adapter interface — keeps repository storage-agnostic
 */
interface StorageAdapter {
  getAll(): Promise<User[]>;
  getById(id: string): Promise<User | null>;
  getByEmail(email: string): Promise<User | null>;
  insert(user: User): Promise<void>;
  update(user: User): Promise<void>;
  remove(id: string): Promise<boolean>;
}

/**
 * Simple in-memory storage adapter using a Map. This can be replaced
 * by a database-backed adapter later without changing repository logic.
 */
class InMemoryStorage implements StorageAdapter {
  private store = new Map<string, User>();

  async getAll(): Promise<User[]> {
    return Array.from(this.store.values());
  }

  async getById(id: string): Promise<User | null> {
    return this.store.get(id) ?? null;
  }

  async getByEmail(email: string): Promise<User | null> {
    const found = Array.from(this.store.values()).find(u => u.email === email);
    return found ?? null;
  }

  async insert(user: User): Promise<void> {
    this.store.set(user.id, user);
  }

  async update(user: User): Promise<void> {
    this.store.set(user.id, user);
  }

  async remove(id: string): Promise<boolean> {
    return this.store.delete(id);
  }
}

/**
 * Repository interface describing available user operations.
 */
export interface IUserRepository {
  create(input: CreateUserInput): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(filters?: UserFilters): Promise<User[]>;
  update(id: string, data: UpdateUserInput): Promise<User | null>;
  delete(id: string): Promise<boolean>;
}

/**
 * UserRepository — contains data access logic and is storage-agnostic via adapter.
 */
export class UserRepository implements IUserRepository {
  private storage: StorageAdapter;

  constructor(adapter?: StorageAdapter) {
    this.storage = adapter ?? new InMemoryStorage();
  }

  private applyFilters(users: User[], filters?: UserFilters) {
    if (!filters) return users;
    return users.filter(u => {
      if (filters.email && u.email !== filters.email) return false;
      if (filters.name && u.name !== filters.name) return false;
      if (filters.role && u.role !== filters.role) return false;
      return true;
    });
  }

  async create(input: CreateUserInput): Promise<User> {
    const now = new Date().toISOString();
    const user: User = {
      id: randomUUID(),
      name: input.name,
      email: input.email,
      password: input.password,
      role: input.role,
      createdAt: now,
      updatedAt: undefined,
    };

    await this.storage.insert(user);
    return user;
  }

  async findById(id: string): Promise<User | null> {
    return this.storage.getById(id);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.storage.getByEmail(email);
  }

  async findAll(filters?: UserFilters): Promise<User[]> {
    const all = await this.storage.getAll();
    return this.applyFilters(all, filters);
  }

  async update(id: string, data: UpdateUserInput): Promise<User | null> {
    const existing = await this.storage.getById(id);
    if (!existing) return null;

    const updated: User = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    } as User;

    await this.storage.update(updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.storage.remove(id);
  }
}

// Default exported repository instance using in-memory storage.
export const userRepository = new UserRepository();

export default UserRepository;
