-- =====================================================
--  HOMEMADE PICKLE STORE — MySQL Database Schema
--  Run this in MySQL before starting the backend
-- =====================================================

CREATE DATABASE IF NOT EXISTS pickle_store_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE pickle_store_db;

-- =====================================================
--  USERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100)  NOT NULL,
    email       VARCHAR(150)  NOT NULL UNIQUE,
    password    VARCHAR(255)  NOT NULL,
    phone       VARCHAR(15),
    address     TEXT,
    role        ENUM('USER','ADMIN') DEFAULT 'USER',
    is_active   BOOLEAN DEFAULT TRUE,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
) ENGINE=InnoDB;

-- =====================================================
--  PRODUCTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS products (
    id                   BIGINT AUTO_INCREMENT PRIMARY KEY,
    name                 VARCHAR(200) NOT NULL,
    description          TEXT,
    ingredients          TEXT,
    price                DECIMAL(10,2) NOT NULL,
    mrp_price            DECIMAL(10,2),
    weight               VARCHAR(50),
    stock_quantity       INT DEFAULT 0,
    category             ENUM('VEG','NON_VEG','SPICY','GIFT_PACK','ORGANIC','CITRUS'),
    image_url            TEXT,
    cloudinary_public_id VARCHAR(255),
    rating               DECIMAL(2,1) DEFAULT 0.0,
    review_count         INT DEFAULT 0,
    is_bestseller        BOOLEAN DEFAULT FALSE,
    is_active            BOOLEAN DEFAULT TRUE,
    created_at           DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at           DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_active (is_active),
    FULLTEXT INDEX ft_search (name, description)
) ENGINE=InnoDB;

-- =====================================================
--  ORDERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS orders (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_number        VARCHAR(50)   NOT NULL UNIQUE,
    user_id             BIGINT        NOT NULL,
    total_amount        DECIMAL(10,2) NOT NULL,
    discount_amount     DECIMAL(10,2) DEFAULT 0.00,
    delivery_charge     DECIMAL(10,2) DEFAULT 0.00,
    final_amount        DECIMAL(10,2) NOT NULL,
    status              ENUM('PENDING','CONFIRMED','PROCESSING','SHIPPED',
                             'OUT_FOR_DELIVERY','DELIVERED','CANCELLED','REFUNDED')
                        DEFAULT 'PENDING',
    payment_method      ENUM('UPI','CREDIT_CARD','DEBIT_CARD','NET_BANKING',
                             'CASH_ON_DELIVERY','RAZORPAY'),
    payment_status      ENUM('PENDING','PAID','FAILED','REFUNDED') DEFAULT 'PENDING',
    razorpay_order_id   VARCHAR(100),
    razorpay_payment_id VARCHAR(100),
    delivery_address    TEXT,
    coupon_code         VARCHAR(30),
    created_at          DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_status (status)
) ENGINE=InnoDB;

-- =====================================================
--  ORDER ITEMS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS order_items (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id    BIGINT        NOT NULL,
    product_id  BIGINT        NOT NULL,
    quantity    INT           NOT NULL,
    unit_price  DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id)   REFERENCES orders(id)   ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- =====================================================
--  CART TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS cart (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT NOT NULL,
    product_id  BIGINT NOT NULL,
    quantity    INT    NOT NULL DEFAULT 1,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE KEY uq_user_product (user_id, product_id)
) ENGINE=InnoDB;

-- =====================================================
--  REVIEWS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS reviews (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT NOT NULL,
    product_id  BIGINT NOT NULL,
    rating      TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment     TEXT,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================
--  SEED DATA — Admin user + Sample products
-- =====================================================

-- Admin user (password: Admin@123)
INSERT INTO users (name, email, password, phone, role) VALUES
('Admin', 'admin@pickleshop.com',
 '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGX6nK1wGpME7sS1vRd5eQQxIMK',
 '9999999999', 'ADMIN');

-- Sample products
INSERT INTO products (name, description, ingredients, price, mrp_price, weight,
                      stock_quantity, category, rating, review_count, is_bestseller) VALUES
('Avakaya Mango Pickle', 'Traditional Andhra-style raw mango pickle',
 'Raw Mango, Sesame Oil, Mustard, Red Chilli, Salt, Fenugreek',
 149.00, 199.00, '250g', 50, 'VEG', 4.9, 312, TRUE),

('Garlic Sesame Pickle', 'Aromatic garlic pickle in cold-pressed sesame oil',
 'Garlic, Sesame Oil, Red Chilli, Mustard, Salt',
 179.00, 229.00, '200g', 40, 'VEG', 4.8, 245, FALSE),

('Lemon Chilli Pickle', 'Tangy lemon with spicy green chillies',
 'Lemon, Green Chilli, Salt, Mustard Oil, Fenugreek',
 129.00, 169.00, '250g', 60, 'CITRUS', 4.7, 189, FALSE),

('Gongura Chicken Pickle', 'Spicy non-veg chicken pickle with gongura leaves',
 'Chicken, Gongura, Sesame Oil, Red Chilli, Ginger, Garlic',
 249.00, 299.00, '200g', 30, 'NON_VEG', 4.9, 421, TRUE),

('Fish Pickle Special', 'Coastal-style fish pickle with traditional spices',
 'Fish, Gingelly Oil, Red Chilli, Turmeric, Salt, Ginger',
 229.00, 279.00, '200g', 25, 'NON_VEG', 4.8, 356, FALSE),

('Green Chilli Thokku', 'Fiery green chilli pickle — extra spicy!',
 'Green Chilli, Sesame Oil, Mustard, Salt, Asafoetida',
 119.00, 149.00, '150g', 45, 'SPICY', 4.7, 178, FALSE),

('Festive Gift Pack', '4 assorted pickle jars — perfect gift',
 'Assorted: Mango, Garlic, Lemon, Gongura',
 449.00, 599.00, '4×150g', 20, 'GIFT_PACK', 5.0, 89, FALSE);

SELECT 'Database setup complete! 🥒' AS status;
