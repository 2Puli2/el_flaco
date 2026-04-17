import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { OrderService } from '../../../core/services/order.service';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="admin-layout">
      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="sidebar__brand">🌭 El Flaco Admin</div>
        <nav class="sidebar__nav">
          <a routerLink="/admin" class="sidebar__link">📊 Dashboard</a>
          <a routerLink="/admin/pedidos" class="sidebar__link">📋 Pedidos</a>
          <a routerLink="/admin/configuracion" class="sidebar__link sidebar__link--active">⚙️ Configuración</a>
          <a routerLink="/" class="sidebar__link">🌐 Ver web</a>
        </nav>
        <button class="sidebar__logout" (click)="auth.logout()">🚪 Cerrar sesión</button>
      </aside>

      <main class="admin-main">
        <header class="admin-header">
          <h1>⚙️ Configuración</h1>
        </header>

        <!-- Estado del restaurante -->
        <section class="settings-section">
          <h2>Estado del restaurante</h2>
          <p class="text-muted">Activa o desactiva la recepción de pedidos online.</p>
          <div class="status-control">
            <div class="status-indicator" [class.status-indicator--open]="restaurantOpen()">
              <span class="status-indicator__dot"></span>
              <strong>{{ restaurantOpen() ? 'Abierto — aceptando pedidos' : 'Cerrado — no se aceptan pedidos' }}</strong>
            </div>
            <button class="toggle-btn" [class.toggle-btn--open]="restaurantOpen()" (click)="toggleRestaurant()">
              {{ restaurantOpen() ? 'Cerrar restaurante' : 'Abrir restaurante' }}
            </button>
          </div>
        </section>

        <!-- Integración GloriaFood -->
        <section class="settings-section">
          <h2>🍕 Integración GloriaFood</h2>
          <p class="text-muted">
            Gestiona tu cuenta de GloriaFood para configurar pagos, menú y entregas.
          </p>
          <div class="integration-card">
            <div class="integration-card__info">
              <span class="integration-card__logo">GloriaFood</span>
              <p>Plataforma de pedidos online con pasarela de pago Visa/Mastercard integrada.</p>
            </div>
            <a href="https://pos.gloriaFood.com" target="_blank" class="btn btn-outline btn--sm">
              Abrir panel GloriaFood →
            </a>
          </div>

          <div class="info-box info-box--blue">
            <h3>Configuración de webhook</h3>
            <p>En tu dashboard de GloriaFood, configura la URL de webhook a:</p>
            <code class="webhook-url">https://TU_DOMINIO/webhook/gloria-food</code>
            <p style="margin-top:.5rem">El backend validará automáticamente la firma HMAC-SHA256.</p>
          </div>
        </section>

        <!-- Integración Oracle Simphony GI (TPV) -->
        <section class="settings-section">
          <h2>🖨️ Integración TPV (Oracle Simphony GI)</h2>
          <p class="text-muted">
            Configuración para enviar pedidos al TPV físico para impresión automática.
          </p>

          <div class="info-box">
            <h3>Parámetros del servidor Simphony</h3>
            <p>Edita el archivo <code>.env</code> del backend con estos valores:</p>
            <div class="env-table">
              <div class="env-row"><code>SIMPHONY_BASE_URL</code><span>URL de tu servidor Oracle Simphony</span></div>
              <div class="env-row"><code>SIMPHONY_USERNAME</code><span>Usuario del sistema Simphony</span></div>
              <div class="env-row"><code>SIMPHONY_PASSWORD</code><span>Contraseña del sistema Simphony</span></div>
              <div class="env-row"><code>SIMPHONY_LOCATION_ID</code><span>ID de la ubicación (local) en Simphony</span></div>
              <div class="env-row"><code>SIMPHONY_REVENUE_CENTER_ID</code><span>ID del centro de ingresos</span></div>
            </div>
            <a href="https://docs.oracle.com/en/industries/food-beverage/simphony/simgi/" target="_blank" class="btn btn-outline btn--sm" style="margin-top:1rem">
              Ver documentación Simphony GI →
            </a>
          </div>

          <div class="info-box info-box--green">
            <h3>Modo demo activo</h3>
            <p>
              Con <code>DEMO_MODE=true</code>, el sistema simula el envío al TPV e imprime el ticket
              en la consola del backend. Para activar la integración real, cambia a
              <code>DEMO_MODE=false</code> y configura las variables de Simphony.
            </p>
          </div>
        </section>

        <!-- Datos del restaurante -->
        <section class="settings-section">
          <h2>📍 Datos del restaurante (demo)</h2>
          <div class="data-grid">
            <div class="data-field">
              <label>Nombre</label>
              <p>El Flaco</p>
            </div>
            <div class="data-field">
              <label>Dirección</label>
              <p>Calle Mayor 42, 28001 Madrid</p>
            </div>
            <div class="data-field">
              <label>Teléfono</label>
              <p>+34 91 234 56 78</p>
            </div>
            <div class="data-field">
              <label>Email</label>
              <p>info&#64;elflacomadrid.com</p>
            </div>
            <div class="data-field">
              <label>Horario L-V</label>
              <p>12:00 – 22:00</p>
            </div>
            <div class="data-field">
              <label>Horario S-D</label>
              <p>12:00 – 23:00</p>
            </div>
          </div>
          <p class="text-muted" style="margin-top:1rem; font-size:.8rem;">
            * En producción, estos datos se gestionarán desde el panel de GloriaFood.
          </p>
        </section>
      </main>
    </div>
  `,
  styles: [
    `
      .admin-layout { display: grid; grid-template-columns: 240px 1fr; min-height: 100vh; }
      .sidebar {
        background: #1a1a1a; color: #ccc;
        display: flex; flex-direction: column; padding: 1.5rem 1rem; gap: .375rem;
        position: sticky; top: 0; height: 100vh;
        @media (max-width: 900px) { display: none; }
        &__brand { font-size: 1rem; font-weight: 700; color: var(--color-accent); padding: .5rem .75rem 1.25rem; }
        &__nav { display: flex; flex-direction: column; gap: .25rem; flex: 1; }
        &__link {
          padding: .625rem .875rem; border-radius: var(--radius-md); color: #999;
          font-size: .875rem; text-decoration: none; transition: all .15s;
          &:hover { background: rgba(255,255,255,.07); color: #fff; text-decoration: none; }
          &--active { background: rgba(192,57,43,.2); color: var(--color-primary-light) !important; }
        }
        &__logout { background: none; border: none; color: #666; font-size: .875rem; cursor: pointer; text-align: left; padding: .625rem .875rem; &:hover { color: #fff; } }
      }

      .admin-main { padding: 2rem; background: var(--color-bg); }
      .admin-header { margin-bottom: 2rem; h1 { font-size: 1.75rem; font-weight: 800; } }

      .settings-section {
        background: var(--color-surface);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-lg);
        padding: 1.75rem;
        margin-bottom: 1.5rem;
        h2 { font-size: 1.0625rem; font-weight: 700; margin-bottom: .375rem; }
        > .text-muted { margin-bottom: 1.25rem; }
      }

      .status-control { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; }
      .status-indicator {
        display: flex; align-items: center; gap: .75rem; font-size: .9375rem;
        &__dot { width: 12px; height: 12px; border-radius: 50%; background: #EF4444; flex-shrink: 0; animation: pulse 2s infinite; }
        &--open &__dot { background: #22C55E; }
      }

      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: .5; }
      }

      .toggle-btn {
        padding: .5rem 1.25rem; border-radius: 999px; border: 2px solid var(--color-error);
        background: #FEE2E2; color: #991B1B; font-size: .875rem; font-weight: 700; cursor: pointer;
        transition: all .2s;
        &--open { border-color: var(--color-success); background: #D1FAE5; color: #065F46; }
      }

      .integration-card {
        display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;
        border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1rem;
        margin-bottom: 1rem;
        &__logo { font-size: 1.125rem; font-weight: 800; color: var(--color-primary); display: block; margin-bottom: .375rem; }
        p { font-size: .875rem; color: var(--color-text-muted); }
      }

      .info-box {
        border-radius: var(--radius-md); padding: 1.25rem;
        background: #F8FAFC; border: 1px solid #E2E8F0; margin-bottom: .75rem;
        h3 { font-size: .875rem; font-weight: 700; margin-bottom: .5rem; }
        p  { font-size: .8125rem; color: var(--color-text-muted); margin-bottom: .25rem; }
        &--blue  { background: #EFF6FF; border-color: #BFDBFE; }
        &--green { background: #F0FDF4; border-color: #BBF7D0; h3 { color: #166534; } p { color: #166534; } }
      }

      .webhook-url {
        display: block; background: #1a1a1a; color: #4ADE80;
        padding: .625rem 1rem; border-radius: var(--radius-md);
        font-size: .8rem; margin: .5rem 0; word-break: break-all;
      }

      .env-table { border: 1px solid var(--color-border); border-radius: var(--radius-sm); overflow: hidden; margin-top: .75rem; }
      .env-row {
        display: grid; grid-template-columns: auto 1fr; gap: 1rem; padding: .625rem .875rem;
        font-size: .8125rem; border-bottom: 1px solid var(--color-border);
        &:last-child { border-bottom: none; }
        code { font-family: monospace; color: var(--color-primary); }
        span { color: var(--color-text-muted); }
      }

      .data-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem; }
      .data-field {
        label { font-size: .75rem; font-weight: 700; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: .05em; display: block; margin-bottom: .25rem; }
        p { font-size: .9375rem; }
      }

      .btn--sm { padding: .375rem .875rem; font-size: .8125rem; }
    `,
  ],
})
export class AdminSettingsComponent implements OnInit {
  readonly auth         = inject(AuthService);
  private readonly orderService = inject(OrderService);

  readonly restaurantOpen = signal(true);

  ngOnInit(): void {
    this.orderService.getAdminStatus().subscribe({
      next: (data) => this.restaurantOpen.set(data.restaurantOpen),
    });
  }

  toggleRestaurant(): void {
    const next = !this.restaurantOpen();
    this.orderService.setRestaurantStatus(next).subscribe({
      next: () => this.restaurantOpen.set(next),
    });
  }
}
