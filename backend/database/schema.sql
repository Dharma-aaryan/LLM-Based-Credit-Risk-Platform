-- backend/database/schema.sql
-- Create Credit Risk Analytics Database

CREATE DATABASE IF NOT EXISTS credit_risk_db;
USE credit_risk_db;

-- Customers Table
CREATE TABLE IF NOT EXISTS customers (
    customer_id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    date_of_birth DATE,
    credit_score INT NOT NULL,
    annual_income DECIMAL(15, 2),
    employment_status VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_credit_score (credit_score),
    INDEX idx_email (email)
);

-- Accounts Table
CREATE TABLE IF NOT EXISTS accounts (
    account_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL,
    account_type VARCHAR(50) NOT NULL,
    account_number VARCHAR(50) UNIQUE NOT NULL,
    credit_limit DECIMAL(15, 2) NOT NULL,
    current_balance DECIMAL(15, 2) NOT NULL DEFAULT 0,
    available_credit DECIMAL(15, 2) NOT NULL,
    interest_rate DECIMAL(5, 2),
    account_status VARCHAR(20) DEFAULT 'Active',
    open_date DATE NOT NULL,
    maturity_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE,
    INDEX idx_customer (customer_id),
    INDEX idx_account_type (account_type),
    INDEX idx_status (account_status)
);

-- Payments Table
CREATE TABLE IF NOT EXISTS payments (
    payment_id INT PRIMARY KEY AUTO_INCREMENT,
    account_id INT NOT NULL,
    payment_date DATE NOT NULL,
    payment_amount DECIMAL(15, 2) NOT NULL,
    payment_status VARCHAR(20) DEFAULT 'On-Time',
    days_late INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(account_id) ON DELETE CASCADE,
    INDEX idx_account (account_id),
    INDEX idx_payment_date (payment_date),
    INDEX idx_status (payment_status)
);

-- Risk Assessments Table
CREATE TABLE IF NOT EXISTS risk_assessments (
    assessment_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL,
    assessment_date DATE NOT NULL,
    risk_score INT NOT NULL,
    risk_level VARCHAR(20) NOT NULL,
    probability_of_default DECIMAL(5, 2),
    recommended_action TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE,
    INDEX idx_customer (customer_id),
    INDEX idx_risk_level (risk_level),
    INDEX idx_assessment_date (assessment_date)
);

-- Delinquencies Table
CREATE TABLE IF NOT EXISTS delinquencies (
    delinquency_id INT PRIMARY KEY AUTO_INCREMENT,
    account_id INT NOT NULL,
    delinquency_date DATE NOT NULL,
    days_past_due INT NOT NULL,
    amount_past_due DECIMAL(15, 2) NOT NULL,
    delinquency_stage VARCHAR(20),
    resolved BOOLEAN DEFAULT FALSE,
    resolution_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(account_id) ON DELETE CASCADE,
    INDEX idx_account (account_id),
    INDEX idx_resolved (resolved),
    INDEX idx_delinquency_date (delinquency_date)
);

-- Applications Table (for loan applications)
CREATE TABLE IF NOT EXISTS applications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    applicant_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    loan_amount DECIMAL(15, 2) NOT NULL,
    loan_purpose VARCHAR(100),
    credit_score INT,
    annual_income DECIMAL(15, 2),
    employment_status VARCHAR(50),
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    risk_level ENUM('low', 'medium', 'high'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_risk_level (risk_level),
    INDEX idx_email (email)
);

-- Insert sample applications data (25 applications total)
INSERT INTO applications (applicant_name, email, phone, loan_amount, loan_purpose, credit_score, annual_income, employment_status, status, risk_level) VALUES
-- Original 5
('John Doe', 'john.doe@example.com', '555-0101', 50000.00, 'Home Purchase', 720, 85000.00, 'Full-time', 'approved', 'low'),
('Jane Smith', 'jane.smith@example.com', '555-0102', 25000.00, 'Business Expansion', 680, 65000.00, 'Self-employed', 'pending', 'medium'),
('Bob Johnson', 'bob.johnson@example.com', '555-0103', 15000.00, 'Debt Consolidation', 590, 45000.00, 'Full-time', 'rejected', 'high'),
('Alice Williams', 'alice.w@example.com', '555-0104', 35000.00, 'Education', 750, 95000.00, 'Full-time', 'approved', 'low'),
('Charlie Brown', 'charlie.b@example.com', '555-0105', 20000.00, 'Car Purchase', 640, 55000.00, 'Part-time', 'pending', 'medium'),

-- Next 10
('Michael Chen', 'michael.chen@example.com', '555-0106', 75000.00, 'Home Renovation', 695, 78000.00, 'Full-time', 'approved', 'medium'),
('Sarah Johnson', 'sarah.j@example.com', '555-0107', 45000.00, 'Medical Expenses', 710, 82000.00, 'Full-time', 'approved', 'low'),
('David Martinez', 'david.m@example.com', '555-0108', 12000.00, 'Credit Card Consolidation', 580, 38000.00, 'Part-time', 'rejected', 'high'),
('Emily Davis', 'emily.davis@example.com', '555-0109', 30000.00, 'Small Business', 665, 55000.00, 'Self-employed', 'pending', 'medium'),
('Robert Wilson', 'robert.w@example.com', '555-0110', 60000.00, 'Investment Property', 740, 105000.00, 'Full-time', 'approved', 'low'),
('Jennifer Brown', 'jennifer.b@example.com', '555-0111', 18000.00, 'Wedding', 620, 48000.00, 'Full-time', 'pending', 'medium'),
('Thomas Garcia', 'thomas.g@example.com', '555-0112', 8000.00, 'Emergency', 560, 32000.00, 'Unemployed', 'rejected', 'high'),
('Lisa Anderson', 'lisa.a@example.com', '555-0113', 95000.00, 'Commercial Property', 780, 125000.00, 'Full-time', 'approved', 'low'),
('James Taylor', 'james.t@example.com', '555-0114', 22000.00, 'Vehicle Purchase', 640, 51000.00, 'Full-time', 'pending', 'medium'),
('Maria Rodriguez', 'maria.r@example.com', '555-0115', 35000.00, 'Home Improvement', 705, 72000.00, 'Full-time', 'approved', 'low'),

-- Additional 10 applications
('Kevin O\'Brien', 'kevin.ob@example.com', '555-0116', 42000.00, 'Business Equipment', 655, 62000.00, 'Self-employed', 'approved', 'medium'),
('Patricia Lee', 'patricia.l@example.com', '555-0117', 28000.00, 'Home Purchase', 725, 88000.00, 'Full-time', 'approved', 'low'),
('Richard White', 'richard.w@example.com', '555-0118', 16000.00, 'Debt Consolidation', 575, 42000.00, 'Part-time', 'rejected', 'high'),
('Nancy Moore', 'nancy.m@example.com', '555-0119', 52000.00, 'Education', 735, 92000.00, 'Full-time', 'approved', 'low'),
('Christopher Hall', 'chris.h@example.com', '555-0120', 38000.00, 'Car Purchase', 670, 58000.00, 'Full-time', 'pending', 'medium'),
('Sandra Young', 'sandra.y@example.com', '555-0121', 90000.00, 'Business Expansion', 760, 115000.00, 'Self-employed', 'approved', 'low'),
('Daniel King', 'daniel.k@example.com', '555-0122', 14000.00, 'Personal Loan', 595, 46000.00, 'Full-time', 'rejected', 'high'),
('Karen Wright', 'karen.w@example.com', '555-0123', 48000.00, 'Home Renovation', 690, 74000.00, 'Full-time', 'approved', 'medium'),
('Paul Green', 'paul.g@example.com', '555-0124', 26000.00, 'Medical Expenses', 715, 79000.00, 'Full-time', 'approved', 'low'),
('Betty Adams', 'betty.a@example.com', '555-0125', 19000.00, 'Wedding', 630, 52000.00, 'Part-time', 'pending', 'medium');

-- Add sample customers (15 total)
INSERT INTO customers (first_name, last_name, email, phone, date_of_birth, credit_score, annual_income, employment_status) VALUES
('John', 'Doe', 'john.doe@example.com', '555-0101', '1985-03-15', 720, 85000.00, 'Full-time'),
('Jane', 'Smith', 'jane.smith@example.com', '555-0102', '1990-07-22', 680, 65000.00, 'Self-employed'),
('Bob', 'Johnson', 'bob.johnson@example.com', '555-0103', '1978-11-08', 590, 45000.00, 'Full-time'),
('Alice', 'Williams', 'alice.w@example.com', '555-0104', '1992-05-30', 750, 95000.00, 'Full-time'),
('Michael', 'Chen', 'michael.chen@example.com', '555-0106', '1988-09-12', 695, 78000.00, 'Full-time'),
('Sarah', 'Johnson', 'sarah.j@example.com', '555-0107', '1991-02-18', 710, 82000.00, 'Full-time'),
('Emily', 'Davis', 'emily.davis@example.com', '555-0109', '1987-06-25', 665, 55000.00, 'Self-employed'),
('Robert', 'Wilson', 'robert.w@example.com', '555-0110', '1983-12-03', 740, 105000.00, 'Full-time'),
('Lisa', 'Anderson', 'lisa.a@example.com', '555-0113', '1989-04-14', 780, 125000.00, 'Full-time'),
('Maria', 'Rodriguez', 'maria.r@example.com', '555-0115', '1993-08-07', 705, 72000.00, 'Full-time'),
('Kevin', 'O\'Brien', 'kevin.ob@example.com', '555-0116', '1986-11-20', 655, 62000.00, 'Self-employed'),
('Patricia', 'Lee', 'patricia.l@example.com', '555-0117', '1984-05-14', 725, 88000.00, 'Full-time'),
('Nancy', 'Moore', 'nancy.m@example.com', '555-0119', '1989-09-08', 735, 92000.00, 'Full-time'),
('Sandra', 'Young', 'sandra.y@example.com', '555-0121', '1982-02-25', 760, 115000.00, 'Self-employed'),
('Karen', 'Wright', 'karen.w@example.com', '555-0123', '1990-06-18', 690, 74000.00, 'Full-time');

-- Add sample accounts (15 accounts)
INSERT INTO accounts (customer_id, account_type, account_number, credit_limit, current_balance, available_credit, interest_rate, account_status, open_date) VALUES
(1, 'Credit Card', 'CC-1001', 10000.00, 3500.00, 6500.00, 18.99, 'Active', '2020-01-15'),
(1, 'Personal Loan', 'PL-1001', 50000.00, 42000.00, 8000.00, 7.5, 'Active', '2021-06-20'),
(2, 'Business Loan', 'BL-1001', 75000.00, 45000.00, 30000.00, 9.25, 'Active', '2019-03-10'),
(3, 'Credit Card', 'CC-1002', 5000.00, 4800.00, 200.00, 22.99, 'Delinquent', '2018-11-05'),
(4, 'Mortgage', 'MG-1001', 350000.00, 280000.00, 70000.00, 4.25, 'Active', '2022-02-28'),
(5, 'Auto Loan', 'AL-1001', 45000.00, 32000.00, 13000.00, 5.5, 'Active', '2021-09-15'),
(6, 'Personal Loan', 'PL-1002', 30000.00, 25000.00, 5000.00, 8.75, 'Active', '2020-07-12'),
(7, 'Credit Card', 'CC-1003', 8000.00, 2400.00, 5600.00, 19.99, 'Active', '2021-04-18'),
(8, 'Business Loan', 'BL-1002', 200000.00, 150000.00, 50000.00, 6.5, 'Active', '2020-10-22'),
(9, 'Mortgage', 'MG-1002', 425000.00, 390000.00, 35000.00, 3.875, 'Active', '2019-05-30'),
(10, 'Auto Loan', 'AL-1002', 38000.00, 28000.00, 10000.00, 6.25, 'Active', '2022-03-10'),
(11, 'Personal Loan', 'PL-1003', 42000.00, 35000.00, 7000.00, 8.5, 'Active', '2021-08-22'),
(12, 'Credit Card', 'CC-1004', 15000.00, 8500.00, 6500.00, 17.99, 'Active', '2020-11-05'),
(13, 'Mortgage', 'MG-1003', 380000.00, 350000.00, 30000.00, 4.125, 'Active', '2021-01-15'),
(14, 'Business Loan', 'BL-1003', 150000.00, 120000.00, 30000.00, 7.25, 'Active', '2020-05-18');

-- Add sample payments (20 payments)
INSERT INTO payments (account_id, payment_date, payment_amount, payment_status, days_late) VALUES
(1, '2024-09-15', 250.00, 'On-Time', 0),
(1, '2024-08-15', 250.00, 'On-Time', 0),
(2, '2024-09-20', 850.00, 'On-Time', 0),
(3, '2024-09-10', 1200.00, 'On-Time', 0),
(4, '2024-09-05', 150.00, 'Late', 15),
(4, '2024-08-05', 150.00, 'Late', 22),
(5, '2024-09-28', 2500.00, 'On-Time', 0),
(6, '2024-09-15', 675.00, 'On-Time', 0),
(7, '2024-09-12', 450.00, 'Late', 7),
(8, '2024-09-18', 350.00, 'On-Time', 0),
(9, '2024-09-25', 3200.00, 'On-Time', 0),
(10, '2024-09-10', 580.00, 'On-Time', 0),
(11, '2024-09-08', 720.00, 'Late', 12),
(12, '2024-09-20', 400.00, 'On-Time', 0),
(13, '2024-09-30', 2800.00, 'On-Time', 0),
(14, '2024-09-12', 1500.00, 'On-Time', 0),
(15, '2024-09-05', 950.00, 'Late', 18),
(1, '2024-07-15', 250.00, 'On-Time', 0),
(2, '2024-08-20', 850.00, 'On-Time', 0),
(5, '2024-08-28', 2500.00, 'On-Time', 0);

-- Add sample risk assessments (15 assessments)
INSERT INTO risk_assessments (customer_id, assessment_date, risk_score, risk_level, probability_of_default, recommended_action) VALUES
(1, '2024-09-01', 720, 'Low', 2.5, 'Continue monitoring - Good standing'),
(2, '2024-09-01', 680, 'Medium', 8.5, 'Monitor closely - Self-employed income variability'),
(3, '2024-09-01', 590, 'High', 25.3, 'Consider credit counseling - Multiple late payments'),
(4, '2024-09-01', 750, 'Low', 1.8, 'Excellent credit profile - No action needed'),
(5, '2024-09-01', 695, 'Medium', 6.2, 'Standard monitoring'),
(6, '2024-09-01', 710, 'Low', 3.1, 'Good standing - Continue current terms'),
(7, '2024-09-01', 665, 'Medium', 9.8, 'Monitor income stability'),
(8, '2024-09-01', 740, 'Low', 2.2, 'Premium customer - Consider credit increase'),
(9, '2024-09-01', 780, 'Low', 1.2, 'Excellent profile - VIP status'),
(10, '2024-09-01', 705, 'Low', 3.5, 'Good standing'),
(11, '2024-09-01', 655, 'Medium', 10.2, 'Self-employed - quarterly income review'),
(12, '2024-09-01', 725, 'Low', 2.8, 'Stable employment - low risk'),
(13, '2024-09-01', 735, 'Low', 2.1, 'Excellent standing'),
(14, '2024-09-01', 760, 'Low', 1.5, 'Premium customer'),
(15, '2024-09-01', 690, 'Medium', 7.2, 'Monitor payment patterns');

-- Add sample delinquencies (8 unresolved, 2 resolved out of 15 accounts = 53% delinquency rate)
INSERT INTO delinquencies (account_id, delinquency_date, days_past_due, amount_past_due, delinquency_stage, resolved, resolution_date) VALUES
(1, '2024-08-05', 22, 150.00, '30-days', FALSE, NULL),
(4, '2024-09-05', 35, 150.00, '30-60-days', FALSE, NULL),
(7, '2024-09-12', 42, 450.00, '30-60-days', FALSE, NULL),
(3, '2024-09-25', 38, 200.00, '30-60-days', FALSE, NULL),
(2, '2024-09-10', 45, 850.00, '30-60-days', FALSE, NULL),
(6, '2024-09-02', 31, 650.00, '30-60-days', FALSE, NULL),
(8, '2024-07-20', 90, 3500.00, '90-days', FALSE, NULL),
(11, '2024-08-22', 48, 720.00, '30-60-days', FALSE, NULL),
(9, '2024-08-10', 33, 1200.00, '30-60-days', TRUE, '2024-09-15'),
(5, '2024-07-15', 28, 2500.00, '30-days', TRUE, '2024-08-20');