<?php
require_once 'config.php';
init_api();

$db = get_db_connection();

// All client operations require authentication
$user_id = validate_token($db);
if (!$user_id) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        handle_get($db);
        break;
    case 'POST':
        handle_post($db);
        break;
    case 'PUT':
        handle_put($db);
        break;
    case 'DELETE':
        handle_delete($db);
        break;
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}

function handle_get($db) {
    if (isset($_GET['id'])) {
        $id = intval($_GET['id']);
        $stmt = $db->prepare("SELECT * FROM clients WHERE id = ?");
        $stmt->execute([$id]);
        $client = $stmt->fetch();
        if ($client) {
            echo json_encode($client);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Client not found']);
        }
    } else {
        $stmt = $db->query("SELECT * FROM clients ORDER BY name ASC");
        $clients = $stmt->fetchAll();
        echo json_encode($clients);
    }
}

function handle_post($db) {
    $data = get_request_body();

    $name = trim($data['name'] ?? '');
    if (empty($name)) {
        http_response_code(400);
        echo json_encode(['error' => 'Client name is required']);
        return;
    }

    $stmt = $db->prepare("INSERT INTO clients (name, address, rc, nif, nis, ai) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([
        $name,
        trim($data['address'] ?? ''),
        trim($data['rc'] ?? ''),
        trim($data['nif'] ?? ''),
        trim($data['nis'] ?? ''),
        trim($data['ai'] ?? '')
    ]);

    $id = $db->lastInsertId();
    $stmt = $db->prepare("SELECT * FROM clients WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode($stmt->fetch());
}

function handle_put($db) {
    $data = get_request_body();

    if (empty($data['id'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Client ID is required']);
        return;
    }

    $id = intval($data['id']);
    $allowed = ['name', 'address', 'rc', 'nif', 'nis', 'ai'];
    $updates = [];
    $params = [];

    foreach ($allowed as $field) {
        if (isset($data[$field])) {
            $updates[] = "$field = ?";
            $params[] = trim($data[$field]);
        }
    }

    if (empty($updates)) {
        http_response_code(400);
        echo json_encode(['error' => 'No fields to update']);
        return;
    }

    $params[] = $id;
    $sql = "UPDATE clients SET " . implode(", ", $updates) . " WHERE id = ?";
    $stmt = $db->prepare($sql);
    $stmt->execute($params);

    $stmt = $db->prepare("SELECT * FROM clients WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode($stmt->fetch());
}

function handle_delete($db) {
    if (!isset($_GET['id'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Missing ID']);
        return;
    }

    $id = intval($_GET['id']);
    $stmt = $db->prepare("DELETE FROM clients WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(['success' => true]);
}
