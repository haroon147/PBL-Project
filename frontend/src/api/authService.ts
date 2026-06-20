import client from './client';
import type { User } from '../types';

export interface LoginResponse extends User {
  token: string;
}

export const login = (email: string, password: string) =>
  client.post<LoginResponse>('/api/users/login', { email, password });

export const getProfile = () => client.get<User>('/api/users/profile');
