/**
 * Auth Service
 * Handles all authentication related API calls
 */

import { api } from "@/lib/api";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: true;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

export interface AuthErrorResponse {
  error: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export const authService = {
  /**
   * Login with email and password
   */
  async login(data: LoginRequest): Promise<LoginResponse> {
    return api.post<LoginResponse>("/auth/login", data);
  },

  /**
   * Logout current user
   */
  async logout(): Promise<{ success: true; message: string }> {
    return api.post<{ success: true; message: string }>("/auth/logout");
  },

  /**
   * Get current user info
   */
  async getMe(): Promise<{ success: true; user: User }> {
    return api.get<{ success: true; user: User }>("/auth/me");
  },
};
