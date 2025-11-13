# 📝 Changelog - Sistema de Gestión de Abonos

Todos los cambios notables de este proyecto serán documentados en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/),
y este proyecto adhiere a [Semantic Versioning](https://semver.org/lang/es/).

---

## [1.2.0] - 2025-01-31

### ✅ Añadido

#### **Módulo de Analista de Sensores**
- ✅ Nueva página `analisisRuta.html` con CRUD completo
- ✅ Tabla de 21 columnas mostrando todos los campos de `vmov_hev`
- ✅ Modal de creación/edición con 19 campos editables
- ✅ Búsqueda combinada por placa, fecha y ruta
- ✅ Operaciones: Crear, Leer, Actualizar, Eliminar
- ✅ API REST completa para tabla `vmov_hev`

#### **Documentación**
- ✅ `LIMPIEZA_Y_ACTUALIZACION.md` - Resumen completo de limpieza
- ✅ Actualización de `DATABASE.md` con tabla `vmov_hev`
- ✅ Actualización de `README.md` con nuevas funcionalidades

### 🔄 Cambiado

#### **Correcciones Críticas de Base de Datos**
- ⚠️ **IMPORTANTE:** Corrección de tipos de datos en `vmov_hev`
  - `tim_ini` y `tim_fin`: TIME → **INTEGER** (números de timbre, no horas)
  - `bonos`, `dcto`, `transfer`: INTEGER → **NUMERIC(10,2)** (valores monetarios)
  
- ⚠️ **IMPORTANTE:** Corrección de fórmula de cálculo
  - Fórmula INCORRECTA: `(timbradas * vpasaje) + bonos - dcto - transfer`
  - Fórmula CORRECTA: `((timbradas - dcto) * vpasaje) - (bonos * 3000)`
  - Trigger actualizado en base de datos
  - JavaScript actualizado en `analista.js`

#### **Campos de Formulario**
- ✅ `tim_ini` y `tim_fin` cambiados de `type="time"` a `type="number"`
- ✅ Etiquetas actualizadas a "Timbre Inicio/Fin"
- ✅ Validación numérica con `min="0"` y `step="1"`

#### **Terminología de Interfaz**
- ✅ "Movimiento/Movimientos" → "Registro/Registros" en toda la UI
- ✅ Actualizado en: `analisisRuta.html`, `cajero.html`
- ✅ Actualizado en: `analista.js`, `cajero.js`, `api-vmov-service.js`
- ✅ Actualizado en: `api_vmov.php` (mensajes de usuario)
- ✅ Nombres de variables de backend mantenidos por consistencia

### 🐛 Corregido

#### **Errores de Datos**
- ✅ Corrección de parseo de respuestas API anidadas
- ✅ Validación `Array.isArray()` antes de `forEach`
- ✅ Extracción correcta: `response.data?.data || response.data || []`

#### **Errores de Interfaz**
- ✅ Campos `tim_ini`/`tim_fin` mostrando selector de tiempo → input numérico
- ✅ Validación de campos requeridos mejorada
- ✅ Cálculo automático de valor en formulario

#### **Errores de API**
- ✅ Corrección de llamadas a `vmovAPI`
- ✅ Checks de seguridad en `main.js`
- ✅ Manejo de errores mejorado

### 🗑️ Archivos Obsoletos Identificados

- ⚠️ `php/test_conexion.php` - Herramienta de diagnóstico
- ⚠️ `sql/datos_ejemplo_vmov_hev.sql` - Archivo vacío
- ⚠️ `sql/insert_test_data.sql` - Fórmula incorrecta

---

## [1.0.0] - 2025-10-27

### ✅ Añadido

#### **Integración con Base de Datos**

- ✅ Conexión completa con PostgreSQL 18.0
- ✅ API REST con PHP 8.2.4
- ✅ CRUD completo de abonos (Crear, Leer, Eliminar)
- ✅ 6 endpoints REST documentados
- ✅ Sistema de caché para optimizar carga de datos

#### **Frontend**

- ✅ Renderizado dinámico de tablas desde base de datos
- ✅ Sistema de notificaciones con cola inteligente
- ✅ Cálculo automático de totales en tiempo real
- ✅ Validación de datos en formularios
- ✅ Sistema de drawers para autorización y edición
- ✅ Autocompletado de vehículos y conductores
- ✅ Formato de moneda colombiana ($ X.XXX)

#### **Backend**

- ✅ `php/api.php` - API REST con 6 endpoints
- ✅ `php/config.php` - Configuración y conexión PDO
- ✅ `php/test_conexion.php` - Script de verificación
- ✅ `.env` - Variables de entorno para configuración
- ✅ Prepared statements para prevenir SQL injection
- ✅ CORS configurado para desarrollo

#### **Base de Datos**

- ✅ Tabla `caja_abonos` con 7 columnas
- ✅ 21 registros de prueba
- ✅ Índices para optimización
- ✅ Constraints de validación
- ✅ Scripts SQL documentados

#### **Documentación**

- ✅ `README.md` - Documentación principal completa
- ✅ `GUIA_PHP_BACKEND.md` - Guía de uso del backend
- ✅ `DATABASE.md` - Documentación de base de datos
- ✅ `ARCHITECTURE.md` - Arquitectura del sistema
- ✅ `API_DOCUMENTATION.md` - Documentación de API REST
- ✅ `CHANGELOG.md` - Este archivo

#### **Código Limpio**

- ✅ Documentación JSDoc en funciones principales
- ✅ Comentarios descriptivos en secciones
- ✅ Eliminación de código obsoleto
- ✅ Organización por secciones claras

---

### 🔧 Mejorado

#### **UI/UX**

- 🔧 Notificaciones ya no se superponen (sistema de cola)
- 🔧 Heights dinámicos en cards según contenido
- 🔧 Optimización de anchos de columnas para ambos layouts
- 🔧 Reducción de tamaños de fuente para prevenir overflow
- 🔧 Vista de cajero con ancho completo

#### **Rendimiento**

- 🔧 Caché de abonos en memoria
- 🔧 Renderizado optimizado con createDocumentFragment()
- 🔧 Event delegation para botones dinámicos
- 🔧 Prepared statements en BD

#### **Código**

- 🔧 Refactorización de `main.js` (1218 → 1100 líneas limpias)
- 🔧 Separación de concerns (API en archivo separado)
- 🔧 Mejora de nombres de funciones
- 🔧 Documentación JSDoc completa

---

### 🐛 Corregido

#### **Base de Datos**

- 🐛 Estructura de respuesta API (`data.abonos` vs `data`)
- 🐛 Manejo de errores en conexión PDO

#### **Frontend**

- 🐛 Notificaciones superpuestas
- 🐛 Overflow de tabla en layout de 2 columnas
- 🐛 Totales no se calculaban en `cajero.html`
- 🐛 Parsing incorrecto de números con formato colombiano
- 🐛 Heights fijos en cards causando scroll innecesario

#### **API**

- 🐛 CORS bloqueando peticiones
- 🐛 Validación de campos requeridos
- 🐛 Formato de respuestas inconsistente

---

### 🗑️ Eliminado

#### **Código Obsoleto**

- ❌ `addAuthorizationToTable()` - Ya no se usa (renderizado desde BD)
- ❌ `addToAbonosTable()` - Ya no se usa (renderizado desde BD)
- ❌ `deleteFromAuthTable()` - Reemplazado por API
- ❌ `deleteFromAbonosTable()` - Reemplazado por API
- ❌ Comentarios innecesarios y código comentado
- ❌ Funciones duplicadas
- ❌ Variables no utilizadas

#### **Archivos Legacy**

- ❌ `GUIA_USO.md` - Renombrado a `GUIA_PHP_BACKEND.md`

---

## [0.5.0] - 2025-10-26

### ✅ Añadido

- Sistema de formularios con validación
- Tablas sincronizadas (sin BD)
- Sistema de notificaciones básico
- Autocompletado de vehículos
- Formato de moneda y fechas

---

## [0.1.0] - 2025-10-25

### ✅ Añadido

- Estructura inicial del proyecto
- HTML básico con tablas estáticas
- CSS con estilos corporativos
- JavaScript básico para UI

---

## 📋 Pendiente (Roadmap)

### **Versión 1.1.0** (Próximo release)

- [ ] Completar funcionalidad de edición (drawer de edición)
- [ ] Sistema de autenticación de usuarios
- [ ] Búsqueda avanzada con filtros
- [ ] Exportar a PDF

### **Versión 1.2.0**

- [ ] Dashboard con gráficos (Chart.js)
- [ ] Reportes mensuales
- [ ] Exportar a Excel
- [ ] Modo oscuro

### **Versión 2.0.0**

- [ ] Aplicación móvil (React Native)
- [ ] WebSockets para actualizaciones en tiempo real
- [ ] Sistema de roles y permisos
- [ ] API pública con JWT
- [ ] Machine Learning para predicción de saldos

---

## 🔄 Tipo de Cambios

- **✅ Añadido** - Para nuevas características
- **🔧 Mejorado** - Para cambios en funcionalidad existente
- **🐛 Corregido** - Para corrección de bugs
- **🗑️ Eliminado** - Para características eliminadas
- **🔒 Seguridad** - Para correcciones de seguridad
- **⚠️ Deprecado** - Para características que serán eliminadas

---

## 📚 Notas de Migración

### De 0.5.0 a 1.0.0

**⚠️ Cambios importantes:**

1. **Base de Datos Requerida**

   - Ahora se requiere PostgreSQL 18.0+
   - Ejecutar `sql/insertar_datos_prueba.sql`
   - Configurar `.env` con credenciales

2. **Servidor PHP Requerido**

   - Iniciar servidor: `php -S localhost:8000`
   - No funciona con `file://` en navegador

3. **API REST**

   - Todas las operaciones ahora van a través de API
   - Ver `API_DOCUMENTATION.md` para endpoints

4. **Código Eliminado**
   - Funciones `addAuthorizationToTable()` y `addToAbonosTable()` eliminadas
   - Si tienes código personalizado que las usa, migrar a `renderizarAbonos()`

---

## 🤝 Contribuidores

- **Equipo de Desarrollo** - Desarrollo principal
- **GitHub Copilot** - Asistencia en desarrollo

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

---

**Última actualización:** 27 de octubre de 2025  
**Versión actual:** 1.0.0
