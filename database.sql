CREATE DATABASE IF NOT EXISTS autocare_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE autocare_db;

CREATE TABLE IF NOT EXISTS users (
    id INT NOT NULL AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_username (username),
    UNIQUE KEY uk_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cars (
    id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    brand VARCHAR(50) NOT NULL,
    model VARCHAR(50) NOT NULL,
    year INT NULL,
    initial_mileage INT NOT NULL DEFAULT 0,
    current_mileage INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS refuels (
    id INT NOT NULL AUTO_INCREMENT,
    car_id INT NOT NULL,
    date DATE NOT NULL,
    mileage INT NOT NULL,
    liters DECIMAL(10,2) NOT NULL,
    price_per_liter DECIMAL(10,2) NOT NULL,
    cost DECIMAL(10,2) NOT NULL,
    consumption DECIMAL(10,2) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_car_id (car_id),
    INDEX idx_date (date),
    CONSTRAINT chk_mileage CHECK (mileage >= 0),
    CONSTRAINT chk_liters CHECK (liters > 0),
    CONSTRAINT chk_price CHECK (price_per_liter > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS repairs (
    id INT NOT NULL AUTO_INCREMENT,
    car_id INT NOT NULL,
    date DATE NOT NULL,
    mileage INT NOT NULL,
    description VARCHAR(255) NOT NULL,
    cost DECIMAL(10,2) NOT NULL,
    category ENUM('parts', 'labor', 'other') NOT NULL DEFAULT 'other',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_car_id (car_id),
    INDEX idx_date (date),
    CONSTRAINT chk_repair_mileage CHECK (mileage >= 0),
    CONSTRAINT chk_repair_cost CHECK (cost >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO users (username, email, password_hash) VALUES
('sergey_auto', 'sergey@example.com', 'hash_password_123'),
('elena_driver', 'elena@example.com', 'hash_password_456'),
('dmitry_car', 'dmitry@example.com', 'hash_password_789');

INSERT INTO cars (user_id, brand, model, year, initial_mileage, current_mileage) VALUES
(1, 'Toyota', 'Camry', 2020, 15000, 22500),
(1, 'Lada', 'Vesta', 2022, 5000, 12500),
(2, 'Kia', 'Rio', 2021, 10000, 18500),
(3, 'Hyundai', 'Solaris', 2019, 25000, 35000);

INSERT INTO refuels (car_id, date, mileage, liters, price_per_liter, cost, consumption) VALUES
(1, '2026-05-20', 15000, 40.00, 54.00, 2160.00, NULL),
(1, '2026-05-25', 15600, 42.50, 54.50, 2316.25, 7.08),
(1, '2026-05-27', 16100, 40.00, 55.00, 2200.00, 8.00),
(1, '2026-05-31', 16700, 38.00, 54.00, 2052.00, 6.33),
(1, '2026-06-01', 18000, 45.00, 54.00, 2430.00, 7.50),
(2, '2026-05-22', 5000, 35.00, 52.00, 1820.00, NULL),
(2, '2026-05-30', 5800, 38.00, 53.00, 2014.00, 7.60),
(3, '2026-05-25', 10000, 42.00, 55.00, 2310.00, NULL),
(3, '2026-06-05', 10800, 40.00, 55.50, 2220.00, 7.50);

INSERT INTO repairs (car_id, date, mileage, description, cost, category) VALUES
(1, '2026-05-15', 15800, 'Замена масла и фильтров', 3500.00, 'labor'),
(1, '2026-06-10', 19000, 'Замена тормозных колодок', 4200.00, 'parts'),
(2, '2026-05-20', 5500, 'Плановое ТО', 2800.00, 'labor'),
(3, '2026-05-18', 10500, 'Замена ремня ГРМ', 8500.00, 'parts'),
(4, '2026-05-25', 30000, 'Замена аккумулятора', 5000.00, 'parts');

SELECT 
    c.brand,
    c.model,
    r.date,
    r.mileage,
    r.liters,
    r.cost,
    r.consumption
FROM refuels r
JOIN cars c ON r.car_id = c.id
WHERE c.brand = 'Toyota' AND c.model = 'Camry' AND r.consumption > 7
ORDER BY r.date DESC;

INSERT INTO refuels (car_id, date, mileage, liters, price_per_liter, cost, consumption)
VALUES (1, '2026-06-15', 22500, 43.00, 53.50, 2300.50, 7.80);

UPDATE cars 
SET current_mileage = 22500 
WHERE brand = 'Toyota' AND model = 'Camry';

DELETE FROM repairs 
WHERE category = 'other' AND YEAR(date) = 2026;

SELECT 
    c.brand,
    c.model,
    'Заправка' AS type,
    r.date,
    r.mileage,
    r.cost AS amount,
    r.consumption AS extra_info
FROM cars c
JOIN refuels r ON c.id = r.car_id
WHERE c.user_id = 1

UNION ALL

SELECT 
    c.brand,
    c.model,
    'Ремонт' AS type,
    r.date,
    r.mileage,
    r.cost AS amount,
    r.description AS extra_info
FROM cars c
JOIN repairs r ON c.id = r.car_id
WHERE c.user_id = 1

ORDER BY date DESC;

SELECT 
    c.brand,
    c.model,
    COALESCE(SUM(rf.cost), 0) AS total_fuel_cost,
    COALESCE(SUM(rp.cost), 0) AS total_repair_cost,
    COALESCE(SUM(rf.cost), 0) + COALESCE(SUM(rp.cost), 0) AS total_cost
FROM cars c
LEFT JOIN refuels rf ON c.id = rf.car_id
LEFT JOIN repairs rp ON c.id = rp.car_id
GROUP BY c.id, c.brand, c.model;

SELECT 
    c.brand,
    c.model,
    AVG(r.consumption) AS avg_consumption
FROM cars c
JOIN refuels r ON c.id = r.car_id
WHERE r.consumption IS NOT NULL
GROUP BY c.id, c.brand, c.model;