import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { COLUMNISTS } from '../../data/columnists';
import { StoryStore } from '../../services/story-store';
import { Partner, Submissions } from '../../services/submissions';

@Component({
  selector: 'app-home',
  imports: [FormsModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomePage implements OnInit {
  readonly store = inject(StoryStore);
  private readonly submissions = inject(Submissions);
  readonly partners = signal<Partner[]>([]);
  readonly partnerError = signal('');
  readonly storySubmitting = signal(false);
  readonly storyError = signal('');
  readonly storySubmitted = signal(false);
  readonly stories = computed(() => this.store.stories().filter((story) => story.published));
  readonly featured = computed(() => this.stories()[0]);
  readonly radar = computed(() => this.stories().slice(1, 4));
  readonly spotlight = computed(() => {
    const stories = this.stories();
    const nextStories = stories.slice(4, 10);
    return nextStories.length ? nextStories : stories.slice(1, 7);
  });
  readonly spotlightLead = computed(() => this.spotlight()[0]);
  readonly spotlightSide = computed(() => this.spotlight().slice(1, 3));
  readonly spotlightBottom = computed(() => this.spotlight().slice(3, 6));

  readonly editorials = [
    {
      name: 'mulheres',
      slug: 'mulheres',
      color: '#f47708',
      imageUrl:
        'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=700&q=85',
      imageAlt: 'Mulher negra com turbante',
    },
    {
      name: 'cultura',
      slug: 'cultura',
      color: '#bfff4c',
      imageUrl:
        'https://images.unsplash.com/photo-1561214115-f2f134cc4912?auto=format&fit=crop&w=700&q=85',
      imageAlt: 'Artista trabalhando em um mural',
    },
    {
      name: 'bem-estar',
      slug: 'bem-estar',
      color: '#c824d5',
      imageUrl:
        'https://images.unsplash.com/photo-1545389336-cf090694435e?auto=format&fit=crop&w=700&q=85',
      imageAlt: 'Mulher praticando meditação',
    },
    {
      name: 'negócios',
      slug: 'negocios',
      color: '#8744ef',
      imageUrl:
        'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=700&q=85',
      imageAlt: 'Equipe de pequenos empreendedores',
    },
  ];

  readonly columnists = COLUMNISTS;

  storyName = '';
  storyEmail = '';
  storyWhatsapp = '';
  storyIdea = '';
  storyConsent = false;

  ngOnInit(): void {
    void this.store.loadPublic();
    void this.loadPartners();
  }

  private async loadPartners(): Promise<void> {
    try {
      this.partners.set(await this.submissions.getActivePartners());
    } catch (error) {
      console.error('Não foi possível carregar os parceiros do Falas.', error);
      this.partnerError.set('Não foi possível carregar os parceiros agora.');
    }
  }

  async sendStory(): Promise<void> {
    this.storyError.set('');
    this.storySubmitted.set(false);
    this.storySubmitting.set(true);
    try {
      await this.submissions.submitStory({
        name: this.storyName.trim(),
        email: this.storyEmail.trim(),
        whatsapp: this.storyWhatsapp.trim() || undefined,
        description: this.storyIdea.trim(),
        consent: this.storyConsent,
      });
      this.storyName = '';
      this.storyEmail = '';
      this.storyWhatsapp = '';
      this.storyIdea = '';
      this.storyConsent = false;
      this.storySubmitted.set(true);
    } catch (error) {
      console.error('Não foi possível enviar a sugestão de história.', error);
      this.storyError.set('Não foi possível enviar sua história. Tente novamente.');
    } finally {
      this.storySubmitting.set(false);
    }
  }
}
