<?php
/**
 * Configuración de conexión a PostgreSQL
 * Lee las variables de entorno desde el archivo .env
 */

/**
 * Función para cargar variables de entorno desde archivo .env
 * @param string $path Ruta al directorio que contiene el archivo .env
 */
function loadEnv($path) {
    $envFile = $path . '/.env';
    
    if (!file_exists($envFile)) {
        error_log("Advertencia: Archivo .env no encontrado en: " . $envFile);
        return;
    }
    
    $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    
    foreach ($lines as $line) {
        // Ignorar comentarios y líneas vacías
        $line = trim($line);
        if (empty($line) || strpos($line, '#') === 0) {
            continue;
        }
        
        // Parsear la línea KEY=VALUE
        if (strpos($line, '=') !== false) {
            list($key, $value) = explode('=', $line, 2);
            $key = trim($key);
            $value = trim($value);
            
            // Remover comillas si existen
            $value = trim($value, '"\'');
            
            // Establecer como variable de entorno y definir constante
            putenv("$key=$value");
            if (!defined($key)) {
                define($key, $value);
            }
        }
    }
}

// Cargar variables de entorno desde .env
// Buscar el archivo .env en el directorio raíz del proyecto
loadEnv(dirname(__DIR__));

// Las constantes ya están definidas por loadEnv()
// Solo necesitamos verificar que existan, si no, usar valores por defecto
if (!defined('DB_HOST')) define('DB_HOST', 'localhost');
if (!defined('DB_PORT')) define('DB_PORT', '5432');
if (!defined('DB_NAME')) define('DB_NAME', 'sodedb');
if (!defined('DB_USER')) define('DB_USER', 'postgres');
if (!defined('DB_PASS')) define('DB_PASS', '');

if (!defined('APP_ENV')) define('APP_ENV', 'development');
if (!defined('APP_DEBUG')) define('APP_DEBUG', true);
if (!defined('APP_TIMEZONE')) define('APP_TIMEZONE', 'America/Bogota');

// Configuración de PHP según entorno
if (APP_DEBUG) {
    error_reporting(E_ALL);
    ini_set('display_errors', '1');
} else {
    error_reporting(E_ERROR | E_WARNING);
    ini_set('display_errors', '0');
}

// Configuración de zona horaria
date_default_timezone_set(APP_TIMEZONE);

// Configuración adicional de PHP desde .env
if (getenv('PHP_MAX_EXECUTION_TIME')) {
    ini_set('max_execution_time', getenv('PHP_MAX_EXECUTION_TIME'));
}
if (getenv('PHP_MEMORY_LIMIT')) {
    ini_set('memory_limit', getenv('PHP_MEMORY_LIMIT'));
}
if (getenv('PHP_UPLOAD_MAX_FILESIZE')) {
    ini_set('upload_max_filesize', getenv('PHP_UPLOAD_MAX_FILESIZE'));
}
if (getenv('PHP_POST_MAX_SIZE')) {
    ini_set('post_max_size', getenv('PHP_POST_MAX_SIZE'));
}

/**
 * Función para obtener la conexión a la base de datos
 * @return PDO|null Retorna la conexión PDO o null en caso de error
 */
function getConnection() {
    try {
        $dsn = sprintf(
            "pgsql:host=%s;port=%s;dbname=%s;options='--client_encoding=UTF8'",
            DB_HOST,
            DB_PORT,
            DB_NAME
        );
        
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];
        
        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        return $pdo;
        
    } catch (PDOException $e) {
        error_log("Error de conexión a la base de datos: " . $e->getMessage());
        return null;
    }
}

/**
 * Función para cerrar la conexión
 * @param PDO $pdo Conexión a cerrar
 */
function closeConnection(&$pdo) {
    $pdo = null;
}

/**
 * Función para responder en formato JSON
 * @param bool $success Indica si la operación fue exitosa
 * @param mixed $data Datos a retornar
 * @param string $message Mensaje de respuesta
 */
function sendJsonResponse($success, $data = null, $message = '') {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => $success,
        'data' => $data,
        'message' => $message
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

?>
