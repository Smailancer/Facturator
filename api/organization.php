<?php
require_once 'config.php';
init_api();

$db = get_db_connection();

$method = $_SERVER['REQUEST_METHOD'];

// GET is public (needed for invoices), PUT/POST require admin
if ($method === 'GET') {
    handle_get($db);
} else {
    $user_id = validate_token($db);
    if (!$user_id) {
        http_response_code(401);
        echo json_encode(['error' => 'Unauthorized']);
        exit;
    }

    // Check admin
    $stmt = $db->prepare("SELECT is_admin FROM users WHERE id = ?");
    $stmt->execute([$user_id]);
    $user = $stmt->fetch();
    if (!$user || !$user['is_admin']) {
        http_response_code(403);
        echo json_encode(['error' => 'Admin access required']);
        exit;
    }

    switch ($method) {
        case 'PUT':
            handle_put($db);
            break;
        case 'POST':
            handle_logo_upload($db);
            break;
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
    }
}

function handle_get($db) {
    $stmt = $db->query("SELECT * FROM organization_settings WHERE id = 1");
    $org = $stmt->fetch();
    if (!$org) {
        $db->exec("INSERT INTO organization_settings (id, name) VALUES (1, 'Mon Entreprise')");
        $stmt = $db->query("SELECT * FROM organization_settings WHERE id = 1");
        $org = $stmt->fetch();
    }

    if ($org) {
        if (!empty($org['logo_path'])) {
            $org['logo_url'] = '/api/uploads/' . $org['logo_path'];
        } else {
            $org['logo_url'] = null;
        }
        echo json_encode($org);
    } else {
        echo json_encode(['error' => 'Failed to initialize organization settings']);
    }
}

function handle_put($db) {
    $data = get_request_body();

    $allowed = ['name', 'website', 'address_line1', 'address_line2', 'phone', 'email', 'rc', 'nif', 'nis', 'ai', 'bank_name', 'bank_account'];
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

    $sql = "UPDATE organization_settings SET " . implode(", ", $updates) . " WHERE id = 1";
    $stmt = $db->prepare($sql);
    $stmt->execute($params);

    // Return updated data
    handle_get($db);
}

function handle_logo_upload($db) {
    if (!isset($_FILES['logo'])) {
        http_response_code(400);
        echo json_encode(['error' => 'No logo file uploaded']);
        return;
    }

    $file = $_FILES['logo'];

    // Validate MIME type using finfo (not trusting browser-supplied type)
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);
    $allowed = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml'];

    if (!in_array($mime, $allowed)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid file type. Use PNG, JPG, GIF, WebP or SVG']);
        return;
    }

    if ($file['size'] > 2 * 1024 * 1024) {
        http_response_code(400);
        echo json_encode(['error' => 'File too large. Max 2MB']);
        return;
    }

    $uploadDir = __DIR__ . '/uploads/';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }

    // Delete old logo
    $stmt = $db->query("SELECT logo_path FROM organization_settings WHERE id = 1");
    $row = $stmt->fetch();
    if ($row && $row['logo_path'] && file_exists($uploadDir . $row['logo_path'])) {
        unlink($uploadDir . $row['logo_path']);
    }

    // Sanitize filename: only keep safe extension
    $extMap = ['image/png' => 'png', 'image/jpeg' => 'jpg', 'image/gif' => 'gif', 'image/webp' => 'webp', 'image/svg+xml' => 'svg'];
    $ext = $extMap[$mime] ?? 'png';
    $filename = 'org_logo_' . time() . '.' . $ext;

    if (move_uploaded_file($file['tmp_name'], $uploadDir . $filename)) {
        $stmt = $db->prepare("UPDATE organization_settings SET logo_path = ? WHERE id = 1");
        $stmt->execute([$filename]);

        echo json_encode([
            'success' => true,
            'logo_url' => '/api/uploads/' . $filename
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to save file']);
    }
}
