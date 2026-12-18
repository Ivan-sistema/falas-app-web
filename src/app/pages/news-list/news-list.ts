import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { StoryStore } from '../../services/story-store';

const EDITORIALS: Record<string, string> = {
  mulheres: 'Mulheres',
  cultura: 'Cultura',
  'bem-estar': 'Bem-estar',
  negocios: 'Negócios',
};

function toSlug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

@Component({
  selector: 'app-news-list',
  imports: [RouterLink],
  templateUrl: './news-list.html',
  styleUrl: './news-list.css',
})
export class NewsListPage {
  readonly store = inject(StoryStore);
  readonly categorySlug = signal<string | null>(null);
  readonly categoryName = computed(() => {
    const slug = this.categorySlug();
    return slug ? EDITORIALS[slug] : null;
  });
  readonly stories = computed(() => {
    const stories = this.store.stories().filter((story) => story.published);
    const slug = this.categorySlug();
    return slug ? stories.filter((story) => toSlug(story.category) === slug) : stories;
  });
  readonly editorials = Object.entries(EDITORIALS).map(([slug, name]) => ({ slug, name }));

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const slug = params.get('slug');
      if (slug && !EDITORIALS[slug]) {
        void this.router.navigateByUrl('/404', { replaceUrl: true });
        return;
      }

      this.categorySlug.set(slug);
      this.updateMetadata();
    });

    void this.store.loadPublic();
  }

  private updateMetadata(): void {
    const category = this.categoryName();
    const title = category ? `${category} — Falas` : 'Todas as notícias — Falas';
    const description = category
      ? `Leia as últimas histórias e notícias da editoria ${category} no Falas.`
      : 'Leia as últimas histórias e notícias do Falas.';
    const path = category ? `/editorias/${this.categorySlug()}` : '/noticias';

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'robots', content: 'index,follow' });

    let canonical = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.rel = 'canonical';
      this.document.head.appendChild(canonical);
    }
    canonical.href = new URL(path, this.document.location.origin).href;
  }
}
