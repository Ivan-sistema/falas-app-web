import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface AdminUser {
  id: string;
  email: string;
  role: 'admin' | 'editor';
  sections: string[];
}

@Injectable({ providedIn: 'root' })
export class AdminAuth {
  private readonly http = inject(HttpClient);
  readonly admin = signal<AdminUser | null>(null);

  async checkSession(): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.http.get<{ admin: AdminUser }>('/api/auth/me', {
          withCredentials: true,
        }),
      );
      this.admin.set(response.admin);
      return true;
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        this.admin.set(null);
        return false;
      }
      throw error;
    }
  }

  async login(email: string, password: string): Promise<void> {
    const response = await firstValueFrom(
      this.http.post<{ admin: AdminUser }>(
        '/api/auth/login',
        { email, password },
        { withCredentials: true },
      ),
    );
    this.admin.set(response.admin);
  }

  async logout(): Promise<void> {
    await firstValueFrom(
      this.http.post('/api/auth/logout', {}, { withCredentials: true }),
    );
    this.admin.set(null);
  }
}
