-- ============================================================
-- Student Management System - MySQL Schema
-- Normalized to 3NF
-- ============================================================

CREATE DATABASE IF NOT EXISTS student_management;
USE student_management;

-- ============================================================
-- COURSES TABLE (normalized from students)
-- ============================================================
CREATE TABLE courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    department VARCHAR(100),
    duration_years INT DEFAULT 4,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- ADMIN/USERS TABLE
-- ============================================================
CREATE TABLE admin_users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    email VARCHAR(150) UNIQUE,
    role ENUM('ADMIN', 'VIEWER') DEFAULT 'ADMIN',
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_username (username)
);

-- ============================================================
-- STUDENTS TABLE
-- ============================================================
CREATE TABLE students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    course_id INT NOT NULL,
    year INT NOT NULL CHECK (year BETWEEN 1 AND 6),
    marks DECIMAL(5,2) NOT NULL CHECK (marks BETWEEN 0 AND 100),
    phone VARCHAR(15),
    status ENUM('ACTIVE', 'INACTIVE', 'GRADUATED') DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE RESTRICT,
    INDEX idx_name (name),
    INDEX idx_email (email),
    INDEX idx_course_id (course_id),
    INDEX idx_year (year),
    INDEX idx_marks (marks)
);

-- ============================================================
-- ACTIVITY LOG TABLE (for recent activity on dashboard)
-- ============================================================
CREATE TABLE activity_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    action_type ENUM('CREATE', 'UPDATE', 'DELETE', 'LOGIN') NOT NULL,
    entity_type VARCHAR(50),
    entity_id INT,
    description VARCHAR(255),
    performed_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (performed_by) REFERENCES admin_users(id) ON DELETE SET NULL,
    INDEX idx_created_at (created_at)
);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Insert courses
INSERT INTO courses (name, department, duration_years) VALUES
('Computer Science', 'Engineering', 4),
('Electrical Engineering', 'Engineering', 4),
('Business Administration', 'Management', 3),
('Data Science', 'Engineering', 4),
('Mathematics', 'Science', 3),
('Physics', 'Science', 3),
('Mechanical Engineering', 'Engineering', 4),
('Information Technology', 'Engineering', 4);

-- Insert admin user (password: admin123 - bcrypt hash)
INSERT INTO admin_users (username, password_hash, full_name, email, role) VALUES
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6/6D.', 'System Admin', 'admin@sms.com', 'ADMIN');

-- Insert sample students
INSERT INTO students (name, email, course_id, year, marks, phone, status) VALUES
('Aarav Sharma', 'aarav.sharma@email.com', 1, 3, 87.5, '+91-9876543210', 'ACTIVE'),
('Priya Patel', 'priya.patel@email.com', 4, 2, 92.0, '+91-9876543211', 'ACTIVE'),
('Rohan Mehta', 'rohan.mehta@email.com', 2, 4, 76.3, '+91-9876543212', 'ACTIVE'),
('Sneha Reddy', 'sneha.reddy@email.com', 3, 1, 88.9, '+91-9876543213', 'ACTIVE'),
('Kiran Kumar', 'kiran.kumar@email.com', 1, 2, 95.2, '+91-9876543214', 'ACTIVE'),
('Ananya Singh', 'ananya.singh@email.com', 5, 3, 71.0, '+91-9876543215', 'ACTIVE'),
('Dev Joshi', 'dev.joshi@email.com', 8, 1, 83.4, '+91-9876543216', 'ACTIVE'),
('Meera Nair', 'meera.nair@email.com', 4, 4, 91.7, '+91-9876543217', 'ACTIVE'),
('Arjun Gupta', 'arjun.gupta@email.com', 7, 2, 68.5, '+91-9876543218', 'ACTIVE'),
('Kavya Iyer', 'kavya.iyer@email.com', 3, 3, 79.8, '+91-9876543219', 'ACTIVE'),
('Rahul Verma', 'rahul.verma@email.com', 1, 4, 55.0, '+91-9876543220', 'ACTIVE'),
('Pooja Desai', 'pooja.desai@email.com', 6, 2, 88.1, '+91-9876543221', 'ACTIVE');

-- Insert sample activity logs
INSERT INTO activity_log (action_type, entity_type, entity_id, description, performed_by) VALUES
('LOGIN', 'admin_users', 1, 'Admin logged in', 1),
('CREATE', 'students', 1, 'Added student: Aarav Sharma', 1),
('CREATE', 'students', 2, 'Added student: Priya Patel', 1),
('UPDATE', 'students', 3, 'Updated marks for: Rohan Mehta', 1),
('CREATE', 'students', 4, 'Added student: Sneha Reddy', 1);
