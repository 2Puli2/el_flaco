import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { OrderService } from '../../../core/services/order.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="navbar__inner container">
        <!-- Logo -->
        <a routerLink="/" class="navbar__brand">
          <span class="navbar__logo">🌭</span>
          <span class="navbar__name">El Flaco</span>
        </a>

        <!-- Navegación principal -->
        <ul class="navbar__links">
          <li>
            <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
              Inicio
            </a>
          </li>
          <li>
            <a routerLink="/menu" routerLinkActive="active">Carta</a>
          </li>
        </ul>

        <!-- Acciones derecha -->
        <div class="navbar__actions">
          <!-- Indicador restaurante abierto/cerrado -->
          @if (restaurantStatus !== null) {
            <span class="status-pill" [class.status-pill--open]="restaurantStatus">
              {{ restaurantStatus ? '🟢 Abierto' : '🔴 Cerrado' }}
            </span>
          }

          <!-- Botón carrito -->
          <a routerLink="/carrito" class="cart-btn">
            <span class="cart-btn__icon">🛒</span>
            @if (cart.count() > 0) {
              <span class="cart-btn__badge">{{ cart.count() }}</span>
            }
          </a>

          <!-- Admin link (solo si autenticado) -->
          @if (auth.isAuthenticated()) {
            <a routerLink="/admin" class="btn btn-outline btn--sm">Panel Admin</a>
          }
        </div>
      </div>
    </nav>
  `,
  styles: [
    `
      .navbar {
        position: sticky;
        top: 0;
        z-index: 100;
        background: #fff;
        border-bottom: 1px solid var(--color-border);
        box-shadow: var(--shadow-sm);
      }

      .navbar__inner {
        display: flex;
        align-items: center;
        gap: 2rem;
        height: 64px;
      }

      .navbar__brand {
        display: flex;
        align-items: center;
        gap: .5rem;
        text-decoration: none;
        flex-shrink: 0;
      }
      .navbar__logo { font-size: 1.75rem; }
      .navbar__name {
        font-size: 1.25rem;
        font-weight: 800;
        color: var(--color-primary);
        letter-spacing: -.5px;
      }

      .navbar__links {
        display: flex;
        list-style: none;
        gap: .25rem;
        flex: 1;

        a {
          padding: .375rem .875rem;
          border-radius: var(--radius-md);
          color: var(--color-text-muted);
          font-weight: 500;
          font-size: .9375rem;
          transition: all .15s;
          text-decoration: none;
          &:hover, &.active {
            color: var(--color-primary);
            background: rgba(192, 57, 43, .06);
          }
        }
      }

      .navbar__actions {
        display: flex;
        align-items: center;
        gap: .75rem;
      }

      .status-pill {
        font-size: .75rem;
        font-weight: 600;
        padding: .25rem .625rem;
        border-radius: 999px;
        background: #FEE2E2;
        color: #991B1B;
        &--open { background: #D1FAE5; color: #065F46; }
      }

      .cart-btn {
        position: relative;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--radius-md);
        text-decoration: none;
        font-size: 1.25rem;
        transition: background .15s;
        &:hover { background: var(--color-border); }
      }
      .cart-btn__badge {
        position: absolute;
        top: 2px;
        right: 2px;
        background: var(--color-primary);
        color: #fff;
        font-size: .65rem;
        font-weight: 700;
        width: 17px;
        height: 17px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .btn--sm { padding: .375rem .875rem; font-size: .875rem; }
    `,
  ],
})
export class NavbarComponent implements OnInit {
  readonly cart  = inject(CartService);
  readonly auth  = inject(AuthService);
  private readonly orders = inject(OrderService);

  restaurantStatus: boolean | null = null;

  ngOnInit(): void {
    this.orders.getRestaurantStatus().subscribe({
      next: (s: { open: boolean }) => (this.restaurantStatus = s.open),
      error: () => (this.restaurantStatus = null),
    });
  }
}
