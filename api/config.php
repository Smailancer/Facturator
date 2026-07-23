<?php
// PHP Database Configuration
define('DB_HOST', 'localhost');
define('DB_NAME', 'facturator');
define('DB_USER', 'root');
define('DB_PASS', '');

function get_db_connection() {
    static $conn = null;
    if ($conn !== null) return $conn;

    // Fast check: check if MySQL port 3306 is open before attempting PDO connection
    $mysql_available = false;
    $fp = @fsockopen(DB_HOST, 3306, $errno, $errstr, 0.05);
    if ($fp) {
        fclose($fp);
        $mysql_available = true;
    }

    if ($mysql_available) {
        try {
            $conn = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8", DB_USER, DB_PASS);
            $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
            return $conn;
        } catch (PDOException $e) {
            // Fallthrough to SQLite if connection fails
        }
    }

    // Fast fallback to SQLite database if MySQL is not running
    $sqlite_dir = __DIR__ . '/../database';
    if (!is_dir($sqlite_dir)) {
        @mkdir($sqlite_dir, 0755, true);
    }
    $db_file = $sqlite_dir . '/facturator.sqlite';
    $is_new = !file_exists($db_file) || filesize($db_file) === 0;

    $conn = new PDO("sqlite:" . $db_file);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

    if ($is_new) {
        init_sqlite_db($conn);
    }
    return $conn;
}

function init_sqlite_db($conn) {
    $conn->exec("
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            email TEXT DEFAULT NULL,
            is_admin INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS auth_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            token TEXT NOT NULL UNIQUE,
            expires_at DATETIME NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS invite_codes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT NOT NULL UNIQUE,
            created_by INTEGER NOT NULL,
            used_by INTEGER DEFAULT NULL,
            used_at DATETIME DEFAULT NULL,
            expires_at DATETIME NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS invoices (
            id TEXT PRIMARY KEY,
            number TEXT NOT NULL,
            date TEXT NOT NULL,
            client_name TEXT NOT NULL,
            client_address TEXT,
            client_rc TEXT,
            client_nif TEXT,
            client_nis TEXT,
            client_ai TEXT,
            items_json TEXT NOT NULL,
            subtotal REAL NOT NULL,
            tva_rate REAL NOT NULL,
            tva_amount REAL NOT NULL,
            timbre REAL NOT NULL,
            total REAL NOT NULL,
            status TEXT DEFAULT 'Unpaid',
            note TEXT,
            show_tap INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS organization_settings (
            id INTEGER PRIMARY KEY DEFAULT 1,
            name TEXT NOT NULL DEFAULT 'Mon Entreprise',
            website TEXT DEFAULT '',
            address_line1 TEXT DEFAULT '',
            address_line2 TEXT DEFAULT '',
            phone TEXT DEFAULT '',
            email TEXT DEFAULT '',
            rc TEXT DEFAULT '',
            nif TEXT DEFAULT '',
            nis TEXT DEFAULT '',
            ai TEXT DEFAULT '',
            logo_path TEXT DEFAULT NULL,
            bank_name TEXT DEFAULT '',
            bank_account TEXT DEFAULT '',
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS clients (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            address TEXT,
            rc TEXT,
            nif TEXT,
            nis TEXT,
            ai TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    ");

    // Insert default org settings row if not present
    $stmt = $conn->query("SELECT COUNT(*) as cnt FROM organization_settings");
    if ($stmt->fetch()['cnt'] == 0) {
        $stmt = $conn->prepare("INSERT INTO organization_settings (id, name, address_line1, address_line2, phone, email, rc, nif, nis, ai, bank_name, bank_account) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            'MON ENTREPRISE',
            'Lot Les Mandariniers, N°24',
            'Division N°01, Les Pins Maritimes, Mohammadia, Alger',
            '05 56 10 48 60',
            'contact@entreprise.dz',
            '16/00-1029384B21',
            '002116001029384',
            '002116019028341',
            '16019283741',
            "BNA - Banque Nationale d'Algérie",
            '001 00640 0300 001024 - 89'
        ]);
    }

    // Insert default Admin user if not present
    $stmt = $conn->query("SELECT COUNT(*) as cnt FROM users WHERE username = 'Admin'");
    if ($stmt->fetch()['cnt'] == 0) {
        $hash = password_hash('Admin2026', PASSWORD_DEFAULT);
        $stmt = $conn->prepare("INSERT INTO users (username, password_hash, is_admin) VALUES ('Admin', ?, 1)");
        $stmt->execute([$hash]);
    }
}

function init_api() {
    $origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '*';
    header("Access-Control-Allow-Origin: $origin");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization");
    header("Access-Control-Allow-Credentials: true");
    header("Content-Type: application/json; charset=UTF-8");

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        exit;
    }
}

function get_request_body() {
    static $body = null;
    if ($body === null) {
        $body = json_decode(file_get_contents('php://input'), true) ?? [];
    }
    return $body;
}

function generate_token() {
    return bin2hex(random_bytes(32));
}

if (!function_exists('getallheaders')) {
    function getallheaders() {
        $headers = [];
        foreach ($_SERVER as $name => $value) {
            if (substr($name, 0, 5) == 'HTTP_') {
                $headers[str_replace(' ', '-', ucwords(strtolower(str_replace('_', ' ', substr($name, 5)))))] = $value;
            }
        }
        return $headers;
    }
}

function validate_token($db) {
    $token = null;
    $method = $_SERVER['REQUEST_METHOD'];
    $headers = getallheaders();

    if (isset($headers['Authorization'])) {
        $token = str_replace('Bearer ', '', $headers['Authorization']);
    } elseif (isset($headers['authorization'])) {
        $token = str_replace('Bearer ', '', $headers['authorization']);
    } elseif (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $token = str_replace('Bearer ', '', $_SERVER['REDIRECT_HTTP_AUTHORIZATION']);
    }

    if (!$token && ($method === 'POST' || $method === 'PUT')) {
        $data = get_request_body();
        if (isset($data['token'])) {
            $token = $data['token'];
        }
    }

    if (!$token && isset($_GET['token'])) {
        $token = $_GET['token'];
    }

    if (!$token) return false;

    $now = date('Y-m-d H:i:s');
    $stmt = $db->prepare("SELECT user_id FROM auth_tokens WHERE token = ? AND expires_at > ?");
    $stmt->execute([$token, $now]);
    $result = $stmt->fetch();
    return $result ? $result['user_id'] : false;
}

function create_auth_token($db, $user_id) {
    $token = generate_token();
    $expires = date('Y-m-d H:i:s', strtotime('+7 days'));
    $db->prepare("DELETE FROM auth_tokens WHERE user_id = ?")->execute([$user_id]);
    $stmt = $db->prepare("INSERT INTO auth_tokens (user_id, token, expires_at) VALUES (?, ?, ?)");
    $stmt->execute([$user_id, $token, $expires]);
    return $token;
}

function delete_auth_token($db, $token) {
    $stmt = $db->prepare("DELETE FROM auth_tokens WHERE token = ?");
    $stmt->execute([$token]);
}

