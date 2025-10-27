<?php
/**
 * API para gestión de abonos
 * Maneja operaciones CRUD para la tabla caja_abonos
 */

require_once 'config.php';

// Configurar CORS (ajustar según necesidades)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Manejar preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Obtener método HTTP y acción
$method = $_SERVER['REQUEST_METHOD'];
$action = isset($_GET['action']) ? $_GET['action'] : '';

// Rutear según la acción
switch ($action) {
    case 'listar':
        if ($method === 'GET') {
            listarAbonos();
        }
        break;
        
    case 'crear':
        if ($method === 'POST') {
            crearAbono();
        }
        break;
        
    case 'actualizar':
        if ($method === 'PUT' || $method === 'POST') {
            actualizarAbono();
        }
        break;
        
    case 'eliminar':
        if ($method === 'DELETE' || $method === 'POST') {
            eliminarAbono();
        }
        break;
        
    case 'buscar':
        if ($method === 'GET') {
            buscarAbono();
        }
        break;
        
    case 'listar_por_fecha':
        if ($method === 'GET') {
            listarAbonosPorFecha();
        }
        break;
        
    default:
        sendJsonResponse(false, null, 'Acción no válida');
}

/**
 * Listar todos los abonos
 */
function listarAbonos() {
    $pdo = getConnection();
    if (!$pdo) {
        sendJsonResponse(false, null, 'Error de conexión a la base de datos');
    }
    
    try {
        $limit = isset($_GET['limit']) ? intval($_GET['limit']) : 100;
        $offset = isset($_GET['offset']) ? intval($_GET['offset']) : 0;
        
        $sql = "SELECT id, cedula_emp, fecha, viajes, saldo, abono, observacion 
                FROM caja_abonos 
                ORDER BY fecha DESC, viajes DESC 
                LIMIT :limit OFFSET :offset";
        
        $stmt = $pdo->prepare($sql);
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        
        $abonos = $stmt->fetchAll();
        
        // Contar total de registros
        $countSql = "SELECT COUNT(*) as total FROM caja_abonos";
        $countStmt = $pdo->query($countSql);
        $total = $countStmt->fetch()['total'];
        
        sendJsonResponse(true, [
            'abonos' => $abonos,
            'total' => $total,
            'limit' => $limit,
            'offset' => $offset
        ], 'Abonos obtenidos exitosamente');
        
    } catch (PDOException $e) {
        error_log("Error al listar abonos: " . $e->getMessage());
        sendJsonResponse(false, null, 'Error al obtener los abonos');
    }
}

/**
 * Crear un nuevo abono
 */
function crearAbono() {
    $pdo = getConnection();
    if (!$pdo) {
        sendJsonResponse(false, null, 'Error de conexión a la base de datos');
    }
    
    try {
        // Obtener datos del body
        $input = json_decode(file_get_contents('php://input'), true);
        
        // Validar datos requeridos
        if (!isset($input['cedula_emp']) || !isset($input['fecha']) || !isset($input['viajes'])) {
            sendJsonResponse(false, null, 'Faltan datos requeridos: cedula_emp, fecha, viajes');
        }
        
        $cedula_emp = intval($input['cedula_emp']);
        $fecha = $input['fecha'];
        $viajes = intval($input['viajes']);
        $saldo = isset($input['saldo']) ? floatval($input['saldo']) : null;
        $abono = isset($input['abono']) ? intval($input['abono']) : 0;
        $observacion = isset($input['observacion']) ? trim($input['observacion']) : null;
        
        // Validar viajes >= 1
        if ($viajes < 1) {
            sendJsonResponse(false, null, 'El número de viajes debe ser mayor o igual a 1');
        }
        
        // Validar abono (0 o 1)
        if (!in_array($abono, [0, 1])) {
            sendJsonResponse(false, null, 'El campo abono debe ser 0 o 1');
        }
        
        $sql = "INSERT INTO caja_abonos (cedula_emp, fecha, viajes, saldo, abono, observacion) 
                VALUES (:cedula_emp, :fecha, :viajes, :saldo, :abono, :observacion) 
                RETURNING id";
        
        $stmt = $pdo->prepare($sql);
        $stmt->bindValue(':cedula_emp', $cedula_emp, PDO::PARAM_INT);
        $stmt->bindValue(':fecha', $fecha, PDO::PARAM_STR);
        $stmt->bindValue(':viajes', $viajes, PDO::PARAM_INT);
        $stmt->bindValue(':saldo', $saldo, PDO::PARAM_STR);
        $stmt->bindValue(':abono', $abono, PDO::PARAM_INT);
        $stmt->bindValue(':observacion', $observacion, PDO::PARAM_STR);
        $stmt->execute();
        
        $id = $stmt->fetch()['id'];
        
        sendJsonResponse(true, ['id' => $id], 'Abono creado exitosamente');
        
    } catch (PDOException $e) {
        error_log("Error al crear abono: " . $e->getMessage());
        
        // Verificar si es un error de constraint UNIQUE
        if (strpos($e->getMessage(), 'uq_emp_fecha_viaje') !== false) {
            sendJsonResponse(false, null, 'Ya existe un registro para esta cédula, fecha y número de viaje');
        } else {
            sendJsonResponse(false, null, 'Error al crear el abono');
        }
    }
}

/**
 * Actualizar un abono existente
 */
function actualizarAbono() {
    $pdo = getConnection();
    if (!$pdo) {
        sendJsonResponse(false, null, 'Error de conexión a la base de datos');
    }
    
    try {
        // Obtener datos del body
        $input = json_decode(file_get_contents('php://input'), true);
        
        // Validar ID
        if (!isset($input['id'])) {
            sendJsonResponse(false, null, 'ID del abono requerido');
        }
        
        $id = intval($input['id']);
        
        // Construir la consulta dinámicamente según los campos a actualizar
        $campos = [];
        $valores = [];
        
        if (isset($input['saldo'])) {
            $campos[] = "saldo = :saldo";
            $valores[':saldo'] = floatval($input['saldo']);
        }
        
        if (isset($input['abono'])) {
            if (!in_array($input['abono'], [0, 1])) {
                sendJsonResponse(false, null, 'El campo abono debe ser 0 o 1');
            }
            $campos[] = "abono = :abono";
            $valores[':abono'] = intval($input['abono']);
        }
        
        if (isset($input['observacion'])) {
            $campos[] = "observacion = :observacion";
            $valores[':observacion'] = trim($input['observacion']);
        }
        
        if (empty($campos)) {
            sendJsonResponse(false, null, 'No hay campos para actualizar');
        }
        
        $sql = "UPDATE caja_abonos SET " . implode(', ', $campos) . " WHERE id = :id";
        $valores[':id'] = $id;
        
        $stmt = $pdo->prepare($sql);
        foreach ($valores as $key => $value) {
            $stmt->bindValue($key, $value);
        }
        $stmt->execute();
        
        if ($stmt->rowCount() === 0) {
            sendJsonResponse(false, null, 'No se encontró el abono o no hubo cambios');
        }
        
        sendJsonResponse(true, ['id' => $id], 'Abono actualizado exitosamente');
        
    } catch (PDOException $e) {
        error_log("Error al actualizar abono: " . $e->getMessage());
        sendJsonResponse(false, null, 'Error al actualizar el abono');
    }
}

/**
 * Eliminar un abono
 */
function eliminarAbono() {
    $pdo = getConnection();
    if (!$pdo) {
        sendJsonResponse(false, null, 'Error de conexión a la base de datos');
    }
    
    try {
        $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
        
        if ($id <= 0) {
            sendJsonResponse(false, null, 'ID de abono inválido');
        }
        
        $sql = "DELETE FROM caja_abonos WHERE id = :id";
        $stmt = $pdo->prepare($sql);
        $stmt->bindValue(':id', $id, PDO::PARAM_INT);
        $stmt->execute();
        
        if ($stmt->rowCount() === 0) {
            sendJsonResponse(false, null, 'No se encontró el abono');
        }
        
        sendJsonResponse(true, null, 'Abono eliminado exitosamente');
        
    } catch (PDOException $e) {
        error_log("Error al eliminar abono: " . $e->getMessage());
        sendJsonResponse(false, null, 'Error al eliminar el abono');
    }
}

/**
 * Buscar un abono específico por ID
 */
function buscarAbono() {
    $pdo = getConnection();
    if (!$pdo) {
        sendJsonResponse(false, null, 'Error de conexión a la base de datos');
    }
    
    try {
        $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
        
        if ($id <= 0) {
            sendJsonResponse(false, null, 'ID de abono inválido');
        }
        
        $sql = "SELECT id, cedula_emp, fecha, viajes, saldo, abono, observacion 
                FROM caja_abonos 
                WHERE id = :id";
        
        $stmt = $pdo->prepare($sql);
        $stmt->bindValue(':id', $id, PDO::PARAM_INT);
        $stmt->execute();
        
        $abono = $stmt->fetch();
        
        if (!$abono) {
            sendJsonResponse(false, null, 'No se encontró el abono');
        }
        
        sendJsonResponse(true, $abono, 'Abono encontrado');
        
    } catch (PDOException $e) {
        error_log("Error al buscar abono: " . $e->getMessage());
        sendJsonResponse(false, null, 'Error al buscar el abono');
    }
}

/**
 * Listar abonos por fecha
 */
function listarAbonosPorFecha() {
    $pdo = getConnection();
    if (!$pdo) {
        sendJsonResponse(false, null, 'Error de conexión a la base de datos');
    }
    
    try {
        $fecha = isset($_GET['fecha']) ? $_GET['fecha'] : date('Y-m-d');
        
        $sql = "SELECT id, cedula_emp, fecha, viajes, saldo, abono, observacion 
                FROM caja_abonos 
                WHERE fecha = :fecha 
                ORDER BY viajes DESC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->bindValue(':fecha', $fecha, PDO::PARAM_STR);
        $stmt->execute();
        
        $abonos = $stmt->fetchAll();
        
        sendJsonResponse(true, [
            'abonos' => $abonos,
            'fecha' => $fecha,
            'total' => count($abonos)
        ], 'Abonos obtenidos exitosamente');
        
    } catch (PDOException $e) {
        error_log("Error al listar abonos por fecha: " . $e->getMessage());
        sendJsonResponse(false, null, 'Error al obtener los abonos');
    }
}

?>
