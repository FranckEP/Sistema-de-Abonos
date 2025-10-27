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

### **Tabla Principal: `caja_abonos`**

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

### **Descripción de Columnas**

| Columna         | Tipo          | Restricciones                  | Descripción                          |
| --------------- | ------------- | ------------------------------ | ------------------------------------ |
| **id**          | SERIAL        | PRIMARY KEY                    | Identificador único autoincremental  |
| **cedula_emp**  | INTEGER       | NOT NULL                       | Cédula del empleado/conductor        |
| **fecha**       | DATE          | NOT NULL, DEFAULT CURRENT_DATE | Fecha del registro                   |
| **viajes**      | INTEGER       | DEFAULT 0                      | Número de viajes realizados          |
| **saldo**       | NUMERIC(10,2) | DEFAULT 0                      | Saldo pendiente (puede ser negativo) |
| **abono**       | NUMERIC(10,2) | DEFAULT 0                      | Monto del abono realizado            |
| **observacion** | TEXT          | NULL                           | Comentarios adicionales del cajero   |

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

### **Script Completo de Inserción**

```sql
-- ============================================
-- SCRIPT DE DATOS DE PRUEBA
-- Sistema de Abonos - Empresa de Transporte
-- ============================================

-- Limpiar tabla (solo si es necesario)
-- TRUNCATE TABLE caja_abonos RESTART IDENTITY CASCADE;

-- Conductor 1: Juan Pérez (Cédula: 10234567)
INSERT INTO caja_abonos (cedula_emp, fecha, viajes, saldo, abono, observacion) VALUES
(10234567, '2025-10-26', 1, -5000.00, 0, 'Abono por viaje - Ruta Centro'),
(10234567, '2025-10-25', 2, 10000.00, 5000.00, 'Pago parcial en efectivo'),
(10234567, '2025-10-24', 1, -3000.00, 0, 'Viaje adicional'),
(10234567, '2025-10-23', 3, 15000.00, 10000.00, 'Abono completo');

-- Conductor 2: María González (Cédula: 20345678)
INSERT INTO caja_abonos (cedula_emp, fecha, viajes, saldo, abono, observacion) VALUES
(20345678, '2025-10-26', 2, -8000.00, 0, 'Dos viajes - Ruta Norte'),
(20345678, '2025-10-25', 1, 5000.00, 3000.00, 'Abono parcial'),
(20345678, '2025-10-24', 3, 12000.00, 8000.00, 'Liquidación semanal'),
(20345678, '2025-10-23', 1, -2000.00, 0, 'Viaje corto');

-- Conductor 3: Carlos Rodríguez (Cédula: 30456789)
INSERT INTO caja_abonos (cedula_emp, fecha, viajes, saldo, abono, observacion) VALUES
(30456789, '2025-10-26', 3, -15000.00, 0, 'Tres viajes - Ruta Sur'),
(30456789, '2025-10-25', 2, 8000.00, 5000.00, 'Pago en efectivo'),
(30456789, '2025-10-24', 1, -4000.00, 0, 'Viaje nocturno'),
(30456789, '2025-10-23', 4, 20000.00, 15000.00, 'Liquidación completa'),
(30456789, '2025-10-22', 2, 6000.00, 4000.00, 'Abono parcial');

-- Conductor 4: Ana Martínez (Cédula: 40567890)
INSERT INTO caja_abonos (cedula_emp, fecha, viajes, saldo, abono, observacion) VALUES
(40567890, '2025-10-26', 1, -6000.00, 0, 'Un viaje - Ruta Este'),
(40567890, '2025-10-25', 3, 12000.00, 8000.00, 'Pago semanal'),
(40567890, '2025-10-24', 2, -5000.00, 0, 'Dos viajes cortos'),
(40567890, '2025-10-23', 1, 4000.00, 3000.00, 'Abono en efectivo');

-- Conductor 5: Luis Hernández (Cédula: 50678901)
INSERT INTO caja_abonos (cedula_emp, fecha, viajes, saldo, abono, observacion) VALUES
(50678901, '2025-10-26', 2, -10000.00, 0, 'Dos viajes - Ruta Oeste'),
(50678901, '2025-10-25', 1, 5000.00, 4000.00, 'Pago parcial'),
(50678901, '2025-10-24', 3, 15000.00, 12000.00, 'Liquidación semanal'),
(50678901, '2025-10-23', 1, -3000.00, 0, 'Viaje adicional');
```

### **Verificación de Datos**

```sql
-- Contar registros insertados
SELECT COUNT(*) FROM caja_abonos;
-- Debe retornar: 21

-- Ver todos los registros
SELECT * FROM caja_abonos ORDER BY fecha DESC, id;

-- Ver resumen por conductor
SELECT
    cedula_emp,
    COUNT(*) as total_registros,
    SUM(viajes) as total_viajes,
    SUM(saldo) as saldo_total,
    SUM(abono) as abonos_total
FROM caja_abonos
GROUP BY cedula_emp
ORDER BY cedula_emp;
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
