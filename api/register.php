<?php
/**
 * Registration with Invite Code
 * Users can only register with a valid invite code
 */
require_once 'config.php';
init_api();

$data = json_decode(file_get_contents("php://input"));

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit;
}

// Validate required fields including invite code
if (empty($data->username) || empty($data->password) || empty($data->inviteCode)) {
    http_response_code(400);
    echo json_encode(["error" => "Username, password, and invite code are required"]);
    exit;
}

$username = trim($data->username);
$password = $data->password;
$email = isset($data->email) ? trim($data->email) : null;
$inviteCode = strtoupper(trim($data->inviteCode));

// Validate username format
if (strlen($username) < 3 || strlen($username) > 50) {
    http_response_code(400);
    echo json_encode(["error" => "Username must be between 3 and 50 characters"]);
    exit;
}

// Validate password strength
if (strlen($password) < 6) {
    http_response_code(400);
    echo json_encode(["error" => "Password must be at least 6 characters"]);
    exit;
}

// Validate email if provided
if ($email && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid email format"]);
    exit;
}

try {
    $db = get_db_connection();
    
    $now = date('Y-m-d H:i:s');
    // Validate invite code
    $stmt = $db->prepare("SELECT id FROM invite_codes WHERE code = ? AND used_by IS NULL AND expires_at > ?");
    $stmt->execute([$inviteCode, $now]);
    $invite = $stmt->fetch();
    
    if (!$invite) {
        http_response_code(400);
        echo json_encode(["error" => "Invalid or expired invite code"]);
        exit;
    }
    
    // Check if username already exists
    $stmt = $db->prepare("SELECT id FROM users WHERE username = ?");
    $stmt->execute([$username]);
    if ($stmt->fetch()) {
        http_response_code(409);
        echo json_encode(["error" => "Username already exists"]);
        exit;
    }
    
    // Check if email already exists (if provided)
    if ($email) {
        $stmt = $db->prepare("SELECT id FROM users WHERE email = ?");
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            http_response_code(409);
            echo json_encode(["error" => "Email already in use"]);
            exit;
        }
    }
    
    // Hash password and create user
    $password_hash = password_hash($password, PASSWORD_DEFAULT);
    
    $stmt = $db->prepare("INSERT INTO users (username, password_hash, email) VALUES (?, ?, ?)");
    $stmt->execute([$username, $password_hash, $email]);
    
    $user_id = $db->lastInsertId();
    
    // Mark invite code as used
    $stmt = $db->prepare("UPDATE invite_codes SET used_by = ?, used_at = ? WHERE id = ?");
    $stmt->execute([$user_id, $now, $invite['id']]);
    
    // Create auth token for immediate login
    $token = create_auth_token($db, $user_id);
    
    echo json_encode([
        "message" => "Registration successful",
        "token" => $token,
        "user" => [
            "id" => $user_id,
            "username" => $username,
            "email" => $email
        ]
    ]);
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database error: " . $e->getMessage()]);
}
