# 📖 Manual de Uso - El Flaco

## Índice
1. [Pasarela de Pago](#1-pasarela-de-pago)
2. [Integración con otros TPVs](#2-integración-con-otros-tpvs)
3. [Seguridad](#3-seguridad)
4. [Cambio de Precios](#4-cambio-de-precios)
5. [Rol de GloriaFood](#5-rol-de-gloriaFood)
6. [Sistema de Cola para TPV Bloqueado](#6-sistema-de-cola-para-tpv-bloqueado)

---

## 1. Pasarela de Pago

### 1.1 ¿Cómo funciona actualmente?

El proyecto **El Flaco** integra pagos a través de **GloriaFood**, que es la plataforma donde está registrado tu restaurante para recibir pedidos online. El flujo es:

```
Cliente → Checkout (Angular)
    ↓
Datos de pago + dirección
    ↓
Backend valida datos
    ↓
GloriaFood API procesa pago Visa (en producción)
    ↓
Confirmar pedido → Imprimir en TPV
```

### 1.2 Pasos para pasar a la pasarela de pago (producción)

#### Paso 1: Configurar credenciales de GloriaFood

Edita `backend/.env`:

```env
# En DEMO_MODE=true, los pagos son simulados
# Para producción, cámbialo a false
DEMO_MODE=false

# Credenciales de tu cuenta GloriaFood
GLORIA_FOOD_API_KEY=tu_api_key_aqui
GLORIA_FOOD_RESTAURANT_ID=tu_restaurant_id
GLORIA_FOOD_WEBHOOK_SECRET=tu_webhook_secret

# JWT para proteger el panel admin
JWT_SECRET=tu_secreto_muy_largo_y_aleatorio_min_32_caracteres

# Credenciales admin
ADMIN_USERNAME=admin
ADMIN_PASSWORD=tu_contraseña_segura_aqui
```

**¿Dónde obtener estas credenciales?**
- Ve al dashboard de GloriaFood: https://pos.gloriaFood.com
- Accede a Settings → API Keys
- Copia: API Key, Restaurant ID, Webhook Secret

#### Paso 2: Configurar la URL de Webhook

Tu servidor backend debe ser accesible desde internet. Configura en GloriaFood:

```
Webhook URL: https://tu-dominio.com/webhook/gloria-food
Eventos: order.new, order.cancelled, payment.completed
```

#### Paso 3: Certificado SSL (OBLIGATORIO)

La pasarela de pago **REQUIERE HTTPS**. Obtén un certificado:

```bash
# Usando Let's Encrypt (gratuito)
# En tu servidor (Linux/Mac)
sudo certbot certonly --standalone -d tu-dominio.com

# Luego configura en backend/.env
HTTPS_CERT=/etc/letsencrypt/live/tu-dominio.com/fullchain.pem
HTTPS_KEY=/etc/letsencrypt/live/tu-dominio.com/privkey.pem
```

#### Paso 4: Reiniciar el servidor

```bash
cd backend
npm run build
npm run start  # Producción (no dev)
```

### 1.3 ¿Qué pasa cuando un cliente paga?

El flujo completo en producción:

```
1. Cliente rellena formulario checkout
   (nombre, teléfono, email, dirección, datos Visa)
   
2. Frontend envía POST /api/orders con datos
   
3. Backend valida:
   - ¿Restaurante está abierto?
   - ¿Datos válidos?
   - ¿Dirección dentro de zona de reparto?
   
4. Backend llama a GloriaFood API:
   POST https://pos.gloriaFood.com/api/v1/payments/process
   {
     amount: total_in_cents,
     currency: "EUR",
     card: {
       number: "4532...",
       expiry: "12/25",
       cvv: "123"
     },
     metadata: { orderId: "..." }
   }
   
5. GloriaFood procesa el pago con Visa

  Nota: el dinero no suele quedarse en GloriaFood. En un pago real, la
  pasarela de pago/adquirente liquida los fondos en tu cuenta bancaria
  asociada al comercio, descontando sus propias tarifas si aplican.
   
6. Si SUCCESS:
   - Pedido se marca como "paid"
   - WebSocket notifica admin en tiempo real
   - Se imprime en el TPV
   - Se envía email de confirmación al cliente
   
7. Si FAIL:
   - Pedido se marca como "failed"
   - Mensaje de error al cliente
   - Cliente puede reintentar
```

### 1.4 Modo Demo vs. Producción

**DEMO_MODE=true** (por defecto):
- Simula pagos sin enviar datos reales a Visa
- No requiere credenciales de GloriaFood
- Ideal para desarrollo y pruebas
- El ticket se imprime en la consola del servidor

**DEMO_MODE=false** (producción):
- Procesa pagos REALES con Visa
- Requiere todas las credenciales configuradas
- HTTPS obligatorio
- Los datos se almacenan de forma segura en GloriaFood

### 1.5 ¿Cómo llega el dinero a tu cuenta bancaria?

El recorrido normal de un pago con tarjeta es:

```
Cliente paga con tarjeta
  ↓
Pasarela de pago / adquirente autoriza la operación
  ↓
La red de tarjetas confirma el cargo
  ↓
La pasarela liquida el dinero en tu cuenta bancaria
  ↓
Tu banco abona el importe neto en tu cuenta, normalmente en 1-3 días hábiles
```

### ¿Quién puede quedarse un porcentaje?

- **GloriaFood:** en su plan gratis oficial indica **zero commissions** y **no commission per order**.
- **Pasarela / adquirente:** sí puede cobrar un % fijo + cuota por operación, según contrato.
- **Banco:** normalmente no se queda un porcentaje por el simple ingreso, pero puede haber tarifas de comercio, cuenta mercantil o transferencias según tu contrato.
- **Chargebacks / devoluciones:** pueden tener coste adicional, tanto para ti como para el procesador.

### Importante

Si activas el servicio de pago online de GloriaFood, revisa también la tarifa de ese módulo, porque la plataforma puede cobrar por el servicio aunque no aplique comisión por pedido.

---

## 2. Integración con otros TPVs

### 2.1 ¿Puedo usar un TPV que no sea Oracle Simphony?

**SÍ, completamente**. El proyecto está diseñado para ser agnóstico respecto al TPV.

Actualmente está integrado **Oracle Simphony GI**, pero puedes reemplazarlo por:

- ✅ **NCR Aloha / Pos**
- ✅ **Square** / **Toast**
- ✅ **TouchBistro** / **Upserve**
- ✅ **Lightspeed**
- ✅ **Clover**
- ✅ **Cualquier TPV con API REST o webhooks**
- ✅ Incluso un **sistema de impresión térmica USB** simple

### 2.2 Cómo cambiar el TPV

El código que envía pedidos al TPV está centralizado en `backend/src/services/simphony.service.ts`. Solo necesitas:

#### Opción A: Reemplazar la clase SimphonyService

```typescript
// File: backend/src/services/mypos.service.ts

export class MyPOSService {
  private client: AxiosInstance;

  async sendOrderToTPV(order: Order): Promise<{ checkId: string }> {
    // Tu API específica del TPV
    const response = await this.client.post('/orders', {
      externalId: order.id,
      items: order.items.map(i => ({
        name: i.name,
        qty: i.quantity,
        price: i.price,
      })),
      customer: order.customer.name,
      notes: order.notes,
    });
    
    return { checkId: response.data.orderId };
  }
}
```

#### Opción B: Usar una impresora térmica USB local

```typescript
// Si el TPV es una impresora USB en Windows
import escpos from 'escpos';

async sendOrderToTPV(order: Order): Promise<{ checkId: string }> {
  const device = new escpos.USB();
  const printer = new escpos.Printer(device);
  
  await printer
    .open()
    .align('ct')
    .text(`EL FLACO - ${order.id}`)
    .text(this.formatTicket(order))
    .cut()
    .close();
    
  return { checkId: order.id };
}
```

#### Opción C: Enviar a un webhook de terceros

```typescript
// Enviar a un servicio de impresión en la nube
async sendOrderToTPV(order: Order): Promise<{ checkId: string }> {
  const response = await axios.post('https://api.printer-cloud.com/print', {
    docType: 'receipt',
    content: this.formatTicket(order),
    printerName: 'kitchen-printer-1',
  });
  
  return { checkId: response.data.jobId };
}
```

### 2.3 Pasos para reemplazar Simphony por otro TPV

1. **Crear nuevo servicio**: `backend/src/services/my-tpv.service.ts`
2. **Implementar método**: `async sendOrderToTPV(order: Order): Promise<{ checkId: string }>`
3. **Reemplazar en routes**: En `backend/src/routes/orders.ts` cambiar:
   ```typescript
   // Antes
   import { simphonyService } from '../services/simphony.service';
   
   // Después
   import { myTPVService } from '../services/my-tpv.service';
   
   // Y en el endpoint PUT /api/orders/:id/accept
   const { checkId } = await myTPVService.sendOrderToTPV(order);
   ```
4. **Actualizar .env**: Reemplazar variables `SIMPHONY_*` por las tuyas
5. **Probar**: Enviar un pedido de prueba

---

## 3. Seguridad

### 3.1 ¿Tiene el proyecto un nivel de seguridad adecuado?

**Sí, es robusto para producción pequeña/mediana**, pero hay aspectos que debes mejorar antes de ir live:

#### ✅ Seguridad IMPLEMENTADA

| Aspecto | Implementado | Detalles |
|---------|--------------|----------|
| **Autenticación Admin** | ✅ JWT | Token de 8 horas, almacenado en localStorage |
| **Protección de rutas** | ✅ Guards | Admin requiere autenticación (admin.guard.ts) |
| **Validación de Webhook** | ✅ HMAC-SHA256 | Verifica firma de GloriaFood (`validateWebhookSignature()`) |
| **CORS** | ✅ Configurado | Solo acepta peticiones de tu dominio |
| **HTTPS** | ⚠️ Opcional | Recomendado para producción |
| **Inyección SQL** | ✅ Prevenido | Usa ORM tipado, no strings raw |
| **XSS** | ✅ Angular DomSanitizer | Sanitización automática |
| **Rate Limiting** | ❌ No implementado | **CRÍTICO añadir antes de producción** |

#### ⚠️ Mejoras NECESARIAS antes de producción

**1. Cambiar secretos por defecto**

```env
# NUNCA dejes esto en producción
JWT_SECRET=demo_secret_CHANGE_IN_PRODUCTION
ADMIN_USERNAME=admin
ADMIN_PASSWORD=elflacoAdmin2024
```

Genera secretos seguros:

```bash
# En terminal
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# Resultado: a7f3e8c2b1d9f4a6c5e2b7d8f9a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f
```

**2. Rate Limiting (OBLIGATORIO)**

```bash
# Instalar
cd backend
npm install express-rate-limit
```

Edita `backend/src/server.ts`:

```typescript
import rateLimit from 'express-rate-limit';

// Limitar webhooks (máx 10 por minuto por IP)
const webhookLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: 'Demasiadas peticiones desde esta IP',
});

// Limitar login (máx 5 intentos por hora)
const loginLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true,
});

app.post('/webhook/gloria-food', webhookLimiter, webhookRouter);
app.post('/api/admin/login', loginLimiter, adminRouter);
```

**3. Validación de entrada (CVSS)**

```typescript
// backend/src/routes/orders.ts
import Joi from 'joi'; // npm install joi

const orderValidationSchema = Joi.object({
  name: Joi.string().max(100).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().regex(/^\d{9,15}$/).required(),
  address: Joi.string().max(200).when('orderType', {
    is: 'delivery',
    then: Joi.required(),
  }),
  cardNumber: Joi.string().creditCard().required(),
  total: Joi.number().positive().max(500).required(), // ej: máx 500€
});

router.post('/api/orders', (req, res) => {
  const { error, value } = orderValidationSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  // Proceder con datos validados
});
```

**4. Almacenar datos de tarjeta de forma SEGURA**

⚠️ **NUNCA guardes datos de tarjeta Visa en tu base de datos**. GloriaFood lo hace por ti.

El flujo correcto es:

```
1. Cliente entra datos Visa en el navegador (Angular)
2. Frontend envía tokens ENCRIPTADOS a GloriaFood (no a tu backend)
3. GloriaFood procesa el pago y devuelve OK/FAIL
4. Tu backend SOLO almacena:
   - Últimos 4 dígitos (ej: ****1234)
   - Tipo de tarjeta (Visa/MC)
   - Referencia del pago (transactionId de GloriaFood)
```

**5. Auditoría de accesos**

```typescript
// backend/src/middleware/audit.middleware.ts

export const auditMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const log = {
    timestamp: new Date(),
    method: req.method,
    path: req.path,
    ip: req.ip,
    userId: (req as any).user?.id,
    status: res.statusCode,
  };
  
  console.log('[AUDIT]', JSON.stringify(log));
  // En producción enviar a base de datos o ELK Stack
  
  next();
};

app.use(auditMiddleware);
```

### 3.2 Checklist de seguridad antes de producción

- [ ] JWT_SECRET cambiado a valor aleatorio (32+ caracteres)
- [ ] ADMIN_PASSWORD cambiada y fuerte (12+ caracteres, mayúsculas, números, símbolos)
- [ ] HTTPS configurado con certificado válido
- [ ] Rate limiting implementado
- [ ] Validación de input (Joi/Yup)
- [ ] CORS restrictivo (solo tu dominio)
- [ ] Secrets en `.env`, nunca en el código
- [ ] Logs de auditoría habilitados
- [ ] Backup automático de base de datos
- [ ] WAF (Web Application Firewall) en Cloudflare o similar
- [ ] Escaneo de vulnerabilidades: `npm audit`, `snyk`

---

## 4. Cambio de Precios

### 4.1 ¿Dónde están los precios?

Los precios vienen del **menú de GloriaFood**. El flujo es:

```
GloriaFood (origen de verdad)
    ↓
Backend: GET /api/restaurants/{id}/menu
    ↓
Cachea precios localmente
    ↓
Frontend: muestra precios en Angular
    ↓
Checkout: calcula total = sum(items) + delivery
```

### 4.2 Cambiar precios en producción

**Método 1: Directamente en GloriaFood Dashboard (RECOMENDADO)**

1. Ve a: https://pos.gloriaFood.com/settings/menu
2. Edita cada producto:
   - Nombre
   - Descripción
   - Foto
   - **Precio** ← aquí
   - Alergenos
3. Guarda cambios
4. El sistema **sincroniza automáticamente** en 30-60 segundos

```
Timeline:
  Cliente accede a /menu (10:00) → ve precio antiguo (caché)
  → Espera 60 segundos
  → Recarga navegador (10:01) → ve precio nuevo
```

**Método 2: Mediante API (avanzado)**

Si necesitas cambios dinámicos sin entrar a GloriaFood:

```bash
# Crear script que actualice precios
curl -X PUT https://pos.gloriaFood.com/api/v1/products/123 \
  -H "Authorization: Bearer $GLORIA_FOOD_API_KEY" \
  -d '{
    "price": 4.99,
    "name": "Frankfurt Premium"
  }'
```

**Método 3: Sobrescribir precios en tu Backend (NO RECOMENDADO)**

Si necesitas márgenes diferentes por canal:

```typescript
// backend/src/services/gloria-food.service.ts

async getMenuWithMarkup(): Promise<MenuCategory[]> {
  const menu = await this.getMenu();
  
  // Aplicar margen del 10% solo a delivery
  return menu.map(cat => ({
    ...cat,
    items: cat.items.map(item => ({
      ...item,
      price: item.price * 1.10, // +10%
    }))
  }));
}
```

### 4.3 Cambiar tarifa de envío

```typescript
// backend/src/config/environment.ts

export const DELIVERY_FEE = 2.50; // €
export const DELIVERY_FREE_OVER = 25.00; // Envío gratis a partir de 25€

// frontend: checkout.component.ts
get deliveryFee(): number {
  if (this.form.value.orderType === 'pickup') return 0;
  if (this.cart.subtotal() >= DELIVERY_FREE_OVER) return 0;
  return DELIVERY_FEE;
}
```

### 4.4 Cambiar impuestos (IVA)

```typescript
// backend/src/models/order.model.ts

export interface Order {
  // ...
  subtotal: number;
  deliveryFee: number;
  tax: number;        // Nuevo
  total: number;
}

// Calcular impuesto al crear orden
const taxRate = 0.21; // 21% IVA
const tax = (order.subtotal + order.deliveryFee) * taxRate;
order.tax = Math.round(tax * 100) / 100;
order.total = order.subtotal + order.deliveryFee + order.tax;
```

---

## 5. Rol de GloriaFood

### 5.1 ¿Qué es GloriaFood?

**GloriaFood** es una **plataforma integral de gestión de restaurantes** que actúa como intermediaria entre:

- Tu sitio web (El Flaco)
- Tus clientes
- Tu TPV físico

```
┌──────────────────────────────────────────────────────┐
│              GloriaFood (Plataforma)                 │
│                                                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │
│  │   Menú &    │  │ Pasarela de │  │ Integración │ │
│  │  Precios    │  │   Pago      │  │ con TPVs    │ │
│  │ (origen de  │  │ (Visa/MC)   │  │ (Simphony)  │ │
│  │   verdad)   │  │             │  │             │ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘ │
│         │                │                │        │
└─────────┼────────────────┼────────────────┼────────┘
          │                │                │
   Tu API │           Procesa         Imprime
          ↓            pagos           tickets
       /menu            ↓                ↓
      /orders      GloriaFood      TPV Oracle
                   procesa Visa    Simphony
```

### 5.2 Flujo completo con GloriaFood

**Paso 1: Cliente compra en tu web**

```
Cliente entra en http://localhost:4200
→ Ve el menú (servido desde GloriaFood)
→ Elige frankfurts, ensaladas, bebidas
→ Va a checkout
```

**Paso 2: Pago**

```
Cliente rellena datos:
- Nombre, email, teléfono
- Dirección (si es delivery)
- Datos de tarjeta Visa

Tu frontend envía POST /api/orders
↓
Tu backend valida
↓
Backend llama a GloriaFood API:
POST /api/v1/payments/process
{
  restaurantId: tu_id,
  amount: 25.90,
  currency: EUR,
  card: {
    number: 4532...,
    cvv: 123
  }
}
↓
GloriaFood procesa pago con Visa
↓
Visa aproba → 200 OK
Visa rechaza → 400 ERROR
```

**Paso 3: Notificación al restaurante**

```
Si pago OK:
↓
GloriaFood envía webhook a tu servidor:
POST /webhook/gloria-food
{
  event: "order.new",
  orderId: "GF_12345",
  customer: "María García",
  items: [...]
  total: 25.90
}
↓
Tu backend valida firma (HMAC-SHA256)
↓
Crea orden localmente
↓
WebSocket notifica admin panel en tiempo real
```

**Paso 4: Impresión en TPV**

```
Admin hace clic en "Aceptar" en el panel
↓
Backend llama a Oracle Simphony:
POST /api/v1/checks
{
  items: [...],
  customer: "María García"
}
↓
Simphony envía a impresora térmica
↓
Cocina recibe ticket: "FRANKFURT 2x - SIN CEBOLLA"
```

### 5.3 Datos de GloriaFood que usamos

| Dato | Fuente | Uso | Actualizado |
|------|--------|-----|-------------|
| Menú completo | GloriaFood `/menu` | Mostrar en web | Cada 60 seg |
| Precios | GloriaFood `/menu` | Calcular total | Cada 60 seg |
| Alergenos | GloriaFood `/menu` | Info de producto | Cada 60 seg |
| Webhook de pago | GloriaFood webhook | Crear orden | En tiempo real |
| Estado restaurante | GloriaFood API | Abierto/cerrado | Admin controla |

### 5.4 ¿Qué pasa si GloriaFood está caído?

Actualmente el proyecto **requiere GloriaFood online** para:
- Mostrar menú
- Procesar pagos
- Recibir pedidos

**En caso de caída:**

```typescript
// backend/src/services/gloria-food.service.ts

async getMenu(): Promise<MenuCategory[]> {
  try {
    return await this.client.get(`/restaurants/${this.restaurantId}/menu`);
  } catch (error) {
    console.error('GloriaFood caído, sirviendo caché...');
    return this.cachedMenu || getFallbackMenu();
  }
}
```

**Recomendación: implementar fallback**

```typescript
// Guardar caché de menú
private cachedMenu: MenuCategory[] | null = null;
private cacheExpiry = 0;

async getMenu(): Promise<MenuCategory[]> {
  try {
    const menu = await this.client.get(`/restaurants/...`);
    this.cachedMenu = menu;
    this.cacheExpiry = Date.now() + 1000 * 60 * 5; // 5 min
    return menu;
  } catch (error) {
    if (this.cachedMenu && Date.now() < this.cacheExpiry) {
      console.warn('GloriaFood NO disponible, sirviendo caché...');
      return this.cachedMenu;
    }
    throw new Error('GloriaFood no disponible y caché expirada');
  }
}
```

---

## 6. Sistema de Cola para TPV Bloqueado

### 6.1 Problema: ¿Qué pasa si el TPV está ocupado?

Situación actual:

```
Hora punta: Llegan 10 pedidos en 2 minutos
↓
Todos quieren imprimirse en el TPV al mismo tiempo
↓
Algunas impresiones se pierden o se imprimen mal
↓
Cocina no sabe qué hacer 😖
```

### 6.2 ¿Hay sistema de cola actualmente?

**NO, no está implementado**. Todos los pedidos se envían inmediatamente al TPV.

Necesitas agregarlo. Aquí hay 3 opciones:

### 6.3 Opción 1: Cola en Memoria (Simple, para pequeños volúmenes)

```typescript
// backend/src/services/tpv-queue.service.ts

import { EventEmitter } from 'events';

interface QueuedOrder {
  order: Order;
  retries: number;
  createdAt: Date;
}

export class TPVQueueService extends EventEmitter {
  private queue: QueuedOrder[] = [];
  private processing = false;
  private maxRetries = 3;
  private retryDelay = 5000; // 5 segundos

  async enqueue(order: Order): Promise<void> {
    this.queue.push({
      order,
      retries: 0,
      createdAt: new Date(),
    });
    
    console.log(`[TPV Queue] Pedido ${order.id} añadido a cola (${this.queue.length} en espera)`);
    this.emit('queueUpdated', { size: this.queue.length, positions: this.getPositions() });
    
    this.processQueue();
  }

  private async processQueue(): Promise<void> {
    if (this.processing || this.queue.length === 0) return;

    this.processing = true;

    while (this.queue.length > 0) {
      const queued = this.queue[0]!;

      try {
        console.log(`[TPV Queue] Enviando pedido ${queued.order.id} al TPV...`);
        
        const { checkId } = await simphonyService.sendOrderToTPV(queued.order);
        
        queued.order.tpvPrinted = true;
        this.queue.shift(); // Remover de cola
        
        console.log(`[TPV Queue] ✅ Pedido ${queued.order.id} impreso (ID: ${checkId})`);
        this.emit('queueUpdated', { size: this.queue.length, positions: this.getPositions() });
        
        // Pequeña pausa entre impresiones
        await new Promise(r => setTimeout(r, 500));
      } catch (error) {
        console.error(`[TPV Queue] ❌ Error en ${queued.order.id}:`, error);
        
        queued.retries++;
        
        if (queued.retries >= this.maxRetries) {
          console.error(`[TPV Queue] Pedido ${queued.order.id} descartado tras ${this.maxRetries} reintentos`);
          this.queue.shift();
        } else {
          console.log(`[TPV Queue] Reintentando ${queued.order.id} en ${this.retryDelay}ms (intento ${queued.retries}/${this.maxRetries})`);
          await new Promise(r => setTimeout(r, this.retryDelay));
        }
        
        this.emit('queueUpdated', { size: this.queue.length, positions: this.getPositions() });
      }
    }

    this.processing = false;
  }

  getPositions() {
    return this.queue.map((q, i) => ({
      position: i + 1,
      orderId: q.order.id,
      customerName: q.order.customer.name,
      retries: q.retries,
      waitTime: Math.round((Date.now() - q.createdAt.getTime()) / 1000), // segundos
    }));
  }
}

export const tpvQueueService = new TPVQueueService();
```

**Integración en backend:**

```typescript
// backend/src/routes/orders.ts

router.put('/:id/accept', async (req, res) => {
  const order = ordersStore.get(req.params['id']!);
  // ... validaciones ...

  try {
    // 1. Confirmar en GloriaFood
    if (order.gloriaFoodOrderId) {
      await gloriaFoodService.acceptOrder(order.gloriaFoodOrderId, estimatedMinutes);
    }

    // 2. NUEVO: Encolar en TPV en lugar de enviar directamente
    await tpvQueueService.enqueue(order);

    // 3. Actualizar estado
    order.status = 'accepted';
    order.updatedAt = new Date();

    // 4. Notificar admin por WebSocket
    io.to('admin').emit('order:accepted', { ...order, queuePosition: tpvQueueService.getPositions() });

    res.json({ orderId: order.id, message: 'Pedido encolado para imprimir' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

### 6.4 Opción 2: Cola en Base de Datos (Recomendado para producción)

```typescript
// backend/src/models/tpv-queue.model.ts

export interface TPVQueueItem {
  id: string;
  orderId: string;
  status: 'pending' | 'processing' | 'success' | 'failed';
  retries: number;
  createdAt: Date;
  processedAt?: Date;
  checkId?: string;
  error?: string;
}

// Usar base de datos (PostgreSQL/MongoDB)
// Tabla: tpv_queue

// Índices para velocidad:
// CREATE INDEX idx_tpv_queue_status ON tpv_queue(status);
// CREATE INDEX idx_tpv_queue_created ON tpv_queue(createdAt DESC);
```

**Ventajas sobre memoria:**
- Persiste entre reinicios del servidor
- Escalable si tienes múltiples servidores
- Auditoría completa
- Recuperación ante fallos

### 6.5 Opción 3: Cola con Redis (Mejor rendimiento)

```bash
# Instalar
npm install redis

# O en Docker
docker run -d -p 6379:6379 redis:latest
```

```typescript
// backend/src/services/tpv-queue-redis.service.ts

import { createClient } from 'redis';

export class TPVQueueRedisService {
  private client = createClient({ url: process.env.REDIS_URL });
  private readonly queueKey = 'tpv:queue';

  async init() {
    await this.client.connect();
    this.startProcessor();
  }

  async enqueue(order: Order): Promise<void> {
    await this.client.rPush(this.queueKey, JSON.stringify({
      orderId: order.id,
      order: order,
      createdAt: new Date(),
    }));
    
    console.log(`[TPV Queue] Pedido encolado. Cola: ${await this.client.lLen(this.queueKey)}`);
  }

  private async startProcessor() {
    while (true) {
      try {
        const item = await this.client.lPop(this.queueKey);
        if (!item) {
          await new Promise(r => setTimeout(r, 1000)); // Esperar si cola vacía
          continue;
        }

        const { order, createdAt } = JSON.parse(item);
        const waitTime = (Date.now() - new Date(createdAt).getTime()) / 1000;
        
        console.log(`[TPV Queue] Procesando ${order.id} (esperó ${waitTime.toFixed(1)}s)`);
        
        await simphonyService.sendOrderToTPV(order);
        console.log(`[TPV Queue] ✅ Impreso: ${order.id}`);
        
        await new Promise(r => setTimeout(r, 500));
      } catch (error) {
        console.error('[TPV Queue] Error:', error);
        await new Promise(r => setTimeout(r, 5000)); // Esperar antes de reintentar
      }
    }
  }

  async getQueueStatus() {
    const length = await this.client.lLen(this.queueKey);
    return { queuedOrders: length };
  }
}
```

### 6.6 Panel de Admin: Ver Cola en Tiempo Real

```typescript
// frontend/src/app/features/admin/dashboard/admin-dashboard.component.ts

export class AdminDashboardComponent implements OnInit {
  queue = signal<QueueItem[]>([]);
  
  ngOnInit() {
    this.orders.connect();
    
    // Escuchar actualizaciones de cola por WebSocket
    this.orders.socket.on('queue:updated', (positions: QueueItem[]) => {
      this.queue.set(positions);
    });
  }
}
```

```html
<!-- Template -->
<section class="queue-widget">
  <h3>📋 Cola TPV ({{queue().length}} en espera)</h3>
  
  @if (queue().length === 0) {
    <p class="status-ok">✅ TPV listo</p>
  } @else {
    <div class="queue-list">
      @for (item of queue(); track item.position) {
        <div class="queue-item" [class.processing]="item.position === 1">
          <div class="position">#{item.position}</div>
          <div class="details">
            <strong>{{item.customerName}}</strong>
            <span>{{item.orderId}}</span>
            <small>Esperando {{item.waitTime}}s</small>
          </div>
          @if (item.retries > 0) {
            <span class="badge badge--warn">Reintento {{item.retries}}</span>
          }
        </div>
      }
    </div>
  }
</section>
```

### 6.7 Implementación recomendada

Para **El Flaco**, recomiendo **Opción 1 (Cola en Memoria)** para empezar:

```bash
cd backend
npm install event-emitter
```

Luego migra a **Opción 2 (Base de Datos)** cuando tengas:
- +50 pedidos/día
- Múltiples instancias del servidor
- Necesidad de auditoría completa

### 6.8 Resumen

| Opción | Inicio | Escalabilidad | Persistencia | Complejidad |
|--------|--------|---------------|--------------|-------------|
| 1. Memoria | Ahora | ⭐ Baja | No | ⭐ Fácil |
| 2. BD | Semana | ⭐⭐⭐ Alta | Sí | ⭐⭐ Media |
| 3. Redis | Semana | ⭐⭐⭐ Alta | Caché | ⭐⭐ Media |

---

## 🚀 Checklist de Implementación

- [ ] **Pasarela de pago**: Configurar credenciales GloriaFood (paso 1.2)
- [ ] **Certificado SSL**: Obtener Let's Encrypt (paso 1.3)
- [ ] **Rate Limiting**: Implementar middleware (paso 3.1)
- [ ] **Validación input**: Añadir Joi/Yup (paso 3.1)
- [ ] **Secrets seguros**: Cambiar JWT_SECRET y credenciales (paso 3.1)
- [ ] **TPV alternativo**: Reemplazar Simphony si es necesario (paso 2.2)
- [ ] **Sistema de cola**: Implementar una de las 3 opciones (paso 6)
- [ ] **Auditoría**: Guardar logs de transacciones (paso 3.1)
- [ ] **Fallback GloriaFood**: Caché de menú en caso de caída (paso 5.4)

---

## 📞 Soporte

- **Documentación GloriaFood**: https://www.gloriaFood.com/developer
- **Oracle Simphony GI**: https://docs.oracle.com/en/industries/food-beverage/simphony/simgi/
- **Socket.io WebSockets**: https://socket.io/docs/
- **Angular 21**: https://angular.io/

¡Mucho éxito con **El Flaco**! 🌭
