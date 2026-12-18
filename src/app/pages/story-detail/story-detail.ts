import { DOCUMENT } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Analytics } from '../../services/analytics';
import { Story, StoryStore } from '../../services/story-store';

@Component({
  selector: 'app-story-detail',
  imports: [RouterLink],
  templateUrl: './story-detail.html',
  styleUrl: './story-detail.css',
})
export class StoryDetailPage implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly store = inject(StoryStore);
  private readonly router = inject(Router);
  private readonly analytics = inject(Analytics);
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private jsonLd: HTMLScriptElement | null = null;
  readonly story = signal<Story | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly paragraphs = computed(
    () =>
      this.story()
        ?.body.split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean) ?? [],
  );

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const slug = params.get('slug');
      if (slug) {
        void this.loadStory(slug);
      }
    });
  }

  ngOnDestroy(): void {
    this.jsonLd?.remove();
    this.title.setTitle('Falas — histórias com vida');
    this.meta.updateTag({
      name: 'description',
      content: 'Portal Falas: histórias e notícias com vida.',
    });
  }

  private async loadStory(slug: string): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set('');
    try {
      const story = await this.store.getPublicBySlug(slug);
      this.story.set(story);
      this.updateMetadata(story);
      this.analytics.trackStory(story.slug);
    } catch (error) {
      this.story.set(null);
      if (error instanceof HttpErrorResponse && error.status === 404) {
        await this.router.navigateByUrl('/404', { replaceUrl: true });
        return;
      }
      this.errorMessage.set('Não foi possível carregar a matéria. Tente novamente.');
      this.title.setTitle('Matéria indisponível — Falas');
      this.meta.updateTag({ name: 'robots', content: 'noindex' });
    } finally {
      this.loading.set(false);
    }
  }

  private updateMetadata(story: Story): void {
    const pageTitle = `${story.headline} — Falas`;
    const imageUrl = story.imageUrl
      ? new URL(story.imageUrl, this.document.location.origin).href
      : '';
    const canonicalUrl = new URL(`/noticias/${story.slug}`, this.document.location.origin).href;

    this.title.setTitle(pageTitle);
    this.meta.updateTag({ name: 'description', content: story.summary });
    this.meta.updateTag({ name: 'robots', content: 'index,follow' });
    this.meta.updateTag({ property: 'og:type', content: 'article' });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: story.summary });
    if (imageUrl) {
      this.meta.updateTag({ property: 'og:image', content: imageUrl });
    }

    let canonical = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.rel = 'canonical';
      this.document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    this.jsonLd?.remove();
    this.jsonLd = this.document.createElement('script');
    this.jsonLd.type = 'application/ld+json';
    this.jsonLd.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: story.headline,
      description: story.summary,
      image: imageUrl ? [imageUrl] : undefined,
      author: { '@type': 'Person', name: story.author },
      publisher: { '@type': 'Organization', name: 'Falas' },
      mainEntityOfPage: canonicalUrl,
    });
    this.document.head.appendChild(this.jsonLd);
  }
}
