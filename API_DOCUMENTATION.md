# 📖 API REST - Documentación Completa

## 📋 Tabla de Contenidos

- [Vista General](#-vista-general)
- [Autenticación](#-autenticación)
- [API de Abonos (caja_abonos)](#-api-de-abonos-caja_abonos)
- [API de Registros de Vehículos (vmov_hev)](#-api-de-registros-de-vehículos-vmov_hev)
- [Modelos de Datos](#-modelos-de-datos)
- [Códigos de Respuesta](#-códigos-de-respuesta)
- [Ejemplos de Uso](#-ejemplos-de-uso)
- [Manejo de Errores](#-manejo-de-errores)

---

## 🎯 Vista General

### **Base URLs**

```
http://localhost:8000/php/api.php          # API de Abonos (caja_abonos)
http://localhost:8000/php/api_vmov.php     # API de Registros de Vehículos (vmov_hev)
```

### **Formato de Respuesta**

Todas las respuestas son en formato JSON con la siguiente estructura:

```json
{
  "success": true | false,
  "data": { ... } | null,
  "message": "Mensaje descriptivo"
}
```

### **Content-Type**

```
Content-Type: application/json
```

### **Métodos HTTP Soportados**

- `GET`: Leer recursos
- `POST`: Crear y actualizar recursos
- `DELETE`: Eliminar recursos

---

## 🔐 Autenticación

### **Estado Actual**

⚠️ **No implementada** - La API actualmente no requiere autenticación.

### **Futuro (Recomendado)**

```http
Authorization: Bearer {token}
```

---

## 📡 API de Abonos (caja_abonos)

**Base URL:** `http://localhost:8000/php/api.php`

### **Endpoints Disponibles**

### **1. Listar Abonos**

Lista todos los abonos con paginación opcional.

```http
GET /api.php?action=listar&limit=100&offset=0
```

#### **Parámetros de Query**

| Parámetro | Tipo    | Requerido | Default | Descripción                    |
| --------- | ------- | --------- | ------- | ------------------------------ |
| `action`  | string  | ✅        | -       | Debe ser "listar"              |
| `limit`   | integer | ❌        | 100     | Número de registros a retornar |
| `offset`  | integer | ❌        | 0       | Número de registros a saltar   |

#### **Respuesta Exitosa**

```json
{
  "success": true,
  "data": {
    "abonos": [
      {
        "id": 1,
        "cedula_emp": 10234567,
        "fecha": "2025-10-26",
        "viajes": 1,
        "saldo": "-5000.00",
        "abono": 0,
        "observacion": "Abono por viaje - Ruta Centro"
      },
      {
        "id": 2,
        "cedula_emp": 10234567,
        "fecha": "2025-10-25",
        "viajes": 2,
        "saldo": "10000.00",
        "abono": 5000,
        "observacion": "Pago parcial en efectivo"
      }
    ],
    "total": 21,
    "limit": 100,
    "offset": 0
  },
  "message": "Abonos obtenidos exitosamente"
}
```

#### **Códigos de Respuesta**

- `200 OK`: Operación exitosa
- `500 Internal Server Error`: Error en la base de datos

---

### **2. Buscar Abono por ID**

Obtiene un abono específico por su ID.

```http
GET /api.php?action=buscar&id=1
```

#### **Parámetros de Query**

| Parámetro | Tipo    | Requerido | Descripción           |
| --------- | ------- | --------- | --------------------- |
| `action`  | string  | ✅        | Debe ser "buscar"     |
| `id`      | integer | ✅        | ID del abono a buscar |

#### **Respuesta Exitosa**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "cedula_emp": 10234567,
    "fecha": "2025-10-26",
    "viajes": 1,
    "saldo": "-5000.00",
    "abono": 0,
    "observacion": "Abono por viaje - Ruta Centro"
  },
  "message": "Abono encontrado"
}
```

#### **Respuesta de Error (No encontrado)**

```json
{
  "success": false,
  "data": null,
  "message": "Abono no encontrado"
}
```

#### **Códigos de Respuesta**

- `200 OK`: Abono encontrado
- `404 Not Found`: Abono no existe
- `400 Bad Request`: ID no proporcionado
- `500 Internal Server Error`: Error en la base de datos

---

### **3. Listar por Fecha**

Lista todos los abonos de una fecha específica.

```http
GET /api.php?action=listar_por_fecha&fecha=2025-10-26
```

#### **Parámetros de Query**

| Parámetro | Tipo   | Requerido | Descripción                 |
| --------- | ------ | --------- | --------------------------- |
| `action`  | string | ✅        | Debe ser "listar_por_fecha" |
| `fecha`   | date   | ✅        | Fecha en formato YYYY-MM-DD |

#### **Respuesta Exitosa**

```json
{
  "success": true,
  "data": {
    "abonos": [
      {
        "id": 1,
        "cedula_emp": 10234567,
        "fecha": "2025-10-26",
        "viajes": 1,
        "saldo": "-5000.00",
        "abono": 0,
        "observacion": "Abono por viaje - Ruta Centro"
      }
    ],
    "fecha": "2025-10-26",
    "total": 5
  },
  "message": "Abonos obtenidos para la fecha 2025-10-26"
}
```

#### **Códigos de Respuesta**

- `200 OK`: Operación exitosa (puede retornar array vacío)
- `400 Bad Request`: Fecha no proporcionada
- `500 Internal Server Error`: Error en la base de datos

---

### **4. Crear Abono**

Crea un nuevo registro de abono.

```http
POST /api.php?action=crear
Content-Type: application/json

{
  "cedula_emp": 10234567,
  "fecha": "2025-10-27",
  "viajes": 1,
  "saldo": 5000,
  "abono": 0,
  "observacion": "Abono por viaje - Ruta Sur"
}
```

#### **Parámetros de Query**

| Parámetro | Tipo   | Requerido | Descripción      |
| --------- | ------ | --------- | ---------------- |
| `action`  | string | ✅        | Debe ser "crear" |

#### **Body (JSON)**

| Campo         | Tipo                | Requerido | Descripción                    |
| ------------- | ------------------- | --------- | ------------------------------ |
| `cedula_emp`  | integer             | ✅        | Cédula del conductor           |
| `fecha`       | string (YYYY-MM-DD) | ❌        | Fecha del abono (default: hoy) |
| `viajes`      | integer             | ❌        | Número de viajes (default: 0)  |
| `saldo`       | number              | ❌        | Saldo pendiente (default: 0)   |
| `abono`       | number              | ❌        | Monto del abono (default: 0)   |
| `observacion` | string              | ❌        | Observaciones                  |

#### **Respuesta Exitosa**

```json
{
  "success": true,
  "data": {
    "id": 22,
    "cedula_emp": 10234567,
    "fecha": "2025-10-27",
    "viajes": 1,
    "saldo": "5000.00",
    "abono": 0,
    "observacion": "Abono por viaje - Ruta Sur"
  },
  "message": "Abono creado exitosamente"
}
```

#### **Respuesta de Error (Validación)**

```json
{
  "success": false,
  "data": null,
  "message": "La cédula del empleado es requerida"
}
```

#### **Códigos de Respuesta**

- `200 OK`: Abono creado exitosamente
- `400 Bad Request`: Datos de entrada inválidos
- `500 Internal Server Error`: Error en la base de datos

---

### **5. Actualizar Abono**

Actualiza un abono existente.

```http
POST /api.php?action=actualizar
Content-Type: application/json

{
  "id": 22,
  "cedula_emp": 10234567,
  "fecha": "2025-10-27",
  "viajes": 2,
  "saldo": 3000,
  "abono": 2000,
  "observacion": "Abono actualizado - 2 viajes"
}
```

#### **Parámetros de Query**

| Parámetro | Tipo   | Requerido | Descripción           |
| --------- | ------ | --------- | --------------------- |
| `action`  | string | ✅        | Debe ser "actualizar" |

#### **Body (JSON)**

| Campo         | Tipo                | Requerido | Descripción               |
| ------------- | ------------------- | --------- | ------------------------- |
| `id`          | integer             | ✅        | ID del abono a actualizar |
| `cedula_emp`  | integer             | ❌        | Cédula del conductor      |
| `fecha`       | string (YYYY-MM-DD) | ❌        | Fecha del abono           |
| `viajes`      | integer             | ❌        | Número de viajes          |
| `saldo`       | number              | ❌        | Saldo pendiente           |
| `abono`       | number              | ❌        | Monto del abono           |
| `observacion` | string              | ❌        | Observaciones             |

**Nota:** Solo se actualizan los campos proporcionados.

#### **Respuesta Exitosa**

```json
{
  "success": true,
  "data": {
    "id": 22,
    "cedula_emp": 10234567,
    "fecha": "2025-10-27",
    "viajes": 2,
    "saldo": "3000.00",
    "abono": 2000,
    "observacion": "Abono actualizado - 2 viajes"
  },
  "message": "Abono actualizado exitosamente"
}
```

#### **Respuesta de Error (No encontrado)**

```json
{
  "success": false,
  "data": null,
  "message": "Abono no encontrado"
}
```

#### **Códigos de Respuesta**

- `200 OK`: Abono actualizado exitosamente
- `400 Bad Request`: ID no proporcionado o datos inválidos
- `404 Not Found`: Abono no existe
- `500 Internal Server Error`: Error en la base de datos

---

### **6. Eliminar Abono**

Elimina un abono existente.

```http
DELETE /api.php?action=eliminar&id=22
```

#### **Parámetros de Query**

| Parámetro | Tipo    | Requerido | Descripción             |
| --------- | ------- | --------- | ----------------------- |
| `action`  | string  | ✅        | Debe ser "eliminar"     |
| `id`      | integer | ✅        | ID del abono a eliminar |

#### **Respuesta Exitosa**

```json
{
  "success": true,
  "data": null,
  "message": "Abono eliminado exitosamente"
}
```

#### **Respuesta de Error (No encontrado)**

```json
{
  "success": false,
  "data": null,
  "message": "Abono no encontrado"
}
```

#### **Códigos de Respuesta**

- `200 OK`: Abono eliminado exitosamente
- `400 Bad Request`: ID no proporcionado
- `404 Not Found`: Abono no existe
- `500 Internal Server Error`: Error en la base de datos

---

## 📡 API de Registros de Vehículos (vmov_hev)

**Base URL:** `http://localhost:8000/php/api_vmov.php`

### **Endpoints Disponibles**

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `?action=listar` | Listar todos los registros (con paginación) |
| GET | `?action=buscar&id={id}` | Buscar registro por ID |
| GET | `?action=buscar_placa&placa={placa}` | Buscar por placa o cod_veh |
| GET | `?action=buscar_fecha&fecha={fecha}` | Buscar por fecha |
| GET | `?action=buscar_ruta&ruta={ruta}` | Buscar por código de ruta |
| GET | `?action=estadisticas` | Obtener estadísticas generales |
| POST | `?action=crear` | Crear nuevo registro |
| PUT/POST | `?action=actualizar&id={id}` | Actualizar registro existente |
| DELETE/POST | `?action=eliminar&id={id}` | Eliminar registro |

---

### **7. Listar Registros de Vehículos**

Lista todos los registros con paginación opcional.

```http
GET /api_vmov.php?action=listar&page=1&limit=50
```

#### **Parámetros de Query**

| Parámetro | Tipo | Requerido | Default | Descripción |
|-----------|------|-----------|---------|-------------|
| `action` | string | ✅ | - | Debe ser "listar" |
| `page` | integer | ❌ | 1 | Número de página |
| `limit` | integer | ❌ | 50 | Registros por página |

#### **Respuesta Exitosa**

```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": 1,
        "cod_veh": "BUS001",
        "fecha": "2025-11-08",
        "cod_gru": "GRP01",
        "cod_rut": "R001",
        "tim_ini": 1001,
        "tim_fin": 1040,
        "viajes": 8,
        "timbradas": 40,
        "bonos": 1.00,
        "dcto": 0.00,
        "transfer": 0.00,
        "vpasaje": 3300.00,
        "valor": 129000.00,
        "cod_epl": "1234567",
        "nit_afi": "900123456",
        "pasajeros": 320,
        "cod_mvi": "MV001",
        "placa": "ABC123",
        "cod_pre": "PRE01",
        "completo": "1",
        "empresa": "SODIS Ltda"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 20,
      "pages": 1
    }
  }
}
```

---

### **8. Buscar Registro por ID**

Obtiene un registro específico por su ID.

```http
GET /api_vmov.php?action=buscar&id=1
```

#### **Parámetros de Query**

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `action` | string | ✅ | Debe ser "buscar" |
| `id` | integer | ✅ | ID del registro |

#### **Respuesta Exitosa**

```json
{
  "success": true,
  "data": {
    "data": {
      "id": 1,
      "cod_veh": "BUS001",
      "fecha": "2025-11-08",
      "valor": 129000.00
      // ... resto de campos
    }
  }
}
```

#### **Respuesta de Error**

```json
{
  "success": false,
  "error": "Registro no encontrado"
}
```

---

### **9. Buscar por Placa**

Busca registros por placa o código de vehículo (búsqueda parcial, case-insensitive).

```http
GET /api_vmov.php?action=buscar_placa&placa=ABC
```

#### **Respuesta Exitosa**

```json
{
  "success": true,
  "data": {
    "data": [
      { "id": 1, "cod_veh": "BUS001", "placa": "ABC123" },
      { "id": 2, "cod_veh": "BUS002", "placa": "ABC456" }
    ],
    "total": 2
  }
}
```

---

### **10. Buscar por Fecha**

Lista todos los registros de una fecha específica.

```http
GET /api_vmov.php?action=buscar_fecha&fecha=2025-11-08
```

#### **Respuesta Exitosa**

```json
{
  "success": true,
  "data": {
    "data": [
      { "id": 1, "fecha": "2025-11-08", "cod_veh": "BUS001" }
    ],
    "total": 1
  }
}
```

---

### **11. Buscar por Ruta**

Lista todos los registros de una ruta específica.

```http
GET /api_vmov.php?action=buscar_ruta&ruta=R001
```

---

### **12. Crear Registro de Vehículo**

Crea un nuevo registro. El campo `valor` se calcula automáticamente mediante trigger.

```http
POST /api_vmov.php?action=crear
Content-Type: application/json

{
  "cod_veh": "BUS003",
  "fecha": "2025-11-13",
  "cod_rut": "R001",
  "tim_ini": 2001,
  "tim_fin": 2040,
  "viajes": 8,
  "timbradas": 40,
  "bonos": 1,
  "dcto": 0,
  "vpasaje": 3300,
  "cod_epl": "1234567",
  "placa": "XYZ789",
  "empresa": "SODIS Ltda"
}
```

#### **Body (JSON)**

| Campo | Tipo | Requerido | Descripción |
|-------|------|-----------|-------------|
| `cod_veh` | string | ✅ | Código del vehículo |
| `fecha` | string | ✅ | Fecha (YYYY-MM-DD) |
| `cod_gru` | string | ❌ | Código de grupo |
| `cod_rut` | string | ❌ | Código de ruta |
| `tim_ini` | integer | ❌ | Timbre inicial (número) |
| `tim_fin` | integer | ❌ | Timbre final (número) |
| `viajes` | integer | ❌ | Número de viajes (default: 0) |
| `timbradas` | integer | ❌ | Total de timbradas (default: 0) |
| `bonos` | number | ❌ | Valor en bonos (default: 0) |
| `dcto` | number | ❌ | Descuentos (default: 0) |
| `transfer` | number | ❌ | Transferencias (default: 0) |
| `vpasaje` | number | ❌ | Valor del pasaje (default: 0) |
| `cod_epl` | string | ❌ | Cédula del empleado |
| `nit_afi` | string | ❌ | NIT del afiliado |
| `pasajeros` | integer | ❌ | Número de pasajeros (default: 0) |
| `cod_mvi` | string | ❌ | Código de movimiento |
| `placa` | string | ❌ | Placa interna |
| `cod_pre` | string | ❌ | Código de prefijo |
| `completo` | string | ❌ | Indicador '0', '1', 'S', 'N' (default: '0') |
| `empresa` | string | ❌ | Nombre de la empresa |

**NOTA:** El campo `valor` NO se envía, se calcula automáticamente con la fórmula:
```
valor = ((timbradas - dcto) * vpasaje) - (bonos * 3000)
```

#### **Respuesta Exitosa**

```json
{
  "success": true,
  "data": {
    "message": "Registro creado exitosamente",
    "data": {
      "id": 21,
      "cod_veh": "BUS003",
      "fecha": "2025-11-13",
      "valor": 129000.00,
      // ... resto de campos incluyendo valor calculado
    }
  }
}
```

---

### **13. Actualizar Registro**

Actualiza un registro existente. El `valor` se recalcula automáticamente.

```http
PUT /api_vmov.php?action=actualizar&id=21
Content-Type: application/json

{
  "timbradas": 45,
  "bonos": 2,
  "vpasaje": 3500
}
```

**NOTA:** Solo se actualizan los campos proporcionados. El `valor` se recalcula automáticamente.

#### **Respuesta Exitosa**

```json
{
  "success": true,
  "data": {
    "message": "Registro actualizado exitosamente",
    "data": {
      "id": 21,
      "timbradas": 45,
      "bonos": 2.00,
      "vpasaje": 3500.00,
      "valor": 151500.00  // Recalculado: ((45 - 0) * 3500) - (2 * 3000)
    }
  }
}
```

---

### **14. Eliminar Registro**

Elimina un registro existente.

```http
DELETE /api_vmov.php?action=eliminar&id=21
```

#### **Respuesta Exitosa**

```json
{
  "success": true,
  "data": {
    "message": "Registro eliminado exitosamente",
    "id": 21
  }
}
```

---

### **15. Obtener Estadísticas**

Obtiene estadísticas generales de todos los registros.

```http
GET /api_vmov.php?action=estadisticas
```

#### **Respuesta Exitosa**

```json
{
  "success": true,
  "data": {
    "data": {
      "total_movimientos": 20,
      "total_vehiculos": 5,
      "total_empleados": 4,
      "valor_total": 2610000.00,
      "valor_promedio": 130500.00,
      "total_viajes": 160,
      "total_timbradas": 800,
      "total_bonos": 20.00
    }
  }
}
```

---

## 📦 Modelos de Datos

### **Modelo: Abono**

```typescript
interface Abono {
  id: number; // ID único (generado automáticamente)
  cedula_emp: number; // Cédula del conductor (requerido)
  fecha: string; // Fecha en formato YYYY-MM-DD
  viajes: number; // Número de viajes (≥ 0)
  saldo: string | number; // Saldo pendiente (puede ser negativo)
  abono: number; // Monto del abono (≥ 0)
  observacion: string | null; // Observaciones del cajero
}
```

### **Validaciones - Abono**

| Campo         | Validación                                          |
| ------------- | --------------------------------------------------- |
| `cedula_emp`  | Requerido, debe ser un número entero                |
| `fecha`       | Formato YYYY-MM-DD, no puede ser futuro             |
| `viajes`      | Debe ser ≥ 0                                        |
| `saldo`       | Número decimal con máximo 2 decimales               |
| `abono`       | Debe ser ≥ 0, número decimal con máximo 2 decimales |
| `observacion` | Opcional, texto libre (máximo 1000 caracteres)      |

---

### **Modelo: Registro de Vehículo (vmov_hev)**

```typescript
interface RegistroVehiculo {
  id: number;              // ID único (generado automáticamente)
  cod_veh: string;         // Código del vehículo (requerido)
  fecha: string;           // Fecha en formato YYYY-MM-DD (requerido)
  cod_gru: string | null;  // Código de grupo
  cod_rut: string | null;  // Código de ruta
  tim_ini: number | null;  // Timbre inicial (número de timbre, no hora)
  tim_fin: number | null;  // Timbre final (número de timbre, no hora)
  viajes: number;          // Número de viajes del día
  timbradas: number;       // Total de timbradas del día
  bonos: number;           // Valor en bonos (monetario)
  dcto: number;            // Descuentos aplicados
  transfer: number;        // Valor de transferencias
  vpasaje: number;         // Valor del pasaje
  valor: number | null;    // Valor calculado automáticamente (NO enviar en POST/PUT)
  cod_epl: string | null;  // Código del empleado (cédula)
  nit_afi: string | null;  // NIT del afiliado
  pasajeros: number;       // Número de pasajeros
  cod_mvi: string | null;  // Código de movimiento
  placa: string | null;    // Placa interna/número
  cod_pre: string | null;  // Código de prefijo
  completo: string;        // Indicador '0', '1', 'S', 'N'
  empresa: string | null;  // Nombre de la empresa
}
```

### **Validaciones - Registro de Vehículo**

| Campo | Validación |
|-------|------------|
| `cod_veh` | Requerido, máximo 20 caracteres |
| `fecha` | Requerido, formato YYYY-MM-DD |
| `tim_ini`, `tim_fin` | INTEGER (número de timbre, NO tipo TIME) |
| `viajes`, `timbradas`, `pasajeros` | Enteros ≥ 0 |
| `bonos`, `dcto`, `transfer`, `vpasaje` | NUMERIC(10,2) ≥ 0 |
| `valor` | Calculado automáticamente, NO enviar en requests |
| `completo` | Valores válidos: '0', '1', 'S', 'N' |

**FÓRMULA DE CÁLCULO AUTOMÁTICO:**
```
valor = ((timbradas - dcto) * vpasaje) - (bonos * 3000)
```

**Ejemplo:**
- timbradas = 40
- dcto = 0
- vpasaje = 3300
- bonos = 1
- **Resultado:** valor = ((40 - 0) × 3300) - (1 × 3000) = 129,000

---

### **Validaciones**

| Campo         | Validación                                          |
| ------------- | --------------------------------------------------- |
| `cedula_emp`  | Requerido, debe ser un número entero                |
| `fecha`       | Formato YYYY-MM-DD, no puede ser futuro             |
| `viajes`      | Debe ser ≥ 0                                        |
| `saldo`       | Número decimal con máximo 2 decimales               |
| `abono`       | Debe ser ≥ 0, número decimal con máximo 2 decimales |
| `observacion` | Opcional, texto libre (máximo 1000 caracteres)      |

---

## 🔢 Códigos de Respuesta

### **HTTP Status Codes**

| Código                      | Descripción           | Cuándo se usa                    |
| --------------------------- | --------------------- | -------------------------------- |
| `200 OK`                    | Operación exitosa     | Todas las operaciones exitosas   |
| `400 Bad Request`           | Solicitud incorrecta  | Parámetros faltantes o inválidos |
| `404 Not Found`             | Recurso no encontrado | Abono no existe                  |
| `500 Internal Server Error` | Error del servidor    | Error en BD o servidor           |

### **Estructura de Error**

```json
{
  "success": false,
  "data": null,
  "message": "Descripción del error"
}
```

---

## 💡 Ejemplos de Uso

### **Ejemplo 1: Listar Todos los Abonos**

**Solicitud:**

```http
GET http://localhost:8000/php/api.php?action=listar
```

**Respuesta:**

```json
{
  "success": true,
  "data": {
    "abonos": [ ... ],
    "total": 21,
    "limit": 100,
    "offset": 0
  },
  "message": "Abonos obtenidos exitosamente"
}
```

---

### **Ejemplo 2: Crear Abono con JavaScript (Fetch)**

```javascript
const nuevoAbono = {
  cedula_emp: 10234567,
  fecha: "2025-10-27",
  viajes: 1,
  saldo: 5000,
  abono: 0,
  observacion: "Abono por viaje",
};

fetch("http://localhost:8000/php/api.php?action=crear", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify(nuevoAbono),
})
  .then((response) => response.json())
  .then((data) => {
    if (data.success) {
      console.log("Abono creado:", data.data);
    } else {
      console.error("Error:", data.message);
    }
  })
  .catch((error) => console.error("Error de red:", error));
```

---

### **Ejemplo 3: Actualizar Abono con cURL**

```bash
curl -X POST http://localhost:8000/php/api.php?action=actualizar \
  -H "Content-Type: application/json" \
  -d '{
    "id": 22,
    "saldo": 3000,
    "abono": 2000,
    "observacion": "Abono actualizado"
  }'
```

---

### **Ejemplo 4: Eliminar Abono con JavaScript**

```javascript
const eliminarAbono = async (id) => {
  try {
    const response = await fetch(
      `http://localhost:8000/php/api.php?action=eliminar&id=${id}`,
      { method: "DELETE" }
    );

    const data = await response.json();

    if (data.success) {
      console.log("Abono eliminado exitosamente");
    } else {
      console.error("Error:", data.message);
    }
  } catch (error) {
    console.error("Error de red:", error);
  }
};

eliminarAbono(22);
```

---

### **Ejemplo 5: Buscar Abono por ID**

```javascript
fetch("http://localhost:8000/php/api.php?action=buscar&id=1")
  .then((response) => response.json())
  .then((data) => {
    if (data.success) {
      console.log("Abono encontrado:", data.data);
    } else {
      console.error("Abono no encontrado");
    }
  });
```

---

### **Ejemplo 6: Listar con Paginación**

```javascript
// Obtener los primeros 10 registros
fetch("http://localhost:8000/php/api.php?action=listar&limit=10&offset=0")
  .then((response) => response.json())
  .then((data) => console.log("Página 1:", data.data.abonos));

// Obtener los siguientes 10 registros (página 2)
fetch("http://localhost:8000/php/api.php?action=listar&limit=10&offset=10")
  .then((response) => response.json())
  .then((data) => console.log("Página 2:", data.data.abonos));
```

---

### **Ejemplo 7: Listar por Fecha**

```javascript
fetch(
  "http://localhost:8000/php/api.php?action=listar_por_fecha&fecha=2025-10-26"
)
  .then((response) => response.json())
  .then((data) => {
    console.log(`Abonos del ${data.data.fecha}:`, data.data.abonos);
    console.log(`Total: ${data.data.total}`);
  });
```

---

### **Ejemplo 8: Crear Registro de Vehículo**

```javascript
const nuevoRegistro = {
  cod_veh: "BUS003",
  fecha: "2025-11-13",
  cod_rut: "R001",
  tim_ini: 3001,
  tim_fin: 3040,
  viajes: 8,
  timbradas: 40,
  bonos: 1,
  dcto: 0,
  vpasaje: 3300,
  cod_epl: "1234567",
  placa: "XYZ789",
  empresa: "SODIS Ltda"
};

fetch("http://localhost:8000/php/api_vmov.php?action=crear", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify(nuevoRegistro),
})
  .then((response) => response.json())
  .then((data) => {
    if (data.success) {
      console.log("Registro creado:", data.data.data);
      console.log("Valor calculado automáticamente:", data.data.data.valor);
      // valor = ((40 - 0) * 3300) - (1 * 3000) = 129,000
    } else {
      console.error("Error:", data.error);
    }
  })
  .catch((error) => console.error("Error de red:", error));
```

---

### **Ejemplo 9: Buscar Registros por Placa**

```javascript
const buscarPorPlaca = async (placa) => {
  try {
    const response = await fetch(
      `http://localhost:8000/php/api_vmov.php?action=buscar_placa&placa=${placa}`
    );
    const data = await response.json();
    
    if (data.success) {
      console.log(`Encontrados ${data.data.total} registros:`);
      data.data.data.forEach(reg => {
        console.log(`- ${reg.cod_veh} / ${reg.placa} - ${reg.fecha}`);
      });
    }
  } catch (error) {
    console.error("Error:", error);
  }
};

buscarPorPlaca("ABC");
```

---

### **Ejemplo 10: Actualizar Registro (Recálculo Automático)**

```javascript
// Solo actualizar campos específicos
const actualizarRegistro = async (id) => {
  const datosActualizados = {
    timbradas: 45,  // Cambiar timbradas
    bonos: 2,       // Cambiar bonos
    vpasaje: 3500   // Cambiar valor del pasaje
    // valor NO se envía, se calculará automáticamente
  };

  try {
    const response = await fetch(
      `http://localhost:8000/php/api_vmov.php?action=actualizar&id=${id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datosActualizados),
      }
    );

    const data = await response.json();
    
    if (data.success) {
      console.log("Registro actualizado");
      console.log("Nuevo valor calculado:", data.data.data.valor);
      // valor = ((45 - 0) * 3500) - (2 * 3000) = 151,500
    }
  } catch (error) {
    console.error("Error:", error);
  }
};

actualizarRegistro(1);
```

---

### **Ejemplo 11: Obtener Estadísticas**

```javascript
fetch("http://localhost:8000/php/api_vmov.php?action=estadisticas")
  .then((response) => response.json())
  .then((data) => {
    if (data.success) {
      const stats = data.data.data;
      console.log("📊 Estadísticas:");
      console.log(`Total registros: ${stats.total_movimientos}`);
      console.log(`Vehículos únicos: ${stats.total_vehiculos}`);
      console.log(`Valor total: $${stats.valor_total.toLocaleString()}`);
      console.log(`Promedio: $${stats.valor_promedio.toLocaleString()}`);
      console.log(`Total viajes: ${stats.total_viajes}`);
      console.log(`Total timbradas: ${stats.total_timbradas}`);
    }
  });
```

---

### **Ejemplo 12: Búsqueda por Fecha con Fetch**

```javascript
const buscarPorFecha = async (fecha) => {
  const url = `http://localhost:8000/php/api_vmov.php?action=buscar_fecha&fecha=${fecha}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.success && data.data.total > 0) {
      console.log(`Registros del ${fecha}:`);
      data.data.data.forEach(reg => {
        console.log(`${reg.cod_veh} - ${reg.viajes} viajes - $${reg.valor}`);
      });
    } else {
      console.log("No hay registros para esa fecha");
    }
  } catch (error) {
    console.error("Error:", error);
  }
};

buscarPorFecha("2025-11-08");
```

---

## ⚠️ Manejo de Errores

### **Errores Comunes**

#### **1. Error: "La cédula del empleado es requerida"**

**Causa:** No se envió el campo `cedula_emp` al crear un abono.

**Solución:**

```javascript
// ❌ Incorrecto
const abono = { fecha: "2025-10-27", viajes: 1 };

// ✅ Correcto
const abono = {
  cedula_emp: 10234567,
  fecha: "2025-10-27",
  viajes: 1,
};
```

---

#### **2. Error: "Abono no encontrado"**

**Causa:** El ID proporcionado no existe en la base de datos.

**Solución:**

```javascript
// Verificar primero si existe
const verificarAbono = async (id) => {
  const response = await fetch(
    `http://localhost:8000/php/api.php?action=buscar&id=${id}`
  );
  const data = await response.json();

  if (!data.success) {
    console.error("El abono no existe");
    return false;
  }

  return true;
};
```

---

#### **3. Error: "Error en la base de datos"**

**Causa:** Problema de conexión o error en la consulta SQL.

**Solución:**

1. Verificar que PostgreSQL esté corriendo
2. Revisar credenciales en `.env`
3. Verificar logs del servidor PHP

```powershell
# Verificar PostgreSQL
Get-Service postgresql*

# Ver errores PHP en la terminal del servidor
```

---

#### **4. Error: CORS Policy**

**Causa:** El navegador bloquea la petición por políticas de seguridad.

**Solución:**
El backend ya tiene CORS configurado:

```php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
```

Si persiste, verificar que el servidor esté corriendo en `localhost:8000`.

---

#### **5. Error: "Unexpected end of JSON input"**

**Causa:** Respuesta del servidor no es JSON válido.

**Solución:**

```javascript
// Verificar la respuesta antes de parsear
fetch(url)
  .then((response) => {
    // Verificar el Content-Type
    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      throw new Error("La respuesta no es JSON");
    }
    return response.json();
  })
  .catch((error) => console.error("Error:", error));
```

---

### **Logging de Errores**

#### **Backend (PHP)**

Los errores se registran en:

- Terminal donde corre el servidor PHP
- Archivo de logs de PHP (si está configurado)

```php
// En config.php
error_log("Error de BD: " . $e->getMessage());
```

#### **Frontend (JavaScript)**

```javascript
// Capturar todos los errores
window.addEventListener("error", (e) => {
  console.error("Error global:", e.error);
});

// Capturar promesas rechazadas
window.addEventListener("unhandledrejection", (e) => {
  console.error("Promesa rechazada:", e.reason);
});
```

---

## 🔒 Buenas Prácticas

### **1. Validar Datos en el Cliente**

```javascript
const validarAbono = (abono) => {
  if (!abono.cedula_emp) {
    throw new Error("Cédula es requerida");
  }

  if (abono.viajes < 0) {
    throw new Error("Viajes no puede ser negativo");
  }

  if (abono.abono < 0) {
    throw new Error("Abono no puede ser negativo");
  }

  return true;
};

// Usar antes de enviar
try {
  validarAbono(nuevoAbono);
  await crearAbono(nuevoAbono);
} catch (error) {
  console.error("Validación falló:", error.message);
}
```

---

### **2. Manejar Estados de Carga**

```javascript
const listarAbonos = async () => {
  try {
    // Mostrar spinner
    mostrarCargando(true);

    const response = await fetch(
      "http://localhost:8000/php/api.php?action=listar"
    );
    const data = await response.json();

    if (data.success) {
      renderizarAbonos(data.data.abonos);
    }
  } catch (error) {
    mostrarError("No se pudieron cargar los abonos");
  } finally {
    // Ocultar spinner
    mostrarCargando(false);
  }
};
```

---

### **3. Retry Logic para Errores de Red**

```javascript
const fetchConReintentos = async (url, options, intentos = 3) => {
  for (let i = 0; i < intentos; i++) {
    try {
      const response = await fetch(url, options);
      return await response.json();
    } catch (error) {
      if (i === intentos - 1) throw error;

      // Esperar antes de reintentar
      await new Promise((resolve) => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
};
```

---

### **4. Sanitizar Datos Antes de Renderizar**

```javascript
const sanitizar = (texto) => {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
};

// Usar al renderizar
const observacion = sanitizar(abono.observacion);
elemento.textContent = observacion; // Nunca usar innerHTML
```

---

## 📊 Rate Limiting

⚠️ **No implementado actualmente**

### **Recomendación para Producción:**

```php
// En api.php (futuro)
$limit = 100; // 100 requests
$window = 60; // por minuto

if (requestExceedsLimit($userId, $limit, $window)) {
    sendJsonResponse(false, null, 'Demasiadas solicitudes', 429);
}
```

---

## 🧪 Testing de API

### **Herramientas Recomendadas**

1. **Postman** - Cliente API con interfaz gráfica
2. **Insomnia** - Cliente API alternativo
3. **Thunder Client** - Extensión de VS Code
4. **cURL** - Línea de comandos

### **Colección de Postman (Ejemplo)**

```json
{
  "info": {
    "name": "Sistema de Abonos API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Listar Abonos",
      "request": {
        "method": "GET",
        "url": "http://localhost:8000/php/api.php?action=listar"
      }
    },
    {
      "name": "Crear Abono",
      "request": {
        "method": "POST",
        "url": "http://localhost:8000/php/api.php?action=crear",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"cedula_emp\": 10234567,\n  \"fecha\": \"2025-10-27\",\n  \"viajes\": 1,\n  \"saldo\": 5000,\n  \"abono\": 0,\n  \"observacion\": \"Test\"\n}"
        }
      }
    }
  ]
}
```

---

## 📚 Recursos Adicionales

### **API de Abonos (caja_abonos)**
- **Código fuente:** `php/api.php`
- **Cliente JS:** `js/api-service.js`
- **Tabla:** caja_abonos

### **API de Registros de Vehículos (vmov_hev)**
- **Código fuente:** `php/api_vmov.php`
- **Cliente JS:** `js/api-vmov-service.js`
- **Tabla:** vmov_hev
- **Trigger:** calcular_valor_vmov()

### **Documentación General**
- **Configuración:** `php/config.php`
- **Base de datos:** `DATABASE.md`
- **Guía backend:** `GUIA_PHP_BACKEND.md`
- **Arquitectura:** `ARCHITECTURE.md`
- **Changelog:** `CHANGELOG.md`

---

**Última actualización:** 13 de noviembre de 2025  
**Versión API:** 1.2.0  
**Compatibilidad:** PHP 8.0+, PostgreSQL 18.0
