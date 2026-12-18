import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AdminAuth } from '../../services/admin-auth';
import { AdminUsers, EditorAccount } from '../../services/admin-users';
import { Analytics, AnalyticsSummary } from '../../services/analytics';
import { Story, StoryStore } from '../../services/story-store';
import { SponsorshipInquiry, StorySubmission, Submissions } from '../../services/submissions';

@Component({
  selector: 'app-admin',
  imports: [FormsModule, RouterLink],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class AdminPage implements OnInit {
  readonly store = inject(StoryStore);
  readonly auth = inject(AdminAuth);
  readonly analytics = inject(Analytics);
  private readonly submissions = inject(Submissions);
  private readonly adminUsers = inject(AdminUsers);
  private readonly router = inject(Router);
  readonly categories = ['Cidade', 'Cultura', 'Bem-estar', 'Negócios', 'Mulheres'];
  readonly availableCategories = computed(() => {
    const admin = this.auth.admin();
    return admin?.role === 'editor' ? admin.sections : this.categories;
  });
  editors = signal<EditorAccount[]>([]);
  storySubmissions = signal<StorySubmission[]>([]);
  sponsorshipInquiries = signal<SponsorshipInquiry[]>([]);
  editorSectionsById = signal<Record<string, string[]>>({});
  analyticsSummary = signal<AnalyticsSummary | null>(null);
  analyticsError = signal('');
  editorError = signal('');
  editorSuccess = signal('');
  sponsorshipError = signal('');
  sponsorshipUpdating = signal<string | null>(null);
  saveError = signal('');
  headline = '';
  category = 'Cidade';
  summary = '';
  body = '';
  author = '';
  imageUrl = '';
  imageAlt = '';
  imageUploading = signal(false);
  imageError = signal('');
  imagePreview = signal('');
  editingStoryId: string | null = null;
  editorEmail = '';
  editorPassword = '';
  editorSections: string[] = [];

  ngOnInit(): void {
    void this.store.loadAdmin();
    if (this.auth.admin()?.role === 'admin') {
      void this.loadAdminTools();
    } else {
      this.category = this.auth.admin()?.sections[0] ?? '';
    }
  }

  private async loadAdminTools(): Promise<void> {
    try {
      const [summary, editors, storySubmissions, sponsorshipInquiries] = await Promise.all([
        this.analytics.getSummary(),
        this.adminUsers.listEditors(),
        this.submissions.getStorySubmissions(),
        this.submissions.getSponsorshipInquiries(),
      ]);
      this.analyticsSummary.set(summary);
      this.editors.set(editors);
      this.storySubmissions.set(storySubmissions);
      this.sponsorshipInquiries.set(sponsorshipInquiries);
      this.editorSectionsById.set(
        Object.fromEntries(editors.map((editor) => [editor.id, [...editor.sections]])),
      );
    } catch (error) {
      this.analyticsError.set(
        error instanceof HttpErrorResponse && error.status === 401
          ? 'Sua sessão expirou. Entre novamente.'
          : 'Não foi possível carregar o painel de analytics e editores.',
      );
    }
  }

  async saveStory(): Promise<void> {
    if (this.imageUploading()) {
      this.imageError.set('Aguarde o envio da imagem terminar antes de salvar.');
      return;
    }
    this.saveError.set('');
    try {
      const storyDraft = {
        headline: this.headline.trim(),
        category: this.category,
        summary: this.summary.trim(),
        body: this.body.trim(),
        author: this.author.trim(),
        imageUrl: this.imageUrl.trim(),
        imageAlt: this.imageAlt.trim(),
      };
      if (this.editingStoryId) {
        await this.store.update(this.editingStoryId, storyDraft);
      } else {
        await this.store.add(storyDraft);
      }
      this.resetStoryForm();
      this.imageError.set('');
    } catch (error) {
      this.saveError.set(
        error instanceof HttpErrorResponse && error.status === 401
          ? 'Sua sessão expirou. Entre novamente.'
          : error instanceof HttpErrorResponse && error.status === 403
            ? 'Seu perfil não tem permissão para publicar nesta editoria.'
            : error instanceof HttpErrorResponse && error.status === 409
              ? 'Já existe uma matéria com este título e URL.'
              : 'Não foi possível salvar a matéria. Verifique os campos e tente novamente.',
      );
    }
  }

  editStory(story: Story): void {
    this.editingStoryId = story.id;
    this.headline = story.headline;
    this.category = story.category;
    this.summary = story.summary;
    this.body = story.body;
    this.author = story.author;
    this.imageUrl = story.imageUrl;
    this.imageAlt = story.imageAlt;
    this.imageError.set('');
    this.saveError.set('');
  }

  cancelEdit(): void {
    this.resetStoryForm();
    this.saveError.set('');
    this.imageError.set('');
  }

  private resetStoryForm(): void {
    this.editingStoryId = null;
    this.headline = '';
    this.category = this.availableCategories()[0] ?? 'Cidade';
    this.summary = '';
    this.body = '';
    this.author = '';
    this.imageUrl = '';
    this.imageAlt = '';
    this.clearImagePreview();
  }

  async uploadImage(event: Event): Promise<void> {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    this.imageError.set('');
    this.imageUploading.set(true);
    try {
      const uploaded = await this.store.uploadImage(file);
      this.imageUrl = uploaded.url;
      this.clearImagePreview();
      this.imagePreview.set(URL.createObjectURL(file));
    } catch (error) {
      this.imageError.set(
        error instanceof HttpErrorResponse && error.status === 401
          ? 'Sua sessão expirou. Entre novamente.'
          : error instanceof HttpErrorResponse && error.status === 413
            ? 'A imagem deve ter no máximo 5 MB.'
            : 'Não foi possível enviar a imagem. Use PNG, JPEG ou WebP de até 5 MB.',
      );
    } finally {
      this.imageUploading.set(false);
      input.value = '';
    }
  }

  private clearImagePreview(): void {
    if (this.imagePreview().startsWith('blob:')) {
      URL.revokeObjectURL(this.imagePreview());
    }
    this.imagePreview.set('');
  }

  toggleEditorSection(section: string, event: Event): void {
    const selected = (event.currentTarget as HTMLInputElement).checked;
    this.editorSections = selected
      ? [...this.editorSections, section]
      : this.editorSections.filter((item) => item !== section);
  }

  async createEditor(): Promise<void> {
    this.editorError.set('');
    this.editorSuccess.set('');
    try {
      const created = await this.adminUsers.createEditor({
        email: this.editorEmail.trim(),
        password: this.editorPassword,
        sections: this.editorSections,
      });
      this.editors.update((editors) =>
        [...editors, created].sort((a, b) => a.email.localeCompare(b.email)),
      );
      this.editorSectionsById.update((sectionsById) => ({
        ...sectionsById,
        [created.id]: [...created.sections],
      }));
      this.editorEmail = '';
      this.editorPassword = '';
      this.editorSections = [];
      this.editorSuccess.set('Editor criado e vinculado às editorias selecionadas.');
    } catch (error) {
      this.editorError.set(
        error instanceof HttpErrorResponse && error.status === 409
          ? 'Já existe uma conta com este e-mail.'
          : error instanceof HttpErrorResponse && error.status === 400
            ? 'Confira o e-mail, a senha (mínimo 12 caracteres) e selecione ao menos uma editoria.'
            : 'Não foi possível criar o editor.',
      );
    }
  }

  editorSectionsFor(editor: EditorAccount): string[] {
    return this.editorSectionsById()[editor.id] ?? editor.sections;
  }

  toggleAssignedSection(editor: EditorAccount, section: string, event: Event): void {
    const selected = (event.currentTarget as HTMLInputElement).checked;
    const sections = this.editorSectionsFor(editor);
    this.editorSectionsById.update((sectionsById) => ({
      ...sectionsById,
      [editor.id]: selected ? [...sections, section] : sections.filter((item) => item !== section),
    }));
  }

  async saveEditorSections(editor: EditorAccount): Promise<void> {
    const sections = this.editorSectionsFor(editor);
    if (!sections.length) {
      this.editorError.set('Todo editor precisa ter ao menos uma editoria.');
      return;
    }
    this.editorError.set('');
    this.editorSuccess.set('');
    try {
      const updated = await this.adminUsers.updateSections(editor.id, sections);
      this.editors.update((editors) =>
        editors.map((item) => (item.id === updated.id ? updated : item)),
      );
      this.editorSectionsById.update((sectionsById) => ({
        ...sectionsById,
        [updated.id]: [...updated.sections],
      }));
      this.editorSuccess.set(`Editorias de ${updated.email} atualizadas.`);
    } catch {
      this.editorError.set('Não foi possível atualizar as editorias do editor.');
    }
  }

  async toggleEditorActive(editor: EditorAccount): Promise<void> {
    this.editorError.set('');
    this.editorSuccess.set('');
    try {
      const result = await this.adminUsers.setActive(editor.id, !editor.is_active);
      this.editors.update((editors) =>
        editors.map((item) =>
          item.id === result.id ? { ...item, is_active: result.isActive } : item,
        ),
      );
      this.editorSuccess.set(
        result.isActive
          ? `A conta de ${editor.email} foi reativada.`
          : `A conta de ${editor.email} foi suspensa.`,
      );
    } catch {
      this.editorError.set('Não foi possível alterar o acesso deste editor.');
    }
  }

  formatReceivedAt(value: string): string {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(value));
  }

  async setSponsorshipActive(inquiry: SponsorshipInquiry, event: Event): Promise<void> {
    const isActive = (event.currentTarget as HTMLInputElement).checked;
    this.sponsorshipError.set('');
    this.sponsorshipUpdating.set(inquiry.id);
    try {
      const updated = await this.submissions.setSponsorshipActive(inquiry.id, isActive);
      this.sponsorshipInquiries.update((inquiries) =>
        inquiries.map((current) =>
          current.id === updated.id ? { ...current, is_active: updated.isActive } : current,
        ),
      );
    } catch (error) {
      this.sponsorshipError.set(
        error instanceof HttpErrorResponse && error.status === 400
          ? 'Esta solicitação precisa de uma foto ou logotipo antes de ser ativada.'
          : 'Não foi possível atualizar o status do patrocinador.',
      );
    } finally {
      this.sponsorshipUpdating.set(null);
    }
  }

  async togglePublished(story: Story): Promise<void> {
    this.saveError.set('');
    try {
      await this.store.togglePublished(story);
    } catch (error) {
      this.saveError.set(
        error instanceof HttpErrorResponse && error.status === 401
          ? 'Sua sessão expirou. Entre novamente.'
          : 'Não foi possível atualizar a matéria.',
      );
    }
  }

  async removeStory(story: Story): Promise<void> {
    if (!window.confirm(`Excluir “${story.headline}”?`)) {
      return;
    }

    this.saveError.set('');
    try {
      await this.store.remove(story.id);
    } catch (error) {
      this.saveError.set(
        error instanceof HttpErrorResponse && error.status === 401
          ? 'Sua sessão expirou. Entre novamente.'
          : 'Não foi possível excluir a matéria.',
      );
    }
  }

  async logout(): Promise<void> {
    this.saveError.set('');
    try {
      await this.auth.logout();
      await this.router.navigateByUrl('/admin/login');
    } catch {
      this.saveError.set('Não foi possível encerrar a sessão. Tente novamente.');
    }
  }
}
