# 🗄️ Documentación de Base de Datos - Sistema de Abonos

## 📋 Tabla de Contenidos

- [Vista General](#-vista-general)
- [Estructura de la Base de Datos](#-estructura-de-la-base-de-datos)
- [Instalación y Configuración](#-instalación-y-configuración)
- [Scripts de Creación](#-scripts-de-creación)
- [Datos de Prueba](#-datos-de-prueba)
- [Mantenimiento](#-mantenimiento)

---

## 🎯 Vista General

### **Información del Sistema**

| Componente        | Detalle               |
| ----------------- | --------------------- |
| **DBMS**          | PostgreSQL 18.0       |
| **Base de Datos** | `sodedb`              |
| **Puerto**        | 5432 (predeterminado) |
| **Usuario**       | postgres              |
| **Encoding**      | UTF8                  |
| **Zona Horaria**  | America/Bogota        |

### **Propósito**

Base de datos para gestionar los abonos y saldos de los conductores de la empresa de transporte. Permite registrar:

- Viajes realizados
- Saldos pendientes
- Abonos recibidos
- Observaciones del cajero

---

## 📊 Estructura de la Base de Datos

### **Tabla: `caja_abonos`** (Abonos de Cajero)

```sql
CREATE TABLE caja_abonos (
    id SERIAL PRIMARY KEY,
    cedula_emp INTEGER NOT NULL,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    viajes INTEGER DEFAULT 0,
    saldo NUMERIC(10, 2) DEFAULT 0,
    abono NUMERIC(10, 2) DEFAULT 0,
    observacion TEXT
);
```

### **Descripción de Columnas - caja_abonos**

| Columna         | Tipo          | Restricciones                  | Descripción                          |
| --------------- | ------------- | ------------------------------ | ------------------------------------ |
| **id**          | SERIAL        | PRIMARY KEY                    | Identificador único autoincremental  |
| **cedula_emp**  | INTEGER       | NOT NULL                       | Cédula del empleado/conductor        |
| **fecha**       | DATE          | NOT NULL, DEFAULT CURRENT_DATE | Fecha del registro                   |
| **viajes**      | INTEGER       | DEFAULT 0                      | Número de viajes realizados          |
| **saldo**       | NUMERIC(10,2) | DEFAULT 0                      | Saldo pendiente (puede ser negativo) |
| **abono**       | NUMERIC(10,2) | DEFAULT 0                      | Monto del abono realizado            |
| **observacion** | TEXT          | NULL                           | Comentarios adicionales del cajero   |

---

### **Tabla: `vmov_hev`** (Registros de Vehículos)

```sql
CREATE TABLE vmov_hev (
    id SERIAL PRIMARY KEY,
    cod_veh VARCHAR(20) NOT NULL,
    fecha DATE NOT NULL,
    cod_gru VARCHAR(10),
    cod_rut VARCHAR(10),
    tim_ini INTEGER,
    tim_fin INTEGER,
    viajes INTEGER DEFAULT 0,
    timbradas INTEGER DEFAULT 0,
    bonos NUMERIC(10, 2) DEFAULT 0,
    dcto NUMERIC(10, 2) DEFAULT 0,
    transfer NUMERIC(10, 2) DEFAULT 0,
    vpasaje NUMERIC(10, 2) DEFAULT 0,
    valor NUMERIC(10, 2),
    cod_epl VARCHAR(20),
    nit_afi VARCHAR(20),
    pasajeros INTEGER DEFAULT 0,
    cod_mvi VARCHAR(10),
    placa VARCHAR(10),
    cod_pre VARCHAR(10),
    completo VARCHAR(1) DEFAULT '0',
    empresa VARCHAR(100)
);
```

### **Descripción de Columnas - vmov_hev**

| Columna        | Tipo           | Restricciones | Descripción                                      |
| -------------- | -------------- | ------------- | ------------------------------------------------ |
| **id**         | SERIAL         | PRIMARY KEY   | Identificador único autoincremental              |
| **cod_veh**    | VARCHAR(20)    | NOT NULL      | Código del vehículo (placa principal)            |
| **fecha**      | DATE           | NOT NULL      | Fecha del registro                               |
| **cod_gru**    | VARCHAR(10)    |               | Código de grupo                                  |
| **cod_rut**    | VARCHAR(10)    |               | Código de ruta                                   |
| **tim_ini**    | INTEGER        |               | Timbre inicial (número de timbre, no hora)       |
| **tim_fin**    | INTEGER        |               | Timbre final (número de timbre, no hora)         |
| **viajes**     | INTEGER        | DEFAULT 0     | Número de viajes del día                         |
| **timbradas**  | INTEGER        | DEFAULT 0     | Total de timbradas del día                       |
| **bonos**      | NUMERIC(10, 2) | DEFAULT 0     | Valor en bonos (valor monetario, no cantidad)    |
| **dcto**       | NUMERIC(10, 2) | DEFAULT 0     | Descuentos aplicados                             |
| **transfer**   | NUMERIC(10, 2) | DEFAULT 0     | Valor de transferencias                          |
| **vpasaje**    | NUMERIC(10, 2) | DEFAULT 0     | Valor del pasaje                                 |
| **valor**      | NUMERIC(10, 2) |               | Valor calculado automáticamente (ver fórmula)    |
| **cod_epl**    | VARCHAR(20)    |               | Código del empleado (cédula)                     |
| **nit_afi**    | VARCHAR(20)    |               | NIT del afiliado                                 |
| **pasajeros**  | INTEGER        | DEFAULT 0     | Número de pasajeros                              |
| **cod_mvi**    | VARCHAR(10)    |               | Código de movimiento                             |
| **placa**      | VARCHAR(10)    |               | Placa interna/número                             |
| **cod_pre**    | VARCHAR(10)    |               | Código de prefijo                                |
| **completo**   | VARCHAR(1)     | DEFAULT '0'   | Indicador de registro completo (0,1,S,N)         |
| **empresa**    | VARCHAR(100)   |               | Nombre de la empresa                             |

### **Fórmula de Cálculo Automático**

El campo `valor` se calcula automáticamente mediante un trigger con la siguiente fórmula:

```
valor = ((timbradas - dcto) * vpasaje) - (bonos * 3000)
```

**Explicación:**
- Se restan los descuentos de las timbradas
- Se multiplica por el valor del pasaje
- Se resta el valor de los bonos (cada bono vale $3,000)

**Ejemplo:**
```
timbradas = 40
dcto = 0
vpasaje = 3300
bonos = 1

valor = ((40 - 0) * 3300) - (1 * 3000)
valor = (40 * 3300) - 3000
valor = 132000 - 3000
valor = 129000
```

### **Índices**

```sql
-- Índice por defecto en PRIMARY KEY
CREATE INDEX idx_caja_abonos_id ON caja_abonos(id);

-- Índices recomendados para optimización
CREATE INDEX idx_caja_abonos_cedula ON caja_abonos(cedula_emp);
CREATE INDEX idx_caja_abonos_fecha ON caja_abonos(fecha);
CREATE INDEX idx_caja_abonos_cedula_fecha ON caja_abonos(cedula_emp, fecha);
```

### **Constraints**

```sql
-- Validación de viajes (no puede ser negativo)
ALTER TABLE caja_abonos
ADD CONSTRAINT chk_viajes_positivo CHECK (viajes >= 0);

-- Validación de abono (no puede ser negativo)
ALTER TABLE caja_abonos
ADD CONSTRAINT chk_abono_positivo CHECK (abono >= 0);
```

---

## 🛠️ Instalación y Configuración

### **Paso 1: Crear la Base de Datos**

```sql
-- Conectarse como usuario postgres
psql -U postgres

-- Crear la base de datos
CREATE DATABASE sodedb
    WITH
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'Spanish_Colombia.1252'
    LC_CTYPE = 'Spanish_Colombia.1252'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1;

-- Comentario de la base de datos
COMMENT ON DATABASE sodedb
    IS 'Base de datos del Sistema de Abonos - Empresa de Transporte';

-- Conectarse a la base de datos
\c sodedb
```

---

### **Paso 2: Crear la Tabla**

```sql
-- Crear tabla caja_abonos
CREATE TABLE caja_abonos (
    id SERIAL PRIMARY KEY,
    cedula_emp INTEGER NOT NULL,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    viajes INTEGER DEFAULT 0,
    saldo NUMERIC(10, 2) DEFAULT 0,
    abono NUMERIC(10, 2) DEFAULT 0,
    observacion TEXT
);

-- Agregar comentarios a la tabla
COMMENT ON TABLE caja_abonos IS 'Registro de abonos y saldos de conductores';
COMMENT ON COLUMN caja_abonos.id IS 'Identificador único del registro';
COMMENT ON COLUMN caja_abonos.cedula_emp IS 'Número de cédula del conductor';
COMMENT ON COLUMN caja_abonos.fecha IS 'Fecha del registro del abono';
COMMENT ON COLUMN caja_abonos.viajes IS 'Cantidad de viajes realizados';
COMMENT ON COLUMN caja_abonos.saldo IS 'Saldo pendiente (positivo o negativo)';
COMMENT ON COLUMN caja_abonos.abono IS 'Monto del abono realizado';
COMMENT ON COLUMN caja_abonos.observacion IS 'Observaciones del cajero';
```

---

### **Paso 3: Crear Índices**

```sql
-- Índices para optimizar consultas
CREATE INDEX idx_caja_abonos_cedula ON caja_abonos(cedula_emp);
CREATE INDEX idx_caja_abonos_fecha ON caja_abonos(fecha);
CREATE INDEX idx_caja_abonos_cedula_fecha ON caja_abonos(cedula_emp, fecha);
```

---

### **Paso 4: Agregar Constraints**

```sql
-- Validaciones de datos
ALTER TABLE caja_abonos
ADD CONSTRAINT chk_viajes_positivo CHECK (viajes >= 0);

ALTER TABLE caja_abonos
ADD CONSTRAINT chk_abono_positivo CHECK (abono >= 0);
```

---

## 🧪 Datos de Prueba

### **Archivo SQL Completo**

Los datos de prueba están disponibles en el archivo **`datos_prueba.sql`** en la raíz del proyecto.

**Características de los datos:**

- 📊 **75 registros** distribuidos en 9 conductores
- 💰 **Abonos realistas** con diferentes escenarios de pago
- 📅 **Rango de fechas:** Del 1 de octubre al 10 de noviembre de 2025
- 🔄 **Diversos escenarios:**
  - Conductores con pagos regulares y puntuales
  - Conductores con deudas acumuladas
  - Abonos parciales y completos
  - Pagos con adelantos y propinas
  - Turnos diurnos y nocturnos
  - Conductores de tiempo completo y medio tiempo
  - Liquidaciones quincenales y mensuales
  - Casos especiales (atrasos, faltantes, recargos)

### **Ejecutar el Script**

```bash
# Opción 1: Desde psql
psql -U postgres -d sodedb -f datos_prueba.sql

# Opción 2: Desde línea de comandos
psql -U postgres -d sodedb < datos_prueba.sql

# Opción 3: Copiar y pegar en pgAdmin
# Abrir datos_prueba.sql y ejecutar en Query Tool
```

### **Resumen de Conductores**

| Cédula   | Nombre           | Registros | Total Viajes | Total Saldo | Total Abonos | Deuda Neta |
| -------- | ---------------- | --------- | ------------ | ----------- | ------------ | ---------- |
| 10234567 | Juan Pérez       | 12        | 95           | 591,000     | 575,000      | 16,000     |
| 20345678 | María González   | 12        | 93           | 571,000     | 576,000      | -5,000     |
| 30456789 | Carlos Rodríguez | 12        | 97           | 593,000     | 585,000      | 8,000      |
| 40567890 | Ana Martínez     | 12        | 87           | 533,000     | 530,000      | 3,000      |
| 50678901 | Luis Hernández   | 12        | 108          | 673,000     | 641,000      | 32,000     |
| 60789012 | Pedro Sánchez    | 3         | 21           | 127,000     | 124,000      | 3,000      |
| 70890123 | Laura Torres     | 3         | 21           | 129,000     | 124,000      | 5,000      |
| 80901234 | Roberto Díaz     | 3         | 21           | 127,000     | 128,000      | -1,000     |
| 90123456 | Patricia Morales | 3         | 24           | 144,000     | 138,000      | 6,000      |

### **Motivos de Abono Incluidos**

El script incluye registros con los siguientes motivos:

1. **Abono por viaje** - Pago regular por viajes realizados (mayoría de casos)
2. **Abono por recargo** - Incluye adelantos, propinas o pagos adicionales
3. **Abono por faltante** - Pago de saldos pendientes sin viajes del día
4. **Abono por atraso** - Casos donde no hubo abono por llegar tarde

### **Verificación de Datos**

```sql
-- Contar registros insertados
SELECT COUNT(*) FROM caja_abonos;
-- Debe retornar: 75 registros

-- Ver todos los registros ordenados por fecha
SELECT * FROM caja_abonos ORDER BY fecha DESC, cedula_emp;

-- Ver resumen por conductor con deuda neta
SELECT
    cedula_emp,
    COUNT(*) as total_registros,
    SUM(viajes) as total_viajes,
    SUM(saldo) as saldo_total,
    SUM(abono) as abonos_total,
    SUM(saldo) - SUM(abono) as deuda_pendiente
FROM caja_abonos
GROUP BY cedula_emp
ORDER BY cedula_emp;

-- Ver solo registros con abonos (filtrar los que tienen abono > 0)
SELECT cedula_emp, fecha, viajes, saldo, abono, observacion
FROM caja_abonos
WHERE abono > 0
ORDER BY fecha DESC, abono DESC
LIMIT 20;

-- Estadísticas de abonos
SELECT
    COUNT(CASE WHEN abono > 0 THEN 1 END) as registros_con_abono,
    COUNT(CASE WHEN abono = 0 THEN 1 END) as registros_sin_abono,
    SUM(abono) as total_abonado,
    ROUND(AVG(CASE WHEN abono > 0 THEN abono END), 2) as promedio_abono,
    MIN(CASE WHEN abono > 0 THEN abono END) as abono_minimo,
    MAX(abono) as abono_maximo
FROM caja_abonos;

-- Distribución por motivo de abono
SELECT
    CASE
        WHEN observacion LIKE '%Abono por viaje%' THEN 'Abono por viaje'
        WHEN observacion LIKE '%Abono por recargo%' THEN 'Abono por recargo'
        WHEN observacion LIKE '%Abono por faltante%' THEN 'Abono por faltante'
        WHEN observacion LIKE '%Abono por atraso%' THEN 'Abono por atraso'
        ELSE 'Otro'
    END as motivo,
    COUNT(*) as cantidad,
    SUM(abono) as total_abonado
FROM caja_abonos
WHERE abono > 0
GROUP BY motivo
ORDER BY cantidad DESC;
```

---

## 📈 Consultas Útiles

### **1. Saldo Actual por Conductor**

```sql
SELECT
    cedula_emp,
    SUM(saldo) as saldo_total,
    SUM(abono) as abonos_total,
    SUM(saldo) - SUM(abono) as saldo_neto
FROM caja_abonos
GROUP BY cedula_emp
ORDER BY saldo_neto DESC;
```

### **2. Registros del Día Actual**

```sql
SELECT *
FROM caja_abonos
WHERE fecha = CURRENT_DATE
ORDER BY id DESC;
```

### **3. Top Conductores con Más Viajes**

```sql
SELECT
    cedula_emp,
    SUM(viajes) as total_viajes,
    COUNT(*) as registros
FROM caja_abonos
GROUP BY cedula_emp
ORDER BY total_viajes DESC
LIMIT 10;
```

### **4. Abonos por Rango de Fechas**

```sql
SELECT
    fecha,
    COUNT(*) as registros,
    SUM(viajes) as viajes_total,
    SUM(abono) as abonos_total
FROM caja_abonos
WHERE fecha BETWEEN '2025-10-23' AND '2025-10-26'
GROUP BY fecha
ORDER BY fecha DESC;
```

### **5. Conductores con Saldo Negativo**

```sql
SELECT
    cedula_emp,
    fecha,
    saldo,
    observacion
FROM caja_abonos
WHERE saldo < 0
ORDER BY saldo ASC;
```

---

## 🔄 Mantenimiento

### **Respaldo de la Base de Datos**

```bash
# Backup completo
pg_dump -U postgres -d sodedb -F c -f sodedb_backup_$(date +%Y%m%d).backup

# Backup solo de la tabla caja_abonos
pg_dump -U postgres -d sodedb -t caja_abonos -F c -f caja_abonos_backup_$(date +%Y%m%d).backup

# Backup en formato SQL (más legible)
pg_dump -U postgres -d sodedb -t caja_abonos > caja_abonos_backup_$(date +%Y%m%d).sql
```

### **Restauración**

```bash
# Restaurar backup completo
pg_restore -U postgres -d sodedb -c sodedb_backup_20251027.backup

# Restaurar solo la tabla
pg_restore -U postgres -d sodedb -t caja_abonos caja_abonos_backup_20251027.backup
```

### **Limpiar Datos Antiguos**

```sql
-- Eliminar registros de más de 1 año
DELETE FROM caja_abonos
WHERE fecha < CURRENT_DATE - INTERVAL '1 year';

-- Archivar datos antiguos
CREATE TABLE caja_abonos_historico AS
SELECT * FROM caja_abonos
WHERE fecha < CURRENT_DATE - INTERVAL '6 months';

-- Luego eliminar de la tabla principal
DELETE FROM caja_abonos
WHERE fecha < CURRENT_DATE - INTERVAL '6 months';
```

### **Optimización**

```sql
-- Analizar tabla para actualizar estadísticas
ANALYZE caja_abonos;

-- Vacuum para liberar espacio
VACUUM caja_abonos;

-- Vacuum completo (requiere bloqueo exclusivo)
VACUUM FULL caja_abonos;

-- Reindexar
REINDEX TABLE caja_abonos;
```

### **Verificar Integridad**

```sql
-- Verificar registros sin conductor
SELECT * FROM caja_abonos WHERE cedula_emp IS NULL;

-- Verificar saldos inconsistentes
SELECT * FROM caja_abonos
WHERE (saldo < 0 AND abono > 0)
   OR (saldo = 0 AND abono = 0 AND viajes > 0);

-- Verificar fechas futuras
SELECT * FROM caja_abonos WHERE fecha > CURRENT_DATE;
```

---

## 📊 Estadísticas de la Base de Datos

### **Tamaño de la Tabla**

```sql
SELECT
    pg_size_pretty(pg_total_relation_size('caja_abonos')) as tamaño_total,
    pg_size_pretty(pg_relation_size('caja_abonos')) as tamaño_tabla,
    pg_size_pretty(pg_indexes_size('caja_abonos')) as tamaño_indices;
```

### **Información de la Tabla**

```sql
SELECT
    schemaname,
    tablename,
    n_tup_ins as inserciones,
    n_tup_upd as actualizaciones,
    n_tup_del as eliminaciones,
    n_live_tup as filas_activas,
    n_dead_tup as filas_muertas,
    last_vacuum,
    last_autovacuum,
    last_analyze,
    last_autoanalyze
FROM pg_stat_user_tables
WHERE tablename = 'caja_abonos';
```

---

## 🔐 Seguridad

### **Crear Usuario de Solo Lectura**

```sql
-- Crear usuario
CREATE USER lector_sodedb WITH PASSWORD 'contraseña_segura';

-- Otorgar permiso de conexión
GRANT CONNECT ON DATABASE sodedb TO lector_sodedb;

-- Otorgar permiso de lectura
GRANT SELECT ON caja_abonos TO lector_sodedb;
```

### **Crear Usuario de Aplicación**

```sql
-- Crear usuario para la API
CREATE USER app_sodedb WITH PASSWORD 'contraseña_segura';

-- Otorgar permisos necesarios
GRANT CONNECT ON DATABASE sodedb TO app_sodedb;
GRANT SELECT, INSERT, UPDATE, DELETE ON caja_abonos TO app_sodedb;
GRANT USAGE, SELECT ON SEQUENCE caja_abonos_id_seq TO app_sodedb;
```

### **Auditoría**

```sql
-- Crear tabla de auditoría
CREATE TABLE caja_abonos_auditoria (
    id SERIAL PRIMARY KEY,
    operacion CHAR(1) NOT NULL, -- I=INSERT, U=UPDATE, D=DELETE
    registro_id INTEGER,
    usuario VARCHAR(50),
    fecha_operacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    datos_antiguos JSONB,
    datos_nuevos JSONB
);

-- Crear trigger de auditoría
CREATE OR REPLACE FUNCTION audit_caja_abonos()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'DELETE') THEN
        INSERT INTO caja_abonos_auditoria (operacion, registro_id, usuario, datos_antiguos)
        VALUES ('D', OLD.id, current_user, row_to_json(OLD));
        RETURN OLD;
    ELSIF (TG_OP = 'UPDATE') THEN
        INSERT INTO caja_abonos_auditoria (operacion, registro_id, usuario, datos_antiguos, datos_nuevos)
        VALUES ('U', OLD.id, current_user, row_to_json(OLD), row_to_json(NEW));
        RETURN NEW;
    ELSIF (TG_OP = 'INSERT') THEN
        INSERT INTO caja_abonos_auditoria (operacion, registro_id, usuario, datos_nuevos)
        VALUES ('I', NEW.id, current_user, row_to_json(NEW));
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger
CREATE TRIGGER trigger_audit_caja_abonos
AFTER INSERT OR UPDATE OR DELETE ON caja_abonos
FOR EACH ROW EXECUTE FUNCTION audit_caja_abonos();
```

---

## 🆘 Troubleshooting

### **Problema: No se puede conectar**

```sql
-- Verificar que PostgreSQL está corriendo
SELECT version();

-- Verificar configuraciones de conexión
SHOW port;
SHOW max_connections;
SHOW listen_addresses;
```

### **Problema: Permisos denegados**

```sql
-- Ver permisos del usuario actual
SELECT * FROM information_schema.table_privileges
WHERE table_name = 'caja_abonos';

-- Ver roles del usuario
SELECT * FROM pg_roles WHERE rolname = current_user;
```

### **Problema: Tabla no existe**

```sql
-- Listar todas las tablas
\dt

-- O con SQL
SELECT tablename FROM pg_tables WHERE schemaname = 'public';
```

---

## 📚 Referencias

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [PostgreSQL Tutorial](https://www.postgresqltutorial.com/)
- [PostgreSQL Best Practices](https://wiki.postgresql.org/wiki/Don%27t_Do_This)

---

**Última actualización:** 27 de octubre de 2025  
**Versión:** 1.0  
**Base de Datos:** PostgreSQL 18.0  
**Schema:** public
