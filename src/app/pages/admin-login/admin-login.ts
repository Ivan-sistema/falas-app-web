import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdminAuth } from '../../services/admin-auth';

@Component({
  selector: 'app-admin-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './admin-login.html',
  styleUrl: './admin-login.css',
})
export class AdminLoginPage implements OnInit {
  private readonly auth = inject(AdminAuth);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  email = '';
  password = '';
  errorMessage = '';
  submitting = false;

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.get('connection') === 'error') {
      this.errorMessage =
        'Não foi possível conectar ao servidor. Verifique se a API está iniciada.';
    }
  }

  async submit(): Promise<void> {
    this.errorMessage = '';
    this.submitting = true;
    try {
      await this.auth.login(this.email.trim(), this.password);
      await this.router.navigateByUrl(
        this.auth.admin()?.role === 'editor' ? '/editor' : '/admin',
      );
    } catch (error) {
      this.errorMessage =
        error instanceof HttpErrorResponse && error.status === 401
          ? 'E-mail ou senha inválidos.'
          : 'Não foi possível entrar. Verifique a conexão com o servidor.';
    } finally {
      this.submitting = false;
    }
  }
}
