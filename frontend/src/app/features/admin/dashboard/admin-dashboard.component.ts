import { Component, inject, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { OrderService } from '../../../core/services/order.service';
import { Order, ORDER_STATUS_LABELS, ORDER_STATUS_ICONS } from '../../../core/models/order.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="admin-layout">
      <!-- Sidebar ───────────────────────────────── -->
      <aside class="sidebar">
        <div class="sidebar__brand">
          <span>🌭</span> El Flaco Admin
        </div>
        <nav class="sidebar__nav">
          <a routerLink="/admin" class="sidebar__link sidebar__link--active">📊 Dashboard</a>
          <a routerLink="/admin/pedidos" class="sidebar__link">📋 Pedidos</a>
          <a routerLink="/admin/configuracion" class="sidebar__link">⚙️ Configuración</a>
          <a routerLink="/" class="sidebar__link">🌐 Ver web</a>
        </nav>
        <button class="sidebar__logout" (click)="auth.logout()">🚪 Cerrar sesión</button>
      </aside>

      <!-- Contenido principal ───────────────────── -->
      <main class="admin-main">
        <header class="admin-header">
          <h1>Dashboard</h1>
          <!-- Toggle apertura restaurante -->
          <div class="toggle-wrap">
            <span class="toggle-label">Restaurante:</span>
            <button class="toggle-btn"
              [class.toggle-btn--open]="restaurantOpen()"
              (click)="toggleRestaurant()">
              {{ restaurantOpen() ? '🟢 Abierto' : '🔴 Cerrado' }}
            </button>
          </div>
        </header>

        <!-- Stats ─────────────────────────────────── -->
        @if (stats()) {
          <div class="stats-grid">
            <div class="stat-card stat-card--warn">
              <span class="stat-card__val">{{ stats()!.pendingOrders }}</span>
              <span class="stat-card__label">⏳ Pendientes</span>
            </div>
            <div class="stat-card stat-card--info">
              <span class="stat-card__val">{{ stats()!.activeOrders }}</span>
              <span class="stat-card__label">👨‍🍳 En preparación</span>
            </div>
            <div class="stat-card">
              <span class="stat-card__val">{{ stats()!.todayOrdersCount }}</span>
              <span class="stat-card__label">📦 Pedidos hoy</span>
            </div>
            <div class="stat-card stat-card--success">
              <span class="stat-card__val">{{ stats()!.todayRevenue.toFixed(2) }}€</span>
              <span class="stat-card__label">💰 Ingresos hoy</span>
            </div>
          </div>
        }

        <!-- Últimos pedidos ─────────────────────── -->
        <section class="recent-orders">
          <div class="section-header">
            <h2>Pedidos recientes</h2>
            <div class="section-header__actions">
              <a routerLink="/admin/pedidos" class="btn btn-outline btn--sm">Ver todos</a>
              <button class="btn btn-accent btn--sm" (click)="simulateOrder()">
                🧪 Simular pedido
              </button>
            </div>
          </div>

          @if (recentOrders().length === 0) {
            <div class="empty-orders">
              <p>No hay pedidos recientes. Pulsa "Simular pedido" para probar el flujo.</p>
            </div>
          } @else {
            <div class="orders-list">
              @for (order of recentOrders(); track order.id) {
                <div class="order-row" [class]="'order-row--' + order.status">
                  <div class="order-row__id">#{{ order.id.substring(0,8).toUpperCase() }}</div>
                  <div class="order-row__customer">
                    <strong>{{ order.customer.name }}</strong>
                    <span class="text-muted">{{ order.type === 'delivery' ? '🚚 Delivery' : '🏪 Recogida' }}</span>
                  </div>
                  <div class="order-row__items text-muted">{{ order.items.length }} items</div>
                  <div class="order-row__total">{{ order.total.toFixed(2) }}€</div>
                  <div class="order-row__status">
                    <span class="badge badge--{{ order.status }}">
                      {{ icons[order.status] }} {{ labels[order.status] }}
                    </span>
                  </div>
                  <div class="order-row__actions">
                    @if (order.status === 'pending') {
                      <button class="action-btn action-btn--accept" (click)="accept(order)">✅ Aceptar</button>
                      <button class="action-btn action-btn--cancel" (click)="cancel(order)">❌ Cancelar</button>
                    }
                  </div>
                </div>
              }
            </div>
          }
        </section>
      </main>
    </div>
  `,
  styles: [
    `
      .admin-layout {
        display: grid;
        grid-template-columns: 240px 1fr;
        min-height: 100vh;
        @media (max-width: 900px) { grid-template-columns: 1fr; }
      }

      /* Sidebar */
      .sidebar {
        background: #1a1a1a;
        color: #ccc;
        display: flex;
        flex-direction: column;
        padding: 1.5rem 1rem;
        gap: .375rem;
        position: sticky;
        top: 0;
        height: 100vh;
        @media (max-width: 900px) { display: none; }

        &__brand {
          font-size: 1.0625rem;
          font-weight: 700;
          color: var(--color-accent);
          padding: .5rem .75rem 1.25rem;
        }
        &__nav { display: flex; flex-direction: column; gap: .25rem; flex: 1; }
        &__link {
          padding: .625rem .875rem;
          border-radius: var(--radius-md);
          color: #999;
          font-size: .875rem;
          text-decoration: none;
          transition: all .15s;
          &:hover { background: rgba(255,255,255,.07); color: #fff; text-decoration: none; }
          &--active { background: rgba(192,57,43,.2); color: var(--color-primary-light) !important; }
        }
        &__logout {
          background: none; border: none; color: #666;
          font-size: .875rem; cursor: pointer; text-align: left;
          padding: .625rem .875rem; border-radius: var(--radius-md);
          &:hover { background: rgba(255,255,255,.07); color: #fff; }
        }
      }

      /* Main */
      .admin-main { padding: 2rem; background: var(--color-bg); }

      .admin-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 2rem;
        flex-wrap: wrap;
        gap: 1rem;
        h1 { font-size: 1.75rem; font-weight: 800; }
      }

      .toggle-wrap { display: flex; align-items: center; gap: .75rem; }
      .toggle-label { font-size: .875rem; font-weight: 600; color: var(--color-text-muted); }
      .toggle-btn {
        padding: .5rem 1.25rem;
        border-radius: 999px;
        border: none;
        font-size: .875rem;
        font-weight: 700;
        cursor: pointer;
        background: #FEE2E2;
        color: #991B1B;
        transition: all .2s;
        &--open { background: #D1FAE5; color: #065F46; }
        &:hover { filter: brightness(.95); }
      }

      /* Stats */
      .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 1rem;
        margin-bottom: 2.5rem;
      }

      .stat-card {
        background: var(--color-surface);
        border-radius: var(--radius-lg);
        padding: 1.5rem;
        border: 1px solid var(--color-border);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: .375rem;

        &__val   { font-size: 2rem; font-weight: 800; }
        &__label { font-size: .8rem; color: var(--color-text-muted); font-weight: 600; }
        &--warn    &__val { color: var(--color-warning); }
        &--info    &__val { color: var(--color-info); }
        &--success &__val { color: var(--color-success); }
      }

      /* Section header */
      .section-header {
        display: flex; align-items: center; justify-content: space-between;
        margin-bottom: 1.25rem; flex-wrap: wrap; gap: .75rem;
        h2 { font-size: 1.125rem; font-weight: 700; }
        &__actions { display: flex; gap: .5rem; }
      }

      .empty-orders {
        background: var(--color-surface);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-lg);
        padding: 2.5rem;
        text-align: center;
        color: var(--color-text-muted);
      }

      /* Orders list */
      .orders-list { display: flex; flex-direction: column; gap: .75rem; }

      .order-row {
        background: var(--color-surface);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-lg);
        padding: 1rem 1.25rem;
        display: grid;
        grid-template-columns: 90px 1fr 60px 70px 120px auto;
        align-items: center;
        gap: 1rem;
        @media (max-width: 768px) { grid-template-columns: 1fr 1fr; }
        &--pending { border-left: 4px solid var(--color-warning); }
        &--accepted { border-left: 4px solid var(--color-info); }
        &--cancelled { opacity: .6; }

        &__id { font-family: monospace; font-weight: 700; font-size: .8rem; }
        &__customer { display: flex; flex-direction: column; gap: .15rem; }
        &__actions { display: flex; gap: .5rem; }
      }

      .btn--sm    { padding: .375rem .75rem; font-size: .8125rem; }
      .btn-accent { background: var(--color-accent); color: #fff; border: none;
                    &:hover { background: var(--color-accent-dark); } }

      .action-btn {
        padding: .3rem .75rem;
        border-radius: var(--radius-sm);
        border: none;
        font-size: .8rem;
        font-weight: 600;
        cursor: pointer;
        transition: opacity .15s;
        &:hover { opacity: .85; }
        &--accept { background: #D1FAE5; color: #065F46; }
        &--cancel { background: #FEE2E2; color: #991B1B; }
      }
    `,
  ],
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  readonly auth   = inject(AuthService);
  private readonly orderService = inject(OrderService);

  readonly labels = ORDER_STATUS_LABELS;
  readonly icons  = ORDER_STATUS_ICONS;

  readonly restaurantOpen = signal(true);
  readonly stats = signal<any>(null);

  readonly recentOrders = computed(() =>
    this.orderService.orders().slice(0, 10),
  );

  ngOnInit(): void {
    this.orderService.connect();
    this.loadStatus();
    this.orderService.fetchOrders().subscribe();
  }

  ngOnDestroy(): void {
    // Mantener WebSocket activo mientras se navega por el admin
  }

  private loadStatus(): void {
    this.orderService.getAdminStatus().subscribe({
      next: (data) => {
        this.restaurantOpen.set(data.restaurantOpen);
        this.stats.set(data.stats);
      },
    });
  }

  toggleRestaurant(): void {
    const next = !this.restaurantOpen();
    this.orderService.setRestaurantStatus(next).subscribe({
      next: () => { this.restaurantOpen.set(next); this.loadStatus(); },
    });
  }

  accept(order: Order): void {
    this.orderService.acceptOrder(order.id, 30).subscribe({
      next: () => this.loadStatus(),
    });
  }

  cancel(order: Order): void {
    const reason = prompt('Motivo de cancelación (opcional):') ?? '';
    this.orderService.cancelOrder(order.id, reason).subscribe({
      next: () => this.loadStatus(),
    });
  }

  simulateOrder(): void {
    this.orderService.simulateOrder().subscribe();
  }
}
