import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface Story {
  id: string;
  slug: string;
  category: string;
  headline: string;
  summary: string;
  body: string;
  author: string;
  imageUrl: string;
  imageAlt: string;
  readingTime: number;
  published: boolean;
}

export interface StoryDraft {
  category: string;
  headline: string;
  summary: string;
  body: string;
  author: string;
  imageUrl: string;
  imageAlt: string;
}

@Injectable({ providedIn: 'root' })
export class StoryStore {
  private readonly http = inject(HttpClient);
  readonly stories = signal<Story[]>([]);
  readonly loading = signal(false);
  readonly loadError = signal<string | null>(null);

  async loadPublic(): Promise<void> {
    await this.load('/api/stories');
  }

  async loadAdmin(): Promise<void> {
    await this.load('/api/stories/admin', true);
  }

  getPublicBySlug(slug: string): Promise<Story> {
    return firstValueFrom(
      this.http.get<Story>(`/api/stories/${encodeURIComponent(slug)}`),
    );
  }

  async add(story: StoryDraft): Promise<void> {
    const created = await firstValueFrom(
      this.http.post<Story>('/api/stories/admin', story, {
        withCredentials: true,
      }),
    );
    this.stories.update((stories) => [created, ...stories]);
  }

  async update(id: string, story: StoryDraft): Promise<void> {
    const updated = await firstValueFrom(
      this.http.patch<Story>(`/api/stories/admin/${id}`, story, {
        withCredentials: true,
      }),
    );
    this.stories.update((stories) =>
      stories.map((current) => (current.id === updated.id ? updated : current)),
    );
  }

  async uploadImage(file: File): Promise<{ url: string }> {
    const body = new FormData();
    body.append('file', file);
    return firstValueFrom(
      this.http.post<{ url: string }>('/api/media/upload', body, {
        withCredentials: true,
      }),
    );
  }

  async togglePublished(story: Story): Promise<void> {
    const updated = await firstValueFrom(
      this.http.patch<Story>(
        `/api/stories/admin/${story.id}/published`,
        { published: !story.published },
        { withCredentials: true },
      ),
    );
    this.stories.update((stories) =>
      stories.map((current) => (current.id === updated.id ? updated : current)),
    );
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(
      this.http.delete(`/api/stories/admin/${id}`, {
        withCredentials: true,
      }),
    );
    this.stories.update((stories) => stories.filter((story) => story.id !== id));
  }

  private async load(url: string, authenticated = false): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      const request = this.http.get<Story[]>(url, {
        withCredentials: authenticated,
      });
      this.stories.set(await firstValueFrom(request));
    } catch (error) {
      this.loadError.set(
        error instanceof HttpErrorResponse && error.status === 401
          ? 'Sua sessão expirou. Saia do painel e entre novamente.'
          : 'Não foi possível carregar as matérias. Verifique a API e o banco de dados.',
      );
    } finally {
      this.loading.set(false);
    }
  }
}
