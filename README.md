# 🚀 Sistema de Abonos - Caja & Control

Sistema web para gestión de autorizaciones y abonos de transporte para empresas SODIS, Sodetrans y Transdiaz.

## 📋 Descripción

Sistema completo de gestión de autorizaciones de abonos con interfaz moderna, validaciones en tiempo real, sincronización de datos y cálculos automáticos.

## ✨ Características Principales

- ✅ **Formulario de Autorización** con validaciones en tiempo real
- 🚗 **Autocompletado Inteligente** de vehículos y placas
- 📊 **Tablas Sincronizadas** (Autorizaciones ↔ Abonos)
- ✏️ **Sistema de Edición** con cálculos automáticos
- 🔔 **Notificaciones** visuales y responsivas
- 💰 **Cálculo Automático** de totales y faltantes
- 🔄 **Sincronización Bidireccional** entre tablas
- 🎨 **Diseño Moderno** con colores corporativos

## 🛠️ Tecnologías

- **HTML5** - Estructura semántica
- **CSS3** - Estilos y animaciones
- **JavaScript ES6+** - Lógica del negocio
- **Vanilla JS** - Sin frameworks

## 📁 Estructura del Proyecto

```
Front-Empresa/
├── html/
│   ├── index.html          # Página principal (Caja & Control)
│   ├── cajero.html         # Vista del cajero
│   └── analisisRuta.html   # Vista del analista
├── css/
│   ├── styles.css          # Estilos principales
│   ├── improvements.css    # Mejoras y overlay
│   ├── listabx.css         # Estilos de tablas
│   ├── ventana-modal.css   # Modales
│   └── xForm-sodis.css     # Formularios SODIS
├── js/
│   ├── main.js            # Lógica principal
│   ├── nav.js             # Navegación inteligente
│   └── footer.js          # Footer global
├── CAMBIOS.md             # Documentación detallada
└── README.md              # Este archivo
```

## 🚀 Inicio Rápido

1. Clona el repositorio:
```bash
git clone https://github.com/FranckEP/Front-Empresa.git
cd Front-Empresa
```

2. Abre el archivo principal:
```bash
# Abre html/index.html en tu navegador
```

## 💡 Funcionalidades

### 1. Autorización de Abonos
- Formulario completo con validación
- Autocompletado de datos del vehículo
- Formato obligatorio de placa: XXX-000
- Fecha y hora automáticas

### 2. Gestión de Abonos
- Tabla sincronizada con autorizaciones
- Edición de valores de viaje y abono
- Cálculo automático de faltantes
- Totales actualizados en tiempo real

### 3. Validaciones
- ✅ Formato de placa (XXX-000)
- ✅ Campos numéricos (solo números)
- ✅ Campos requeridos
- ✅ Cálculos automáticos

## 📊 Base de Datos Simulada

El sistema incluye 5 vehículos de ejemplo:

| N. INT | Placa | Conductor | Empresa | Valor Viaje |
|--------|-------|-----------|---------|-------------|
| 123 | ABC-123 | Juan Pérez | Sodis | $45.000 |
| 457 | DEF-456 | María García | Sodetrans | $50.000 |
| 789 | GHI-789 | Carlos Rodríguez | Transdiaz | $48.000 |
| 321 | JKL-321 | Ana Martínez | Sodis | $42.000 |
| 654 | MNO-654 | Luis Gómez | Sodetrans | $55.000 |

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

## 📝 Documentación

Para más detalles sobre las funcionalidades implementadas, consulta [CAMBIOS.md](CAMBIOS.md)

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

## 📈 Estadísticas

- **Archivos JS:** 3
- **Funciones:** ~20
- **Líneas de código:** ~700+
- **Validaciones:** 6
- **Tablas sincronizadas:** 2

## 👨‍💻 Desarrollo

Desarrollado con asistencia de GitHub Copilot.

**Fecha:** Octubre 2025

## 📄 Licencia

Sistema desarrollado para uso interno de SODIS, Sodetrans y Transdiaz.

## 🤝 Contribución

Este es un proyecto de demostración. Para mejoras futuras:
- Backend con API REST
- Autenticación de usuarios
- Base de datos real
- Exportación a PDF/Excel
- Dashboard con estadísticas

## 📞 Contacto

- **Email:** franck200402@gmail.com
- **GitHub:** [@FranckEP](https://github.com/FranckEP)

---

**⭐ Si te gusta este proyecto, dale una estrella!**
