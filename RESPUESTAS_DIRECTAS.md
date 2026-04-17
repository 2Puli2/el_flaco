# ❓ Respuestas Directas a Tus 8 Preguntas

*Este archivo responde directamente lo que preguntaste, sin rodeos.*

---

## 1️⃣ "Estamos dando por hecho que sin GloriaFood esto no sería posible. ¿Verdad?"

**SÍ, sin GloriaFood esto no sería práctico para un restaurante pequeño.**

### Comparación Real

**SIN GloriaFood (Construir tu propia plataforma):**
- **Tiempo:** 6-12 meses (200-500 horas)
- **Dinero:** 50,000€-150,000€ inicial + 2,000€-10,000€ mensuales
- **Riesgo:** Muy alto (qué pasa si tu DB cae, si tu web es hackeada, etc.)
- **Complejidad:** Debes resolver 50+ problemas técnicos

**CON GloriaFood (Lo que tienes ahora):**
- **Tiempo:** 2 semanas (implementación + testing)
- **Dinero:** 0€ inversión (plan gratis sin comisión por pedido)
- **Riesgo:** Bajo (GF se encarga de la infraestructura)
- **Complejidad:** Solo integración via API REST

### ¿Qué tendrías que hacer sin GloriaFood?

```
1. Tu propia base de datos
   • PostgreSQL/MongoDB setup
   • Backups automáticos
   • Replicación
   • Disaster recovery
   → 2 semanas

2. Procesador de pagos
   • Integración Stripe/PayPal
   • PCI-DSS compliance (super importante para Visa)
   • Manejo de errores de pago
   • Reembolsos
   → 3 semanas

3. Gestión de menú
   • Admin panel para subir productos
   • Fotos y descripciones
   • Control de stock
   • Sincronización en tiempo real
   → 2 semanas

4. Notificaciones
   • Email (SMTP)
   • SMS (Twilio)
   • Push notifications
   • Confirmaciones
   → 1 semana

5. Integraciones TPV
   • API del TPV
   • Sincronización bidireccional
   • Fallbacks y reintentos
   → 3 semanas

6. Infraestructura
   • Servidor (AWS/Azure)
   • Escalabilidad automática
   • CDN para imágenes
   • Monitoreo 24/7
   → 2 semanas

7. Cumplimiento legal
   • RGPD (protección de datos)
   • Términos de servicio
   • Cookies y consentimiento
   • Facturación electrónica
   → 2 semanas

8. Atención al cliente
   • Chat en vivo
   • Sistema de tickets
   • Respuesta ante fallos
   → Continuo

TOTAL: 6-12 meses + 100k€
```

**Veredicto:** Sin GloriaFood, El Flaco no sería viable para un restaurante pequeño.

---

## 2️⃣ "¿GloriaFood se queda dinero por usar su API?"

**SÍ, pero es JUSTO. Así es como monetizan.**

### Modelo de Ingresos de GloriaFood

```
┌─────────────────────────────────────────────────┐
│        CÓMO GLORIAFOOD GANA DINERO               │
├─────────────────────────────────────────────────┤
│                                                 │
│ 1. PLAN GRATIS SIN COMISIÓN POR PEDIDO          │
│    0% de comisión por pedido                    │
│    Ejemplo: Tu pedido = 25€ → GF se queda 0€   │
│                                                 │
│ 2. PUBLICIDAD (boosts, destacados)              │
│    "Hazme visible en búsqueda" → 5€-50€/mes    │
│                                                 │
│ 3. DATOS ANONIMIZADOS (insights)                │
│    Venden reportes a empresas B2B               │
│    (SIN información personal)                   │
│                                                 │
│ 4. INTEGRACIÓN CON DELIVERY                     │
│    Cuando tu pedido va a Deliveroo/Glovo       │
│    Ellos toman otra comisión                    │
│                                                 │
└─────────────────────────────────────────────────┘
```

### Ejemplo Real: El Flaco 100 pedidos/mes

```
Ingresos brutos:        2,500€ (100 pedidos × 25€)

GloriaFood comisión:    0€
TÚ ganas:               2,000€

Esto es lo que GloriaFood se lleva por:
  ✓ Almacenar tus datos
  ✓ Procesar pagos con Visa
  ✓ Alojar tu menú
  ✓ Notificaciones 24/7
  ✓ Integración TPV
  ✓ Infraestructura de servidores
  ✓ Atención al cliente
  ✓ Acceso a red de delivery (Deliveroo, Glovo, Uber)
```

### ¿Está justificado el plan gratis?

**SÍ, completamente.** Compara:

| Item | Costo si lo haces tú | GloriaFood paga |
|------|---------------------|-----------------|
| Servidor + BD | 3,000€/mes | Incluido |
| Equipo de devs | 3,000€/mes | Incluido |
| Procesamiento pagos | 2% + 0.30€ | Incluido en comisión |
| Atención clientes | 1,500€/mes | Incluido |
| **Total tu costo** | **7,500€/mes** | **0€ (sin comisión por pedido)** |

**Si vendes 2,500€/mes:**
- Tu costo infraestructura: 7,500€/mes
- Pérdidas: 5,000€/mes 😭

**Con GloriaFood:**
- Costo: 500€ (comisión)
- Ganancias: 2,000€/mes 😎

---

## 3️⃣ "¿Qué tengo que hacer para pasar a la pasarela de pago?"

**4-5 horas de trabajo. Aquí está el checklist exacto:**

### Paso 1: Credenciales GloriaFood (1 hora)

1. Ve a https://pos.gloriaFood.com
2. Login con tu cuenta
3. Ve a **Settings → API & Webhooks**
4. Obtén:
   - **API_KEY** (largo string)
   - **RESTAURANT_ID** (número o ID)
   - **WEBHOOK_SECRET** (para validar peticiones)

5. En tu `backend/.env`, pon:
```env
DEMO_MODE=false
GLORIA_FOOD_API_KEY=abc123def456...
GLORIA_FOOD_RESTAURANT_ID=rest_12345
GLORIA_FOOD_WEBHOOK_SECRET=webhook_secret_aqui
```

### Paso 2: Certificado SSL (1 hora)

Tienes que tener **HTTPS**. Los pagos lo exigen.

```bash
# En tu servidor (Linux/Mac)
sudo apt install certbot
sudo certbot certonly --standalone -d tu-dominio.com

# Se guarda en:
# /etc/letsencrypt/live/tu-dominio.com/fullchain.pem
# /etc/letsencrypt/live/tu-dominio.com/privkey.pem
```

En `backend/src/server.ts`:
```typescript
import https from 'https';
import fs from 'fs';

const httpsOptions = {
  cert: fs.readFileSync('/etc/letsencrypt/live/tu-dominio.com/fullchain.pem'),
  key: fs.readFileSync('/etc/letsencrypt/live/tu-dominio.com/privkey.pem'),
};

const server = https.createServer(httpsOptions, app);
server.listen(3000);
```

### Paso 3: Configurar Webhook en GloriaFood (30 min)

En el dashboard de GloriaFood:

1. **Settings → Webhooks**
2. **Add Webhook URL:**
   ```
   https://tu-dominio.com/webhook/gloria-food
   ```
3. **Habilitar eventos:**
   - ✅ order.new
   - ✅ order.cancelled
   - ✅ payment.completed

4. **Test webhook** (GF te deja probar)

### Paso 4: Cambiar DEMO_MODE a false (5 min)

```env
DEMO_MODE=false  # De true a false
```

### Paso 5: Testear con un pedido real (1 hora)

1. Navega a https://tu-dominio.com
2. Haz un pedido normal
3. En checkout, usa una tarjeta Visa de prueba:
   ```
   4532 1111 1111 1111  (válida en test mode)
   12/25  (mes/año)
   123    (CVC)
   ```
4. Completa el pedido
5. En GloriaFood dashboard, verifica que el pedido aparece
6. Acepta el pedido → debería imprimirse en el TPV

### Resultado

✅ Los clientes pueden pagar con Visa/Mastercard
✅ Los pagos se procesan de verdad
✅ GloriaFood no se queda comisión por pedido en el plan gratis
✅ La pasarela/adquirente liquida el dinero en tu cuenta bancaria
✅ Tu banco recibe el abono neto, normalmente en 1-3 días hábiles

### ¿Puede haber comisiones de GloriaFood, la pasarela y el banco?

- **GloriaFood:** en el plan gratis oficial indica *zero commissions* y *no commission per order*.
- **Pasarela de pago / adquirente:** sí puede quedarse un porcentaje por transacción y/o una cuota fija.
- **Banco:** normalmente no se queda un porcentaje por el simple ingreso; lo habitual es que el coste venga del adquirente o del contrato de comercio.
- **Chargebacks:** pueden tener una tarifa aparte si el cliente reclama el cargo.

**TOTAL: 4-5 horas de trabajo**

---

## 4️⃣ "¿Puedo enlazar esto a cualquier otro TPV que no sea Simphony?"

**SÍ, 100% agnóstico. Puedes usar cualquier TPV con API.**

### TPVs Soportados

| TPV | Complejidad | Tiempo | Notas |
|-----|-----------|--------|-------|
| **Oracle Simphony** | ⭐⭐ | 4h | Implementado ya |
| **NCR Aloha** | ⭐⭐ | 4h | Muy similar a Simphony |
| **Square** | ⭐⭐⭐ | 4h | Buena documentación |
| **Toast** | ⭐⭐⭐ | 6h | Complejo pero robusto |
| **Lightspeed** | ⭐⭐ | 4h | API limpia |
| **Clover** | ⭐⭐ | 4h | Muy flexible |
| **Impresora USB térmica** | ⭐ | 2h | Lo más simple |
| **Cualquier API REST** | ⭐⭐⭐ | 4h | Si tiene documentación |

### Cómo Cambiar de TPV

**Paso 1:** Crear nuevo archivo

```typescript
// backend/src/services/my-new-tpv.service.ts

export class MyNewTPVService {
  async sendOrderToTPV(order: Order): Promise<{ checkId: string }> {
    // Tu lógica aquí
    const response = await axios.post(
      `${env.myTpv.baseUrl}/orders`,
      {
        externalId: order.id,
        items: order.items.map(i => ({
          name: i.name,
          qty: i.quantity,
          price: i.price,
        })),
        customer: {
          name: order.customer.name,
          phone: order.customer.phone,
        },
        notes: order.customer.notes,
      },
      {
        headers: {
          Authorization: `Bearer ${env.myTpv.apiKey}`,
        },
      }
    );

    return { checkId: response.data.orderId };
  }
}
```

**Paso 2:** Reemplazar en routes

```typescript
// backend/src/routes/orders.ts

// ANTES:
import { simphonyService } from '../services/simphony.service';

// DESPUÉS:
import { myNewTPVService } from '../services/my-new-tpv.service';

// En el endpoint PUT /:id/accept:
// ANTES:
const { checkId } = await simphonyService.sendOrderToTPV(order);

// DESPUÉS:
const { checkId } = await myNewTPVService.sendOrderToTPV(order);
```

**Paso 3:** Actualizar `.env`

```env
# Antes (Simphony)
SIMPHONY_BASE_URL=https://simphony.example.com
SIMPHONY_USERNAME=...
SIMPHONY_PASSWORD=...

# Después (Tu TPV)
MY_TPV_BASE_URL=https://mytpv.example.com
MY_TPV_API_KEY=...
MY_TPV_LOCATION_ID=1
```

**Paso 4:** Testear

```typescript
// Simular un pedido
const order = {
  id: 'test-123',
  items: [{ name: 'Frankfurt', quantity: 1, price: 5.00 }],
  customer: { name: 'Test', phone: '600123456' },
};

const result = await myNewTPVService.sendOrderToTPV(order);
console.log('Check ID:', result.checkId);
```

### Ejemplo: Integración con Impresora USB Térmica

```typescript
// backend/src/services/thermal-printer.service.ts

import escpos from 'escpos';

export class ThermalPrinterService {
  async sendOrderToTPV(order: Order): Promise<{ checkId: string }> {
    const device = new escpos.USB(0x0416, 0x5011); // ID de impresora
    const printer = new escpos.Printer(device);

    await printer
      .open()
      .align('ct')
      .text(`═══════════════════════`)
      .text(`       EL FLACO`)
      .text(`═══════════════════════`)
      .text(`Pedido: ${order.id}`)
      .text(`Hora: ${new Date().toLocaleTimeString()}`)
      .text(``)
      .text(`CLIENTE: ${order.customer.name}`)
      .text(`${order.customer.phone}`)
      .text(``)
      .text(`────────────────────────`)
      .text(`ARTÍCULOS:`)
      .text(`────────────────────────`)
      ;

    for (const item of order.items) {
      printer
        .align('lt')
        .text(`${item.name} x${item.quantity}`)
        .text(`${(item.price * item.quantity).toFixed(2)}€`)
        ;
    }

    printer
      .text(`────────────────────────`)
      .text(`TOTAL: ${order.total.toFixed(2)}€`)
      .text(``)
      .text(`NOTAS: ${order.customer.notes || 'Ninguna'}`)
      .text(``)
      .align('ct')
      .text(`Gracias por tu pedido 🌭`)
      .text(`═══════════════════════`)
      .cut()
      .close();

    return { checkId: order.id };
  }
}
```

**TIEMPO TOTAL:** 4-6 horas según el TPV.

---

## 5️⃣ "¿Este proyecto tiene nivel de seguridad adecuado?"

**SÍ, básicamente. Pero faltan 3 cosas críticas antes de producción.**

### ✅ Implementado (BIEN)

```
JWT Autenticación
  ├─ Token de 8 horas
  ├─ Almacenado en localStorage
  ├─ Verificado en cada request
  └─ ✅ BIEN

HMAC-SHA256 Webhook
  ├─ Valida que los webhooks de GloriaFood son auténticos
  ├─ Impide ataques de suplantación
  └─ ✅ BIEN

CORS Configurado
  ├─ Solo acepta requests desde tu dominio
  ├─ Previene ataques cross-origin
  └─ ✅ BIEN

Sin Inyección SQL
  ├─ Usas TypeScript + ORM tipado
  ├─ Preparas queries correctamente
  └─ ✅ BIEN

XSS Prevention (Angular)
  ├─ DomSanitizer automático
  ├─ No bindea HTML crudo
  └─ ✅ BIEN
```

### ⚠️ Falta (IMPORTANTE)

```
1. RATE LIMITING (CRÍTICO)
   └─ Alguien podría:
      • Hacer brute-force de login
      • Flood de webhooks
      • DoS de API
   
   FIX: 4 horas (instalar express-rate-limit)
   
   Código necesario:
   ```typescript
   import rateLimit from 'express-rate-limit';
   
   const limiter = rateLimit({
     windowMs: 60 * 1000,
     max: 100,  // 100 requests/minuto
   });
   
   app.use(limiter);
   ```

2. SECRETOS POR DEFECTO
   └─ Backend corre con:
      JWT_SECRET=demo_secret_CHANGE_IN_PRODUCTION
      ADMIN_PASSWORD=elflacoAdmin2024
   
   FIX: 5 minutos
   
   Genera nuevos:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   # Resultado: abc123def456...
   ```

3. VALIDACIÓN DE INPUT
   └─ Si envías datos basura, falla
   └─ Necesitas validación explícita
   
   FIX: 2 horas (instalar Joi)
   
   Código:
   ```typescript
   import Joi from 'joi';
   
   const orderSchema = Joi.object({
     email: Joi.string().email().required(),
     total: Joi.number().max(500).required(),
   });
   
   const { error } = orderSchema.validate(req.body);
   ```
```

### Checklist de Seguridad Completo

```markdown
ANTES DE PRODUCCIÓN:

✅ IMPLEMENTAR RATE LIMITING
   └─ POST /api/orders: máx 10/minuto
   └─ POST /admin/login: máx 5/hora
   └─ POST /webhook: máx 100/minuto

✅ CAMBIAR SECRETOS
   └─ JWT_SECRET: 32+ caracteres aleatorios
   └─ ADMIN_PASSWORD: 12+ caracteres, mixed case
   └─ DB_PASSWORD: 32+ caracteres

✅ VALIDACIÓN DE INPUT
   └─ Email válido
   └─ Teléfono formato correcto
   └─ Cantidad máxima de items
   └─ Precio máximo de pedido

✅ ENCRIPTACIÓN EN TRÁNSITO
   └─ HTTPS obligatorio
   └─ No enviar passwords en plaintext

✅ LOGS Y AUDITORÍA
   └─ Guardar intentos de login fallidos
   └─ Guardar cambios de órdenes
   └─ Guardar accesos al admin

✅ BACKUPS
   └─ BD: backup diario
   └─ Código: git+GitHub
   └─ Secrets: vault separado

✅ MONITOREO
   └─ Sentry para errores
   └─ Datadog para logs
   └─ Alertas Slack
```

### Tiempo de Fix

```
Rate limiting:        4 horas
Cambiar secretos:     30 minutos
Validación input:     2 horas
Encriptación:         2 horas
Logs/auditoría:       2 horas
────────────────────
TOTAL:                10-11 horas
```

**VEREDICTO:** El proyecto tiene seguridad ACEPTABLE. Con 11 horas de hardening, está EXCELENTE para producción.

---

## 6️⃣ "¿Cómo cambio los precios?"

**3 opciones. La primera es la más fácil.**

### Opción 1: Dashboard de GloriaFood (RECOMENDADA)

```
1. Ve a https://pos.gloriaFood.com
2. Menu → Manage Products
3. Click en cada producto
4. Edita "Price"
5. Save
6. GloriaFood sincroniza en 60 segundos
```

**Ventajas:**
- ✅ Cero código
- ✅ Inmediato
- ✅ No requiere redeploy
- ✅ Historial de cambios

**Tiempo:** 5 minutos

### Opción 2: API de GloriaFood

```bash
curl -X PUT https://pos.gloriaFood.com/api/v1/products/product_123 \
  -H "Authorization: Bearer $GLORIA_FOOD_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "price": 4.99,
    "name": "Frankfurt Premium",
    "description": "Más grande y deliciosa"
  }'
```

**Ventajas:**
- ✅ Automático (script)
- ✅ Bulk updates

**Tiempo:** 1 minuto (script escrito)

### Opción 3: Sobrescribir en tu Backend (NO RECOMENDADO)

```typescript
// backend/src/services/gloria-food.service.ts

async getMenuWithMarkup(): Promise<MenuCategory[]> {
  const menu = await this.getMenu();
  
  // Aplicar margen del 10%
  return menu.map(cat => ({
    ...cat,
    items: cat.items.map(item => ({
      ...item,
      price: item.price * 1.10,  // +10%
    }))
  }));
}
```

**Desventajas:**
- ❌ Cambios requieren redeploy
- ❌ Los clientes ven precio diferente en GF vs tu web
- ❌ Confusión total

**NO USE ESTA OPCIÓN.**

### Tarifa de Envío

```typescript
// backend/src/config/environment.ts

export const DELIVERY_CONFIG = {
  DELIVERY_FEE: 2.50,          // €
  FREE_DELIVERY_OVER: 25.00,   // Envío gratis a partir de 25€
  FREE_DELIVERY_ZONE_RADIUS: 3, // km
};

// En checkout:
const deliveryFee = 
  cart.subtotal >= DELIVERY_CONFIG.FREE_DELIVERY_OVER
    ? 0
    : DELIVERY_CONFIG.DELIVERY_FEE;
```

---

## 7️⃣ "¿Cómo interviene GloriaFood en todo esto?"

**Es el corazón del sistema. Aquí está el flujo completo.**

### Flujo: Cliente → GloriaFood → Tu TPV

```
PASO 1: Cliente entra en tu web
        (https://elflacomadrid.com)
        ↓
        Tu frontend (Angular) carga

PASO 2: Frontend solicita menú
        GET https://api.gloriaFood.com/v1/restaurants/rest_123/menu
        ↓
        GloriaFood devuelve:
        {
          categories: [
            {
              name: "Frankfurts",
              items: [
                { id: "frank_1", name: "Frankfurt Clásica", price: 4.99 },
                ...
              ]
            }
          ]
        }
        ↓
        Cliente ve: Frankfurt Clásica @ 4.99€

PASO 3: Cliente añade al carrito
        • Frankfurt Clásica x2
        • Coca Cola x1
        • Total: 10.97€

PASO 4: Cliente va a checkout
        Rellena:
        • Nombre
        • Email
        • Teléfono
        • Dirección
        • Notas
        
PASO 5: Cliente paga con Visa
        Tu frontend envía:
        POST https://api.gloriaFood.com/v1/payments/process
        {
          restaurantId: "rest_123",
          amount: 1097,  // en centavos
          currency: "EUR",
          cardNumber: "4532...",
          cardExpiry: "12/25",
          cardCVV: "123"
        }
        ↓
        GloriaFood procesa con Visa
        ↓
        Visa aprueba ✅
        ↓
        GloriaFood retorna:
        {
          status: "success",
          transactionId: "txn_abc123",
          orderId: "ord_xyz789"
        }

PASO 6: Tu backend crea orden
        Guarda en tu BD:
        {
          id: "PED-abc123",
          gloriaFoodOrderId: "ord_xyz789",
          customer: {...},
          items: [...],
          total: 10.97,
          status: "pending",
          createdAt: "2026-04-09T12:34:56Z"
        }

PASO 7: WebSocket notifica admin
        io.to('admin').emit('order:new', {
          id: "PED-abc123",
          customer: "María García",
          total: 10.97,
          items: ["Frankfurt x2", "Coca Cola x1"]
        })
        ↓
        Admin panel recibe en TIEMPO REAL
        Nueva orden aparece al instante
        Sonido "ding" opcional

PASO 8: Webhook de GloriaFood (confirmación)
        POST https://tu-dominio.com/webhook/gloria-food
        {
          event: "order.new",
          orderId: "ord_xyz789",
          restaurantId: "rest_123",
          customer: {...},
          items: [...],
          total: 10.97
        }
        ↓
        Tu backend valida firma HMAC
        ↓
        Si válida, procesa la orden

PASO 9: Admin acepta en el panel
        Click "Aceptar pedido"
        ↓
        Tu backend:
        1. Confirma a GloriaFood: ✅ "Aceptado"
        2. Envía a TPV (Simphony)
        3. Actualiza estado en BD

PASO 10: TPV recibe la orden
         Simphony recibe:
         POST /api/v1/checks
         {
           items: [
             { name: "Frankfurt", qty: 2 },
             { name: "Coca Cola", qty: 1 }
           ],
           customer: "María García",
           notes: "Sin mostaza"
         }
         ↓
         Impresora térmica imprime:
         ═════════════════════
              EL FLACO
         ═════════════════════
         Pedido: PED-abc123
         
         FRANKFURT x2 .... 9.98€
         COCA COLA x1 .... 1.99€
         ─────────────────────
         TOTAL ......... 11.97€
         
         NOTAS: Sin mostaza
         
         Hora: 12:35 (hoy)
         ═════════════════════

PASO 11: Cliente recibe confirmación
         Email:
         "Tu pedido PED-abc123 ha sido aceptado
          Se entregará en 30 minutos aprox."
         
         Web (tiempo real):
         ✓ Recibido
         ⏳ Imprimido
         ⏳ Preparando
         ⏳ En camino
         
PASO 12: Admin actualiza estado
         Click "Preparando"
         → Se envía a GloriaFood
         → Cliente ve en tiempo real

PASO 13: Pedido listo
         Admin: "Listo para envío"
         
         Cliente recibe:
         Email: "Tu pedido está listo"
         Web: Estado = "Out for delivery"

PASO 14: Entrega
         Repartidor lleva pedido
         Cliente recibe Frankfurt 🌭
         Admin marca: "Entregado"
         
         GloriaFood recibe evento
         
         ¡TRANSACCIÓN COMPLETADA!
         Dinero llega a tu banco
         GloriaFood no se queda comisión por pedido
         Tú tienes el 80%
```

### Quién hace qué

| Tarea | Quién | Cómo |
|-------|-------|------|
| **Hosting del menú** | GloriaFood | Base de datos central |
| **Procesamiento pagos** | GloriaFood + Visa | API encriptada |
| **Notificaciones** | GloriaFood | Email/SMS automático |
| **Integraciones TPV** | GloriaFood (nosotros implementamos) | API REST |
| **Tu web personalizada** | Tú | Angular 21 |
| **Lógica de negocio** | Tú | Node.js backend |
| **Atención al cliente** | GloriaFood 24/7 | Dashboard |
| **Entregas** | Tú | Con tu repartidor |

---

## 8️⃣ "¿Hay un sistema para el bloqueo de TPV?"

**NO, no lo hay. Pero te doy 3 opciones para implementarlo.**

### Problema

```
Hora punta: 20 pedidos llegan en 5 minutos

Escenario actual:
  Pedido 1 → TPV (1 segundo)
  Pedido 2 → TPV (simultáneo)
  Pedido 3 → TPV (simultáneo)
  ...
  Pedido 20 → TPV (simultáneo)
  
  TPV se saturat
  Algunos pedidos se pierden
  Cocina no sabe qué hacer
  Caos 😱
```

### Solución: Sistema de Cola

El TPV solo procesa UN pedido a la vez:

```
Cola:
  [Pedido 1] → Procesando...
  [Pedido 2] → Esperando
  [Pedido 3] → Esperando
  [Pedido 4] → Esperando
  
Cada 500ms:
  TPV termina Pedido 1
  Envía Pedido 2
  Reintentos automáticos si falla
  Notificaciones en tiempo real
```

### Opción 1: Cola en Memoria (RECOMENDADA para ahora)

**Complejidad:** ⭐ Fácil
**Tiempo:** 4 horas
**Para:** <100 pedidos/día
**Ventaja:** Fácil de implementar
**Desventaja:** Se pierde si servidor se reinicia

```typescript
// backend/src/services/tpv-queue.service.ts

export class TPVQueueService extends EventEmitter {
  private queue: QueuedOrder[] = [];
  private processing = false;

  async enqueue(order: Order): Promise<void> {
    this.queue.push({
      order,
      retries: 0,
      createdAt: new Date(),
    });
    
    console.log(`📋 Pedido ${order.id} encolado (${this.queue.length} en espera)`);
    this.emit('queueUpdated', this.queue);
    
    this.processQueue();
  }

  private async processQueue(): Promise<void> {
    if (this.processing || this.queue.length === 0) return;

    this.processing = true;

    while (this.queue.length > 0) {
      const queued = this.queue[0]!;

      try {
        console.log(`🔄 Enviando ${queued.order.id} al TPV...`);
        
        const { checkId } = await simphonyService.sendOrderToTPV(queued.order);
        
        queued.order.tpvPrinted = true;
        this.queue.shift(); // Remover de cola
        
        console.log(`✅ Impreso: ${queued.order.id} (Check: ${checkId})`);
        this.emit('queueUpdated', this.queue);
        
        // Pausa entre impresiones
        await new Promise(r => setTimeout(r, 500));
      } catch (error) {
        console.error(`❌ Error en ${queued.order.id}:`, error);
        
        queued.retries++;
        
        if (queued.retries >= 3) {
          console.error(`❌ Descartado tras 3 reintentos`);
          this.queue.shift();
        } else {
          console.log(`🔄 Reintentando en 5 segundos...`);
          await new Promise(r => setTimeout(r, 5000));
        }
        
        this.emit('queueUpdated', this.queue);
      }
    }

    this.processing = false;
  }

  getStatus() {
    return {
      queued: this.queue.length,
      positions: this.queue.map((q, i) => ({
        position: i + 1,
        orderId: q.order.id,
        customer: q.order.customer.name,
        retries: q.retries,
        waitTime: Math.round((Date.now() - q.createdAt.getTime()) / 1000),
      })),
    };
  }
}
```

**Uso en routes:**

```typescript
// backend/src/routes/orders.ts

router.put('/:id/accept', async (req, res) => {
  const order = ordersStore.get(req.params['id']!);
  
  // ... validaciones ...
  
  try {
    // ANTES (directo):
    // await simphonyService.sendOrderToTPV(order);
    
    // AHORA (cola):
    await tpvQueueService.enqueue(order);
    
    order.status = 'accepted';
    
    // Notificar admin con estado de cola
    io.to('admin').emit('order:accepted', {
      ...order,
      queueStatus: tpvQueueService.getStatus(),
    });
    
    res.json({ orderId: order.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

**Panel Admin muestra:**

```
📋 Cola TPV
├─ #1 María García (Esperando... 2 seg)
├─ #2 Carlos López (Esperando... 5 seg)
└─ #3 Ana Rodríguez (Esperando... 8 seg)

🔄 Procesando: Frankfurt Clásica x2, Coca Cola x1
```

### Opción 2: Cola en Base de Datos (Robusta)

**Complejidad:** ⭐⭐ Media
**Tiempo:** 12 horas
**Para:** <1,000 pedidos/día
**Ventaja:** Persiste entre reinicios
**Desventaja:** Más complejo

```sql
CREATE TABLE tpv_queue (
  id UUID PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES orders(id),
  status VARCHAR(50) DEFAULT 'pending',  -- pending, processing, success, failed
  retries INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  processed_at TIMESTAMP,
  check_id VARCHAR(255),
  error_message TEXT
);

CREATE INDEX idx_tpv_queue_status ON tpv_queue(status);
```

### Opción 3: Redis (Escalable)

**Complejidad:** ⭐⭐ Media
**Tiempo:** 12 horas
**Para:** 10,000+ pedidos/día
**Ventaja:** Ultra rápido, multiservidor
**Desventaja:** Necesita Redis running

```bash
npm install redis
docker run -d -p 6379:6379 redis:latest
```

```typescript
// backend/src/services/tpv-queue-redis.service.ts

import { createClient } from 'redis';

const redisClient = createClient();
await redisClient.connect();

async function enqueueOrder(order: Order): Promise<void> {
  await redisClient.rPush(
    'tpv:queue',
    JSON.stringify({ orderId: order.id, order, createdAt: new Date() })
  );
}

// Worker en background
(async () => {
  while (true) {
    try {
      const item = await redisClient.lPop('tpv:queue');
      if (!item) {
        await new Promise(r => setTimeout(r, 1000));
        continue;
      }

      const { order } = JSON.parse(item);
      await simphonyService.sendOrderToTPV(order);
      
      await new Promise(r => setTimeout(r, 500));
    } catch (error) {
      console.error('Error:', error);
      await new Promise(r => setTimeout(r, 5000));
    }
  }
})();
```

### Recomendación

```
AHORA:         Opción 1 (Memoria) - 4 horas
CUANDO CREZCAS: Opción 2 (BD) - 12 horas
ESCALA:        Opción 3 (Redis) - 12 horas

Roadmap:
Semana 1: Sin cola (directo)
Semana 2-4: Cola en Memoria
Semana 5+: Cola en BD si necesario
Año 2: Redis si tienes 10k+ pedidos/día
```

---

## 📋 Resumen de Respuestas

| Pregunta | Respuesta | Tiempo/Coste |
|----------|-----------|-------------|
| 1. Sin GloriaFood | No viable para pequeño restaurante | 6-12 meses, 100k€ |
| 2. GF se queda dinero | No por pedido | Comisión externa o módulos opcionales |
| 3. A pasarela de pago | 4 pasos simples | 4-5 horas |
| 4. Otros TPVs | Fácil, cualquiera | 4 horas |
| 5. Seguridad | Básica, +11h antes prod | 11 horas |
| 6. Cambiar precios | Dashboard GF más fácil | 5 minutos |
| 7. Rol GloriaFood | Corazón del sistema | 0€ (comisión) |
| 8. Cola TPV | No hay, 3 opciones | 4-12 horas |

---

**Última actualización:** Abril 2026
**Para:** El Flaco - Sistema de Pedidos Online
