import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http   = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly KEY    = 'ef-admin-token';

  readonly isAuthenticated = signal<boolean>(this.checkToken());

  // ─── Login / Logout ───────────────────────────────────────────────────────

  login(username: string, password: string): Observable<{ token: string }> {
    return this.http
      .post<{ token: string }>(`${environment.apiUrl}/api/admin/login`, { username, password })
      .pipe(
        tap((res) => {
          localStorage.setItem(this.KEY, res.token);
          this.isAuthenticated.set(true);
        }),
      );
  }

  logout(): void {
    localStorage.removeItem(this.KEY);
    this.isAuthenticated.set(false);
    this.router.navigate(['/admin/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.KEY);
  }

  // ─── Comprobación de validez del JWT ─────────────────────────────────────

  private checkToken(): boolean {
    const token = localStorage.getItem(this.KEY);
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]!));
      return (payload.exp as number) * 1000 > Date.now();
    } catch {
      return false;
    }
  }
}
