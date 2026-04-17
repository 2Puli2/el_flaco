import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="login-page">
      <div class="login-card">
        <div class="login-card__header">
          <span class="login-card__logo">🌭</span>
          <h1>El Flaco</h1>
          <p class="text-muted">Panel de administración</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onLogin()" class="login-form">
          <div class="form-field">
            <label>Usuario</label>
            <input formControlName="username" type="text" placeholder="admin" autofocus />
          </div>
          <div class="form-field">
            <label>Contraseña</label>
            <input formControlName="password" type="password" placeholder="••••••••" />
          </div>

          @if (errorMsg()) {
            <p class="error-msg">⚠️ {{ errorMsg() }}</p>
          }

          <button type="submit" class="btn btn-primary btn--full"
            [disabled]="form.invalid || loading()">
            @if (loading()) { Entrando... } @else { Entrar al panel }
          </button>
        </form>

        <p class="login-card__hint text-muted">
          Demo: usuario <code>admin</code> / contraseña <code>elflacoAdmin2024</code>
        </p>
      </div>
    </div>
  `,
  styles: [
    `
      .login-page {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #1a1a1a 0%, #2c1810 100%);
        padding: 1.5rem;
      }

      .login-card {
        background: #fff;
        border-radius: var(--radius-xl);
        padding: 2.5rem;
        width: 100%;
        max-width: 380px;
        box-shadow: 0 25px 60px rgba(0,0,0,.35);

        &__header {
          text-align: center;
          margin-bottom: 2rem;
        }
        &__logo { font-size: 3rem; display: block; margin-bottom: .75rem; }
        h1 { font-size: 1.75rem; font-weight: 800; color: var(--color-primary); }

        &__hint {
          margin-top: 1.5rem;
          font-size: .8rem;
          text-align: center;
          code { background: #f3f4f6; padding: .15rem .35rem; border-radius: 4px; font-size: .8rem; }
        }
      }

      .login-form { display: flex; flex-direction: column; gap: 1rem; }

      .form-field {
        display: flex;
        flex-direction: column;
        gap: .375rem;

        label { font-size: .8125rem; font-weight: 600; color: var(--color-text-muted); }
        input {
          padding: .75rem 1rem;
          border: 1.5px solid var(--color-border);
          border-radius: var(--radius-md);
          font-size: .9375rem;
          &:focus { outline: none; border-color: var(--color-primary); }
        }
      }

      .error-msg { color: var(--color-error); font-size: .875rem; text-align: center; }
      .btn--full  { width: 100%; justify-content: center; padding: .875rem; margin-top: .5rem; }
    `,
  ],
})
export class AdminLoginComponent {
  private readonly auth   = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb     = inject(FormBuilder);

  readonly loading  = signal(false);
  readonly errorMsg = signal('');

  form = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  onLogin(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMsg.set('');

    const { username, password } = this.form.value;

    this.auth.login(username!, password!).subscribe({
      next: () => this.router.navigate(['/admin']),
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err.error?.error ?? 'Error al iniciar sesión');
      },
    });
  }
}
