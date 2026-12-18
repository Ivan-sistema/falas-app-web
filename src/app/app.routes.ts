import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin.guard';
import { HomePage } from './pages/home/home';
import { AdminPage } from './pages/admin/admin';
import { AdminLoginPage } from './pages/admin-login/admin-login';
import { StoryDetailPage } from './pages/story-detail/story-detail';
import { ColumnistPage } from './pages/columnist/columnist';
import { SponsorPage } from './pages/sponsor/sponsor';
import { NewsListPage } from './pages/news-list/news-list';
import { NotFoundPage } from './pages/not-found/not-found';

export const routes: Routes = [
  { path: '', component: HomePage, title: 'Falas — histórias com vida' },
  {
    path: 'noticias',
    component: NewsListPage,
    title: 'Todas as notícias — Falas',
  },
  {
    path: 'editorias/:slug',
    component: NewsListPage,
  },
  {
    path: 'colunistas/:slug',
    component: ColumnistPage,
  },
  {
    path: 'noticias/:slug',
    component: StoryDetailPage,
    title: 'Matéria — Falas',
  },
  {
    path: 'seja-patrocinador',
    component: SponsorPage,
    title: 'Seja patrocinador — Falas',
  },
  {
    path: 'admin/login',
    component: AdminLoginPage,
    title: 'Entrar no painel — Falas',
  },
  {
    path: 'admin',
    component: AdminPage,
    canActivate: [adminGuard],
    data: { role: 'admin' },
    title: 'Painel editorial — Falas',
  },
  {
    path: 'editor',
    component: AdminPage,
    canActivate: [adminGuard],
    data: { role: 'editor' },
    title: 'Painel do editor — Falas',
  },
  { path: '404', component: NotFoundPage, title: 'Página não encontrada — Falas' },
  { path: '**', component: NotFoundPage },
];
