<?php
require_once 'config.php';
init_api();

// Extract token from multiple sources
$token = null;
if (isset($_GET['token'])) {
    $token = $_GET['token'];
} else {
    $headers = getallheaders();
    if (isset($headers['Authorization'])) {
        $token = str_replace('Bearer ', '', $headers['Authorization']);
    } elseif (isset($headers['authorization'])) {
        $token = str_replace('Bearer ', '', $headers['authorization']);
    }
}

if ($token) {
    $db = get_db_connection();
    delete_auth_token($db, $token);
}

echo json_encode(["message" => "Logged out successfully"]);
