CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user') DEFAULT 'user',
    package_id INT DEFAULT 0,
    expiry_date DATETIME DEFAULT NULL,
    api_key VARCHAR(64) DEFAULT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin user: admin / 123456
INSERT INTO users (username, password, role, package_id, expiry_date, api_key) 
VALUES ('admin', '$2y$10$5tLTwgZ3gC7w2.rMqXBaueRI73kxvPc6FQleyrcMjLsnxdKyIR1cS', 'admin', 1, '2099-12-31 23:59:59', 'admin_secret_key_123');

-- Test user: test / 123456
INSERT INTO users (username, password, role, package_id, expiry_date, api_key) 
VALUES ('test', '$2y$10$5tLTwgZ3gC7w2.rMqXBaueRI73kxvPc6FQleyrcMjLsnxdKyIR1cS', 'user', 2, '2025-12-31 23:59:59', 'test_api_key_456');
