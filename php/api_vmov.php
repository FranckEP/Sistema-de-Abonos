<?php
/**
 * API REST para tabla vmov_hev
 * Sistema de Abonos - Registros de Vehículos
 * 
 * Endpoints disponibles:
 * - GET  ?action=listar               - Listar todos los registros (con paginación)
 * - GET  ?action=buscar&id={id}       - Buscar por ID
 * - GET  ?action=buscar_placa&placa={placa}  - Buscar por placa/cod_veh
 * - GET  ?action=buscar_fecha&fecha={fecha}  - Buscar por fecha
 * - GET  ?action=buscar_ruta&ruta={ruta}     - Buscar por cod_rut
 * - POST ?action=crear                - Crear nuevo registro
 * - PUT  ?action=actualizar&id={id}   - Actualizar registro
 * - DELETE ?action=eliminar&id={id}   - Eliminar registro
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Manejar OPTIONS para CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/config.php';

try {
    $pdo = getConnection();
    
    $action = $_GET['action'] ?? '';
    $method = $_SERVER['REQUEST_METHOD'];

    switch ($action) {
        case 'listar':
            listarMovimientos($pdo);
            break;
            
        case 'buscar':
            buscarPorId($pdo);
            break;
            
        case 'buscar_placa':
            buscarPorPlaca($pdo);
            break;
            
        case 'buscar_fecha':
            buscarPorFecha($pdo);
            break;
            
        case 'buscar_ruta':
            buscarPorRuta($pdo);
            break;
            
        case 'crear':
            if ($method === 'POST') {
                crearMovimiento($pdo);
            } else {
                sendError('Método no permitido', 405);
            }
            break;
            
        case 'actualizar':
            if ($method === 'PUT' || $method === 'POST') {
                actualizarMovimiento($pdo);
            } else {
                sendError('Método no permitido', 405);
            }
            break;
            
        case 'eliminar':
            if ($method === 'DELETE' || $method === 'POST') {
                eliminarMovimiento($pdo);
            } else {
                sendError('Método no permitido', 405);
            }
            break;
            
        case 'estadisticas':
            obtenerEstadisticas($pdo);
            break;
            
        default:
            sendError('Acción no válida', 400);
    }
    
} catch (PDOException $e) {
    sendError('Error de base de datos: ' . $e->getMessage(), 500);
} catch (Exception $e) {
    sendError('Error del servidor: ' . $e->getMessage(), 500);
}

/**
 * Listar todos los movimientos con paginación
 */
function listarMovimientos($pdo) {
    $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
    $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 50;
    $offset = ($page - 1) * $limit;
    
    // Contar total de registros
    $stmtCount = $pdo->query("SELECT COUNT(*) FROM vmov_hev");
    $total = $stmtCount->fetchColumn();
    
    // Obtener registros paginados
    $stmt = $pdo->prepare("
        SELECT * FROM vmov_hev 
        ORDER BY fecha DESC, tim_ini DESC 
        LIMIT :limit OFFSET :offset
    ");
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();
    
    $movimientos = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    sendSuccess([
        'data' => $movimientos,
        'pagination' => [
            'page' => $page,
            'limit' => $limit,
            'total' => (int)$total,
            'pages' => ceil($total / $limit)
        ]
    ]);
}

/**
 * Buscar movimiento por ID
 */
function buscarPorId($pdo) {
    $id = $_GET['id'] ?? null;
    
    if (!$id) {
        sendError('ID es requerido', 400);
    }
    
    $stmt = $pdo->prepare("SELECT * FROM vmov_hev WHERE id = :id");
    $stmt->execute([':id' => $id]);
    $movimiento = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$movimiento) {
        sendError('Registro no encontrado', 404);
    }
    
    sendSuccess(['data' => $movimiento]);
}

/**
 * Buscar por placa o cod_veh
 */
function buscarPorPlaca($pdo) {
    $placa = $_GET['placa'] ?? null;
    
    if (!$placa) {
        sendError('Placa es requerida', 400);
    }
    
    $stmt = $pdo->prepare("
        SELECT * FROM vmov_hev 
        WHERE cod_veh ILIKE :placa OR placa ILIKE :placa
        ORDER BY fecha DESC
    ");
    $stmt->execute([':placa' => "%$placa%"]);
    $movimientos = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    sendSuccess([
        'data' => $movimientos,
        'total' => count($movimientos)
    ]);
}

/**
 * Buscar por fecha
 */
function buscarPorFecha($pdo) {
    $fecha = $_GET['fecha'] ?? null;
    
    if (!$fecha) {
        sendError('Fecha es requerida', 400);
    }
    
    $stmt = $pdo->prepare("
        SELECT * FROM vmov_hev 
        WHERE fecha = :fecha
        ORDER BY tim_ini
    ");
    $stmt->execute([':fecha' => $fecha]);
    $movimientos = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    sendSuccess([
        'data' => $movimientos,
        'total' => count($movimientos)
    ]);
}

/**
 * Buscar por código de ruta
 */
function buscarPorRuta($pdo) {
    $ruta = $_GET['ruta'] ?? null;
    
    if (!$ruta) {
        sendError('Código de ruta es requerido', 400);
    }
    
    $stmt = $pdo->prepare("
        SELECT * FROM vmov_hev 
        WHERE cod_rut = :ruta
        ORDER BY fecha DESC, tim_ini
    ");
    $stmt->execute([':ruta' => $ruta]);
    $movimientos = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    sendSuccess([
        'data' => $movimientos,
        'total' => count($movimientos)
    ]);
}

/**
 * Crear nuevo movimiento
 * NOTA: El valor se calcula automáticamente con el trigger en la BD
 */
function crearMovimiento($pdo) {
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    // Validar campos requeridos
    $required = ['cod_veh', 'fecha'];
    foreach ($required as $field) {
        if (!isset($data[$field]) || empty($data[$field])) {
            sendError("El campo '$field' es requerido", 400);
        }
    }
    
    try {
        $stmt = $pdo->prepare("
            INSERT INTO vmov_hev (
                cod_veh, fecha, cod_gru, cod_rut, tim_ini, tim_fin, 
                viajes, timbradas, bonos, dcto, transfer, vpasaje, 
                cod_epl, nit_afi, pasajeros, cod_mvi, placa, cod_pre, 
                completo, empresa
            ) VALUES (
                :cod_veh, :fecha, :cod_gru, :cod_rut, :tim_ini, :tim_fin,
                :viajes, :timbradas, :bonos, :dcto, :transfer, :vpasaje,
                :cod_epl, :nit_afi, :pasajeros, :cod_mvi, :placa, :cod_pre,
                :completo, :empresa
            ) RETURNING *
        ");
        
        $stmt->execute([
            ':cod_veh' => $data['cod_veh'],
            ':fecha' => $data['fecha'],
            ':cod_gru' => $data['cod_gru'] ?? null,
            ':cod_rut' => $data['cod_rut'] ?? null,
            ':tim_ini' => $data['tim_ini'] ?? null,
            ':tim_fin' => $data['tim_fin'] ?? null,
            ':viajes' => $data['viajes'] ?? 0,
            ':timbradas' => $data['timbradas'] ?? 0,
            ':bonos' => $data['bonos'] ?? 0,
            ':dcto' => $data['dcto'] ?? 0,
            ':transfer' => $data['transfer'] ?? 0,
            ':vpasaje' => $data['vpasaje'] ?? 0,
            ':cod_epl' => $data['cod_epl'] ?? null,
            ':nit_afi' => $data['nit_afi'] ?? null,
            ':pasajeros' => $data['pasajeros'] ?? 0,
            ':cod_mvi' => $data['cod_mvi'] ?? null,
            ':placa' => $data['placa'] ?? null,
            ':cod_pre' => $data['cod_pre'] ?? null,
            ':completo' => $data['completo'] ?? 0,
            ':empresa' => $data['empresa'] ?? null
        ]);
        
        $movimiento = $stmt->fetch(PDO::FETCH_ASSOC);
        
        sendSuccess([
            'message' => 'Registro creado exitosamente',
            'data' => $movimiento
        ], 201);
        
    } catch (PDOException $e) {
        sendError('Error al crear registro: ' . $e->getMessage(), 500);
    }
}

/**
 * Actualizar movimiento existente
 * NOTA: El valor se recalcula automáticamente con el trigger
 */
function actualizarMovimiento($pdo) {
    $id = $_GET['id'] ?? null;
    
    if (!$id) {
        sendError('ID es requerido', 400);
    }
    
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    try {
        $stmt = $pdo->prepare("
            UPDATE vmov_hev SET
                cod_veh = :cod_veh,
                fecha = :fecha,
                cod_gru = :cod_gru,
                cod_rut = :cod_rut,
                tim_ini = :tim_ini,
                tim_fin = :tim_fin,
                viajes = :viajes,
                timbradas = :timbradas,
                bonos = :bonos,
                dcto = :dcto,
                transfer = :transfer,
                vpasaje = :vpasaje,
                cod_epl = :cod_epl,
                nit_afi = :nit_afi,
                pasajeros = :pasajeros,
                cod_mvi = :cod_mvi,
                placa = :placa,
                cod_pre = :cod_pre,
                completo = :completo,
                empresa = :empresa
            WHERE id = :id
            RETURNING *
        ");
        
        $stmt->execute([
            ':id' => $id,
            ':cod_veh' => $data['cod_veh'] ?? null,
            ':fecha' => $data['fecha'] ?? null,
            ':cod_gru' => $data['cod_gru'] ?? null,
            ':cod_rut' => $data['cod_rut'] ?? null,
            ':tim_ini' => $data['tim_ini'] ?? null,
            ':tim_fin' => $data['tim_fin'] ?? null,
            ':viajes' => $data['viajes'] ?? 0,
            ':timbradas' => $data['timbradas'] ?? 0,
            ':bonos' => $data['bonos'] ?? 0,
            ':dcto' => $data['dcto'] ?? 0,
            ':transfer' => $data['transfer'] ?? 0,
            ':vpasaje' => $data['vpasaje'] ?? 0,
            ':cod_epl' => $data['cod_epl'] ?? null,
            ':nit_afi' => $data['nit_afi'] ?? null,
            ':pasajeros' => $data['pasajeros'] ?? 0,
            ':cod_mvi' => $data['cod_mvi'] ?? null,
            ':placa' => $data['placa'] ?? null,
            ':cod_pre' => $data['cod_pre'] ?? null,
            ':completo' => $data['completo'] ?? 0,
            ':empresa' => $data['empresa'] ?? null
        ]);
        
        $movimiento = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$movimiento) {
            sendError('Registro no encontrado', 404);
        }
        
        sendSuccess([
            'message' => 'Registro actualizado exitosamente',
            'data' => $movimiento
        ]);
        
    } catch (PDOException $e) {
        sendError('Error al actualizar registro: ' . $e->getMessage(), 500);
    }
}

/**
 * Eliminar movimiento
 */
function eliminarMovimiento($pdo) {
    $id = $_GET['id'] ?? null;
    
    if (!$id) {
        sendError('ID es requerido', 400);
    }
    
    try {
        $stmt = $pdo->prepare("DELETE FROM vmov_hev WHERE id = :id RETURNING id");
        $stmt->execute([':id' => $id]);
        $deleted = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$deleted) {
            sendError('Registro no encontrado', 404);
        }
        
        sendSuccess([
            'message' => 'Registro eliminado exitosamente',
            'id' => $deleted['id']
        ]);
        
    } catch (PDOException $e) {
        sendError('Error al eliminar registro: ' . $e->getMessage(), 500);
    }
}

/**
 * Obtener estadísticas generales
 */
function obtenerEstadisticas($pdo) {
    $stmt = $pdo->query("
        SELECT 
            COUNT(*) as total_movimientos,
            COUNT(DISTINCT cod_veh) as total_vehiculos,
            COUNT(DISTINCT cod_epl) as total_empleados,
            SUM(valor) as valor_total,
            AVG(valor) as valor_promedio,
            SUM(viajes) as total_viajes,
            SUM(timbradas) as total_timbradas,
            SUM(bonos) as total_bonos
        FROM vmov_hev
    ");
    
    $stats = $stmt->fetch(PDO::FETCH_ASSOC);
    
    sendSuccess(['data' => $stats]);
}

/**
 * Enviar respuesta exitosa
 */
function sendSuccess($data, $code = 200) {
    http_response_code($code);
    echo json_encode([
        'success' => true,
        'data' => $data
    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit();
}

/**
 * Enviar respuesta de error
 */
function sendError($message, $code = 400) {
    http_response_code($code);
    echo json_encode([
        'success' => false,
        'error' => $message
    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit();
}
