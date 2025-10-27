# 🎓 Guía de Uso: Backend PHP - Sistema de Abonos

## 📋 Tabla de Contenidos

- [Inicio Rápido](#-inicio-rápido)
- [Estructura del Backend](#-estructura-del-backend)
- [Configuración](#-configuración)
- [API REST](#-api-rest)
- [Flujo Diario de Trabajo](#-flujo-diario-de-trabajo)
- [Solución de Problemas](#-solución-de-problemas)

---

## 🚀 Inicio Rápido

### **1. Iniciar el Servidor PHP**

```powershell
cd <RUTA_DEL_PROYECTO>
C:\xampp\php\php.exe -S localhost:8000
```

**✅ Mantén la terminal abierta** mientras trabajas.

**Salida esperada:**

```
PHP 8.2.4 Development Server (http://localhost:8000) started
```

---

### **2. Verificar Conexión**

Abre en el navegador:

```
http://localhost:8000/php/test_conexion.php
```

Deberías ver: **✅ Conexión Exitosa**

---

### **3. Probar la API**

```
http://localhost:8000/php/api.php?action=listar
```

Respuesta JSON esperada:

```json
{
  "success": true,
  "data": {
    "abonos": [...],
    "total": 21
  },
  "message": "Abonos obtenidos exitosamente"
}
```

---

### **4. Detener el Servidor**

```
Presiona Ctrl + C en la terminal
```

---

## 📂 Estructura del Backend

```
php/
├── config.php           ← Configuración y conexión a PostgreSQL
├── api.php              ← API REST (CRUD de abonos)
└── test_conexion.php    ← Script de verificación de BD

sql/
└── insertar_datos_prueba.sql  ← Datos de ejemplo

.env                     ← Variables de entorno (credenciales)
.env.example             ← Plantilla de variables
```

---

## ⚙️ Configuración

### **Archivo `.env`**

Contiene las credenciales de la base de datos:

```env
# Base de datos PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sodedb
DB_USER=postgres
DB_PASS=TuContraseña

# Configuración de la aplicación
APP_ENV=development
APP_DEBUG=true
APP_TIMEZONE=America/Bogota

# API
API_BASE_URL=http://localhost:8000/php/api.php
CORS_ALLOWED_ORIGINS=*

# PHP Settings
PHP_MAX_EXECUTION_TIME=300
PHP_MEMORY_LIMIT=512M
```

**⚠️ IMPORTANTE:** Nunca subas el archivo `.env` a Git (ya está en `.gitignore`)

---

### **Archivo `config.php`**

#### **Funciones principales:**

1. **`loadEnv($path)`**

   - Carga variables desde `.env`
   - Define constantes PHP
   - Configura zona horaria

2. **`getConnection()`**

   - Crea conexión PDO a PostgreSQL
   - Maneja errores de conexión
   - Retorna objeto PDO o null

3. **`sendJsonResponse($success, $data, $message)`**
   - Formatea respuestas JSON
   - Establece headers correctos
   - Termina ejecución

**Ejemplo de uso:**

```php
<?php
require_once 'config.php';

$pdo = getConnection();
if (!$pdo) {
    sendJsonResponse(false, null, 'Error de conexión');
}

// Tu código aquí...
```

---

## 🔌 API REST

### **Endpoint Base**

```
http://localhost:8000/php/api.php
```

### **Métodos Disponibles**

#### **1. Listar Abonos** ✅

```http
GET /php/api.php?action=listar&limit=100&offset=0
```

**Respuesta:**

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
    "total": 21,
    "limit": 100,
    "offset": 0
  },
  "message": "Abonos obtenidos exitosamente"
}
```

---

#### **2. Crear Abono** ✅

```http
POST /php/api.php?action=crear
Content-Type: application/json

{
  "cedula_emp": 10234567,
  "fecha": "2025-10-27",
  "viajes": 1,
  "saldo": 5000,
  "abono": 0,
  "observacion": "Abono por viaje"
}
```

**Respuesta:**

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
    "observacion": "Abono por viaje"
  },
  "message": "Abono creado exitosamente"
}
```

---

#### **3. Actualizar Abono** ✅

```http
POST /php/api.php?action=actualizar
Content-Type: application/json

{
  "id": 22,
  "saldo": 3000,
  "observacion": "Abono actualizado"
}
```

---

#### **4. Eliminar Abono** ✅

```http
DELETE /php/api.php?action=eliminar&id=22
```

---

#### **5. Buscar Abono por ID** ✅

```http
GET /php/api.php?action=buscar&id=1
```

---

#### **6. Listar por Fecha** ✅

```http
GET /php/api.php?action=listar_por_fecha&fecha=2025-10-26
```

---

### **Códigos de Respuesta HTTP**

| Código | Significado          |
| ------ | -------------------- |
| 200    | Éxito                |
| 400    | Solicitud incorrecta |
| 404    | No encontrado        |
| 500    | Error del servidor   |

---

## 📅 Flujo Diario de Trabajo

### **Mañana (Inicio del día)**

1. **Abrir la terminal en VS Code**

   ```powershell
   cd <RUTA_DEL_PROYECTO>
   ```

2. **Iniciar servidor PHP**

   ```powershell
   C:\xampp\php\php.exe -S localhost:8000
   ```

3. **Verificar que PostgreSQL esté corriendo**

   ```powershell
   Get-Service postgresql*
   ```

   Debe mostrar: `Status: Running`

4. **Abrir la aplicación**
   ```
   http://localhost:8000/html/index.html
   ```

---

### **Durante el día**

- El servidor se mantiene corriendo
- Editas HTML/CSS/JS → Los cambios se ven al refrescar (F5)
- Editas PHP → Los cambios se aplican automáticamente

---

### **Tarde (Fin del día)**

1. **Detener el servidor:** `Ctrl + C`
2. **Cerrar VS Code**
3. **PostgreSQL puede quedarse corriendo** (como servicio de Windows)

---

## 🔧 Solución de Problemas

### **❌ Error: "could not find driver"**

**Causa:** Extensiones PostgreSQL no habilitadas

**Solución:**

1. Editar `C:\xampp\php\php.ini`
2. Descomentar:
   ```ini
   extension=pdo_pgsql
   extension=pgsql
   ```
3. Reiniciar servidor PHP

---

### **❌ Error: "Connection refused"**

**Causa:** PostgreSQL no está corriendo

**Solución:**

```powershell
# Verificar
Get-Service postgresql*

# Iniciar si está detenido
Start-Service postgresql-x64-18
```

---

### **❌ Error: "CORS policy"**

**Causa:** Navegador bloquea peticiones

**Solución:** Ya está configurado en `api.php`:

```php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
```

---

### **❌ Los cambios PHP no se ven**

**Solución:**

1. Detener servidor: `Ctrl + C`
2. Reiniciar: `C:\xampp\php\php.exe -S localhost:8000`

---

### **❌ Puerto 8000 ocupado**

**Solución:**

```powershell
# Cambiar a otro puerto
C:\xampp\php\php.exe -S localhost:8080

# Actualizar en .env
API_BASE_URL=http://localhost:8080/php/api.php
```

---

## 🧪 Testing Manual

### **1. Probar conexión**

```powershell
# PowerShell
Invoke-WebRequest -Uri "http://localhost:8000/php/test_conexion.php"
```

### **2. Probar API - Listar**

```powershell
Invoke-WebRequest -Uri "http://localhost:8000/php/api.php?action=listar" | Select-Object -ExpandProperty Content
```

### **3. Probar API - Crear (con curl si está instalado)**

```bash
curl -X POST http://localhost:8000/php/api.php?action=crear \
  -H "Content-Type: application/json" \
  -d '{"cedula_emp":10234567,"fecha":"2025-10-27","viajes":1,"saldo":5000,"abono":0,"observacion":"Test"}'
```

---

## 📊 Logs y Debugging

### **Ver errores PHP**

En `config.php`:

```php
if (APP_DEBUG) {
    error_reporting(E_ALL);
    ini_set('display_errors', '1');
}
```

Los errores aparecen en:

- Terminal donde corre el servidor
- Navegador (si display_errors está activo)

---

## 🔐 Seguridad

### **Buenas prácticas implementadas:**

✅ **PDO con prepared statements** - Previene SQL injection
✅ **Variables de entorno** - Credenciales fuera del código
✅ **Validación de datos** - Antes de insertar en BD
✅ **CORS configurado** - Control de acceso
✅ **Error handling** - Captura de excepciones

### **Para producción (cuando sea necesario):**

⚠️ Cambiar en `.env`:

```env
APP_ENV=production
APP_DEBUG=false
CORS_ALLOWED_ORIGINS=https://tudominio.com
```

---

## 📚 Referencias

- **PHP Oficial:** https://www.php.net/manual/es/
- **PostgreSQL:** https://www.postgresql.org/docs/
- **PDO:** https://www.php.net/manual/es/book.pdo.php
- **REST API:** https://restfulapi.net/

---

## ✅ Checklist de Verificación

Antes de considerar que todo funciona:

- [ ] Servidor PHP corriendo en localhost:8000
- [ ] PostgreSQL corriendo y accesible
- [ ] test_conexion.php muestra "Conexión Exitosa"
- [ ] api.php?action=listar devuelve JSON con abonos
- [ ] Frontend carga datos desde la base de datos
- [ ] Se pueden crear, editar y eliminar abonos
- [ ] Los totales se calculan correctamente

---

**Última actualización:** 27 de octubre de 2025  
**Versión:** 1.0
