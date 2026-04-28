DROP DATABASE IF EXISTS qc_system;
CREATE DATABASE qc_system;
USE qc_system;

-- 1. users
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('QC Inspector', 'Teknisi', 'Supervisor') NOT NULL
);

-- 2. products
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category ENUM('Preform', 'Botol', 'Jerigen') NOT NULL,
    material ENUM('PET', 'HDPE') NOT NULL
);

-- 3. machines
CREATE TABLE IF NOT EXISTS machines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    type ENUM('Inject', 'Blow PET', 'Blow HD') NOT NULL
);

-- 4. shifts
CREATE TABLE IF NOT EXISTS shifts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL
);

-- 5. problem_types
CREATE TABLE IF NOT EXISTS problem_types (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT
);

-- 6. technicians
CREATE TABLE IF NOT EXISTS technicians (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

-- 7. qc_reports (HEADER) - Diperbarui tanpa tabel productions
CREATE TABLE IF NOT EXISTS qc_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    date DATE NOT NULL,
    time TIME NOT NULL,
    shift_id INT NOT NULL,
    machine_id INT NOT NULL,
    product_id INT NOT NULL,
    inspector_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shift_id) REFERENCES shifts(id),
    FOREIGN KEY (machine_id) REFERENCES machines(id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (inspector_id) REFERENCES users(id)
);

-- 8. qc_details (DETAIL PROBLEM)
CREATE TABLE IF NOT EXISTS qc_details (
    id INT AUTO_INCREMENT PRIMARY KEY,
    qc_report_id INT NOT NULL,
    problem_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    report_time TIME,
    setting_time INT, -- in minutes
    technician_id INT,
    note TEXT,
    FOREIGN KEY (qc_report_id) REFERENCES qc_reports(id),
    FOREIGN KEY (problem_id) REFERENCES problem_types(id),
    FOREIGN KEY (technician_id) REFERENCES technicians(id)
);

-- 9. leak_tests - Diperbarui tanpa tabel productions
CREATE TABLE IF NOT EXISTS leak_tests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    date DATE NOT NULL,
    shift_id INT NOT NULL,
    machine_id INT NOT NULL,
    product_id INT NOT NULL,
    sequence INT NOT NULL,
    check_time TIME NOT NULL,
    result ENUM('OK', 'NG') NOT NULL,
    inspector_id INT NOT NULL,
    FOREIGN KEY (shift_id) REFERENCES shifts(id),
    FOREIGN KEY (machine_id) REFERENCES machines(id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (inspector_id) REFERENCES users(id)
);

-- DUMMY DATA SEEDER

-- password for all users is 'password123'
INSERT INTO users (username, password, role) VALUES
('inspector_john', '$2b$10$w85Z/H3o.sJbU0O1L1R/rO4/i7FhJqH2hT2X3P7c6E4lGjQ6I1JQK', 'QC Inspector'),
('tech_mike', '$2b$10$w85Z/H3o.sJbU0O1L1R/rO4/i7FhJqH2hT2X3P7c6E4lGjQ6I1JQK', 'Teknisi'),
('super_sarah', '$2b$10$w85Z/H3o.sJbU0O1L1R/rO4/i7FhJqH2hT2X3P7c6E4lGjQ6I1JQK', 'Supervisor');

INSERT INTO products (name, category, material) VALUES
('Preform 600ml', 'Preform', 'PET'),
('Bottle 600ml Clear', 'Botol', 'PET'),
('Jerigen 5L Blue', 'Jerigen', 'HDPE');

INSERT INTO machines (name, type) VALUES
('INJ-01', 'Inject'),
('BLW-P-01', 'Blow PET'),
('BLW-H-01', 'Blow HD');

INSERT INTO shifts (name, start_time, end_time) VALUES
('Shift 1', '06:00:00', '14:00:00'),
('Shift 2', '14:00:00', '22:00:00'),
('Shift 3', '22:00:00', '06:00:00');

INSERT INTO problem_types (name, description) VALUES
('Bintik Hitam (Black Speck)', 'Ada kontaminasi hitam pada produk'),
('Goresan (Scratch)', 'Ada goresan pada bodi'),
('Bocor (Leak)', 'Terdapat lubang kecil yang menyebabkan bocor'),
('Penyok (Dent)', 'Produk penyok atau tidak simetris');

INSERT INTO technicians (name) VALUES
('Andi'), ('Budi'), ('Citra');

-- Insert dummy QC
INSERT INTO qc_reports (date, time, shift_id, machine_id, product_id, inspector_id) VALUES
('2023-10-25', '08:00:00', 1, 1, 1, 1),
('2023-10-25', '09:00:00', 1, 2, 2, 1);

INSERT INTO qc_details (qc_report_id, problem_id, quantity, report_time, setting_time, technician_id, note) VALUES
(1, 1, 50, '08:15:00', 15, 1, 'Material kotor'),
(1, 2, 20, '10:00:00', 10, 2, 'Mold baret'),
(2, 4, 15, '09:30:00', 20, 3, 'Angin blow kurang rata');

-- Insert dummy Leak Tests
INSERT INTO leak_tests (date, shift_id, machine_id, product_id, sequence, check_time, result, inspector_id) VALUES
('2023-10-25', 1, 2, 2, 1, '07:00:00', 'OK', 1),
('2023-10-25', 1, 2, 2, 2, '09:00:00', 'NG', 1),
('2023-10-25', 1, 2, 2, 3, '11:00:00', 'OK', 1),
('2023-10-25', 2, 3, 3, 1, '15:00:00', 'OK', 1);
