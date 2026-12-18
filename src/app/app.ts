import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Analytics } from './services/analytics';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly analytics = inject(Analytics);

  constructor() {
    inject(Router)
      .events.pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((event) => this.trackNavigation(event.urlAfterRedirects));
  }

  private trackNavigation(url: string): void {
    const path = url.split(/[?#]/, 1)[0] || '/';
    if (
      path === '/admin' ||
      path.startsWith('/admin/') ||
      path === '/editor' ||
      path.startsWith('/editor/') ||
      path.startsWith('/noticias/')
    ) {
      return;
    }
    this.analytics.trackPage(path);
  }
}
