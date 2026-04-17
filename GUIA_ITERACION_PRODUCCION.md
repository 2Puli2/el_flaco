# 🚀 Guía de Producción - El Flaco

**Objetivo:** Roadmap detallado desde demo a producción en vivo con base de datos real y tareas en GloriaFood.

---

## Fase 1: Preparación (Semana 1)

### 1.1 Crear repositorio Git

```bash
cd c:\PROYECTOS-PERSONALES\FLACO\el-flaco

# Inicializar Git (si no lo hiciste)
git init
git add .
git commit -m "Initial commit: El Flaco demo app"

# Crear repositorio en GitHub
# Ir a https://github.com/new
# Crear "flaco-web" privado
# Luego:

git remote add origin https://github.com/TU_USER/flaco-web.git
git branch -M main
git push -u origin main
```

### 1.2 Configurar secrets seguros

Genera secretos nuevos:

```powershell
# En PowerShell
function New-Secret {
    -join ((0..31) | ForEach-Object { '{0:x}' -f (Get-Random -Minimum 0 -Maximum 16) })
}

$jwt_secret = New-Secret
$admin_pass = -join ((0..19) | ForEach-Object { (65..90) + (97..122) + (48..57) | Get-Random | [char] })

Write-Host "JWT_SECRET: $jwt_secret"
Write-Host "ADMIN_PASSWORD: $admin_pass"
```

Copia estos valores a `backend/.env`:

```env
# NUNCA commits esto a Git (ya está en .gitignore)
DEMO_MODE=false
JWT_SECRET=a7f3e8c2b1d9f4a6c5e2b7d8f9a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f
ADMIN_USERNAME=admin
ADMIN_PASSWORD=XxYyZz1234!@#$%^&*
```

### 1.3 Elegir proveedor de hosting

| Proveedor | Coste | Escalabilidad | Ease |
|-----------|-------|---------------|------|
| **Heroku** | 5€-50€/mes | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **AWS** | 10€-100€/mes | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| **DigitalOcean** | 5€-20€/mes | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Railway** | Pay-as-you-go | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Azure** | 10€-50€/mes | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| **Hostinger** | 3€-20€/mes | ⭐⭐ | ⭐⭐⭐ |

**Recomendación para El Flaco:** **Railway** o **DigitalOcean App Platform** (simpleza + precio)

### 1.4 Si quieres usar Hostinger

**Sí puedes usar Hostinger, pero subir solo `frontend/dist` NO deja todo operativo.**

Tu proyecto tiene dos piezas distintas:

1. **Frontend Angular** → sí, esto sale de `frontend/dist` y se puede subir como web estática.
2. **Backend Node.js** → también lo necesitas en producción para:
  - `/api/*`
  - `/webhook/gloria-food`
  - autenticación admin
  - WebSockets en tiempo real
  - integración con TPV

### Ruta mínima viable con Hostinger

**Opción A: Hostinger solo para frontend + backend aparte**
- Subes `frontend/dist` a Hostinger.
- Despliegas el backend en Railway / Render / VPS.
- Configuras el frontend para apuntar al dominio público del backend.
- Configuras GloriaFood para enviar el webhook al backend público.

**Opción B: Hostinger VPS para todo**
- Frontend Angular servido por Nginx/Apache.
- Backend Node.js corriendo como proceso (`pm2`, Docker o systemd).
- SSL activo.
- Base de datos MySQL o PostgreSQL accesible.

**Opción C: Hostinger compartido + Node externo**
- Válido si tu plan de Hostinger no soporta bien Node/WebSockets.
- Es la solución más práctica si quieres lanzar rápido.

### Checklist real de “¿ya está operativa?”

Tu idea va bien, pero además de GloriaFood + TPV + subir `dist`, te falta confirmar esto:

- menú y horarios configurados en GloriaFood
- webhook de GloriaFood apuntando a tu backend público
- backend desplegado y accesible por HTTPS
- variables `.env` reales en backend
- CORS configurado para el dominio final
- dominio y SSL funcionando
- prueba real de pedido → pago → webhook → panel admin → TPV

Si una de esas piezas falta, la web **no** está realmente operativa aunque el frontend cargue.

---

## Fase 2: Base de Datos (Semana 2)

### 2.0 ¿Necesito base de datos ya?

**Para demo:** no estrictamente; puedes seguir con almacenamiento en memoria.

**Para producción:** sí, muy recomendable.

Necesitas base de datos si quieres:
- no perder pedidos al reiniciar el servidor
- histórico de pedidos
- auditoría
- reintentos de TPV
- panel admin consistente
- trazabilidad de pagos y estados

**Conclusión:** si vas a abrir pedidos reales, mete base de datos.

### 2.1 Instalar PostgreSQL

```bash
# Opción A: Local (para desarrollo)
# Descargar: https://www.postgresql.org/download/

# Opción B: Cloud (recomendado)
# AWS RDS, Railway, DigitalOcean Managed Database

# Crear base de datos
CREATE DATABASE flaco_db;
CREATE USER flaco_user WITH PASSWORD 'contraseña_super_segura';
GRANT ALL PRIVILEGES ON DATABASE flaco_db TO flaco_user;
```

### 2.2 Crear tablas

```sql
-- backend/migrations/001_initial_schema.sql

-- Tabla de órdenes
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gloria_food_order_id VARCHAR(255),
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    type VARCHAR(50) NOT NULL,
    
    -- Cliente
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    customer_address VARCHAR(500),
    customer_city VARCHAR(100),
    customer_postal_code VARCHAR(10),
    customer_notes TEXT,
    
    -- Financiero
    subtotal DECIMAL(10,2),
    delivery_fee DECIMAL(10,2),
    tax DECIMAL(10,2),
    total DECIMAL(10,2),
    payment_method VARCHAR(50),
    payment_status VARCHAR(50) DEFAULT 'pending',
    
    -- Operacional
    estimated_time INTEGER,
    tpv_printed BOOLEAN DEFAULT false,
    check_id VARCHAR(255),
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de ítems del pedido
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id VARCHAR(255),
    product_name VARCHAR(255),
    quantity INTEGER,
    price DECIMAL(10,2),
    notes VARCHAR(500),
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de auditoría (logs)
CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    timestamp TIMESTAMP DEFAULT NOW(),
    action VARCHAR(100),
    entity_type VARCHAR(100),
    entity_id UUID,
    user_id VARCHAR(255),
    ip_address INET,
    details JSONB,
    
    INDEX idx_timestamp (timestamp),
    INDEX idx_action (action)
);

-- Índices para velocidad
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at DESC);
CREATE INDEX idx_orders_customer_email ON orders(customer_email);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
```

### 2.3 Conectar backend a PostgreSQL

```bash
cd backend
npm install pg typeorm
```

Crear `backend/src/db/connection.ts`:

```typescript
import { createPool } from 'pg';
import { env } from '../config/environment';

const pool = createPool({
  user: env.db.user,
  password: env.db.password,
  host: env.db.host,
  port: env.db.port,
  database: env.db.database,
  ssl: env.db.ssl ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

export default pool;
```

Actualizar `backend/src/config/environment.ts`:

```typescript
export const env = {
  // ... otros configs
  
  db: {
    user: process.env['DB_USER'] ?? 'flaco_user',
    password: process.env['DB_PASSWORD'] ?? '',
    host: process.env['DB_HOST'] ?? 'localhost',
    port: parseInt(process.env['DB_PORT'] ?? '5432', 10),
    database: process.env['DB_NAME'] ?? 'flaco_db',
    ssl: process.env['DB_SSL'] === 'true',
  },
};
```

### 2.4 Actualizar modelo Order para usar BD

```typescript
// backend/src/models/order.model.ts
import pool from '../db/connection';

export async function saveOrder(order: Order): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Insertar orden
    await client.query(
      `INSERT INTO orders (
        id, gloria_food_order_id, status, type, customer_name, customer_email,
        customer_phone, customer_address, customer_city, customer_postal_code,
        customer_notes, subtotal, delivery_fee, tax, total, payment_method,
        payment_status, estimated_time, tpv_printed
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)`,
      [
        order.id, order.gloriaFoodOrderId, order.status, order.type,
        order.customer.name, order.customer.email, order.customer.phone,
        order.customer.address, order.customer.city, order.customer.postalCode,
        order.customer.notes, order.subtotal, order.deliveryFee, order.tax,
        order.total, order.paymentMethod, order.paymentStatus, 
        order.estimatedTime, order.tpvPrinted,
      ]
    );
    
    // Insertar items
    for (const item of order.items) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, quantity, price, notes)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [order.id, item.id, item.name, item.quantity, item.price, item.notes]
      );
    }
    
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function getOrder(orderId: string): Promise<Order | null> {
  const result = await pool.query(
    'SELECT * FROM orders WHERE id = $1',
    [orderId]
  );
  return result.rows[0] || null;
}

export async function getAllOrders(): Promise<Order[]> {
  const result = await pool.query(
    'SELECT * FROM orders ORDER BY created_at DESC'
  );
  return result.rows;
}
```

### 2.5 Alternativa: usar MySQL de Hostinger

**Sí, puedes usar MySQL de Hostinger.** No es obligatorio usar PostgreSQL.

Pero hay una diferencia importante:

- esta guía usa **PostgreSQL** en los ejemplos
- si eliges **MySQL**, tendrás que adaptar la capa de acceso a datos del backend

### Cuándo te conviene MySQL de Hostinger

- ya tienes hosting y base de datos incluidos
- quieres centralizar todo en el mismo proveedor
- prefieres simplificar costes al principio

### Qué cambia técnicamente

En vez de `pg`, usarías algo como:

```bash
cd backend
npm install mysql2
```

Y las variables serían del estilo:

```env
DB_CLIENT=mysql
DB_HOST=tu-host-mysql-hostinger
DB_PORT=3306
DB_NAME=flaco_db
DB_USER=tu_usuario
DB_PASSWORD=tu_password
DB_SSL=true
```

### Recomendación práctica

Si quieres **salir rápido a producción**, puedes hacer esto:

1. **Frontend** en Hostinger
2. **Backend Node** en Railway o VPS
3. **MySQL de Hostinger** como base de datos

Es una combinación perfectamente válida.

Si quieres, más adelante se puede migrar a PostgreSQL sin rehacer toda la aplicación.

### 2.5 Actualizar rutas para usar BD

```typescript
// backend/src/routes/orders.ts
import { saveOrder, getOrder, getAllOrders } from '../models/order.model';

router.get('/', async (_req: Request, res: Response) => {
  try {
    const orders = await getAllOrders();
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const order = await getOrder(req.params['id']!);
    if (!order) {
      res.status(404).json({ error: 'Orden no encontrada' });
      return;
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const newOrder: Order = {
      id: generateId(),
      status: 'pending',
      type: req.body.type,
      customer: req.body.customer,
      items: req.body.items,
      subtotal: req.body.subtotal,
      deliveryFee: req.body.deliveryFee,
      total: req.body.total,
      paymentMethod: req.body.paymentMethod,
      paymentStatus: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
      tpvPrinted: false,
    };
    
    // Guardar en BD
    await saveOrder(newOrder);
    
    res.status(201).json(newOrder);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

---

## Fase 3: Certificado SSL (Semana 2-3)

### 3.1 Obtener dominio

```
1. Ir a Namecheap / Google Domains / Ionos
2. Registrar "elflacomadrid.com" (o similar)
3. Costo: ~10€/año
```

### 3.2 Obtener certificado SSL

```bash
# Instalar Certbot
# https://certbot.eff.org/

# En Linux/Mac
sudo apt install certbot python3-certbot-nginx  # o -apache

# Generar certificado gratuito (Let's Encrypt)
sudo certbot certonly --standalone -d elflacomadrid.com -d www.elflacomadrid.com

# Se guarda en:
# /etc/letsencrypt/live/elflacomadrid.com/fullchain.pem (certificado)
# /etc/letsencrypt/live/elflacomadrid.com/privkey.pem (clave privada)

# Renovación automática cada 90 días
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

### 3.3 Configurar HTTPS en backend

```typescript
// backend/src/server.ts
import https from 'https';
import fs from 'fs';
import { env } from './config/environment';

const httpsOptions = {
  cert: fs.readFileSync(env.https.cert),
  key: fs.readFileSync(env.https.key),
};

const server = https.createServer(httpsOptions, app);

server.listen(env.port, () => {
  console.log(`🔒 Server running on https://elflacomadrid.com:${env.port}`);
});
```

---

## Fase 4: Integración con GloriaFood (Semana 3)

### 4.1 Configurar cuenta GloriaFood

```
1. Ir a https://pos.gloriaFood.com
2. Registrar restaurante:
   - Nombre: El Flaco
   - Dirección
   - Horario
   - Menú completo
   - Logo y fotos

3. Obtener credenciales API:
   - API Key
   - Restaurant ID
   - Webhook Secret
   
4. Guardar en backend/.env
```

### 4.2 Configurar webhook en GloriaFood

En dashboard de GloriaFood:

```
Settings → Webhooks

URL: https://elflacomadrid.com/webhook/gloria-food

Eventos:
  ✅ order.new
  ✅ order.cancelled
  ✅ order.accepted
  ✅ payment.completed
  
Test webhook para verificar que funciona
```

### 4.3 Validar que GloriaFood ve tu web

```
GloriaFood Panel → Menu Management → Sync Web Integration

URL de tu web: https://elflacomadrid.com

Verifica que tu menú aparece en:
- https://pos.gloriaFood.com/restaurants/elflacomadrid
- Apps de Deliveroo, Glovo, Uber (si estás integrado)
```

### 4.4 Habilitar pago online en GloriaFood

```
Settings → Payment Methods

Habilitar:
  ✅ Visa/Mastercard (Stripe)
  ✅ PayPal
  ✅ Google Pay
  ✅ Apple Pay

Comisión a ti: 100% antes de pasarela o servicios externos; GF no cobra comisión por pedido
```

---

## Fase 5: Integración con TPV (Semana 4)

### 5.1 Configurar Oracle Simphony GI

Si usas **Oracle Simphony**:

```env
# backend/.env
SIMPHONY_BASE_URL=https://tu-simphony.ejemplo.com
SIMPHONY_USERNAME=usuario_api
SIMPHONY_PASSWORD=contraseña
SIMPHONY_LOCATION_ID=1
SIMPHONY_REVENUE_CENTER_ID=1
```

**Configurar en Simphony:**

```
Configuration → Third-party Integrations → Guest Interface

Habilitar SIMGI API
  ├─ Endpoint: /api/v1/checks (crear pedidos)
  ├─ Endpoint: /api/v1/authenticate (login)
  ├─ Permisos: Full access
```

### 5.2 Si usas otro TPV

Reemplazar `simphony.service.ts` con tu TPV:

```typescript
// backend/src/services/mypos.service.ts

export class MyPOSService {
  async sendOrderToTPV(order: Order): Promise<{ checkId: string }> {
    // Tu lógica del TPV aquí
    const response = await axios.post(
      `${env.mypos.baseUrl}/orders`,
      {
        externalId: order.id,
        items: order.items,
        customer: order.customer,
      }
    );
    
    return { checkId: response.data.orderId };
  }
}
```

---

## Fase 6: Security Hardening (Semana 4)

### 6.1 Implementar Rate Limiting

```bash
npm install express-rate-limit redis
```

```typescript
// backend/src/middleware/rate-limit.ts
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import redis from 'redis';

const redisClient = redis.createClient({
  host: env.redis.host,
  port: env.redis.port,
});

const orderLimiter = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:order:',
  }),
  windowMs: 60 * 1000, // 1 minuto
  max: 10, // máx 10 pedidos/min por IP
  message: 'Demasiados pedidos. Intenta más tarde.',
});

const webhookLimiter = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:webhook:',
  }),
  windowMs: 60 * 1000,
  max: 100,
});

export { orderLimiter, webhookLimiter };
```

```typescript
// backend/src/server.ts
app.post('/api/orders', orderLimiter, ordersRouter);
app.post('/webhook/gloria-food', webhookLimiter, webhookRouter);
```

### 6.2 Validación de entrada

```bash
npm install joi
```

```typescript
// backend/src/validation/order.schema.ts
import Joi from 'joi';

export const createOrderSchema = Joi.object({
  type: Joi.string().valid('delivery', 'pickup').required(),
  customer: Joi.object({
    name: Joi.string().max(100).required(),
    email: Joi.string().email().required(),
    phone: Joi.string().regex(/^\d{9,15}$/).required(),
    address: Joi.string().max(200).when('orderType', {
      is: 'delivery',
      then: Joi.required(),
    }),
  }).required(),
  items: Joi.array().items(
    Joi.object({
      id: Joi.string().required(),
      quantity: Joi.number().min(1).max(100).required(),
      price: Joi.number().positive().max(100).required(),
    })
  ).min(1).required(),
  total: Joi.number().positive().max(1000).required(),
});

// Middleware para validar
export const validateCreateOrder = (req: Request, res: Response, next: NextFunction) => {
  const { error, value } = createOrderSchema.validate(req.body);
  if (error) {
    res.status(400).json({ error: error.details[0].message });
    return;
  }
  req.body = value;
  next();
};
```

### 6.3 Encriptación en tránsito y en reposo

```typescript
// backend/src/utils/encryption.ts
import crypto from 'crypto';

const algorithm = 'aes-256-cbc';
const key = Buffer.from(env.encryptionKey, 'hex'); // 64 caracteres

export function encrypt(text: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

export function decrypt(text: string): string {
  const parts = text.split(':');
  const iv = Buffer.from(parts[0], 'hex');
  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  let decrypted = decipher.update(Buffer.from(parts[1], 'hex'));
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}
```

### 6.4 Logs de auditoría

```typescript
// backend/src/middleware/audit.ts
export const auditMiddleware = (req: Request, res: Response, next: NextFunction) => {
  res.on('finish', () => {
    const log = {
      timestamp: new Date(),
      method: req.method,
      path: req.path,
      status: res.statusCode,
      userId: (req as any).user?.id,
      ip: req.ip,
      userAgent: req.get('user-agent'),
    };
    
    // Guardar en BD
    pool.query(
      'INSERT INTO audit_logs (action, entity_type, user_id, ip_address, details) VALUES ($1, $2, $3, $4, $5)',
      [
        'api_call',
        req.path,
        (req as any).user?.id,
        req.ip,
        JSON.stringify(log),
      ]
    );
  });
  
  next();
};
```

---

## Fase 7: Testing en Producción (Semana 5)

### 7.1 Prueba de pago real con GloriaFood

```
1. En frontend/.env.prod:
   apiUrl = https://elflacomadrid.com
   demoMode = false

2. Crear un pedido de prueba en tu web
   
3. En GloriaFood dashboard, ver que el pedido aparece

4. Aceptar y ver que se imprime en el TPV real

5. Verificar email de confirmación
```

### 7.2 Test de carga

```bash
# Instalar herramienta
npm install -g artillery

# Crear config
cat > load-test.yml << 'EOF'
config:
  target: "https://elflacomadrid.com"
  phases:
    - duration: 60
      arrivalRate: 10
      name: "Warm up"
    - duration: 120
      arrivalRate: 30
      name: "Ramp up"
    - duration: 60
      arrivalRate: 50
      name: "Spike"
scenarios:
  - name: "User journey"
    flow:
      - get:
          url: "/api/menu"
      - post:
          url: "/api/orders"
          json:
            type: "delivery"
            customer:
              name: "Test User"
              email: "test@example.com"
              phone: "600123456"
            items:
              - id: "frank_1"
                quantity: 1
                price: 4.99
            total: 4.99
EOF

# Ejecutar test
artillery run load-test.yml
```

### 7.3 Monitoreo 24/7

```bash
# Instalar Sentry (para errores)
npm install @sentry/node

# En backend/src/server.ts
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: env.sentryDsn,
  environment: env.environment,
  tracesSampleRate: 1.0,
});

app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.errorHandler());
```

Configurar alertas:
- Sentry para errores
- Datadog para logs
- AlertManager para downtime

---

## Fase 8: Deploy a Producción (Semana 5)

### 8.1 Crear Dockerfile

```dockerfile
# Dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY package*.json ./

EXPOSE 3000

CMD ["node", "dist/server.js"]
```

### 8.2 Crear docker-compose.yml

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: flaco_db
      POSTGRES_USER: flaco_user
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  backend:
    build: ./backend
    environment:
      DB_HOST: postgres
      DB_USER: flaco_user
      DB_PASSWORD: ${DB_PASSWORD}
      REDIS_HOST: redis
      DEMO_MODE: "false"
      GLORIA_FOOD_API_KEY: ${GLORIA_FOOD_API_KEY}
      GLORIA_FOOD_RESTAURANT_ID: ${GLORIA_FOOD_RESTAURANT_ID}
      JWT_SECRET: ${JWT_SECRET}
    depends_on:
      - postgres
      - redis
    ports:
      - "3000:3000"

  frontend:
    build:
      context: ./frontend
      args:
        NG_BUILD_PROD: "true"
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - backend

volumes:
  postgres_data:
```

### 8.3 Desplegar en Railway (opción más fácil)

```bash
# 1. Instalar CLI
npm install -g @railway/cli

# 2. Login
railway login

# 3. Crear proyecto
railway init

# 4. Configurar variables
railway variables set DB_PASSWORD=tu_contraseña
railway variables set GLORIA_FOOD_API_KEY=tu_api_key
railway variables set JWT_SECRET=tu_secret

# 5. Deploy
railway up
```

### 8.4 Desplegar en AWS (escalable)

```bash
# 1. Usar Elastic Container Service (ECS)

# 2. Crear clusters:
#    - Backend (Fargate)
#    - Frontend (S3 + CloudFront)
#    - RDS (PostgreSQL)
#    - ElastiCache (Redis)

# 3. Configurar Load Balancer (ALB)

# 4. Configurar Auto Scaling

# 5. Setup CloudWatch para logs y monitoreo
```

---

## Fase 9: Post-Deploy (Semana 5+)

### 9.1 Verificar que todo funciona

```bash
# Health check
curl https://elflacomadrid.com/health

# Test API
curl https://elflacomadrid.com/api/menu

# Ver logs
railway logs

# o en AWS
aws logs tail /ecs/el-flaco --follow
```

### 9.2 Monitoreo continuo

```
1. Dashboard en Sentry (errores)
2. Dashboard en Datadog (performance)
3. Alertas en Slack (downtime)
4. Métricas en CloudWatch (CPU, memoria)
```

### 9.3 Plan de rollback

Si algo falla:

```bash
# Revert a versión anterior
git revert HEAD

# Redeploy
railway up

# o en Docker
docker pull flaco:v1.0.0-previous
docker stop flaco && docker run -d flaco:v1.0.0-previous
```

---

## Checklist Final: De Demo a Producción

```markdown
# PREPARACIÓN
✅ Git + repositorio privado
✅ Secretos seguros generados
✅ Hosting elegido (Railway/AWS/DO)

# BASE DE DATOS
✅ PostgreSQL configurada
✅ Schema creado (orders, items, audit_logs)
✅ Conexión desde backend validada
✅ Backups automáticos configurados

# SEGURIDAD
✅ SSL certificate (Let's Encrypt)
✅ HTTPS habilitado
✅ Rate limiting implementado
✅ Validación de input (Joi)
✅ Encriptación en tránsito
✅ Auditoría/logs guardados

# GLORIAFOOD
✅ Cuenta creada y menú completo
✅ Credenciales API obtenidas
✅ Webhook configurado y validado
✅ Integración de pago habilitada

# TPV
✅ Oracle Simphony (o alternativa) configurado
✅ Teste de impresión real
✅ Fallback si TPV cae

# TESTING
✅ Todas las pruebas manuales pasadas
✅ Test de carga exitoso (>90% success)
✅ Monitoreo Sentry + Datadog activos
✅ Alertas Slack configuradas

# DEPLOYMENT
✅ Docker image creada y testada
✅ Deploy en ambiente de staging
✅ Deploy en producción
✅ DNS apuntando a servidor de producción

# POST-DEPLOY
✅ Health checks pasando
✅ API endpoints respondiendo
✅ WebSocket en tiempo real funcionando
✅ Pagos con GloriaFood procesados
✅ Tickets imprimiéndose en TPV

# OPERACIÓN DIARIA
✅ Logs monitoreados
✅ Errores trackados en Sentry
✅ Performance en Datadog
✅ Backup de BD cada 24h
✅ Plan de disaster recovery documentado
```

---

## Timeline Recomendado

```
Semana 1:
  Lun: Preparación, Git, secretos
  Mar: Base de datos, schema
  Mié: Conexión backend-BD
  Jue: Dominio + SSL
  Vie: Testing local

Semana 2:
  Lun: Integración GloriaFood
  Mar: Config TPV (Simphony o alternativa)
  Mié: Security hardening, rate limiting
  Jue: Testing en staging
  Vie: Deploy a producción

Semana 3:
  Lun: Monitoreo 24/7 activo
  Mar: Optimizaciones
  Mié: Marketing inicial
  Jue: Análisis de datos
  Vie: Planificación de mejoras

Semana 4+:
  Mejoras continuas basadas en feedback
  Escalado si es necesario
  Nuevas features (cupones, fidelización, etc.)
```

---

## Costes Aproximados (Anuales)

```
Hosting (Railway):        500€ - 1,500€
Base de datos (PostgreSQL): 200€ - 500€
Dominio:                  10€
SSL (Let's Encrypt):      0€ (gratuito)
Monitoreo (Sentry/DD):    500€ - 1,000€
GloriaFood comisión:      0€ por pedido (plan gratis)
────────────────────────────
TOTAL:                    ~1,200€ - 15,000€
(Sin contar comisión GloriaFood)
```

**Inversión total para ir a producción:** ~2,000€ - 5,000€
**Comisión variable:** 0% por pedido; revisar costes de módulos/pasarela externa

---

## Soporte Post-Launch

```
DURANTE 1 MES:
  • Monitoreo 24/7
  • Fixes de bugs críticos
  • Optimizaciones de performance
  • Atención al cliente prioritaria

DESPUÉS:
  • Mantenimiento mensual (updates, patches)
  • Nuevas features según roadmap
  • Escalado automático si es necesario
```

¡**¡Suerte con El Flaco en producción!** 🌭🚀
