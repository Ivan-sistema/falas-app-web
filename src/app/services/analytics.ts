import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface AnalyticsSummary {
  totalEvents: number;
  pageViews: number;
  storyViews: number;
  topStories: { slug: string; headline: string; views: number }[];
}

@Injectable({ providedIn: 'root' })
export class Analytics {
  private readonly http = inject(HttpClient);

  trackPage(path: string): void {
    this.send({ eventType: 'page_view', path });
  }

  trackStory(slug: string): void {
    this.send({
      eventType: 'story_view',
      path: `/noticias/${slug}`,
      slug,
    });
  }

  private send(event: {
    eventType: 'page_view' | 'story_view';
    path: string;
    slug?: string;
  }): void {
    this.http.post('/api/analytics/events', event).subscribe({
      error: (error: unknown) => {
        console.error('Não foi possível registrar a visualização da página.', error);
      },
    });
  }

  getSummary(): Promise<AnalyticsSummary> {
    return firstValueFrom(
      this.http.get<AnalyticsSummary>('/api/analytics/summary', {
        withCredentials: true,
      }),
    );
  }
}
