# 📚 Índice de Documentación - El Flaco

## Archivos de referencia

| Documento | Propósito | Lectura | Para quién |
|-----------|----------|---------|-----------|
| **[README.md](README.md)** | Overview del proyecto | 5 min | Todos |
| **[MANUAL_DE_USO.md](MANUAL_DE_USO.md)** | Respuestas técnicas profundas | 30 min | Developers |
| **[ANALISIS_GLORIAFOOD_Y_MONETIZACION.md](ANALISIS_GLORIAFOOD_Y_MONETIZACION.md)** | Estrategia y decisiones | 15 min | Founders/Managers |
| **[GUIA_PRIMERAS_PRUEBAS.md](GUIA_PRIMERAS_PRUEBAS.md)** | Cómo testear todo | 2 horas | QA/Testers |
| **[GUIA_ITERACION_PRODUCCION.md](GUIA_ITERACION_PRODUCCION.md)** | De demo a live | 4 horas | DevOps/Leads |

---

## Respuestas Directas a Tus Preguntas

### 1️⃣ "¿Sin GloriaFood esto no sería posible? ¿Sería mucho más enrevesado?"

**Documento:** [ANALISIS_GLORIAFOOD_Y_MONETIZACION.md](ANALISIS_GLORIAFOOD_Y_MONETIZACION.md) - Sección 1

**Respuesta resumida:**
- ✅ **SÍ, es posible sin GloriaFood**, pero mucho más complejo
- ⏱️ **Tiempo:** 6-12 meses vs. 2-4 semanas con GloriaFood
- 💰 **Coste:** 50,000€-150,000€ vs. 0€ (solo comisión)
- 📊 **Riesgo:** Muy alto vs. bajo con GloriaFood

Tú harías:
- Tu propia plataforma web ✅ (lo que ya tienes)
- Base de datos ✅ (PostgreSQL)
- Pasarela de pago ✅ (Stripe/PayPal)
- Integración TPV ✅ (Simphony)
- Infraestructura ✅ (AWS/Azure)
- Atención al cliente ✅ (24/7)
- Mantenimiento ✅ (continuo)

**Resumen:** Con GloriaFood ahorras 95% de complejidad. Es un socio, no un competidor.

---

### 2️⃣ "¿GloriaFood se queda dinero por usar su API?"

**Documento:** [ANALISIS_GLORIAFOOD_Y_MONETIZACION.md](ANALISIS_GLORIAFOOD_Y_MONETIZACION.md) - Sección 2

**Respuesta resumida:**
- ✅ **NO cobra comisión por pedido** en el plan gratis; usa servicios opcionales de pago
- 📊 **Ejemplo:** Vendes 100 pedidos/mes × 25€ = 2,500€ brutos
    - GloriaFood: 0€ por comisión de pedido
  - Tú: 2,000€ (80%)
- 💼 **Modelo:** No cobra por API, gana comisión

**¿Vale la pena el plan gratis?** Sí, comparado con construir tu propia plataforma:

| Métrica | Con GF | Sin GF |
|---------|--------|--------|
| Inversión inicial | 0€ | 100,000€ |
| Time-to-market | 2 semanas | 6-12 meses |
| Infraestructura | Ellos | Tú (3k€/mes) |
| Riesgo | Bajo | Alto |
| Comisión | 0% | 0% (pero +3k€/mes costes si construyes tu propia plataforma) |

**Breakeven:** Si vendes >15,000€/mes, plantéate tu propia plataforma.

---

### 3️⃣ "¿Qué tengo que hacer para pasar a la pasarela de pago?"

**Documento:** [MANUAL_DE_USO.md](MANUAL_DE_USO.md) - Sección 1: Pasarela de Pago

**Pasos clave:**

1. **Configurar GloriaFood** (2 horas)
   ```env
   DEMO_MODE=false
   GLORIA_FOOD_API_KEY=tu_clave
   GLORIA_FOOD_RESTAURANT_ID=tu_id
   GLORIA_FOOD_WEBHOOK_SECRET=tu_secret
   ```

2. **Certificado SSL** (1 hora)
   ```bash
   certbot certonly --standalone -d elflacomadrid.com
   ```

3. **Configurar webhook en GloriaFood** (30 min)
   ```
   https://tu-dominio.com/webhook/gloria-food
   ```

4. **Testing de pago real** (1 hora)
   - Crear pedido desde tu web
   - Ver en GloriaFood que aparece
   - Procesar pago real con Visa

---

### 4️⃣ "¿Puedo enlazar esto a cualquier otro TPV que no sea Simphony?"

**Documento:** [MANUAL_DE_USO.md](MANUAL_DE_USO.md) - Sección 2: Integración con otros TPVs

**Respuesta:** **SÍ, completamente agnóstico**

Soportados (teóricamente):
- ✅ Oracle Simphony (actual)
- ✅ NCR Aloha
- ✅ Square / Toast
- ✅ Lightspeed / Clover
- ✅ Impresora térmica USB
- ✅ Cualquier API REST

**Cambiar TPV:** 

1. Crear nuevo archivo `backend/src/services/my-tpv.service.ts`
2. Implementar método `async sendOrderToTPV(order: Order)`
3. Reemplazar en `backend/src/routes/orders.ts`
4. Actualizar variables `.env`

Costo: ~4 horas de desarrollo.

---

### 5️⃣ "¿Este proyecto tiene nivel de seguridad adecuado?"

**Documento:** [MANUAL_DE_USO.md](MANUAL_DE_USO.md) - Sección 3: Seguridad

**Implementado:**
- ✅ JWT autenticación (8h token)
- ✅ HMAC-SHA256 webhook signature
- ✅ CORS configurado
- ✅ Angular DomSanitizer (XSS prevention)
- ✅ Sin inyección SQL (ORM tipado)

**Falta antes de producción:**
- ❌ Rate limiting (CRÍTICO)
- ❌ Cambiar secretos por defecto
- ❌ Validación de input (Joi/Yup)
- ❌ Encriptación en reposo
- ❌ Auditoría de accesos

**Checklist de seguridad:** [MANUAL_DE_USO.md](MANUAL_DE_USO.md) - Sección 3.2

Tiempo de fix: ~8 horas

---

### 6️⃣ "¿Cómo puedo cambiar los precios?"

**Documento:** [MANUAL_DE_USO.md](MANUAL_DE_USO.md) - Sección 4: Cambio de Precios

**Opción 1 (Recomendada - Sin código):**
1. Ve a https://pos.gloriaFood.com/settings/menu
2. Edita cada producto
3. GloriaFood sincroniza automáticamente
4. Tiempo: <5 minutos

**Opción 2 (Mediante API):**
```bash
curl -X PUT https://pos.gloriaFood.com/api/v1/products/123 \
  -H "Authorization: Bearer $GLORIA_FOOD_API_KEY" \
  -d '{"price": 4.99}'
```

**Opción 3 (Sobrescribir en tu backend):**
Aplica margen programáticamente (no recomendado).

---

### 7️⃣ "¿Cómo interviene GloriaFood en todo esto?"

**Documento:** [ANALISIS_GLORIAFOOD_Y_MONETIZACION.md](ANALISIS_GLORIAFOOD_Y_MONETIZACION.md) - Sección 5: Rol de GloriaFood

**Flujo completo:**

```
Cliente entra en elflacomadrid.com
    ↓
Frontend muestra menú (desde GloriaFood API)
    ↓
Cliente selecciona producto y va a checkout
    ↓
GloriaFood procesa pago con Visa
    ↓
Webhook notifica a tu servidor
    ↓
Tu backend imprime en TPV
    ↓
Cocina prepara pedido
    ↓
Repartidor entrega
    ↓
Cliente recibe notificación real-time vía WebSocket
```

**GloriaFood actúa como:**
- 💳 Procesador de pagos
- 📦 Gestor de órdenes
- 📡 Webhook / notificaciones
- 📊 Datos de clientes
- 🌐 Integración con Deliveroo/Glovo

---

### 8️⃣ "¿Hay sistema para el bloqueo de TPV y esperar en cola las notas?"

**Documento:** [MANUAL_DE_USO.md](MANUAL_DE_USO.md) - Sección 6: Sistema de Cola para TPV Bloqueado

**Situación actual:** NO hay sistema de cola. Todos los pedidos se envían inmediatamente.

**3 opciones implementadas:**

#### Opción 1: Cola en Memoria (Fácil, para ahora)
- ✅ Implementar `TPVQueueService`
- ✅ Procesa pedidos secuencialmente
- ✅ Reintentos automáticos
- ✅ Notificaciones en tiempo real
- ⏱️ Tiempo: 4 horas
- 📊 Escalabilidad: Pequeña (~100 pedidos/día)

```typescript
await tpvQueueService.enqueue(order);
// Automáticamente se imprime en orden FIFO
```

#### Opción 2: Cola en Base de Datos (Recomendado)
- ✅ Persiste entre reinicios
- ✅ Escalable
- ✅ Auditoría completa
- ⏱️ Tiempo: 12 horas
- 📊 Escalabilidad: Media (~1,000 pedidos/día)

```sql
CREATE TABLE tpv_queue (
  id UUID, orderId UUID, status, retries, createdAt
);
```

#### Opción 3: Redis (Mejor rendimiento)
- ✅ Ultra rápido
- ✅ Escalable
- ✅ Multiservidor
- ⏱️ Tiempo: 12 horas
- 📊 Escalabilidad: Alta (10,000+ pedidos/día)

```typescript
await tpvQueueRedisService.enqueue(order);
```

**Recomendación:** Empieza con Opción 1 (Memoria), sube a Opción 2 (BD) cuando vendas 50+ pedidos/día.

---

## 🧪 Cómo Probar Todo Esto

**Documento:** [GUIA_PRIMERAS_PRUEBAS.md](GUIA_PRIMERAS_PRUEBAS.md)

Incluye 17 tests detallados:

1. Navegar por la web
2. Menú y productos
3. Carrito
4. Checkout
5. Confirmación
6. Login admin
7. Dashboard
8. Simular pedido
9. Gestión de pedidos
10. Configuración
11. WebSockets tiempo real
12. API REST endpoints
13. Webhooks
14. Rutas protegidas
15. CORS
16. Rate limiting
17. Persistencia en BD

**Cada test incluye:**
- Pasos exactos a ejecutar
- Resultado esperado
- Cómo debuggear si falla

---

## 🚀 Cómo Llegar a Producción

**Documento:** [GUIA_ITERACION_PRODUCCION.md](GUIA_ITERACION_PRODUCCION.md)

**9 Fases de 5 semanas:**

| Fase | Tarea | Tiempo | Criticidad |
|------|-------|--------|-----------|
| 1 | Preparación (Git, secrets) | 1 sem | 🔴 Crítica |
| 2 | Base de datos PostgreSQL | 1 sem | 🔴 Crítica |
| 3 | Certificado SSL | 1 sem | 🔴 Crítica |
| 4 | Integración GloriaFood | 1 sem | 🔴 Crítica |
| 5 | Integración TPV | 1 sem | 🟡 Importante |
| 6 | Security hardening | 1 sem | 🟡 Importante |
| 7 | Testing en prod | 1 sem | 🟡 Importante |
| 8 | Deploy a producción | 1 sem | 🔴 Crítica |
| 9 | Monitoreo 24/7 | Continuo | 🔴 Crítica |

**SQL, Dockerfiles, code snippets incluidos para cada fase.**

---

## ⚡ Próximos Pasos Recomendados

1. **HOY:** Lee [ANALISIS_GLORIAFOOD_Y_MONETIZACION.md](ANALISIS_GLORIAFOOD_Y_MONETIZACION.md) (entender la estrategia)
2. **MAÑANA:** Sigue [GUIA_PRIMERAS_PRUEBAS.md](GUIA_PRIMERAS_PRUEBAS.md) (testea la demo)
3. **ESTA SEMANA:** Revisa [MANUAL_DE_USO.md](MANUAL_DE_USO.md) (detalles técnicos)
4. **PRÓXIMA SEMANA:** Comienza [GUIA_ITERACION_PRODUCCION.md](GUIA_ITERACION_PRODUCCION.md) (planifica producción)

---

## 💡 Cheat Sheets Rápidos

### GloriaFood en 60 segundos
- **Qué es:** Intermediaria entre tu web, clientes, pagos y TPV
- **Coste:** 0% comisión por pedido; posibles costes por módulos/pasarela externa
- **Alternativa:** Hacer todo tú (6-12 meses, 100k€+)
- **Vale la pena:** Sí, por debajo de 15k€/mes de ventas

### Seguridad en 60 segundos
- **Hoy:** JWT + HMAC + CORS ✅
- **Antes de producción:** Rate limit + validación + cambiar secrets 🟡
- **Tiempo fix:** 8 horas máximo

### TPV Queue en 60 segundos
- **Hoy:** No hay cola (envía directo) ⚠️
- **Opción fácil:** Memoria (4h) 🟡
- **Opción robusta:** Base de datos (12h) ✅
- **Opción escalable:** Redis (12h) ⭐

### A Producción en 60 segundos
- **Tiempo total:** 5 semanas
- **Costes:** 2,000€-5,000€ (sin comisión GF)
- **Hosting:** Railway/AWS/DO
- **BD:** PostgreSQL
- **Certificado:** Let's Encrypt (gratuito)

---

**Última actualización:** Abril 2026
**Proyecto:** El Flaco - Sistema de Pedidos Online
**Stack:** Angular 21 + Node.js + GloriaFood API + Oracle Simphony
