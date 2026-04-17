# 🧪 Guía de Primeras Pruebas - El Flaco

**Objetivo:** Validar que todos los componentes funcionan correctamente antes de ir a producción.

---

## 1. Setup Inicial

### 1.1 Verificar que todo está corriendo

```bash
# Terminal 1: Backend
cd c:\PROYECTOS-PERSONALES\FLACO\el-flaco\backend
npm run dev

# Terminal 2: Frontend
cd c:\PROYECTOS-PERSONALES\FLACO\el-flaco\frontend
npm start
```

Espera a que veas:
```
✅ Backend: 
  ╔══════════════════════════════════════╗
  ║  🌭  EL FLACO — BACKEND INICIADO     ║
  ║  Puerto :  3000                      ║
  ╚══════════════════════════════════════╝

✅ Frontend:
  ➜  Local:   http://localhost:4200/
```

### 1.2 Verificar conectividad

Abre tu navegador:

```
http://localhost:4200/
↓
Deberías ver la página de inicio de El Flaco
```

Si ves errores CORS, el backend no está corriendo. Vuelve a verificar el paso 1.1.

---

## 2. Testing Manual del Flujo Completo

### 2.1 Test 1: Navegar por la web

**Objetivo:** Verificar que la UI se carga correctamente

```
1. Abre http://localhost:4200
2. Verifica:
   ✅ Logo "🌭 El Flaco" visible
   ✅ Navbar con "Inicio", "Carta", carrito
   ✅ Página hero con gradiente rojo
   ✅ 4 tarjetas de features
   ✅ Sección "Quiénes somos"
   ✅ Footer con info
   
3. Haz clic en "🛒 Carrito" (debe estar vacío)
   ✅ Deberías ver "Tu carrito está vacío"
   
4. Haz clic en "Carta"
   ✅ Deberías ver lista de frankfurts, refrescos, etc.
```

### 2.2 Test 2: Menú y productos

**Objetivo:** Verificar que GloriaFood API devuelve datos

```
Abrir http://localhost:4200/menu
```

Checklist:

```
✅ Se cargó el menú desde GloriaFood API:
   Productos visibles:
   ├─ Frankfurt Clásica (4.99€)
   ├─ Frankfurt Premium (6.99€)
   ├─ Frankfurt Doble (8.99€)
   ├─ Frankfurt Picante (5.99€)
   ├─ Frankfurt Vegana (5.49€)
   ├─ Coca Cola 33cl (1.99€)
   ├─ Cerveza (2.50€)
   └─ Ensalada (4.99€)

✅ Cada producto tiene:
   • Foto/emoji
   • Nombre
   • Precio
   • Descripción
   • Badges (si es vegana/picante)
   • Botón "Añadir"

✅ Navbar muestra estado del restaurante:
   • 🟢 Abierto (verde) o
   • 🔴 Cerrado (rojo)
```

### 2.3 Test 3: Carrito

**Objetivo:** Verificar que el carrito funciona

```
EN /menu:

1. Haz clic en "Añadir" en "Frankfurt Clásica"
   ✅ El producto aparece en el carrito
   ✅ El badge del carrito muestra "1"

2. Haz clic en "Añadir" en "Coca Cola"
   ✅ Ahora muestra "2" en el carrito

3. Haz clic en el carrito (🛒 badge)
   ↓ Navegas a /carrito
   ✅ Ves:
      • Frankfurt Clásica x1 @ 4.99€
      • Coca Cola x1 @ 1.99€
      • Subtotal: 6.98€
      • Tarifa entrega: 2.50€
      • TOTAL: 9.48€

4. Prueba controles:
   ✅ Botón + → aumenta cantidad
   ✅ Botón - → disminuye cantidad
   ✅ Botón 🗑️ → elimina producto
   ✅ Al eliminar el último → "Tu carrito está vacío"

5. Añade 3 frankfurts más (total >25€)
   ✅ La tarifa de envío desaparece
   ✅ TOTAL se actualiza
   ✅ Botón "Finalizar pedido" está disponible
```

### 2.4 Test 4: Checkout

**Objetivo:** Validar el formulario y el flujo de pago

```
EN /carrito con items:

1. Haz clic en "Finalizar pedido"
   ↓ Navegas a /checkout
   ✅ Ves:
      • "Tipo de entrega" (delivery/recogida)
      • "Tus datos" (nombre, teléfono, email)
      • "Dirección de entrega" (condicional)
      • "Notas adicionales"
      • "Pago con tarjeta Visa"
      • Resumen del pedido (derecha)

2. Test: Entrega tipo "delivery"
   ✅ Rellena:
      - Nombre: "María García"
      - Teléfono: "600123456"
      - Email: "maria@email.com"
      - Dirección: "Calle Gran Vía 15, 2ºA"
      - Ciudad: "Madrid"
      - Código postal: "28013"
      - Notas: "Sin mostaza"

3. Valida que los campos son requeridos
   ✅ Si dejas alguno vacío y das click "Pedir":
      • Mensaje de error en el campo
      • No envía el formulario

4. Test: Cambiar a "recogida"
   ✅ Al hacer clic en "Recoger en local":
      • Los campos de dirección desaparecen
      • Solo quedan: nombre, email, teléfono

5. Rellena datos de pago DEMO:
   ✅ Tarjeta: 4532 1111 1111 1111
   ✅ CVC: 123
   ✅ Vencimiento: 12/25
   (Estos son números de prueba, no se cobran en DEMO_MODE)

6. Haz clic en "CONFIRMAR PEDIDO Y PAGAR"
   ⏳ Espera 2 segundos (simulación)
   ✅ Deberías navegar a /pedido-confirmado
```

### 2.5 Test 5: Confirmación de pedido

**Objetivo:** Verificar que el pedido se creó exitosamente

```
EN /pedido-confirmado:

✅ Ves:
   • Número de pedido único (ej: "PED-a1b2c3d4")
   • Correo de confirmación enviado a tu email
   • 4 etapas:
     1️⃣ Recibido (✓ completado)
     2️⃣ Imprimido en TPV (gris)
     3️⃣ Preparando (gris)
     4️⃣ En camino (gris)
   • Tiempo estimado: 30 minutos
   • Botón "Volver al menú"

🔍 Verifica en el backend (Terminal 1):
   Deberías ver un log como:
   
   [DEMO TPV] ──── NUEVO PEDIDO RECIBIDO ────
   PEDIDO: PED-a1b2c3d4
   CLIENTE: María García
   
   Frankfurt Clásica x3 ..... 14.97€
   Coca Cola x2 .............. 3.98€
   ────────────────────────────
   Subtotal .................. 18.95€
   Tarifa entrega ............ 0.00€ (>25€)
   ────────────────────────────
   TOTAL ..................... 18.95€
   
   NOTAS: Sin mostaza
   [DEMO TPV] ────────────────────────────
```

---

## 3. Testing del Panel Admin

### 3.1 Test 6: Login admin

**Objetivo:** Verificar autenticación

```
Abre http://localhost:4200/admin/login

✅ Ves:
   • Logo El Flaco
   • Input "Usuario"
   • Input "Contraseña"
   • Botón "Acceder"
   • Hint: "Usuario de prueba: admin / elflacoAdmin2024"

Intenta:
   1. Usuario incorrecto: "usuario" / "password"
      ✅ Error: "Credenciales inválidas"
   
   2. Correctas: "admin" / "elflacoAdmin2024"
      ✅ Navegas a /admin/dashboard
      ✅ El token JWT se guarda en localStorage
```

Verifica en DevTools (F12):

```javascript
// En Console de navegador
localStorage.getItem('adminToken')
// Resultado: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### 3.2 Test 7: Dashboard admin

**Objetivo:** Ver métricas y estado del restaurante

```
EN http://localhost:4200/admin (después de login):

✅ Ves:
   • Sidebar con opciones:
     - Dashboard ← estás aquí
     - Pedidos
     - Configuración
     - Cerrar sesión
   
   • 4 tarjetas de estadísticas:
     1. "Pendientes": 0
     2. "Aceptados": 0
     3. "Hoy": 0
     4. "Ingresos": 0.00€
   
   • Toggle "🔴 Restaurante CERRADO"
     (Si cambias a abierto → 🟢 ABIERTO)
   
   • Tabla de pedidos recientes (vacía aún)
   
   • Botón "🧪 Simular pedido"
```

### 3.3 Test 8: Simular pedido desde admin

**Objetivo:** Validar creación de pedido en tiempo real

```
EN Dashboard:

1. Haz clic en "🧪 Simular pedido"
   ✅ Se crea un pedido automático
   ✅ Aparece en la tabla de pedidos
   ✅ Muestra:
      • Número de pedido
      • Cliente: "Cliente Demo"
      • Estado: "pending" (pendiente)
      • Tiempo: "hace 1 segundo"
      • Acciones: "Aceptar" / "Cancelar"

2. Aceptar el pedido:
   ✅ Estado cambia a "accepted"
   ✅ En el backend ves:
      [DEMO TPV] ──── NUEVO PEDIDO RECIBIDO ────
      (El ticket se imprime automáticamente)

3. En la tabla, haz clic en el pedido:
   ✅ Se expande mostrando:
      • Detalles del cliente
      • Ítems pedidos
      • Total
      • Notas
      • Botones de transición: 
        preparing → ready → out_delivery → delivered
```

### 3.4 Test 9: Gestión de pedidos

**Objetivo:** Validar transiciones de estado

```
EN http://localhost:4200/admin/pedidos:

1. Haz clic en "🧪 Simular pedido" varias veces
   ✅ Se crean varios pedidos
   ✅ Filtros por estado:
      • Todos
      • Pendientes
      • Aceptados
      • Preparando
      • etc.

2. Para cada pedido, prueba:
   
   a) Aceptar (pending → accepted):
      ✅ Click en botón "✅ Aceptar"
      ✅ Se imprime en el TPV (demo: consola)
   
   b) Cambiar a "Preparando":
      ✅ Estado → preparing
   
   c) Cambiar a "Listo":
      ✅ Estado → ready
   
   d) Cambiar a "En reparto":
      ✅ Estado → out_delivery
   
   e) Cambiar a "Entregado":
      ✅ Estado → delivered
      ✅ El pedido desaparece de "activos"

3. Cancelar un pedido:
   ✅ Click en botón "❌ Cancelar"
   ✅ Pide motivo (dropdown)
   ✅ Opciones: "Cliente cancela", "Fuera de zona", etc.
   ✅ Estado → cancelled
```

### 3.5 Test 10: Configuración admin

**Objetivo:** Validar ajustes del restaurante

```
EN http://localhost:4200/admin/configuracion:

✅ Ves:
   • Toggle "Abierto/Cerrado"
   • Info restaurante:
     - Nombre: El Flaco
     - Email
     - Teléfono
     - Dirección
   
   • GloriaFood Info:
     - "Panel de GloriaFood" link
     - Estado de webhook
     - Última sincronización
   
   • Oracle Simphony:
     - TPV Status
     - Configuración env vars
     - Link a documentación
```

---

## 4. Testing en Tiempo Real (WebSockets)

### 4.1 Test 11: Notificaciones en tiempo real

**Objetivo:** Validar que WebSockets funciona

```
SETUP:
1. Abre dos navegadores (o pestañas):
   • Browser 1: http://localhost:4200 (cliente)
   • Browser 2: http://localhost:4200/admin (admin)
   
FLUJO:

1. En Browser 1 (Cliente):
   • Ve a /menu
   • Añade Frankfurt al carrito
   • Ve a /checkout
   • Rellena datos y haz clic en "PEDIR"
   
2. En Browser 2 (Admin):
   ✅ EN TIEMPO REAL:
      • El pedido aparece en el dashboard
      • Sin necesidad de recargar
      • Número de pedidos se actualiza
      • Ingresos se actualiza

3. En Browser 2, acepta el pedido:
   ✅ Estado cambia en tiempo real
   ✅ Avanza a "preparing"
   
4. Vuelve a Browser 1 (Cliente):
   ✅ EN TIEMPO REAL:
      • El estado cambia en /pedido-confirmado
      • Etapas se actualizan sin recargar
      • Progreso visual se muestra
```

---

## 5. Testing de la API REST

### 5.1 Test 12: Endpoints de API

**Objetivo:** Validar que todos los endpoints funcionan

Usa **Postman** o **curl** en PowerShell:

#### A) Obtener menú

```powershell
$response = Invoke-RestMethod -Uri "http://localhost:3000/api/menu" -Method GET
$response | ConvertTo-Json | Out-Host

# Resultado esperado:
# [
#   {
#     "id": "cat_1",
#     "name": "Frankfurts",
#     "items": [ ... ]
#   },
#   ...
# ]
```

#### B) Crear un pedido (sin auth)

```powershell
$body = @{
    customer = @{
        name = "Test User"
        email = "test@example.com"
        phone = "600123456"
        address = "Calle Test 1"
    }
    items = @(
        @{ id = "frank_1"; name = "Frankfurt"; quantity = 2; price = 4.99 }
    )
    type = "delivery"
    paymentMethod = "card"
    total = 9.98
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/orders" `
  -Method POST `
  -Body $body `
  -ContentType "application/json"
```

#### C) Login admin (obtener JWT)

```powershell
$body = @{
    username = "admin"
    password = "elflacoAdmin2024"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:3000/api/admin/login" `
  -Method POST `
  -Body $body `
  -ContentType "application/json"

$token = $response.token
Write-Host "Token: $token"
```

#### D) Obtener pedidos (protegido con JWT)

```powershell
$headers = @{
    Authorization = "Bearer $token"
}

$orders = Invoke-RestMethod -Uri "http://localhost:3000/api/orders" `
  -Method GET `
  -Headers $headers

$orders | ConvertTo-Json | Out-Host
```

#### E) Aceptar un pedido

```powershell
$orderId = $orders[0].id

$body = @{
    estimatedMinutes = 30
} | ConvertTo-Json

$result = Invoke-RestMethod -Uri "http://localhost:3000/api/orders/$orderId/accept" `
  -Method PUT `
  -Body $body `
  -Headers $headers `
  -ContentType "application/json"

Write-Host "Resultado: $($result | ConvertTo-Json)"
```

### 5.2 Test 13: Webhook simulator

**Objetivo:** Probar que el webhook de GloriaFood funciona

```powershell
# Simular webhook de GloriaFood

$body = @{
    event = "order.new"
    orderId = "GF_12345"
    restaurantId = "rest_001"
    customer = @{
        name = "Demo Customer"
        phone = "600999888"
        email = "demo@example.com"
    }
    items = @(
        @{ name = "Frankfurt"; quantity = 2; price = 4.99 }
    )
    total = 9.98
} | ConvertTo-Json

# Nota: Esto fallará en DEMO_MODE porque no valida firma HMAC
# Pero en backend verás el intento

Invoke-RestMethod -Uri "http://localhost:3000/webhook/gloria-food" `
  -Method POST `
  -Body $body `
  -ContentType "application/json"
```

---

## 6. Testing de Seguridad

### 6.1 Test 14: Protección de rutas admin

**Objetivo:** Validar que no se accede sin autenticación

```
1. Sin token, intenta:
   http://localhost:4200/admin
   ✅ Redirige a /admin/login

2. Sin token, intenta API:
   GET http://localhost:3000/api/orders
   ✅ Error 401: Unauthorized

3. Con token inválido:
   GET http://localhost:3000/api/orders \
     -H "Authorization: Bearer INVALID"
   ✅ Error 401: Invalid token
```

### 6.2 Test 15: CORS

**Objetivo:** Validar que CORS está configurado

```powershell
# Desde otro origen (debería fallar)
$response = Invoke-WebRequest -Uri "http://localhost:3000/api/menu" `
  -Method GET `
  -Headers @{ Origin = "http://evil.com" }

# Deberías ver error CORS o que se rechaza la petición
# Intenta desde http://localhost:4200 (la app)
# ✅ Funciona sin problemas
```

### 6.3 Test 16: Rate limiting (cuando lo implementes)

**Objetivo:** Validar que los límites funcionan

```powershell
# Hacer 100 requests rápidas
for ($i = 0; $i -lt 100; $i++) {
    try {
        Invoke-RestMethod -Uri "http://localhost:3000/api/menu" -Method GET
    } catch {
        if ($_.Exception.Response.StatusCode -eq 429) {
            Write-Host "✅ Rate limit alcanzado después de $i requests"
            break
        }
    }
}
```

---

## 7. Testing de Base de Datos (cuando la añadas)

### 7.1 Test 17: Persistencia

```powershell
# 1. Crear un pedido
$body = @{
    customer = @{
        name = "Test User"
        email = "test@example.com"
        phone = "600123456"
    }
    items = @(
        @{ id = "frank_1"; quantity = 1; price = 4.99 }
    )
    type = "delivery"
    total = 4.99
} | ConvertTo-Json

$order1 = Invoke-RestMethod -Uri "http://localhost:3000/api/orders" `
  -Method POST `
  -Body $body `
  -ContentType "application/json"

$orderId = $order1.id

# 2. Reiniciar el backend
# (En terminal: presiona Ctrl+C, luego npm run dev)

# 3. Verificar que el pedido sigue existiendo
$headers = @{ Authorization = "Bearer $token" }

$order2 = Invoke-RestMethod -Uri "http://localhost:3000/api/orders/$orderId" `
  -Method GET `
  -Headers $headers

# ✅ Debería devolver el mismo pedido
if ($order2.id -eq $orderId) {
    Write-Host "✅ Persistencia OK: Pedido recuperado tras reinicio"
}
```

---

## 8. Checklist de Testing Completo

```
✅ FRONTEND
  ✅ Test 1: Navegar por la web
  ✅ Test 2: Menú y productos
  ✅ Test 3: Carrito
  ✅ Test 4: Checkout
  ✅ Test 5: Confirmación

✅ ADMIN PANEL
  ✅ Test 6: Login
  ✅ Test 7: Dashboard
  ✅ Test 8: Simular pedido
  ✅ Test 9: Gestión de pedidos
  ✅ Test 10: Configuración

✅ TIEMPO REAL
  ✅ Test 11: WebSockets

✅ API
  ✅ Test 12: Endpoints REST
  ✅ Test 13: Webhooks

✅ SEGURIDAD
  ✅ Test 14: Rutas protegidas
  ✅ Test 15: CORS
  ✅ Test 16: Rate limiting (opcional)

✅ BASE DE DATOS (posterior)
  ✅ Test 17: Persistencia
```

---

## 9. Reporte de Problemas

Si encuentras errores, registra:

```markdown
## 🐛 Bug Report

**Test afectado:** Test 3 (Carrito)

**Paso:** Añadir producto al carrito

**Error:** 
```
Error: Cannot read property 'addItem' of undefined
```

**Pasos para reproducir:**
1. Navega a /menu
2. Click en "Añadir" 
3. Error inmediato

**Entorno:**
- Angular 21.2.8
- Node 20.11
- Windows 11
- DEMO_MODE: true

**Logs:**
```
[Frontend] Error en cart.service.ts línea 25
[Backend] No errores

**Screenshots:**
[Adjunta captura]

---
```

## 10. Pruebas Avanzadas (opcional)

### Performance

```powershell
# Medir tiempo de carga del menú
Measure-Command {
    Invoke-RestMethod -Uri "http://localhost:3000/api/menu"
} | Select-Object TotalMilliseconds

# Esperado: <100ms
```

### Carga

```bash
# Instalar Apache Bench
# Simular 100 usuarios concurrentes
ab -n 1000 -c 100 http://localhost:3000/api/menu

# Debería aguantar >90% de requests con éxito
```

---

**Nota final:** Estas pruebas están diseñadas para DEMO_MODE=true. Cuando pases a producción con credenciales reales, habrá más validaciones. ✅
