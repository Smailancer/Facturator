<?php
/**
 * Invite Code Management API
 * Only accessible by admin users
 */
require_once 'config.php';
init_api();

$db = get_db_connection();

// Validate token and check admin status
$user_id = validate_token($db);
if (!$user_id) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

// Check if user is admin
$stmt = $db->prepare("SELECT is_admin FROM users WHERE id = ?");
$stmt->execute([$user_id]);
$user = $stmt->fetch();

if (!$user || !$user['is_admin']) {
    http_response_code(403);
    echo json_encode(['error' => 'Admin access required']);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // List all invite codes
        try {
            $stmt = $db->query("
                SELECT ic.*, 
                       u1.username as created_by_name,
                       u2.username as used_by_name
                FROM invite_codes ic
                LEFT JOIN users u1 ON ic.created_by = u1.id
                LEFT JOIN users u2 ON ic.used_by = u2.id
                ORDER BY ic.created_at DESC
            ");
            $codes = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($codes);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Database error']);
        }
        break;
        
    case 'POST':
        // Generate new invite code
        try {
            $code = strtoupper(bin2hex(random_bytes(8))); // 16 char code
            $expires = date('Y-m-d H:i:s', strtotime('+7 days'));
            
            $stmt = $db->prepare("INSERT INTO invite_codes (code, created_by, expires_at) VALUES (?, ?, ?)");
            $stmt->execute([$code, $user_id, $expires]);
            
            echo json_encode([
                'success' => true,
                'code' => $code,
                'expires_at' => $expires
            ]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to generate code']);
        }
        break;
        
    case 'DELETE':
        // Delete an invite code
        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Missing code ID']);
            exit;
        }
        
        try {
            $stmt = $db->prepare("DELETE FROM invite_codes WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            echo json_encode(['success' => true]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to delete code']);
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}
