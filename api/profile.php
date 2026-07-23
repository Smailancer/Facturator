<?php
require_once 'config.php';
init_api();

$db = get_db_connection();

// Validate token
$user_id = validate_token($db);
if (!$user_id) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // Get current user profile
        try {
            $stmt = $db->prepare("SELECT id, username, email, is_admin, created_at FROM users WHERE id = ?");
            $stmt->execute([$user_id]);
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($user) {
                echo json_encode([
                    "id" => $user['id'],
                    "username" => $user['username'],
                    "email" => $user['email'] ?? null,
                    "is_admin" => (bool)$user['is_admin'],
                    "createdAt" => $user['created_at']
                ]);
            } else {
                http_response_code(404);
                echo json_encode(["error" => "User not found"]);
            }
        } catch(PDOException $e) {
            http_response_code(500);
            echo json_encode(["error" => "Database error: " . $e->getMessage()]);
        }
        break;
        
    case 'PUT':
        // Update user profile
        $data = json_decode(file_get_contents("php://input"));
        
        try {
            $updates = [];
            $params = [];
            
            // Update username if provided
            if (!empty($data->username)) {
                $username = trim($data->username);
                if (strlen($username) < 3 || strlen($username) > 50) {
                    http_response_code(400);
                    echo json_encode(["error" => "Username must be between 3 and 50 characters"]);
                    exit;
                }
                
                // Check if username is taken by another user
                $stmt = $db->prepare("SELECT id FROM users WHERE username = ? AND id != ?");
                $stmt->execute([$username, $user_id]);
                if ($stmt->fetch()) {
                    http_response_code(409);
                    echo json_encode(["error" => "Username already taken"]);
                    exit;
                }
                
                $updates[] = "username = ?";
                $params[] = $username;
            }
            
            // Update email if provided
            if (isset($data->email)) {
                $email = $data->email ? trim($data->email) : null;
                if ($email && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
                    http_response_code(400);
                    echo json_encode(["error" => "Invalid email format"]);
                    exit;
                }
                
                // Check if email is taken by another user
                if ($email) {
                    $stmt = $db->prepare("SELECT id FROM users WHERE email = ? AND id != ?");
                    $stmt->execute([$email, $user_id]);
                    if ($stmt->fetch()) {
                        http_response_code(409);
                        echo json_encode(["error" => "Email already in use"]);
                        exit;
                    }
                }
                
                $updates[] = "email = ?";
                $params[] = $email;
            }
            
            // Update password if provided
            if (!empty($data->newPassword)) {
                // Verify current password first
                if (empty($data->currentPassword)) {
                    http_response_code(400);
                    echo json_encode(["error" => "Current password is required to change password"]);
                    exit;
                }
                
                $stmt = $db->prepare("SELECT password_hash FROM users WHERE id = ?");
                $stmt->execute([$user_id]);
                $user = $stmt->fetch();
                
                if (!password_verify($data->currentPassword, $user['password_hash'])) {
                    http_response_code(401);
                    echo json_encode(["error" => "Current password is incorrect"]);
                    exit;
                }
                
                if (strlen($data->newPassword) < 6) {
                    http_response_code(400);
                    echo json_encode(["error" => "New password must be at least 6 characters"]);
                    exit;
                }
                
                $updates[] = "password_hash = ?";
                $params[] = password_hash($data->newPassword, PASSWORD_DEFAULT);
            }
            
            if (empty($updates)) {
                http_response_code(400);
                echo json_encode(["error" => "No valid fields to update"]);
                exit;
            }
            
            // Add user_id to params for WHERE clause
            $params[] = $user_id;
            
            $sql = "UPDATE users SET " . implode(", ", $updates) . " WHERE id = ?";
            $stmt = $db->prepare($sql);
            $stmt->execute($params);
            
            // Fetch updated user data
            $stmt = $db->prepare("SELECT id, username, email, is_admin FROM users WHERE id = ?");
            $stmt->execute([$user_id]);
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            
            echo json_encode([
                "message" => "Profile updated successfully",
                "user" => [
                    "id" => $user['id'],
                    "username" => $user['username'],
                    "email" => $user['email'] ?? null,
                    "is_admin" => (bool)$user['is_admin']
                ]
            ]);
            
        } catch(PDOException $e) {
            http_response_code(500);
            echo json_encode(["error" => "Database error: " . $e->getMessage()]);
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
        break;
}
