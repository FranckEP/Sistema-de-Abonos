# 🚀 Sistema de Abonos - Caja & Control

Sistema web para gestión de autorizaciones y abonos de transporte para empresas SODIS, Sodetrans y Transdiaz.

## 📋 Descripción

Sistema completo de gestión de autorizaciones de abonos con interfaz moderna, validaciones en tiempo real, sincronización de datos y cálculos automáticos. Incluye módulos para cajeros y analistas de sensores con operaciones CRUD completas.

## ✨ Características Principales

### Dashboard (index.html)
- 📊 **Estadísticas Generales** - Vista consolidada de abonos y registros
- 📋 **Últimos Abonos** - Listado de abonos recientes
- 💰 **Cálculos Automáticos** - Totales y resúmenes en tiempo real

### Módulo de Cajero (cajero.html)
- ✅ **Autorización de Abonos** con validaciones en tiempo real
- 🔍 **Búsqueda Avanzada** por placa, fecha o ruta
- 📊 **Tabla de 8 Columnas** con información detallada
- 🚗 **Verificación Automática** de abonos existentes
- ✏️ **Modal de Autorización** simplificado (estándar SODIS)
- 🔔 **Notificaciones** visuales y responsivas
- ✅ **Marca Visual** cuando saldo = 0

### Módulo de Analista (analisisRuta.html)
- 📋 **CRUD Completo** para registros de vehículos (vmov_hev)
- 🔍 **Búsqueda Combinada** por múltiples criterios
- 📊 **Tabla de 21 Columnas** con todos los campos
- ✏️ **Modal de Edición/Creación** con 19 campos editables
- 💰 **Cálculo Automático de Valor** mediante trigger de base de datos
- 🔄 **Sincronización en Tiempo Real** con base de datos PostgreSQL
- 📝 **Validaciones Inteligentes** de campos requeridos

### Características Técnicas
- 🔐 **API REST** completa para ambas tablas
- 🗄️ **PostgreSQL 18** como base de datos
- 🧮 **Fórmula de Cálculo:** `valor = ((timbradas - dcto) * vpasaje) - (bonos * 3000)`
- 🔄 **Triggers Automáticos** para cálculos en BD
- 🎨 **Diseño Moderno** con colores corporativos
- 📱 **Interfaz Responsiva** y fácil de usar

## 🛠️ Tecnologías

- **Frontend:**
  - HTML5 - Estructura semántica
  - CSS3 - Estilos y animaciones
  - JavaScript ES6+ - Lógica del negocio
  - Vanilla JS - Sin frameworks externos

- **Backend:**
  - PHP 8.0+ - API REST
  - PostgreSQL 18 - Base de datos

- **Arquitectura:**
  - API REST con JSON
  - Separación frontend/backend
  - Modales estándar SODIS

## 📁 Estructura del Proyecto

```
Front-Empresa/
├── html/
│   ├── index.html          # Dashboard principal
│   ├── cajero.html         # Módulo de cajero (Autorizaciones)
│   └── analisisRuta.html   # Módulo de analista (CRUD completo)
├── css/
│   ├── styles.css          # Estilos principales
│   ├── improvements.css    # Mejoras visuales
│   ├── listabx.css         # Estilos de tablas
│   ├── ventana-modal.css   # Modales estándar SODIS
│   └── xForm-sodis.css     # Formularios SODIS
├── js/
│   ├── main.js             # Lógica principal y dashboard
│   ├── cajero.js           # Lógica del módulo de cajero
│   ├── analista.js         # Lógica del módulo de analista
│   ├── api-service.js      # Servicio API para caja_abonos
│   ├── api-vmov-service.js # Servicio API para vmov_hev
│   ├── nav.js              # Navegación inteligente
│   └── footer.js           # Footer global
├── php/
│   ├── config.php          # Configuración de BD
│   ├── api.php             # API para caja_abonos
│   └── api_vmov.php        # API para vmov_hev
├── sql/
│   └── create_vmov_hev.sql # Script de creación de tabla
├── docs/
│   ├── README.md           # Este archivo
│   ├── DATABASE.md         # Documentación de BD
│   ├── API_DOCUMENTATION.md# Documentación de API
│   ├── ARCHITECTURE.md     # Arquitectura del sistema
│   └── CHANGELOG.md        # Historial de cambios
└── LIMPIEZA_Y_ACTUALIZACION.md # Resumen de limpieza
```

## 🚀 Inicio Rápido

### Requisitos Previos
- PostgreSQL 18.0+
- PHP 8.0+
- Servidor web (Apache/Nginx) o PHP built-in server

### Instalación

1. **Clona el repositorio:**
```bash
git clone <URL_DEL_REPOSITORIO>
cd Front-Empresa
```

2. **Configura la base de datos:**
```bash
# Crea la base de datos
createdb sodedb

# Ejecuta los scripts SQL
psql -d sodedb -f sql/create_vmov_hev.sql
# (También crear tabla caja_abonos si no existe)
```

3. **Configura la conexión:**
```bash
# Copia y edita el archivo de configuración
cp php/.env.example php/.env
# Edita php/.env con tus credenciales de BD
```

4. **Inicia el servidor:**
```bash
# Opción 1: PHP built-in server
cd php
php -S localhost:8000

# Opción 2: Apache/Nginx
# Configura el document root apuntando a la carpeta del proyecto
```

5. **Abre en el navegador:**
```
http://localhost:8000/html/index.html
```

### Estructura de URLs
- **Dashboard:** `/html/index.html`
- **Cajero:** `/html/cajero.html`
- **Analista:** `/html/analisisRuta.html`

### APIs Disponibles
- **Abonos:** `http://localhost:8000/php/api.php`
- **Registros:** `http://localhost:8000/php/api_vmov.php`

## 💡 Funcionalidades

### 1. Dashboard (Inicio)

- Vista general de estadísticas
- Resumen de abonos recientes
- Navegación rápida a módulos

### 2. Módulo de Cajero

#### Búsqueda de Registros
- 🔍 Filtros: Placa, Fecha, Ruta
- 📋 Botón "Listar Todos"
- 🔄 Búsqueda combinada

#### Autorización de Abonos
- ✅ Verificación automática de abono existente
- 📝 Modal simplificado (8 campos)
- 💰 Validación de valores numéricos
- ✅ Marca visual cuando saldo = 0
- 🔔 Notificaciones de éxito/error

### 3. Módulo de Analista

#### Gestión Completa de Registros (CRUD)
- ➕ **Crear:** Nuevo registro con todos los campos
- ✏️ **Editar:** Modificar registros existentes
- 🔍 **Leer:** Búsqueda y listado completo
- ❌ **Eliminar:** Eliminación con confirmación

#### Campos Disponibles (vmov_hev)
- Placa, Fecha, Grupo, Ruta
- Timbres (inicio/fin), Viajes, Timbradas
- Bonos, Descuentos, Transferencias
- Valor de pasaje, Valor calculado
- Código empleado, NIT afiliado
- Pasajeros, Códigos varios
- Empresa

#### Cálculo Automático
```
Fórmula: valor = ((timbradas - dcto) * vpasaje) - (bonos * 3000)

Ejemplo:
- Timbradas: 40
- Descuento: 0
- Valor pasaje: $3,300
- Bonos: 1

Resultado: ((40 - 0) * 3300) - (1 * 3000) = $129,000
```

### 4. Validaciones del Sistema

- ✅ Campos requeridos (placa, fecha)
- ✅ Tipos de datos (números, fechas)
- ✅ Rangos válidos (viajes ≥ 0, etc.)
- ✅ Cálculos automáticos
- ✅ Confirmaciones antes de eliminar

## 📊 Base de Datos

### Tabla: caja_abonos
Gestión de abonos autorizados por el cajero.

| Columna        | Tipo          | Descripción                |
| -------------- | ------------- | -------------------------- |
| id             | SERIAL        | Identificador único        |
| cedula_emp     | INTEGER       | Cédula del empleado        |
| fecha          | DATE          | Fecha del abono            |
| viajes         | INTEGER       | Número de viajes           |
| saldo          | NUMERIC(10,2) | Saldo pendiente            |
| abono          | NUMERIC(10,2) | Monto del abono            |
| observacion    | TEXT          | Observaciones adicionales  |

### Tabla: vmov_hev
Registros completos de vehículos y empleados.

| Campo Principal | Tipo           | Descripción                                      |
| --------------- | -------------- | ------------------------------------------------ |
| id              | SERIAL         | Identificador único                              |
| cod_veh         | VARCHAR(20)    | Código del vehículo (placa)                      |
| fecha           | DATE           | Fecha del registro                               |
| tim_ini         | **INTEGER**    | Timbre inicial (número, no hora)                 |
| tim_fin         | **INTEGER**    | Timbre final (número, no hora)                   |
| timbradas       | INTEGER        | Total de timbradas                               |
| bonos           | **NUMERIC**    | Valor de bonos (monetario, no cantidad)          |
| dcto            | **NUMERIC**    | Descuentos aplicados                             |
| vpasaje         | NUMERIC(10,2)  | Valor del pasaje                                 |
| valor           | NUMERIC(10,2)  | **Calculado automáticamente por trigger**        |
| cod_epl         | VARCHAR(20)    | Cédula del empleado                              |

**Nota Importante:** `tim_ini` y `tim_fin` son números de timbre (INTEGER), NO horas.  
El campo `valor` se calcula automáticamente en cada INSERT/UPDATE mediante trigger de base de datos.

Ver documentación completa en [DATABASE.md](DATABASE.md)

## 🎯 Motivos de Autorización

1. Abono por recargo
2. Abono por viaje
3. Abono por atraso
4. Abono por faltante
5. Otro

## 🏢 Empresas

- **Sodis**
- **Sodetrans**
- **Transdiaz**

## 📱 Compatibilidad

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 11+
- ✅ Edge 79+

## 📝 Documentación Completa

Para más detalles técnicos y arquitectura del sistema:

- **📚 [INDICE_DOCUMENTACION.md](INDICE_DOCUMENTACION.md)** - Índice completo de documentación
- **🔌 [API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - Documentación de la API REST
- **🗄️ [DATABASE.md](DATABASE.md)** - Estructura de la base de datos PostgreSQL
- **🏗️ [ARCHITECTURE.md](ARCHITECTURE.md)** - Arquitectura del sistema
- **🐘 [GUIA_PHP_BACKEND.md](GUIA_PHP_BACKEND.md)** - Guía del backend PHP
- **📋 [CHANGELOG.md](CHANGELOG.md)** - Historial de cambios

## 🔄 Flujo de Trabajo

### Agregar Autorización

```
1. Click en botón + →
2. Seleccionar vehículo →
3. Autocompletar datos →
4. Ingresar bono/pago →
5. Guardar →
6. Aparece en ambas tablas
```

### Editar Abono

```
1. Click en ✎ →
2. Editar valores →
3. Cálculo automático →
4. Actualizar →
5. Totales recalculados
```

### Eliminar Registro

```
1. Click en ✕ →
2. Confirmar →
3. Elimina de ambas tablas →
4. Recalcula totales
```

## 🔐 Seguridad

- Validación en el cliente
- Formateo automático de datos
- Confirmación antes de eliminar

## 🎨 Diseño

- Colores corporativos SODIS
- Interfaz moderna y limpia
- Notificaciones visuales
- Drawers centralizados
- Overlay con blur

## 📄 Licencia

Sistema desarrollado para uso interno de SODIS, Sodetrans y Transdiaz.
