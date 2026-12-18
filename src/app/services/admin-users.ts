import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface EditorAccount {
  id: string;
  email: string;
  is_active: boolean;
  sections: string[];
}

@Injectable({ providedIn: 'root' })
export class AdminUsers {
  private readonly http = inject(HttpClient);

  listEditors(): Promise<EditorAccount[]> {
    return firstValueFrom(
      this.http.get<EditorAccount[]>('/api/auth/editors', {
        withCredentials: true,
      }),
    );
  }

  createEditor(input: {
    email: string;
    password: string;
    sections: string[];
  }): Promise<EditorAccount> {
    return firstValueFrom(
      this.http.post<EditorAccount>('/api/auth/editors', input, {
        withCredentials: true,
      }),
    );
  }

  updateSections(id: string, sections: string[]): Promise<EditorAccount> {
    return firstValueFrom(
      this.http.patch<EditorAccount>(
        `/api/auth/editors/${id}/sections`,
        { sections },
        { withCredentials: true },
      ),
    );
  }

  setActive(id: string, isActive: boolean): Promise<{ id: string; isActive: boolean }> {
    return firstValueFrom(
      this.http.patch<{ id: string; isActive: boolean }>(
        `/api/auth/editors/${id}/active`,
        { isActive },
        { withCredentials: true },
      ),
    );
  }
}
