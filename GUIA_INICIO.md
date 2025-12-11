# 🚀 Guía de Inicio Rápido - PrestaPro

## Paso 1: Iniciar el Servidor

Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
npm start
```

Verás el mensaje:
```
🚀 Servidor PrestaPro ejecutándose en http://localhost:3000
```

## Paso 2: Abrir el Sistema

Abre tu navegador web y ve a:
```
http://localhost:3000
```

## Paso 3: Flujo de Trabajo Recomendado

### 1️⃣ Abrir la Caja
- Ve a la sección "Caja" (🏦)
- Click en "Abrir Caja"
- Ingresa el saldo inicial (ejemplo: 1000)
- Ingresa tu nombre como cajero
- Click en "Abrir Caja"

### 2️⃣ Registrar Clientes
- Ve a "Clientes" (👥)
- Click en "Nuevo Cliente"
- Selecciona tipo de documento (DNI o RUC)
- Ingresa el número y presiona "🔍 Buscar"
  - El sistema buscará automáticamente los datos
- Completa email y teléfono
- Click en "Guardar Cliente"

### 3️⃣ Crear Préstamos
- Ve a "Préstamos" (💵)
- Click en "Nuevo Préstamo"
- Selecciona un cliente
- Ingresa:
  - Monto del préstamo
  - Tasa de interés (opcional)
  - Fecha de vencimiento
  - Descripción (opcional)
- Click en "Crear Préstamo"

### 4️⃣ Registrar Pagos
- Ve a "Pagos" (💳)
- Click en "Registrar Pago"
- Selecciona el préstamo
  - Verás automáticamente:
    - Saldo pendiente
    - Mora acumulada (si aplica)
    - Total a pagar
- Ingresa el monto a pagar
- Selecciona método de pago:
  - Efectivo
  - Transferencia
  - Tarjeta
  - Flow (pasarela de pago)
- Click en "Registrar Pago"
- Se abrirá automáticamente el comprobante de pago

### 5️⃣ Ver Dashboard
- Ve a "Dashboard" (📊)
- Verás estadísticas en tiempo real:
  - Total de clientes
  - Préstamos activos
  - Total prestado
  - Total cobrado
  - Pagos recientes

### 6️⃣ Cerrar la Caja
- Ve a "Caja" (🏦)
- Click en "Cerrar Caja"
- Confirma el cierre
- Verás el resumen completo:
  - Saldo inicial
  - Total de ingresos
  - Total de egresos
  - Saldo final
  - Diferencias (si las hay)

## 📝 Notas Importantes

### Cálculo de Mora
- La mora se calcula automáticamente al 1% mensual
- Se muestra en la sección de préstamos y al registrar pagos
- Se suma al total a pagar

### Comprobantes de Pago
- Se generan automáticamente al registrar un pago
- Se abren en una nueva ventana
- Incluyen toda la información del pago
- Son imprimibles

### Búsqueda de DNI/RUC
- Usa la API de APIperu
- Autocompleta nombre y dirección
- Funciona para DNI (8 dígitos) y RUC (11 dígitos)

### Pasarela Flow
- Al seleccionar "Flow" como método de pago
- Se abre la pasarela de pago en nueva ventana
- El cliente completa el pago externamente
- El sistema registra la transacción

## ⚠️ Importante

Este sistema usa una base de datos en memoria, lo que significa que:
- Los datos se pierden al reiniciar el servidor
- Es ideal para pruebas y desarrollo
- Para producción, se recomienda integrar MongoDB o PostgreSQL

## 🆘 Solución de Problemas

### El servidor no inicia
```bash
# Reinstala las dependencias
npm install

# Intenta nuevamente
npm start
```

### No puedo registrar pagos
- Asegúrate de que la caja esté abierta
- Verifica que existan préstamos activos

### La búsqueda de DNI/RUC no funciona
- Verifica tu conexión a internet
- El token de APIperu está configurado en el código

## 📞 Contacto

Para soporte adicional, consulta el README.md principal.

---

¡Disfruta usando PrestaPro! 💰✨
