<?php
/**
 * Test de Conexión - Sistema de Abonos
 */

require_once 'config.php';
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Test de Conexión</title>
    <style>
        body { font-family: Arial; max-width: 900px; margin: 30px auto; padding: 20px; }
        .success { background: #d4edda; color: #155724; padding: 15px; border-radius: 5px; margin: 15px 0; }
        .error { background: #f8d7da; color: #721c24; padding: 15px; border-radius: 5px; margin: 15px 0; }
        table { border-collapse: collapse; width: 100%; margin: 15px 0; }
        th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
        th { background: #f0f0f0; font-weight: bold; }
    </style>
</head>
<body>

<h1>🔧 Test de Conexión</h1>
<hr>

<?php

$pdo = getConnection();

if ($pdo === null) {
    echo '<div class="error">';
    echo '<h2>❌ Error de Conexión</h2>';
    echo '<p><strong>Configuración:</strong></p>';
    echo '<ul>';
    echo '<li>Host: ' . DB_HOST . '</li>';
    echo '<li>Puerto: ' . DB_PORT . '</li>';
    echo '<li>Base de datos: ' . DB_NAME . '</li>';
    echo '<li>Usuario: ' . DB_USER . '</li>';
    echo '</ul>';
    echo '<p><strong>Verificar:</strong> PostgreSQL está corriendo y credenciales son correctas.</p>';
    echo '</div>';
    echo '</body></html>';
    exit;
}

echo '<div class="success">';
echo '<h2>✅ Conexión Exitosa</h2>';
echo '<p>Conectado a: <strong>' . DB_NAME . '@' . DB_HOST . ':' . DB_PORT . '</strong></p>';
echo '</div>';

// Verificar tabla
try {
    $sql = "SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name = 'caja_abonos'
            )";
    $stmt = $pdo->query($sql);
    $existe = $stmt->fetch()['exists'];
    
    if ($existe === 't' || $existe === true) {
        echo '<h3>✅ Tabla "caja_abonos" encontrada</h3>';
        
        // Contar registros
        $total = $pdo->query("SELECT COUNT(*) as total FROM caja_abonos")->fetch()['total'];
        echo '<p><strong>Total de registros:</strong> ' . $total . '</p>';
        
        // Estructura
        echo '<h4>Estructura:</h4>';
        $sql = "SELECT column_name, data_type FROM information_schema.columns 
                WHERE table_name = 'caja_abonos' ORDER BY ordinal_position";
        $cols = $pdo->query($sql)->fetchAll();
        
        echo '<table><tr><th>Columna</th><th>Tipo</th></tr>';
        foreach ($cols as $col) {
            echo '<tr><td>' . $col['column_name'] . '</td><td>' . $col['data_type'] . '</td></tr>';
        }
        echo '</table>';
        
    } else {
        echo '<div class="error">';
        echo '<h3>⚠️ Tabla "caja_abonos" NO existe</h3>';
        echo '<p>Ejecuta el SQL de creación desde INSTALACION.md</p>';
        echo '</div>';
    }
    
} catch (PDOException $e) {
    echo '<div class="error">❌ Error: ' . htmlspecialchars($e->getMessage()) . '</div>';
}
?>

<hr>
<h3>Enlaces Útiles:</h3>
<ul>
    <li><a href="../html/index.html">→ Ir a la Aplicación</a></li>
    <li><a href="api.php?action=listar">→ Probar API (listar abonos)</a></li>
</ul>

<p style="color: #999; font-size: 12px; margin-top: 30px;">
    <?= date('d/m/Y H:i:s') ?>
</p>

</body>
</html>
