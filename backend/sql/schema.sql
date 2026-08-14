-- Schema for Agriculture Supply Chain
CREATE DATABASE IF NOT EXISTS agriculturesupplychain;
USE agriculturesupplychain;

CREATE TABLE IF NOT EXISTS farmer (
  farmer_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  farm_location VARCHAR(255),
  contact_number VARCHAR(50),
  address TEXT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS crop (
  crop_id INT AUTO_INCREMENT PRIMARY KEY,
  crop_name VARCHAR(255) NOT NULL,
  crop_type VARCHAR(100),
  quantity DECIMAL(12,2) DEFAULT 0,
  quality_grade VARCHAR(50),
  farmer_id INT,
  FOREIGN KEY (farmer_id) REFERENCES farmer(farmer_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS buyer (
  buyer_id INT AUTO_INCREMENT PRIMARY KEY,
  buyer_name VARCHAR(255) NOT NULL,
  contact_number VARCHAR(50),
  buyer_type VARCHAR(100)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS logistics (
  logistics_id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_type VARCHAR(100),
  transport_cost DECIMAL(12,2),
  delivery_time VARCHAR(100)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS warehouse (
  warehouse_id INT AUTO_INCREMENT PRIMARY KEY,
  location VARCHAR(255),
  storage_capacity DECIMAL(12,2),
  available_space DECIMAL(12,2)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL,
  reference_id INT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cropwarehouse (
  crop_id INT NOT NULL,
  warehouse_id INT NOT NULL,
  PRIMARY KEY (crop_id, warehouse_id),
  FOREIGN KEY (crop_id) REFERENCES crop(crop_id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (warehouse_id) REFERENCES warehouse(warehouse_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS transactiondetails (
  transaction_id INT AUTO_INCREMENT PRIMARY KEY,
  price DECIMAL(12,2) NOT NULL,
  transaction_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  payment_status VARCHAR(50) DEFAULT 'pending',
  crop_id INT,
  buyer_id INT,
  logistics_id INT,
  FOREIGN KEY (crop_id) REFERENCES crop(crop_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (buyer_id) REFERENCES buyer(buyer_id) ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY (logistics_id) REFERENCES logistics(logistics_id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Optional sample data (small)
INSERT INTO farmer (name, farm_location, contact_number, address) VALUES
('John Doe', 'Block A', '555-1111', '123 Farm Lane'),
('Jane Smith', 'Block B', '555-2222', '456 Countryside Rd'),
('Ravi Kumar', 'Village Green', '555-5555', 'Plot 21, Green Valley'),
('Anita Patel', 'Delta Fields', '555-6666', 'Sector 9, Delta');

INSERT INTO crop (crop_name, crop_type, quantity, quality_grade, farmer_id) VALUES
('Wheat', 'Cereal', 1000, 'A', 1),
('Rice', 'Cereal', 800, 'B', 2),
('Tomato', 'Vegetable', 500, 'A', 1),
('Maize', 'Cereal', 1200, 'A', 3),
('Potato', 'Vegetable', 900, 'B', 4);

INSERT INTO buyer (buyer_name, contact_number, buyer_type) VALUES
('Main Market', '555-3333', 'Retail'),
('Export Co', '555-4444', 'Export'),
('City Wholesale', '555-7777', 'Wholesale'),
('FreshMart', '555-8888', 'Retail');

INSERT INTO logistics (vehicle_type, transport_cost, delivery_time) VALUES
('Truck', 100.00, '2 days'),
('Van', 60.00, '1 day'),
('Mini Truck', 80.00, '1.5 days'),
('Refrigerated Van', 120.00, '1 day');

INSERT INTO warehouse (location, storage_capacity, available_space) VALUES
('North Warehouse', 10000, 6000),
('South Warehouse', 8000, 2000),
('East Cold Storage', 5000, 3500),
('West Storage Yard', 12000, 9000);

INSERT INTO transactiondetails (price, transaction_date, payment_status, crop_id, buyer_id, logistics_id) VALUES
(150.00, '2024-01-01 10:00:00', 'paid', 1, 1, 1),
(160.00, '2024-02-01 12:00:00', 'paid', 1, 2, 2),
(120.00, '2024-03-01 09:30:00', 'pending', 3, 1, 1),
(140.00, '2024-04-05 11:15:00', 'paid', 4, 3, 3),
(130.00, '2024-05-10 14:45:00', 'paid', 5, 4, 4);

INSERT INTO users (email, password_hash, role, reference_id, is_active) VALUES
('admin@agrichain.local', '$2b$10$UCpz0QxE7AssHb3tMs/DFOWw3kJMa1M0ZrY96U92ZThSx/8jPtEMe', 'admin', NULL, TRUE);
