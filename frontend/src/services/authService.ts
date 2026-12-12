import api from './api'
import type { User } from '../types/user'

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
}

export interface LoginResponse {
  message: string
  token: string
  user: User
}

export async function loginRequest(payload: LoginPayload): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/auth/login', payload)
  return data
}

export async function registerRequest(payload: RegisterPayload): Promise<User> {
  const { data } = await api.post<{ message: string; user: User }>('/auth/register', payload)
  return data.user
}
