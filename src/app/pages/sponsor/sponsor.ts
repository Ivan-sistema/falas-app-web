import { Component, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Submissions } from '../../services/submissions';

@Component({
  selector: 'app-sponsor',
  imports: [FormsModule, RouterLink],
  templateUrl: './sponsor.html',
  styleUrl: './sponsor.css',
})
export class SponsorPage {
  private readonly submissions = inject(Submissions);
  @ViewChild('logoInput') private logoInput?: ElementRef<HTMLInputElement>;

  contactName = '';
  email = '';
  whatsapp = '';
  personType: 'individual' | 'company' = 'individual';
  companyName = '';
  companyDescription = '';
  subject = '';
  description = '';
  consent = false;
  logoFile: File | null = null;
  readonly logoError = signal('');
  readonly submitError = signal('');
  readonly submitted = signal(false);
  readonly submitting = signal(false);

  selectLogo(event: Event): void {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.logoError.set('');
    if (!file) {
      this.logoFile = null;
      return;
    }

    if (
      !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      this.logoError.set('Escolha uma imagem PNG, JPEG ou WebP de até 5 MB.');
      this.logoFile = null;
      input.value = '';
      return;
    }
    this.logoFile = file;
  }

  async submit(): Promise<void> {
    this.submitError.set('');
    this.submitted.set(false);
    this.submitting.set(true);
    const formData = new FormData();
    formData.set('contactName', this.contactName.trim());
    formData.set('email', this.email.trim());
    formData.set('whatsapp', this.whatsapp.trim());
    formData.set('personType', this.personType);
    formData.set('subject', this.subject);
    formData.set('description', this.description.trim());
    formData.set('consent', String(this.consent));
    if (this.personType === 'company') {
      formData.set('companyName', this.companyName.trim());
      formData.set('companyDescription', this.companyDescription.trim());
    }
    if (this.logoFile) {
      formData.set('logo', this.logoFile);
    }

    try {
      await this.submissions.submitSponsorship(formData);
      this.contactName = '';
      this.email = '';
      this.whatsapp = '';
      this.personType = 'individual';
      this.companyName = '';
      this.companyDescription = '';
      this.subject = '';
      this.description = '';
      this.consent = false;
      this.logoFile = null;
      if (this.logoInput) {
        this.logoInput.nativeElement.value = '';
      }
      this.submitted.set(true);
    } catch {
      this.submitError.set('Não foi possível enviar sua solicitação. Tente novamente.');
    } finally {
      this.submitting.set(false);
    }
  }
}
