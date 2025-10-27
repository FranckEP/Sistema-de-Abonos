# 📖 API REST - Documentación Completa

## 📋 Tabla de Contenidos

- [Vista General](#-vista-general)
- [Autenticación](#-autenticación)
- [Endpoints](#-endpoints)
- [Modelos de Datos](#-modelos-de-datos)
- [Códigos de Respuesta](#-códigos-de-respuesta)
- [Ejemplos de Uso](#-ejemplos-de-uso)
- [Manejo de Errores](#-manejo-de-errores)

---

## 🎯 Vista General

### **Base URL**

```
http://localhost:8000/php/api.php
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

## 📡 Endpoints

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

- **Código fuente:** `php/api.php`
- **Configuración:** `php/config.php`
- **Cliente JS:** `js/api-service.js`
- **Guía de uso:** `GUIA_PHP_BACKEND.md`
- **Base de datos:** `DATABASE.md`

---

**Última actualización:** 27 de octubre de 2025  
**Versión API:** 1.0  
**Compatibilidad:** PHP 8.2+, PostgreSQL 14+
