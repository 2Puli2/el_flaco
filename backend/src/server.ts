import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { env } from './config/environment';
import { createWebhookRouter } from './routes/webhook';
import { createOrdersRouter } from './routes/orders';
import { createAdminRouter } from './routes/admin';
import { gloriaFoodService } from './services/gloria-food.service';
import { restaurantOpen } from './models/order.model';
import { authService } from './services/auth.service';

// ─── App & HTTP server ────────────────────────────────────────────────────────

const app = express();
const httpServer = createServer(app);

// ─── Socket.io (tiempo real para el panel admin) ──────────────────────────────

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: env.corsOrigin,
    methods: ['GET', 'POST'],
  },
});

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Rutas públicas ──────────────────────────────────────────────────────────

/** Health check */
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: '🌭 El Flaco API',
    version: '1.0.0',
    mode: env.demoMode ? 'DEMO' : 'PRODUCCIÓN',
    timestamp: new Date().toISOString(),
  });
});

/** Menú público (sin autenticación) */
app.get('/api/menu', async (_req, res) => {
  try {
    const menu = await gloriaFoodService.getMenu();
    res.json(menu);
  } catch {
    res.status(500).json({ error: 'Error al obtener el menú' });
  }
});

/** Estado del restaurante público */
app.get('/api/status', (_req, res) => {
  res.json({ open: restaurantOpen });
});

// ─── Rutas protegidas ─────────────────────────────────────────────────────────

app.use('/webhook', createWebhookRouter(io));
app.use('/api/orders', createOrdersRouter(io));
app.use('/api/admin', createAdminRouter(io));

// ─── WebSocket ────────────────────────────────────────────────────────────────

io.on('connection', (socket) => {
  console.log(`[WS] Cliente conectado: ${socket.id}`);

  /** El panel admin se une a la sala 'admin' para recibir eventos privilegiados */
  socket.on('admin:join', (token: string) => {
    const payload = authService.verifyToken(token);
    if (payload) {
      socket.join('admin');
      console.log(`[WS] 🔑 Admin autenticado vía WebSocket: ${socket.id}`);
    }
  });

  socket.on('disconnect', () => {
    console.log(`[WS] Cliente desconectado: ${socket.id}`);
  });
});

// ─── Arranque ─────────────────────────────────────────────────────────────────

httpServer.listen(env.port, () => {
  console.log(`
  ╔══════════════════════════════════════════╗
  ║     🌭  EL FLACO — BACKEND INICIADO      ║
  ╠══════════════════════════════════════════╣
  ║  Puerto :  ${env.port}                           ║
  ║  Modo   :  ${env.demoMode ? 'DEMO (sin APIs reales)   ' : 'PRODUCCIÓN              '} ║
  ║  CORS   :  ${env.corsOrigin.padEnd(32)}║
  ╠══════════════════════════════════════════╣
  ║  API    :  http://localhost:${env.port}/api       ║
  ║  Webhook:  http://localhost:${env.port}/webhook   ║
  ║  Health :  http://localhost:${env.port}/health    ║
  ╚══════════════════════════════════════════╝
  `);
});

export { app, io };
