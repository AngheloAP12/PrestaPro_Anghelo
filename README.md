# 💰 PrestaPro - Sistema de Gestión de Préstamos

Sistema profesional y completo para la gestión de préstamos, pagos, control de mora y cuadre de caja.

## ✨ Características Principales

### 🎯 Funcionalidades Core

- **Gestión de Clientes**
  - Registro completo de clientes
  - Búsqueda automática por DNI/RUC usando APIperu
  - Validación de documentos
  - Historial de préstamos por cliente

- **Gestión de Préstamos**
  - Creación y seguimiento de préstamos
  - Cálculo automático de mora (1% mensual)
  - Estados: Activo, Pagado, Vencido
  - Visualización de saldos pendientes

- **Registro de Pagos**
  - Múltiples métodos de pago (Efectivo, Transferencia, Tarjeta, Flow)
  - Generación automática de comprobantes de pago
  - Integración con pasarela Flow
  - Historial completo de pagos

- **Cuadre de Caja**
  - Apertura y cierre de caja
  - Registro de ingresos y egresos
  - Cálculo automático de saldos
  - Reporte de diferencias

- **Dashboard**
  - Estadísticas en tiempo real
  - Pagos recientes
  - Indicadores clave de negocio

## 🔧 Tecnologías Utilizadas

### Backend
- **Node.js** con Express
- Arquitectura modular
- API RESTful
- Base de datos en memoria (fácilmente reemplazable por MongoDB/PostgreSQL)

### Frontend
- **HTML5** semántico
- **CSS3** con variables y gradientes modernos
- **JavaScript** vanilla modular
- Diseño responsive
- Fuente: Inter (Google Fonts)

### Integraciones
- **APIperu**: Búsqueda de DNI y RUC
- **Flow**: Pasarela de pagos

## 📁 Estructura del Proyecto

```
Agile_PrestaPro/
├── backend/
│   ├── config/
│   │   └── config.js          # Configuración de APIs y reglas de negocio
│   ├── data/
│   │   └── database.js        # Base de datos en memoria
│   ├── routes/
│   │   ├── clients.js         # Rutas de clientes
│   │   ├── loans.js           # Rutas de préstamos
│   │   ├── payments.js        # Rutas de pagos
│   │   └── reports.js         # Rutas de reportes y caja
│   └── services/
│       ├── apiPeruService.js  # Servicio de APIperu
│       ├── flowService.js     # Servicio de Flow
│       ├── lateFeesService.js # Cálculo de moras
│       └── receiptService.js  # Generación de recibos
├── public/
│   ├── css/
│   │   ├── main.css           # Estilos principales
│   │   ├── components.css     # Componentes reutilizables
│   │   ├── dashboard.css      # Estilos del dashboard
│   │   ├── forms.css          # Estilos de formularios
│   │   └── tables.css         # Estilos de tablas
│   ├── js/
│   │   ├── api.js             # Cliente API
│   │   ├── app.js             # Aplicación principal
│   │   ├── cashRegister.js    # Módulo de caja
│   │   ├── clients.js         # Módulo de clientes
│   │   ├── dashboard.js       # Módulo de dashboard
│   │   ├── loans.js           # Módulo de préstamos
│   │   ├── payments.js        # Módulo de pagos
│   │   └── utils.js           # Utilidades
│   └── index.html             # Página principal
├── server.js                  # Servidor Express
├── package.json
└── README.md
```

## 🚀 Instalación y Uso

### Requisitos Previos
- Node.js (v14 o superior)
- npm

### Instalación

1. Las dependencias ya están instaladas. Si necesitas reinstalar:
```bash
npm install
```

2. Inicia el servidor:
```bash
npm start
```

3. Abre tu navegador en:
```
http://localhost:3000
```

## 📋 Configuración

### APIs Configuradas

El sistema ya incluye las siguientes configuraciones en `backend/config/config.js`:

**APIperu** (Búsqueda DNI/RUC):
- Token configurado y listo para usar

**Flow** (Pasarela de pagos):
- API Key: Configurada
- Secret Key: Configurada
- Endpoint: Configurado

**Reglas de Negocio**:
- Mora: 1% mensual
- Moneda: PEN (Soles)

## 💡 Uso del Sistema

### 1. Registrar un Cliente
1. Ve a "Clientes"
2. Click en "Nuevo Cliente"
3. Ingresa DNI o RUC y presiona "Buscar" (se autocompletará)
4. Completa los datos adicionales
5. Guarda

### 2. Crear un Préstamo
1. Ve a "Préstamos"
2. Click en "Nuevo Préstamo"
3. Selecciona el cliente
4. Ingresa monto, tasa de interés y fecha de vencimiento
5. Guarda

### 3. Registrar un Pago
1. Ve a "Pagos"
2. Click en "Registrar Pago"
3. Selecciona el préstamo (verás el saldo y mora automáticamente)
4. Ingresa el monto y método de pago
5. Guarda (se generará el comprobante automáticamente)

### 4. Cuadre de Caja
1. Ve a "Caja"
2. Click en "Abrir Caja" e ingresa el saldo inicial
3. Los pagos se registran automáticamente
4. Puedes agregar transacciones manuales
5. Al finalizar, click en "Cerrar Caja" para ver el resumen

## 🎨 Características de Diseño

- **Diseño Moderno**: Gradientes vibrantes y animaciones suaves
- **Responsive**: Funciona en desktop, tablet y móvil
- **Accesible**: Navegación intuitiva y clara
- **Profesional**: Interfaz premium y pulida

## 🔒 Seguridad

- Validación de datos en frontend y backend
- Sanitización de inputs
- Manejo de errores robusto

## 📊 Reportes y Comprobantes

- **Comprobantes de Pago**: Generados automáticamente en formato HTML imprimible
- **Dashboard**: Estadísticas en tiempo real
- **Cuadre de Caja**: Reporte detallado de ingresos y egresos

## 🔄 Próximas Mejoras Sugeridas

- [ ] Integrar base de datos persistente (MongoDB/PostgreSQL)
- [ ] Autenticación de usuarios
- [ ] Exportar reportes a PDF/Excel
- [ ] Notificaciones por email/SMS
- [ ] Recordatorios de pagos vencidos
- [ ] Gráficos y análisis avanzados

## 📝 Licencia

MIT License - Libre para uso personal y comercial

## 👨‍💻 Soporte

Para soporte o consultas, contacta al equipo de desarrollo.

---

**PrestaPro** - Sistema profesional de gestión de préstamos 💰
