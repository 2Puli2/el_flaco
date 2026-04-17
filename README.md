# 🌭 El Flaco — Sistema de Pedidos Online

Demo funcional de web de restaurante con pedidos a domicilio, pasarela de pago Visa y notificación a TPV físico mediante Oracle Simphony GI.

**👉 [Resumen Ejecutivo (5 min)](RESUMEN_EJECUTIVO.md) | [📖 Documentación Completa](#-documentación-y-guías)**

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| **Frontend** | Angular 21 (Standalone, Signals, Control Flow moderno) |
| **Backend** | Node.js + Express + TypeScript |
| **Pedidos / Pagos** | GloriaFood API |
| **TPV (POS)** | Oracle Simphony GI (SIMGI) |
| **Tiempo real** | Socket.io (WebSockets) |
| **Autenticación** | JWT |

## Estructura del proyecto

```
el-flaco/
├── frontend/          ← Angular 21
│   └── src/app/
│       ├── core/      ← Modelos, servicios, guards
│       ├── shared/    ← Navbar, Footer
│       └── features/  ← Páginas y admin panel
└── backend/           ← Node.js + Express
    └── src/
        ├── routes/    ← webhook, orders, admin
        └── services/  ← gloriaFood, simphony, auth
```

## Requisitos previos

- Node.js >= 20.x
- npm >= 10.x
- Cuenta GloriaFood activa (https://www.gloriaFood.com)
- (Opcional) Oracle Simphony GI configurado

## Instalación rápida

```bash
# 1. Backend
cd backend
cp .env.example .env
# → Editar .env con tus credenciales reales de GloriaFood
npm install
npm run dev        # Puerto 3000

# 2. Frontend (en otra terminal)
cd frontend
npm install
npm start          # Puerto 4200
```

## URLs de acceso

| URL | Descripción |
|-----|-------------|
| http://localhost:4200 | Web pública |
| http://localhost:4200/admin/login | Panel administrador |
| http://localhost:3000/health | Health check API |
| http://localhost:3000/webhook/gloria-food | Webhook GloriaFood |

## Credenciales demo (admin)

```
Usuario:    admin
Contraseña: elflacoAdmin2024
```

## Flujo completo de un pedido

```
Cliente selecciona productos
        ↓
    Añade al carrito
        ↓
  Rellena datos y dirección
        ↓
  Paga con Visa (GloriaFood/Stripe)
        ↓
GloriaFood → Webhook → Backend Node.js
        ↓
Backend → Oracle Simphony GI → TPV físico imprime ticket
        ↓
Admin ve pedido en tiempo real (WebSocket)
        ↓
Admin acepta/cancela/modifica
```

## Panel de administrador

| Función | Descripción |
|---------|-------------|
| 🟢/🔴 Toggle | Activa o desactiva la recepción de pedidos |
| 📋 Pedidos | Lista en tiempo real con WebSocket |
| ✅ Aceptar | Acepta el pedido y envía al TPV para imprimir |
| ❌ Cancelar | Cancela con motivo |
---

## 📖 Documentación y Guías

Este proyecto incluye varias guías completas:

### 1. **[MANUAL_DE_USO.md](MANUAL_DE_USO.md)** - Guía técnica completa
   - ✅ Cómo pasar a la pasarela de pago (producción)
   - ✅ Integración con otros TPVs (no solo Simphony)
   - ✅ Evaluación de seguridad del proyecto
   - ✅ Cómo cambiar precios en producción
   - ✅ Rol completo de GloriaFood en la arquitectura
   - ✅ Sistema de cola para TPV bloqueado (3 implementaciones)

### 2. **[ANALISIS_GLORIAFOOD_Y_MONETIZACION.md](ANALISIS_GLORIAFOOD_Y_MONETIZACION.md)** - Análisis estratégico
   - ¿Es posible sin GloriaFood? (comparación detallada)
   - ¿GloriaFood se queda dinero por usar su API? (modelo de monetización)
   - Comisiones reales y breakeven
   - Cuándo merecía la pena tu propia plataforma vs. GloriaFood
   - Roadmap de crecimiento para El Flaco

### 3. **[GUIA_PRIMERAS_PRUEBAS.md](GUIA_PRIMERAS_PRUEBAS.md)** - Testing manual
   - 17 tests detallados del flujo completo
   - Testing del panel admin
   - Testing de tiempo real (WebSockets)
   - Testing de API REST
   - Testing de seguridad
   - Checklist final

### 4. **[GUIA_ITERACION_PRODUCCION.md](GUIA_ITERACION_PRODUCCION.md)** - Roadmap a producción
   - 9 fases desde demo a live
   - Setup de PostgreSQL + esquema SQL
   - Certificados SSL
   - Integración completa con GloriaFood
   - Security hardening paso a paso
   - Deployment (Railway, AWS, Docker)
   - Costes reales estimados

### 5. **[RESPUESTAS_DIRECTAS.md](RESPUESTAS_DIRECTAS.md)** - Tus 8 preguntas respondidas
   - Sin GloriaFood, ¿es viable?
   - ¿GloriaFood se queda dinero?
   - Pasos para pasarela de pago
   - Integración con otros TPVs
   - Evaluación de seguridad
   - Cambio de precios
   - Rol completo de GloriaFood
   - Sistema de cola para TPV

### 6. **[RESUMEN_EJECUTIVO.md](RESUMEN_EJECUTIVO.md)** - Una página para entender todo (5 min)
   - Comparativa sin/con GloriaFood
   - Dinero: comisiones y rentabilidad
   - Pasos hacia producción
   - Checklist final

### 7. **[INDICE_DOCUMENTACION.md](INDICE_DOCUMENTACION.md)** - Índice maestro
   - Tabla de contenidos
   - Respuestas directas a preguntas
   - Cheat sheets rápidos
   - Próximos pasos recomendados

---

## Integración GloriaFood

La integración usa la API de GloriaFood para:
- Recibir pedidos via webhook (`POST /webhook/gloria-food`)
- Confirmar o cancelar pedidos
- Abrir/cerrar el restaurante online

Configura el webhook en tu dashboard de GloriaFood apuntando a:
```
https://TU_DOMINIO/webhook/gloria-food
```

## Integración Oracle Simphony GI (TPV)

Documentación oficial: https://docs.oracle.com/en/industries/food-beverage/simphony/simgi/

El backend usa el endpoint `POST /api/v1/checks` de Simphony GI para:
1. Autenticarse con credenciales del servidor Simphony
2. Crear el "check" (ticket) en el POS
3. El TPV físico imprime automáticamente el pedido

Configura en `.env`:
```env
SIMPHONY_BASE_URL=https://tu-simphony-server.com
SIMPHONY_USERNAME=usuario
SIMPHONY_PASSWORD=contraseña
SIMPHONY_LOCATION_ID=1
SIMPHONY_REVENUE_CENTER_ID=1
```

## Modo DEMO

Si `DEMO_MODE=true` en el `.env`, el sistema:
- No llama APIs reales de GloriaFood ni Simphony
- Simula pedidos via `POST /webhook/demo/simulate-order`
- Imprime el ticket formateado en la consola del servidor
- Funciona sin credenciales externas

## Datos inventados del restaurante

| Campo | Valor demo |
|-------|-----------|
| Nombre | El Flaco |
| Dirección | Calle Mayor 42, 28001 Madrid |
| Teléfono | +34 91 234 56 78 |
| Email | info@elflacomadrid.com |
| Horario | L-V 12:00-22:00, S-D 12:00-23:00 |

## Notas para producción

- Nunca commitear `.env` al repositorio
- Activar HTTPS (obligatorio para webhooks y pagos)
- Sustituir almacenamiento en memoria por base de datos (PostgreSQL/MongoDB)
- Revisar política de CORS
- Añadir rate limiting al webhook

---
*Demo desarrollada para comprobar viabilidad del proyecto El Flaco*
*API GloriaFood + Oracle Simphony GI + Angular 21*
