-- Facturator Database Schema
-- Fresh database setup - drop and recreate all tables
-- Run this in phpMyAdmin or MySQL CLI
-- After import, run api/setup_admin.php to create the admin user

-- Drop existing tables (in reverse order of dependencies)
DROP TABLE IF EXISTS auth_tokens;
DROP TABLE IF EXISTS invite_codes;
DROP TABLE IF EXISTS invoices;
DROP TABLE IF EXISTS users;

-- Users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100) DEFAULT NULL,
    is_admin TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Auth tokens table
CREATE TABLE auth_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(64) NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Invite codes table (for registration)
CREATE TABLE invite_codes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(32) NOT NULL UNIQUE,
    created_by INT NOT NULL,
    used_by INT DEFAULT NULL,
    used_at DATETIME DEFAULT NULL,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (used_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Invoices table
CREATE TABLE invoices (
    id VARCHAR(50) PRIMARY KEY,
    number VARCHAR(20) NOT NULL,
    date DATE NOT NULL,
    client_name VARCHAR(100) NOT NULL,
    client_address TEXT,
    client_rc VARCHAR(50),
    client_nif VARCHAR(50),
    client_nis VARCHAR(50),
    client_ai VARCHAR(50),
    items_json LONGTEXT NOT NULL,
    subtotal DECIMAL(15, 2) NOT NULL,
    tva_rate DECIMAL(5, 2) NOT NULL,
    tva_amount DECIMAL(15, 2) NOT NULL,
    timbre DECIMAL(15, 2) NOT NULL,
    total DECIMAL(15, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'Unpaid',
    note TEXT,
    show_tap TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Organization settings (single row, managed by admin)
CREATE TABLE organization_settings (
    id INT PRIMARY KEY DEFAULT 1,
    name VARCHAR(100) NOT NULL DEFAULT 'Mon Entreprise',
    website VARCHAR(100) DEFAULT '',
    address_line1 VARCHAR(255) DEFAULT '',
    address_line2 VARCHAR(255) DEFAULT '',
    phone VARCHAR(100) DEFAULT '',
    email VARCHAR(100) DEFAULT '',
    rc VARCHAR(50) DEFAULT '',
    nif VARCHAR(50) DEFAULT '',
    nis VARCHAR(50) DEFAULT '',
    ai VARCHAR(50) DEFAULT '',
    logo_path VARCHAR(255) DEFAULT NULL,
    bank_name VARCHAR(50) DEFAULT '',
    bank_account VARCHAR(100) DEFAULT '',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert default row
INSERT INTO organization_settings (id) VALUES (1);

-- Clients table
CREATE TABLE clients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    address TEXT,
    rc VARCHAR(50),
    nif VARCHAR(50),
    nis VARCHAR(50),
    ai VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Indexes
CREATE INDEX idx_invoice_number ON invoices(number);
CREATE INDEX idx_invoice_date ON invoices(date);
CREATE INDEX idx_invoice_created ON invoices(created_at);
CREATE INDEX idx_invite_code ON invite_codes(code);
CREATE INDEX idx_client_name ON clients(name);
