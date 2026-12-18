import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { COLUMNISTS } from '../../data/columnists';
import { StoryStore } from '../../services/story-store';

function normalizeAuthor(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

@Component({
  selector: 'app-columnist',
  imports: [RouterLink],
  templateUrl: './columnist.html',
  styleUrl: './columnist.css',
})
export class ColumnistPage {
  readonly store = inject(StoryStore);
  readonly slug = signal<string | null>(null);
  readonly columnist = computed(() => COLUMNISTS.find((item) => item.slug === this.slug()));
  readonly stories = computed(() => {
    const author = this.columnist()?.name;
    return author
      ? this.store
          .stories()
          .filter(
            (story) =>
              story.published && normalizeAuthor(story.author) === normalizeAuthor(author),
          )
      : [];
  });

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const slug = params.get('slug');
      if (!slug || !COLUMNISTS.some((item) => item.slug === slug)) {
        void this.router.navigateByUrl('/404', { replaceUrl: true });
        return;
      }

      this.slug.set(slug);
      this.updateMetadata();
    });

    void this.store.loadPublic();
  }

  private updateMetadata(): void {
    const columnist = this.columnist();
    if (!columnist) {
      return;
    }

    const title = `${columnist.name} — Colunista | Falas`;
    const description = `Leia as matérias de ${columnist.name} no Falas.`;
    const path = `/colunistas/${columnist.slug}`;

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
