import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface StorySubmission {
  id: string;
  name: string;
  email: string;
  whatsapp: string | null;
  description: string;
  created_at: string;
}

export interface SponsorshipInquiry {
  id: string;
  contact_name: string;
  email: string;
  whatsapp: string;
  person_type: 'individual' | 'company';
  company_name: string | null;
  company_description: string | null;
  subject: string;
  description: string;
  logo_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Partner {
  id: string;
  name: string;
  logo_url: string;
}

@Injectable({ providedIn: 'root' })
export class Submissions {
  private readonly http = inject(HttpClient);

  submitStory(input: {
    name: string;
    email: string;
    whatsapp?: string;
    description: string;
    consent: boolean;
  }): Promise<{ received: true }> {
    return firstValueFrom(this.http.post<{ received: true }>('/api/submissions/stories', input));
  }

  submitSponsorship(input: FormData): Promise<{ received: true }> {
    return firstValueFrom(
      this.http.post<{ received: true }>('/api/submissions/sponsorships', input),
    );
  }

  getStorySubmissions(): Promise<StorySubmission[]> {
    return firstValueFrom(
      this.http.get<StorySubmission[]>('/api/submissions/stories', {
        withCredentials: true,
      }),
    );
  }

  getSponsorshipInquiries(): Promise<SponsorshipInquiry[]> {
    return firstValueFrom(
      this.http.get<SponsorshipInquiry[]>('/api/submissions/sponsorships', {
        withCredentials: true,
      }),
    );
  }

  setSponsorshipActive(id: string, isActive: boolean): Promise<{ id: string; isActive: boolean }> {
    return firstValueFrom(
      this.http.patch<{ id: string; isActive: boolean }>(
        `/api/submissions/sponsorships/${id}/active`,
        { isActive },
        { withCredentials: true },
      ),
    );
  }

  getActivePartners(): Promise<Partner[]> {
    return firstValueFrom(this.http.get<Partner[]>('/api/partners'));
  }
}
