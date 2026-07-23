<?php
require_once 'config.php';
init_api();

try {
    $db = get_db_connection();
    $user_id = validate_token($db);

    if ($user_id) {
        $stmt = $db->prepare("SELECT id, username, is_admin FROM users WHERE id = ?");
        $stmt->execute([$user_id]);
        $user = $stmt->fetch();
        
        // Convert is_admin to boolean
        if ($user) {
            $user['is_admin'] = (bool)$user['is_admin'];
        }
        
        echo json_encode([
            "authenticated" => true,
            "user" => $user
        ]);
    } else {
        http_response_code(401);
        echo json_encode(["authenticated" => false]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
