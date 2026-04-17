import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../../environments/environment';
import { Order } from '../models/order.model';
import { AuthService } from './auth.service';
import { MenuCategory } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private socket: Socket | null = null;

  // Señal de pedidos para el panel admin (actualizada por WebSocket)
  readonly orders = signal<Order[]>([]);

  // ─── WebSocket ────────────────────────────────────────────────────────────

  connect(): void {
    if (this.socket?.connected) return;

    this.socket = io(environment.wsUrl, { transports: ['websocket', 'polling'] });

    this.socket.on('connect', () => {
      const token = this.auth.getToken();
      if (token) this.socket?.emit('admin:join', token);
    });

    this.socket.on('order:new', (order: Order) => {
      this.orders.update((list) => [order, ...list]);
      this.playBeep();
    });

    this.socket.on('order:updated', (updated: Order) => {
      this.orders.update((list) => list.map((o) => (o.id === updated.id ? updated : o)));
    });
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
  }

  // ─── API REST ─────────────────────────────────────────────────────────────

  getMenu(): Observable<MenuCategory[]> {
    return this.http.get<MenuCategory[]>(`${environment.apiUrl}/api/menu`);
  }

  getRestaurantStatus(): Observable<{ open: boolean }> {
    return this.http.get<{ open: boolean }>(`${environment.apiUrl}/api/status`);
  }

  fetchOrders(): Observable<Order[]> {
    return this.http
      .get<Order[]>(`${environment.apiUrl}/api/orders`, { headers: this.headers() })
      .pipe(tap((orders) => this.orders.set(orders)));
  }

  getAdminStatus(): Observable<{ restaurantOpen: boolean; stats: any }> {
    return this.http.get<{ restaurantOpen: boolean; stats: any }>(
      `${environment.apiUrl}/api/admin/status`,
      { headers: this.headers() },
    );
  }

  setRestaurantStatus(open: boolean): Observable<any> {
    return this.http.put(
      `${environment.apiUrl}/api/admin/status`,
      { open },
      { headers: this.headers() },
    );
  }

  acceptOrder(id: string, estimatedMinutes: number): Observable<any> {
    return this.http.put(
      `${environment.apiUrl}/api/orders/${id}/accept`,
      { estimatedMinutes },
      { headers: this.headers() },
    );
  }

  cancelOrder(id: string, reason?: string): Observable<any> {
    return this.http.put(
      `${environment.apiUrl}/api/orders/${id}/cancel`,
      { reason },
      { headers: this.headers() },
    );
  }

  updateOrder(id: string, data: Partial<Order>): Observable<any> {
    return this.http.put(
      `${environment.apiUrl}/api/orders/${id}`,
      data,
      { headers: this.headers() },
    );
  }

  /** Solo disponible en DEMO_MODE */
  simulateOrder(): Observable<any> {
    return this.http.post(`${environment.apiUrl}/webhook/demo/simulate-order`, {});
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  private headers(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken() ?? ''}` });
  }

  private playBeep(): void {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    } catch {
      // Sin audio en algunos navegadores
    }
  }
}
