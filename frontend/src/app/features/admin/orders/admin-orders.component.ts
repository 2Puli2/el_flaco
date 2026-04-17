import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { OrderService } from '../../../core/services/order.service';
import { Order, OrderStatus, ORDER_STATUS_LABELS, ORDER_STATUS_ICONS } from '../../../core/models/order.model';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  template: `
    <div class="admin-layout">
      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="sidebar__brand">🌭 El Flaco Admin</div>
        <nav class="sidebar__nav">
          <a routerLink="/admin" class="sidebar__link">📊 Dashboard</a>
          <a routerLink="/admin/pedidos" class="sidebar__link sidebar__link--active">📋 Pedidos</a>
          <a routerLink="/admin/configuracion" class="sidebar__link">⚙️ Configuración</a>
          <a routerLink="/" class="sidebar__link">🌐 Ver web</a>
        </nav>
        <button class="sidebar__logout" (click)="auth.logout()">🚪 Cerrar sesión</button>
      </aside>

      <main class="admin-main">
        <header class="admin-header">
          <h1>📋 Gestión de Pedidos</h1>
          <div class="header-actions">
            <button class="btn btn-accent btn--sm" (click)="simulateOrder()">🧪 Simular pedido</button>
          </div>
        </header>

        <!-- Filtros -->
        <div class="filters">
          <button class="filter-btn" [class.active]="filterStatus() === null" (click)="filterStatus.set(null)">
            Todos ({{ orders().length }})
          </button>
          @for (s of statuses; track s) {
            <button class="filter-btn" [class.active]="filterStatus() === s" (click)="filterStatus.set(s)">
              {{ icons[s] }} {{ labels[s] }}
              ({{ countByStatus(s) }})
            </button>
          }
        </div>

        <!-- Lista de pedidos -->
        <div class="orders-board">
          @for (order of filteredOrders(); track order.id) {
            <div class="order-card" [class]="'order-card--' + order.status">
              <!-- Header del pedido -->
              <div class="order-card__head">
                <div>
                  <span class="order-card__id">#{{ order.id.substring(0,8).toUpperCase() }}</span>
                  <span class="badge badge--{{ order.status }}">
                    {{ icons[order.status] }} {{ labels[order.status] }}
                  </span>
                  @if (order.tpvPrinted) { <span class="tpv-badge">🖨️ TPV</span> }
                </div>
                <span class="order-card__time text-muted">
                  {{ formatDate(order.createdAt) }}
                </span>
              </div>

              <!-- Datos del cliente -->
              <div class="order-card__customer">
                <p><strong>{{ order.customer.name }}</strong> · {{ order.customer.phone }}</p>
                @if (order.type === 'delivery') {
                  <p class="text-muted">🚚 {{ order.customer.address }}, {{ order.customer.city }}</p>
                } @else {
                  <p class="text-muted">🏪 Recogida en local</p>
                }
              </div>

              <!-- Items -->
              <div class="order-card__items">
                @for (item of order.items; track item.id) {
                  <div class="order-item">
                    <span>{{ item.quantity }}× {{ item.name }}</span>
                    <span>{{ (item.price * item.quantity).toFixed(2) }}€</span>
                  </div>
                }
              </div>

              <!-- Total -->
              <div class="order-card__total">
                <span class="text-muted">Total</span>
                <strong>{{ order.total.toFixed(2) }}€
                  <span class="payment-badge">
                    {{ order.paymentMethod === 'card' ? '💳 VISA' : '💵 Efectivo' }}
                  </span>
                </strong>
              </div>

              <!-- Acciones -->
              <div class="order-card__actions">
                @if (order.status === 'pending') {
                  <button class="action-btn action-btn--accept" (click)="acceptOrder(order)">
                    ✅ Aceptar
                  </button>
                  <button class="action-btn action-btn--cancel" (click)="cancelOrder(order)">
                    ❌ Cancelar
                  </button>
                }
                @if (order.status === 'accepted') {
                  <button class="action-btn action-btn--status" (click)="updateStatus(order, 'preparing')">
                    👨‍🍳 Preparando
                  </button>
                }
                @if (order.status === 'preparing') {
                  <button class="action-btn action-btn--status" (click)="updateStatus(order, 'ready')">
                    📦 Listo
                  </button>
                }
                @if (order.status === 'ready' && order.type === 'delivery') {
                  <button class="action-btn action-btn--status" (click)="updateStatus(order, 'out_delivery')">
                    🚚 En camino
                  </button>
                }
                @if (['ready', 'out_delivery'].includes(order.status)) {
                  <button class="action-btn action-btn--success" (click)="updateStatus(order, 'delivered')">
                    🎉 Entregado
                  </button>
                }

                <!-- Editar tiempo estimado -->
                @if (['accepted', 'preparing'].includes(order.status)) {
                  <input type="number" class="time-input" placeholder="Min" min="5" max="120"
                    [value]="order.estimatedTime ?? 30"
                    (change)="updateTime(order, $event)" />
                }
              </div>

              @if (order.customer.notes) {
                <div class="order-card__notes">
                  📝 {{ order.customer.notes }}
                </div>
              }
            </div>
          }

          @if (filteredOrders().length === 0) {
            <div class="empty-state">
              <p>No hay pedidos con este estado.</p>
            </div>
          }
        </div>
      </main>
    </div>
  `,
  styles: [
    `
      .admin-layout { display: grid; grid-template-columns: 240px 1fr; min-height: 100vh; }
      .sidebar {
        background: #1a1a1a; color: #ccc;
        display: flex; flex-direction: column;
        padding: 1.5rem 1rem; gap: .375rem;
        position: sticky; top: 0; height: 100vh;
        @media (max-width: 900px) { display: none; }

        &__brand { font-size: 1rem; font-weight: 700; color: var(--color-accent); padding: .5rem .75rem 1.25rem; }
        &__nav { display: flex; flex-direction: column; gap: .25rem; flex: 1; }
        &__link {
          padding: .625rem .875rem; border-radius: var(--radius-md);
          color: #999; font-size: .875rem; text-decoration: none; transition: all .15s;
          &:hover { background: rgba(255,255,255,.07); color: #fff; text-decoration: none; }
          &--active { background: rgba(192,57,43,.2); color: var(--color-primary-light) !important; }
        }
        &__logout { background: none; border: none; color: #666; font-size: .875rem; cursor: pointer; text-align: left; padding: .625rem .875rem; &:hover { color: #fff; } }
      }

      .admin-main { padding: 2rem; background: var(--color-bg); }
      .admin-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;
        h1 { font-size: 1.75rem; font-weight: 800; } }
      .header-actions { display: flex; gap: .5rem; }
      .btn-accent { background: var(--color-accent); color: #fff; border: none; &:hover { background: var(--color-accent-dark); } }
      .btn--sm { padding: .375rem .75rem; font-size: .8125rem; }

      /* Filters */
      .filters { display: flex; gap: .5rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
      .filter-btn {
        padding: .375rem .875rem; border-radius: 999px;
        border: 1.5px solid var(--color-border); background: var(--color-surface);
        font-size: .8125rem; font-weight: 600; cursor: pointer;
        transition: all .15s;
        &.active { border-color: var(--color-primary); background: rgba(192,57,43,.06); color: var(--color-primary); }
        &:hover:not(.active) { border-color: #aaa; }
      }

      /* Orders board */
      .orders-board { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 1.25rem; }

      .order-card {
        background: var(--color-surface);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-lg);
        overflow: hidden;
        &--pending  { border-top: 3px solid var(--color-warning); }
        &--accepted { border-top: 3px solid var(--color-info); }
        &--preparing{ border-top: 3px solid #8B5CF6; }
        &--ready    { border-top: 3px solid var(--color-success); }
        &--out_delivery { border-top: 3px solid #6366F1; }
        &--delivered{ border-top: 3px solid #22C55E; opacity: .75; }
        &--cancelled{ border-top: 3px solid var(--color-error); opacity: .6; }

        &__head {
          display: flex; justify-content: space-between; align-items: flex-start;
          padding: 1rem 1.25rem .75rem;
          gap: .5rem;
          > div { display: flex; align-items: center; gap: .5rem; flex-wrap: wrap; }
        }
        &__id { font-family: monospace; font-weight: 700; font-size: .8rem; }
        &__time { font-size: .75rem; white-space: nowrap; }
        &__customer { padding: 0 1.25rem .75rem; border-bottom: 1px solid var(--color-border);
          p { font-size: .875rem; margin-bottom: .2rem; } }
        &__items { padding: .75rem 1.25rem; border-bottom: 1px solid var(--color-border); }
        &__total { padding: .625rem 1.25rem; display: flex; justify-content: space-between; align-items: center;
          font-size: .875rem; border-bottom: 1px solid var(--color-border); }
        &__actions { padding: .75rem 1.25rem; display: flex; gap: .5rem; flex-wrap: wrap; align-items: center; }
        &__notes { padding: .5rem 1.25rem 1rem; font-size: .8rem; color: var(--color-text-muted); background: #FFFBEB; }
      }

      .order-item { display: flex; justify-content: space-between; font-size: .8125rem; color: var(--color-text-muted); padding: .2rem 0; }

      .tpv-badge { background: #DBEAFE; color: #1E40AF; font-size: .7rem; padding: .2rem .5rem; border-radius: 999px; font-weight: 600; }
      .payment-badge { font-size: .7rem; color: var(--color-text-muted); margin-left: .5rem; }

      .action-btn {
        padding: .35rem .75rem; border-radius: var(--radius-sm); border: none;
        font-size: .8rem; font-weight: 600; cursor: pointer; transition: opacity .15s;
        &:hover { opacity: .85; }
        &--accept  { background: #D1FAE5; color: #065F46; }
        &--cancel  { background: #FEE2E2; color: #991B1B; }
        &--status  { background: #EDE9FE; color: #5B21B6; }
        &--success { background: #D1FAE5; color: #14532D; }
      }

      .time-input {
        width: 60px; padding: .3rem .5rem; border: 1px solid var(--color-border);
        border-radius: var(--radius-sm); font-size: .8rem;
      }

      .empty-state { grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--color-text-muted); }
    `,
  ],
})
export class AdminOrdersComponent implements OnInit {
  readonly auth         = inject(AuthService);
  private readonly orderService = inject(OrderService);
  private readonly fb   = inject(FormBuilder);

  readonly labels = ORDER_STATUS_LABELS;
  readonly icons  = ORDER_STATUS_ICONS;

  readonly statuses: OrderStatus[] = ['pending', 'accepted', 'preparing', 'ready', 'out_delivery', 'delivered', 'cancelled'];
  readonly filterStatus = signal<OrderStatus | null>(null);

  readonly orders = this.orderService.orders;
  readonly filteredOrders = () => {
    const status = this.filterStatus();
    return status ? this.orders().filter((o) => o.status === status) : this.orders();
  };

  ngOnInit(): void {
    this.orderService.connect();
    this.orderService.fetchOrders().subscribe();
  }

  countByStatus(status: OrderStatus): number {
    return this.orders().filter((o) => o.status === status).length;
  }

  acceptOrder(order: Order): void {
    const min = parseInt(prompt('Tiempo estimado (minutos):', '30') ?? '30', 10);
    this.orderService.acceptOrder(order.id, min).subscribe();
  }

  cancelOrder(order: Order): void {
    const reason = prompt('Motivo de cancelación (opcional):') ?? '';
    this.orderService.cancelOrder(order.id, reason).subscribe();
  }

  updateStatus(order: Order, status: OrderStatus): void {
    this.orderService.updateOrder(order.id, { status }).subscribe();
  }

  updateTime(order: Order, event: Event): void {
    const val = parseInt((event.target as HTMLInputElement).value, 10);
    if (!isNaN(val)) {
      this.orderService.updateOrder(order.id, { estimatedTime: val }).subscribe();
    }
  }

  simulateOrder(): void {
    this.orderService.simulateOrder().subscribe();
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  }
}
