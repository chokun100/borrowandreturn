import { apiConfig } from '@/config/site';

interface ApiResponse<T> {
  data?: T;
  error?: string;
  status: number;
}

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = apiConfig.baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string>),
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const url = `${this.baseUrl}${endpoint}`;
      const response = await fetch(url, {
        headers,
        ...options,
      });

      const data = await response.json().catch(() => null);

      return {
        data: data as T,
        error: !response.ok ? data?.error || 'Request failed' : undefined,
        status: response.status,
      };
    } catch (error) {
      return {
        error: 'Network error',
        status: 500,
      };
    }
  }

  // Auth methods
  async login(email: string, password: string) {
    return this.request<{ token: string; user: any }>(apiConfig.endpoints.auth.login, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(userData: { email: string; password: string; name: string; role?: string }) {
    return this.request<{ token: string; user: any }>(apiConfig.endpoints.auth.register, {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async greet(name?: string) {
    const url = name 
      ? `${apiConfig.endpoints.auth.greet}?name=${encodeURIComponent(name)}`
      : apiConfig.endpoints.auth.greet;
    return this.request<{ message: string; timestamp: string }>(url);
  }

  // User methods
  async getUsers() {
    return this.request<any[]>(apiConfig.endpoints.users);
  }

  async getUserById(id: number) {
    return this.request<any>(`${apiConfig.endpoints.users}/${id}`);
  }

  async createUser(userData: any) {
    return this.request<any>(apiConfig.endpoints.users, {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  // Book methods
  async getBooks() {
    return this.request<any[]>(apiConfig.endpoints.books);
  }

  async createBook(bookData: any) {
    return this.request<any>(apiConfig.endpoints.books, {
      method: 'POST',
      body: JSON.stringify(bookData),
    });
  }

  // Borrow methods
  async getBorrows() {
    return this.request<any[]>(apiConfig.endpoints.borrows);
  }

  async createBorrow(borrowData: any) {
    return this.request<any>(apiConfig.endpoints.borrows, {
      method: 'POST',
      body: JSON.stringify(borrowData),
    });
  }

  // Return methods
  async getReturns() {
    return this.request<any[]>(apiConfig.endpoints.returns);
  }

  async createReturn(returnData: any) {
    return this.request<any>(apiConfig.endpoints.returns, {
      method: 'POST',
      body: JSON.stringify(returnData),
    });
  }

  async updateReturn(id: number, returnData: any) {
    return this.request<any>(`${apiConfig.endpoints.returns}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(returnData),
    });
  }

  async getBorrowsById(id: number) {
    return this.request<any>(`${apiConfig.endpoints.borrows}/${id}`);
  }

  async updateBorrow(id: number, borrowData: any) {
    return this.request<any>(`${apiConfig.endpoints.borrows}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(borrowData),
    });
  }

  // Delete user
  async deleteUser(id: number) {
    return this.request<{ message: string }>(`${apiConfig.endpoints.users}/${id}`, {
      method: 'DELETE',
    });
  }

  // Update user
  async updateUser(id: number, userData: any) {
    return this.request<any>(`${apiConfig.endpoints.users}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  // Update book
  async updateBook(id: number, bookData: any) {
    return this.request<any>(`${apiConfig.endpoints.books}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(bookData),
    });
  }

  // Delete book
  async deleteBook(id: number) {
    return this.request<{ message: string }>(`${apiConfig.endpoints.books}/${id}`, {
      method: 'DELETE',
    });
  }
}

export const apiClient = new ApiClient();