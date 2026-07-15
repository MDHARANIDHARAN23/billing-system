-- Create Database if it doesn't exist
CREATE DATABASE IF NOT EXISTS billing_db;
USE billing_db;

-- Drop Tables if they exist to start fresh (in dependency order)
DROP TABLE IF EXISTS bill_items;
DROP TABLE IF EXISTS bills;
DROP TABLE IF EXISTS items;
DROP TABLE IF EXISTS customers;

-- 1. Customers Table
CREATE TABLE customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL
);

-- 2. Items Table (item_id is the barcode/UPC)
CREATE TABLE items (
    item_id INT PRIMARY KEY,
    item_name VARCHAR(100) NOT NULL,
    price_per_unit DECIMAL(10, 2) NOT NULL
);

-- 3. Bills Table
CREATE TABLE bills (
    bill_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    bill_date DATE NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE
);

-- 4. Bill Items Table (Relationship details)
CREATE TABLE bill_items (
    bill_id INT NOT NULL,
    item_id INT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    PRIMARY KEY (bill_id, item_id),
    FOREIGN KEY (bill_id) REFERENCES bills(bill_id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES items(item_id) ON DELETE CASCADE
);

-- Insert Sample Customers
INSERT INTO customers (name, phone) VALUES 
('Alice Smith', '9876543210'),
('Bob Johnson', '9123456789'),
('Charlie Brown', '9000011111');

-- Insert Sample Items (Simulating barcode numbers as item_id)
INSERT INTO items (item_id, item_name, price_per_unit) VALUES
(1001, 'Wireless Mouse', 25.50),
(1002, 'Mechanical Keyboard', 85.00),
(1003, 'USB-C Cable 1m', 12.99),
(1004, 'Laptop Stand', 39.99),
(1005, 'Noise Cancelling Headphones', 199.99);
