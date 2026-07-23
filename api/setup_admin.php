<?php
/**
 * Admin User Setup
 * Run this ONCE after importing schema.sql
 * Access via: https://your-domain.com/api/setup_admin.php
 * 
 * This will create the admin user with proper password hashing
 * DELETE THIS FILE after running!
 */

ini_set('display_errors', 1);
error_reporting(E_ALL);
header("Content-Type: text/plain; charset=UTF-8");

require_once 'config.php';

echo "=== ADMIN USER SETUP ===\n\n";

// Admin credentials
$username = 'Admin';
$password = 'Admin2026';  // Change this if needed

try {
    $db = get_db_connection();
    echo "Connected to database.\n\n";
    
    // Check if admin already exists
    $stmt = $db->prepare("SELECT id FROM users WHERE username = ?");
    $stmt->execute([$username]);
    if ($stmt->fetch()) {
        echo "Admin user already exists!\n";
        echo "If you need to reset the password, delete the user from the database first.\n";
        exit;
    }
    
    // Hash password properly on the server
    $password_hash = password_hash($password, PASSWORD_DEFAULT);
    
    echo "Creating admin user...\n";
    echo "Username: $username\n";
    echo "Password: $password\n\n";
    
    // Insert admin user
    $stmt = $db->prepare("INSERT INTO users (username, password_hash, is_admin) VALUES (?, ?, 1)");
    $stmt->execute([$username, $password_hash]);
    
    echo "✅ Admin user created successfully!\n\n";
    echo "Login credentials:\n";
    echo "  Username: $username\n";
    echo "  Password: $password\n\n";
    echo "⚠️  IMPORTANT: DELETE THIS FILE (setup_admin.php) NOW!\n";
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
