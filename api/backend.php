<?php
require_once 'config.php';
init_api();

// Enable error reporting to catch hidden crashes during debug
ini_set('display_errors', 1);
error_reporting(E_ALL);

$db = get_db_connection();

// Check if user is authenticated via token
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
        break;
}

function map_invoice($row) {
    if (!$row) return null;
    $row['items'] = json_decode($row['items_json'] ?? '[]');
    $row['client'] = [
        'name' => $row['client_name'] ?? '',
        'address' => $row['client_address'] ?? '',
        'rc' => $row['client_rc'] ?? '',
        'nif' => $row['client_nif'] ?? '',
        'nis' => $row['client_nis'] ?? '',
        'ai' => $row['client_ai'] ?? ''
    ];
    $row['tvaRate'] = (float)($row['tva_rate'] ?? 0);
    $row['tvaAmount'] = (float)($row['tva_amount'] ?? 0);
    $row['subtotal'] = (float)($row['subtotal'] ?? 0);
    $row['timbre'] = (float)($row['timbre'] ?? 0);
    $row['total'] = (float)($row['total'] ?? 0);
    $row['showTap'] = isset($row['show_tap']) ? (bool)$row['show_tap'] : true;
    
    unset($row['items_json'], $row['client_name'], $row['client_address'], $row['client_rc'], $row['client_nif'], $row['client_nis'], $row['client_ai']);
    unset($row['tva_rate'], $row['tva_amount'], $row['show_tap']);
    
    return $row;
}

function handle_get($db) {
    if (isset($_GET['id'])) {
        $stmt = $db->prepare("SELECT * FROM invoices WHERE id = ?");
        $stmt->execute([$_GET['id']]);
        $invoice = $stmt->fetch();
        if ($invoice) {
            echo json_encode(map_invoice($invoice));
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Invoice not found']);
        }
    } else {
        $stmt = $db->query("SELECT * FROM invoices ORDER BY created_at DESC");
        $rows = $stmt->fetchAll();
        $invoices = array_map('map_invoice', $rows);
        echo json_encode($invoices);
    }
}

function handle_post($db) {
    try {
        $data = get_request_body();
        if (empty($data)) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid or empty data']);
            return;
        }

        $sql = "INSERT INTO invoices (
            id, number, date, client_name, client_address, 
            client_rc, client_nif, client_nis, client_ai, 
            items_json, subtotal, tva_rate, tva_amount, timbre, total, status, note, show_tap
        ) VALUES (
            :id, :number, :date, :client_name, :client_address, 
            :client_rc, :client_nif, :client_nis, :client_ai, 
            :items_json, :subtotal, :tva_rate, :tva_amount, :timbre, :total, :status, :note, :show_tap
        )";

        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':id' => $data['id'] ?? null,
            ':number' => $data['number'] ?? '',
            ':date' => isset($data['date']) ? substr($data['date'], 0, 10) : date('Y-m-d'),
            ':client_name' => $data['client']['name'] ?? '',
            ':client_address' => $data['client']['address'] ?? '',
            ':client_rc' => $data['client']['rc'] ?? '',
            ':client_nif' => $data['client']['nif'] ?? '',
            ':client_nis' => $data['client']['nis'] ?? '',
            ':client_ai' => $data['client']['ai'] ?? '',
            ':items_json' => json_encode($data['items'] ?? []),
            ':subtotal' => $data['subtotal'] ?? 0,
            ':tva_rate' => $data['tvaRate'] ?? 0,
            ':tva_amount' => $data['tvaAmount'] ?? 0,
            ':timbre' => $data['timbre'] ?? 0,
            ':total' => $data['total'] ?? 0,
            ':status' => $data['status'] ?? 'Unpaid',
            ':note' => $data['note'] ?? null,
            ':show_tap' => isset($data['showTap']) ? ($data['showTap'] ? 1 : 0) : 1
        ]);

        echo json_encode(['success' => true, 'id' => $data['id']]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    } catch (Throwable $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Server error: ' . $e->getMessage()]);
    }
}

function handle_put($db) {
    try {
        $data = get_request_body();
        if (!isset($data['id']) || !isset($data['status'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Missing ID or status']);
            return;
        }

        $stmt = $db->prepare("UPDATE invoices SET status = ? WHERE id = ?");
        $stmt->execute([$data['status'], $data['id']]);
        echo json_encode(['success' => true]);
    } catch (Throwable $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

function handle_delete($db) {
    try {
        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Missing ID']);
            return;
        }

        $stmt = $db->prepare("DELETE FROM invoices WHERE id = ?");
        $stmt->execute([$_GET['id']]);
        echo json_encode(['success' => true]);
    } catch (Throwable $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}
