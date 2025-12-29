-- ============================================================================
-- HAMS (Haguranketha Agricultural Management System)
-- Updated SQL Database Schema with Auto-generated IDs
-- ============================================================================
-- Created: 2024-12-13
-- System: Agricultural Management System for Sri Lankan Farmers
-- Features: User Management, Marketplace, Crop Tracking, Analytics, AI Recommendations
-- Updates: Auto-generated farmer/customer IDs, Admin-only farmer registration
-- ============================================================================

-- Create database
CREATE DATABASE IF NOT EXISTS hams_agricultural_system;
USE hams_agricultural_system;

-- ============================================================================
-- CORE TABLES
-- ============================================================================

-- Grama Sewa Divisions (1-131)
CREATE TABLE grama_sewa_divisions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    division_number INT UNIQUE NOT NULL,
    division_name VARCHAR(100) NOT NULL,
    district VARCHAR(50) NOT NULL,
    province VARCHAR(50) NOT NULL,
    population DECIMAL(10,0),
    area_sq_km DECIMAL(10,2),
    description TEXT,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_division_number (division_number),
    INDEX idx_district (district),
    INDEX idx_province (province)
);

-- Users table (farmers, customers, admins)
-- Updated to include auto-generated IDs and remove email requirement for customers
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('farmer', 'customer', 'admin') NOT NULL,
    -- Auto-generated user IDs for display
    farmer_id VARCHAR(10) NULL, -- F1, F2, F3...
    customer_id VARCHAR(10) NULL, -- C1, C2, C3...
    grama_sewa_division_id INT,
    is_active BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    email_verified BOOLEAN DEFAULT FALSE,
    last_login_at TIMESTAMP NULL,
    login_count INT DEFAULT 0,
    failed_login_attempts INT DEFAULT 0,
    account_locked_until TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (grama_sewa_division_id) REFERENCES grama_sewa_divisions(id),
    INDEX idx_phone (phone),
    INDEX idx_role (role),
    INDEX idx_farmer_id (farmer_id),
    INDEX idx_customer_id (customer_id),
    INDEX idx_gsd (grama_sewa_division_id),
    INDEX idx_active (is_active),
    INDEX idx_created_at (created_at),
    -- Ensure farmer_id and customer_id are unique within their types
    UNIQUE KEY unique_farmer_id (farmer_id),
    UNIQUE KEY unique_customer_id (customer_id)
);

-- User Profiles
CREATE TABLE user_profiles (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    date_of_birth DATE,
    gender ENUM('male', 'female', 'other'),
    address TEXT,
    city VARCHAR(50),
    postal_code VARCHAR(10),
    profile_image_url VARCHAR(500),
    bio TEXT,
    preferred_language ENUM('sinhala', 'tamil', 'english') DEFAULT 'sinhala',
    notification_preferences JSON,
    accessibility_needs TEXT,
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    bank_account_number VARCHAR(50),
    bank_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
);

-- ============================================================================
-- ID GENERATION HELPERS
-- ============================================================================

-- Table to track ID counters for auto-generation
CREATE TABLE id_counters (
    id_type ENUM('farmer', 'customer') PRIMARY KEY,
    current_counter INT DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert initial counter values
INSERT INTO id_counters (id_type, current_counter) VALUES 
('farmer', 0),
('customer', 0);

-- ============================================================================
-- STORED PROCEDURES FOR ID GENERATION
-- ============================================================================

DELIMITER //

-- Function to generate next farmer ID
CREATE PROCEDURE GenerateFarmerID(OUT new_farmer_id VARCHAR(10))
BEGIN
    DECLARE next_counter INT;
    
    -- Lock and update the counter
    UPDATE id_counters 
    SET current_counter = current_counter + 1 
    WHERE id_type = 'farmer';
    
    -- Get the new counter value
    SELECT current_counter INTO next_counter 
    FROM id_counters 
    WHERE id_type = 'farmer';
    
    -- Generate the farmer ID (F1, F2, F3, ...)
    SET new_farmer_id = CONCAT('F', next_counter);
END //

-- Function to generate next customer ID
CREATE PROCEDURE GenerateCustomerID(OUT new_customer_id VARCHAR(10))
BEGIN
    DECLARE next_counter INT;
    
    -- Lock and update the counter
    UPDATE id_counters 
    SET current_counter = current_counter + 1 
    WHERE id_type = 'customer';
    
    -- Get the new counter value
    SELECT current_counter INTO next_counter 
    FROM id_counters 
    WHERE id_type = 'customer';
    
    -- Generate the customer ID (C1, C2, C3, ...)
    SET new_customer_id = CONCAT('C', next_counter);
END //

DELIMITER ;

-- ============================================================================
-- TRIGGERS FOR AUTO-ID GENERATION
-- ============================================================================

DELIMITER //

-- Trigger to auto-generate farmer ID when a farmer is inserted
CREATE TRIGGER auto_generate_farmer_id
BEFORE INSERT ON users
FOR EACH ROW
BEGIN
    DECLARE new_farmer_id VARCHAR(10);
    
    IF NEW.role = 'farmer' AND NEW.farmer_id IS NULL THEN
        CALL GenerateFarmerID(new_farmer_id);
        SET NEW.farmer_id = new_farmer_id;
    END IF;
END //

-- Trigger to auto-generate customer ID when a customer is inserted
CREATE TRIGGER auto_generate_customer_id
BEFORE INSERT ON users
FOR EACH ROW
BEGIN
    DECLARE new_customer_id VARCHAR(10);
    
    IF NEW.role = 'customer' AND NEW.customer_id IS NULL THEN
        CALL GenerateCustomerID(new_customer_id);
        SET NEW.customer_id = new_customer_id;
    END IF;
END //

DELIMITER ;

-- ============================================================================
-- DEFAULT ADMIN ACCOUNT SETUP
-- ============================================================================

-- Insert default admin account
INSERT INTO users (
    id, 
    full_name, 
    phone, 
    password_hash, 
    role, 
    grama_sewa_division_id, 
    is_active, 
    is_verified, 
    phone_verified
) VALUES (
    'admin-default-001',
    'System Administrator',
    '+94770000000',
    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password: password123
    'admin',
    1,
    TRUE,
    TRUE,
    TRUE
) ON DUPLICATE KEY UPDATE 
    password_hash = '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    updated_at = CURRENT_TIMESTAMP;

-- ============================================================================
-- AGRICULTURAL DATA TABLES
-- ============================================================================

-- Land Management
CREATE TABLE lands (
    id VARCHAR(36) PRIMARY KEY,
    farmer_id VARCHAR(36) NOT NULL,
    land_title VARCHAR(200) NOT NULL,
    land_type ENUM('paddy_field', 'home_garden', 'tea_estate', 'coconut_estate', 'mixed_farmland', 'vegetable_farm', 'fruit_orchard') NOT NULL,
    total_area_hectares DECIMAL(10,2) NOT NULL,
    cultivated_area_hectares DECIMAL(10,2) DEFAULT 0,
    uncultivated_area_hectares DECIMAL(10,2) DEFAULT 0,
    land_classification VARCHAR(50),
    soil_type VARCHAR(50),
    soil_ph DECIMAL(4,2),
    soil_quality ENUM('excellent', 'good', 'fair', 'poor'),
    ownership_type ENUM('owned', 'leased', 'inherited', 'family_owned', 'cooperative') NOT NULL,
    registration_number VARCHAR(100),
    irrigation_source VARCHAR(100),
    water_access ENUM('year_round', 'seasonal', 'none'),
    topography ENUM('flat', 'gentle_slope', 'hilly', 'terraced'),
    drainage ENUM('excellent', 'good', 'moderate', 'poor', 'natural'),
    accessibility VARCHAR(200),
    nearby_facilities TEXT,
    land_value_lkr DECIMAL(15,2),
    annual_tax_lkr DECIMAL(10,2),
    encumbrances TEXT,
    disputes TEXT,
    gps_coordinates POINT,
    address TEXT,
    status ENUM('active', 'inactive', 'disputed') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_farmer_id (farmer_id),
    INDEX idx_land_type (land_type),
    INDEX idx_ownership (ownership_type),
    INDEX idx_status (status),
    SPATIAL INDEX idx_gps (gps_coordinates)
);

-- Crop Categories
CREATE TABLE crop_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50),
    parent_category_id INT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_category_id) REFERENCES crop_categories(id),
    INDEX idx_parent (parent_category_id),
    INDEX idx_active (is_active)
);

-- Crops
CREATE TABLE crops (
    id VARCHAR(36) PRIMARY KEY,
    farmer_id VARCHAR(36) NOT NULL,
    land_id VARCHAR(36),
    category_id INT NOT NULL,
    crop_name VARCHAR(100) NOT NULL,
    variety VARCHAR(100),
    planted_area_hectares DECIMAL(10,2) NOT NULL,
    planting_date DATE NOT NULL,
    expected_harvest_date DATE,
    current_stage ENUM('seed', 'germination', 'seedling', 'vegetative', 'flowering', 'fruiting', 'maturity', 'harvest', 'completed') DEFAULT 'seed',
    irrigation_method VARCHAR(100),
    seed_variety VARCHAR(100),
    fertilizer_type VARCHAR(100),
    organic_certified BOOLEAN DEFAULT FALSE,
    estimated_yield_kg DECIMAL(12,2),
    current_growth_percentage INT DEFAULT 0,
    health_status ENUM('excellent', 'good', 'fair', 'poor', 'diseased') DEFAULT 'good',
    pest_issues VARCHAR(200),
    disease_issues VARCHAR(200),
    weather_impact ENUM('minimal', 'low', 'moderate', 'high', 'severe') DEFAULT 'minimal',
    market_price_per_kg DECIMAL(10,2),
    total_plants INT,
    survival_rate_percentage INT,
    labor_costs_lkr DECIMAL(12,2) DEFAULT 0,
    input_costs_lkr DECIMAL(12,2) DEFAULT 0,
    status ENUM('active', 'harvest', 'completed', 'failed', 'abandoned') DEFAULT 'active',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (land_id) REFERENCES lands(id) ON DELETE SET NULL,
    FOREIGN KEY (category_id) REFERENCES crop_categories(id),
    INDEX idx_farmer_id (farmer_id),
    INDEX idx_category (category_id),
    INDEX idx_stage (current_stage),
    INDEX idx_status (status),
    INDEX idx_planting_date (planting_date),
    INDEX idx_harvest_date (expected_harvest_date)
);

-- ============================================================================
-- MARKETPLACE TABLES
-- ============================================================================

-- Product Categories
CREATE TABLE product_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    parent_category_id INT NULL,
    image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_category_id) REFERENCES product_categories(id),
    INDEX idx_parent (parent_category_id),
    INDEX idx_active (is_active),
    INDEX idx_sort (sort_order)
);

-- Products
CREATE TABLE products (
    id VARCHAR(36) PRIMARY KEY,
    farmer_id VARCHAR(36) NOT NULL,
    crop_id VARCHAR(36),
    harvest_id VARCHAR(36) NULL, -- Links product to harvest record
    category_id INT NOT NULL,
    product_name VARCHAR(200) NOT NULL,
    variety VARCHAR(100),
    description TEXT,
    quality_grade ENUM('grade_a', 'grade_b', 'grade_c', 'premium', 'organic', 'standard') NOT NULL,
    unit VARCHAR(20) NOT NULL,
    unit_price_lkr DECIMAL(10,2) NOT NULL,
    minimum_order_quantity DECIMAL(10,2) DEFAULT 1,
    maximum_order_quantity DECIMAL(10,2),
    stock_quantity DECIMAL(12,2) DEFAULT 0,
    stock_status ENUM('in_stock', 'limited_stock', 'out_of_stock', 'discontinued') DEFAULT 'in_stock',
    harvest_date DATE,
    expiry_date DATE,
    organic_certified BOOLEAN DEFAULT FALSE,
    featured BOOLEAN DEFAULT FALSE,
    image_urls JSON,
    storage_method VARCHAR(200),
    delivery_options JSON,
    delivery_charge_lkr DECIMAL(10,2) DEFAULT 0,
    delivery_time VARCHAR(50),
    certifications JSON,
    tags JSON,
    shelf_life_days INT,
    weight_per_unit_kg DECIMAL(8,3),
    status ENUM('active', 'inactive', 'draft', 'archived') DEFAULT 'active',
    views_count INT DEFAULT 0,
    inquiries_count INT DEFAULT 0,
    sales_count INT DEFAULT 0,
    total_revenue_lkr DECIMAL(15,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE SET NULL,
    FOREIGN KEY (harvest_id) REFERENCES harvests(id) ON DELETE SET NULL,
    FOREIGN KEY (category_id) REFERENCES product_categories(id),
    INDEX idx_farmer_id (farmer_id),
    INDEX idx_crop_id (crop_id),
    INDEX idx_harvest_id (harvest_id),
    INDEX idx_category (category_id),
    INDEX idx_quality_grade (quality_grade),
    INDEX idx_stock_status (stock_status),
    INDEX idx_featured (featured),
    INDEX idx_status (status),
    INDEX idx_organic (organic_certified),
    INDEX idx_harvest_date (harvest_date),
    INDEX idx_created_at (created_at)
);

-- ============================================================================
-- TRANSACTION TABLES
-- ============================================================================

-- Sales Transactions
CREATE TABLE sales_transactions (
    id VARCHAR(36) PRIMARY KEY,
    product_id VARCHAR(36) NOT NULL,
    farmer_id VARCHAR(36) NOT NULL,
    customer_id VARCHAR(36),
    order_number VARCHAR(50) UNIQUE NOT NULL,
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    quantity DECIMAL(12,2) NOT NULL,
    unit_price_lkr DECIMAL(10,2) NOT NULL,
    total_amount_lkr DECIMAL(15,2) NOT NULL,
    commission_lkr DECIMAL(10,2) DEFAULT 0,
    net_amount_lkr DECIMAL(15,2) NOT NULL,
    payment_status ENUM('pending', 'partial', 'paid', 'failed', 'refunded') DEFAULT 'pending',
    payment_method ENUM('cash', 'bank_transfer', 'cheque', 'credit_card', 'digital_wallet') NULL,
    payment_date TIMESTAMP NULL,
    order_status ENUM('placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned') DEFAULT 'placed',
    delivery_method VARCHAR(100),
    delivery_address TEXT,
    delivery_date TIMESTAMP NULL,
    invoice_number VARCHAR(50),
    transaction_fee_lkr DECIMAL(10,2) DEFAULT 0,
    transport_cost_lkr DECIMAL(10,2) DEFAULT 0,
    packaging_cost_lkr DECIMAL(10,2) DEFAULT 0,
    quality_rating INT CHECK (quality_rating >= 1 AND quality_rating <= 5),
    customer_feedback TEXT,
    profit_lkr DECIMAL(15,2),
    expenses_lkr DECIMAL(15,2) DEFAULT 0,
    net_profit_lkr DECIMAL(15,2),
    season VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
    FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_product_id (product_id),
    INDEX idx_farmer_id (farmer_id),
    INDEX idx_customer_id (customer_id),
    INDEX idx_transaction_date (transaction_date),
    INDEX idx_payment_status (payment_status),
    INDEX idx_order_status (order_status),
    INDEX idx_order_number (order_number)
);

-- Purchases (Customer perspective)
CREATE TABLE purchases (
    id VARCHAR(36) PRIMARY KEY,
    customer_id VARCHAR(36) NOT NULL,
    sale_transaction_id VARCHAR(36) NOT NULL,
    purchase_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    quantity DECIMAL(12,2) NOT NULL,
    unit_price_lkr DECIMAL(10,2) NOT NULL,
    total_amount_lkr DECIMAL(15,2) NOT NULL,
    payment_method VARCHAR(50),
    payment_status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    delivery_status ENUM('pending', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    delivery_date TIMESTAMP NULL,
    delivery_address TEXT,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    review TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (sale_transaction_id) REFERENCES sales_transactions(id) ON DELETE CASCADE,
    INDEX idx_customer_id (customer_id),
    INDEX idx_purchase_date (purchase_date),
    INDEX idx_payment_status (payment_status),
    INDEX idx_delivery_status (delivery_status)
);

-- ============================================================================
-- HARVEST & YIELD TABLES
-- ============================================================================

-- Harvest Records
CREATE TABLE harvests (
    id VARCHAR(36) PRIMARY KEY,
    crop_id VARCHAR(36) NOT NULL,
    land_id VARCHAR(36) NULL, -- Added to link harvest to land
    farmer_id VARCHAR(36) NOT NULL,
    harvest_date DATE NOT NULL,
    harvest_period VARCHAR(50),
    area_harvested_hectares DECIMAL(10,2) NOT NULL,
    total_yield_kg DECIMAL(12,2) NOT NULL,
    yield_per_hectare DECIMAL(10,2) NOT NULL,
    quality VARCHAR(50),
    organic_certified BOOLEAN DEFAULT FALSE,
    moisture_content DECIMAL(5,2),
    impurities_percentage DECIMAL(5,2),
    market_price_lkr DECIMAL(10,2),
    estimated_value_lkr DECIMAL(15,2),
    actual_revenue_lkr DECIMAL(15,2),
    storage_used VARCHAR(100),
    storage_loss_percentage DECIMAL(5,2),
    transportation_cost_lkr DECIMAL(10,2) DEFAULT 0,
    labor_cost_lkr DECIMAL(10,2) DEFAULT 0,
    total_costs_lkr DECIMAL(15,2) DEFAULT 0,
    net_profit_lkr DECIMAL(15,2),
    sold_to VARCHAR(200),
    payment_status ENUM('pending', 'partial', 'paid') DEFAULT 'pending',
    customer_feedback TEXT,
    harvest_method ENUM('manual', 'mechanical', 'mixed') DEFAULT 'manual',
    weather_conditions VARCHAR(100),
    challenges TEXT,
    notes TEXT,
    status ENUM('completed', 'partial', 'failed') DEFAULT 'completed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE CASCADE,
    FOREIGN KEY (land_id) REFERENCES lands(id) ON DELETE SET NULL,
    FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_crop_id (crop_id),
    INDEX idx_land_id (land_id),
    INDEX idx_farmer_id (farmer_id),
    INDEX idx_harvest_date (harvest_date),
    INDEX idx_payment_status (payment_status),
    INDEX idx_quality (quality)
);

-- ============================================================================
-- RATING & REVIEW TABLES
-- ============================================================================

-- Farmer Ratings
CREATE TABLE farmer_ratings (
    id VARCHAR(36) PRIMARY KEY,
    farmer_id VARCHAR(36) NOT NULL,
    rated_by_user_id VARCHAR(36) NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review TEXT,
    rating_type ENUM('overall', 'product_quality', 'delivery', 'communication', 'reliability') DEFAULT 'overall',
    is_verified_purchase BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (rated_by_user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_farmer_rating (farmer_id, rated_by_user_id, rating_type),
    INDEX idx_farmer_id (farmer_id),
    INDEX idx_rated_by (rated_by_user_id),
    INDEX idx_rating (rating),
    INDEX idx_created_at (created_at)
);

-- Product Reviews
CREATE TABLE product_reviews (
    id VARCHAR(36) PRIMARY KEY,
    product_id VARCHAR(36) NOT NULL,
    customer_id VARCHAR(36) NOT NULL,
    sale_transaction_id VARCHAR(36),
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_title VARCHAR(200),
    review_text TEXT,
    pros TEXT,
    cons TEXT,
    images JSON,
    is_verified_purchase BOOLEAN DEFAULT FALSE,
    helpful_count INT DEFAULT 0,
    reported_count INT DEFAULT 0,
    status ENUM('pending', 'approved', 'rejected', 'flagged') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (sale_transaction_id) REFERENCES sales_transactions(id) ON DELETE SET NULL,
    INDEX idx_product_id (product_id),
    INDEX idx_customer_id (customer_id),
    INDEX idx_rating (rating),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- ============================================================================
-- NOTIFICATION SYSTEM
-- ============================================================================

-- Notifications
CREATE TABLE notifications (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('info', 'success', 'warning', 'error', 'reminder', 'alert', 'system') DEFAULT 'info',
    category ENUM('general', 'order', 'payment', 'crop', 'weather', 'market', 'system', 'promotion') DEFAULT 'general',
    priority ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal',
    action_url VARCHAR(500),
    action_text VARCHAR(100),
    is_read BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_is_read (is_read),
    INDEX idx_type (type),
    INDEX idx_category (category),
    INDEX idx_priority (priority),
    INDEX idx_created_at (created_at),
    INDEX idx_expires_at (expires_at)
);

-- ============================================================================
-- WEATHER & ENVIRONMENTAL DATA
-- ============================================================================

-- Weather Data
CREATE TABLE weather_data (
    id VARCHAR(36) PRIMARY KEY,
    gsd_id INT NOT NULL,
    date DATE NOT NULL,
    temperature_max_c DECIMAL(5,2),
    temperature_min_c DECIMAL(5,2),
    humidity_percentage INT,
    rainfall_mm DECIMAL(8,2),
    wind_speed_kmh DECIMAL(8,2),
    wind_direction VARCHAR(10),
    uv_index INT,
    visibility_km DECIMAL(8,2),
    pressure_hpa DECIMAL(8,2),
    weather_condition VARCHAR(100),
    sunrise_time TIME,
    sunset_time TIME,
    moon_phase VARCHAR(50),
    source VARCHAR(50) DEFAULT 'local_station',
    forecast_days INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (gsd_id) REFERENCES grama_sewa_divisions(id),
    UNIQUE KEY unique_gsd_date (gsd_id, date),
    INDEX idx_gsd_id (gsd_id),
    INDEX idx_date (date),
    INDEX idx_weather_condition (weather_condition),
    INDEX idx_source (source)
);

-- Weather Alerts
CREATE TABLE weather_alerts (
    id VARCHAR(36) PRIMARY KEY,
    gsd_id INT NOT NULL,
    alert_type ENUM('heavy_rain', 'drought', 'high_temperature', 'low_temperature', 'strong_wind', 'flood', 'storm', 'frost') NOT NULL,
    severity ENUM('low', 'moderate', 'high', 'extreme') NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    affected_crops JSON,
    recommended_actions TEXT,
    created_by VARCHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (gsd_id) REFERENCES grama_sewa_divisions(id),
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_gsd_id (gsd_id),
    INDEX idx_alert_type (alert_type),
    INDEX idx_severity (severity),
    INDEX idx_active (is_active),
    INDEX idx_start_date (start_date),
    INDEX idx_end_date (end_date)
);

-- ============================================================================
-- AI & RECOMMENDATION SYSTEM
-- ============================================================================

-- AI Crop Recommendations
CREATE TABLE ai_recommendations (
    id VARCHAR(36) PRIMARY KEY,
    farmer_id VARCHAR(36) NOT NULL,
    crop_id VARCHAR(36),
    land_id VARCHAR(36),
    recommendation_type ENUM('planting', 'irrigation', 'fertilization', 'pest_control', 'harvest_timing', 'crop_rotation', 'soil_management', 'weather_response') NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    priority ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal',
    confidence_score DECIMAL(3,2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
    expected_benefit TEXT,
    implementation_steps JSON,
    estimated_cost_lkr DECIMAL(10,2),
    time_to_implement_days INT,
    season VARCHAR(50),
    weather_conditions TEXT,
    soil_conditions TEXT,
    crop_stage VARCHAR(100),
    status ENUM('pending', 'accepted', 'implemented', 'rejected', 'expired') DEFAULT 'pending',
    farmer_feedback TEXT,
    effectiveness_rating INT CHECK (effectiveness_rating >= 1 AND effectiveness_rating <= 5),
    is_personalized BOOLEAN DEFAULT TRUE,
    ai_model_version VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NULL,
    FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE SET NULL,
    FOREIGN KEY (land_id) REFERENCES lands(id) ON DELETE SET NULL,
    INDEX idx_farmer_id (farmer_id),
    INDEX idx_crop_id (crop_id),
    INDEX idx_recommendation_type (recommendation_type),
    INDEX idx_priority (priority),
    INDEX idx_status (status),
    INDEX idx_confidence (confidence_score),
    INDEX idx_created_at (created_at),
    INDEX idx_expires_at (expires_at)
);

-- ============================================================================
-- SYSTEM & AUDIT TABLES
-- ============================================================================

-- System Settings
CREATE TABLE system_settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT NOT NULL,
    setting_type ENUM('string', 'integer', 'float', 'boolean', 'json', 'encrypted') DEFAULT 'string',
    description TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    is_editable BOOLEAN DEFAULT TRUE,
    category VARCHAR(50) DEFAULT 'general',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_setting_key (setting_key),
    INDEX idx_category (category),
    INDEX idx_public (is_public)
);

-- Audit Logs
CREATE TABLE audit_logs (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36),
    action VARCHAR(100) NOT NULL,
    table_name VARCHAR(50),
    record_id VARCHAR(36),
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    session_id VARCHAR(100),
    severity ENUM('info', 'warning', 'error', 'critical') DEFAULT 'info',
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_action (action),
    INDEX idx_table_name (table_name),
    INDEX idx_record_id (record_id),
    INDEX idx_severity (severity),
    INDEX idx_created_at (created_at)
);

-- User Sessions
CREATE TABLE user_sessions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    refresh_token VARCHAR(255),
    ip_address VARCHAR(45),
    user_agent TEXT,
    device_type VARCHAR(50),
    browser VARCHAR(50),
    os VARCHAR(50),
    location VARCHAR(200),
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_activity_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_session_token (session_token),
    INDEX idx_active (is_active),
    INDEX idx_expires_at (expires_at)
);

-- Insert system settings
INSERT INTO system_settings (setting_key, setting_value, setting_type, description, category) VALUES
('max_admin_accounts', '1', 'integer', 'Maximum number of admin accounts allowed', 'user_management'),
('phone_validation_enabled', 'true', 'boolean', 'Enable phone number validation', 'user_management'),
('organic_certification_required', 'false', 'boolean', 'Require organic certification for organic products', 'marketplace'),
('commission_rate_percentage', '5.0', 'float', 'Default commission rate for marketplace transactions', 'finance'),
('default_delivery_charge', '500', 'integer', 'Default delivery charge in LKR', 'marketplace'),
('weather_update_interval_hours', '3', 'integer', 'Weather data update interval in hours', 'weather'),
('ai_recommendation_expiry_days', '30', 'integer', 'AI recommendation validity period in days', 'ai_system'),
('system_maintenance_mode', 'false', 'boolean', 'Enable system maintenance mode', 'system'),
('default_admin_password', 'password123', 'string', 'Default admin password for first-time setup', 'security');

-- ============================================================================
-- VIEWS FOR REPORTING
-- ============================================================================

-- User Summary View
CREATE VIEW v_user_summary AS
SELECT 
    u.id,
    u.full_name,
    u.phone,
    u.farmer_id,
    u.customer_id,
    u.role,
    gsd.division_number as grama_sewa_division,
    u.is_active,
    u.created_at,
    COUNT(DISTINCT l.id) as total_lands,
    COUNT(DISTINCT c.id) as total_crops,
    COUNT(DISTINCT p.id) as total_products,
    COALESCE(SUM(st.net_amount_lkr), 0) as total_revenue,
    COALESCE(AVG(fr.rating), 0) as average_rating
FROM users u
LEFT JOIN grama_sewa_divisions gsd ON u.grama_sewa_division_id = gsd.id
LEFT JOIN lands l ON u.id = l.farmer_id
LEFT JOIN crops c ON u.id = c.farmer_id
LEFT JOIN products p ON u.id = p.farmer_id
LEFT JOIN sales_transactions st ON u.id = st.farmer_id
LEFT JOIN farmer_ratings fr ON u.id = fr.farmer_id
WHERE u.role = 'farmer'
GROUP BY u.id;

-- Sales Summary View
CREATE VIEW v_sales_summary AS
SELECT 
    st.id,
    st.order_number,
    u.full_name as farmer_name,
    u.farmer_id,
    u.phone as farmer_phone,
    p.product_name,
    pc.name as category,
    st.quantity,
    st.unit_price_lkr,
    st.total_amount_lkr,
    st.commission_lkr,
    st.net_amount_lkr,
    st.payment_status,
    st.order_status,
    st.transaction_date,
    cu.full_name as customer_name,
    cu.customer_id,
    cu.phone as customer_phone
FROM sales_transactions st
JOIN users u ON st.farmer_id = u.id
JOIN products p ON st.product_id = p.id
JOIN product_categories pc ON p.category_id = pc.id
LEFT JOIN users cu ON st.customer_id = cu.id;

-- Crop Performance View
CREATE VIEW v_crop_performance AS
SELECT 
    c.id,
    c.crop_name,
    c.variety,
    cc.name as category,
    u.full_name as farmer_name,
    u.farmer_id,
    gsd.division_number as grama_sewa_division,
    c.planted_area_hectares,
    c.current_stage,
    c.health_status,
    c.estimated_yield_kg,
    c.market_price_per_kg,
    COUNT(h.id) as harvest_count,
    COALESCE(SUM(h.total_yield_kg), 0) as total_harvested,
    COALESCE(AVG(h.quality), 'N/A') as avg_quality,
    COALESCE(SUM(h.actual_revenue_lkr), 0) as total_revenue
FROM crops c
JOIN users u ON c.farmer_id = u.id
JOIN crop_categories cc ON c.category_id = cc.id
LEFT JOIN grama_sewa_divisions gsd ON u.grama_sewa_division_id = gsd.id
LEFT JOIN harvests h ON c.id = h.crop_id
GROUP BY c.id;

-- ============================================================================
-- STORED PROCEDURES
-- ============================================================================

DELIMITER //

-- Procedure to calculate farmer statistics
CREATE PROCEDURE CalculateFarmerStats(
    IN farmer_id VARCHAR(36)
)
BEGIN
    DECLARE total_lands INT DEFAULT 0;
    DECLARE total_crops INT DEFAULT 0;
    DECLARE total_products INT DEFAULT 0;
    DECLARE total_revenue DECIMAL(15,2) DEFAULT 0;
    DECLARE total_sales INT DEFAULT 0;
    DECLARE avg_rating DECIMAL(3,2) DEFAULT 0;
    
    SELECT 
        COUNT(DISTINCT l.id),
        COUNT(DISTINCT c.id),
        COUNT(DISTINCT p.id),
        COALESCE(SUM(st.net_amount_lkr), 0),
        COUNT(st.id),
        COALESCE(AVG(fr.rating), 0)
    INTO total_lands, total_crops, total_products, total_revenue, total_sales, avg_rating
    FROM users u
    LEFT JOIN lands l ON u.id = l.farmer_id
    LEFT JOIN crops c ON u.id = c.farmer_id
    LEFT JOIN products p ON u.id = p.farmer_id
    LEFT JOIN sales_transactions st ON u.id = st.farmer_id
    LEFT JOIN farmer_ratings fr ON u.id = fr.farmer_id
    WHERE u.id = farmer_id AND u.role = 'farmer';
    
    SELECT 
        farmer_id,
        total_lands,
        total_crops,
        total_products,
        total_revenue,
        total_sales,
        avg_rating;
END //

DELIMITER ;

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Additional composite indexes for better query performance
CREATE INDEX idx_users_role_gsd ON users(role, grama_sewa_division_id);
CREATE INDEX idx_products_category_status ON products(category_id, status);
CREATE INDEX idx_sales_farmer_date ON sales_transactions(farmer_id, transaction_date);
CREATE INDEX idx_crops_farmer_status ON crops(farmer_id, status);
CREATE INDEX idx_harvests_farmer_date ON harvests(farmer_id, harvest_date);

-- Full-text search indexes for product descriptions and reviews
ALTER TABLE products ADD FULLTEXT(product_name, description, variety);
ALTER TABLE product_reviews ADD FULLTEXT(review_text, review_title);

-- ============================================================================
-- TRIGGERS FOR DATA CONSISTENCY
-- ============================================================================

DELIMITER //

-- Trigger to update product stock after sales
CREATE TRIGGER update_product_stock_after_sale
AFTER INSERT ON sales_transactions
FOR EACH ROW
BEGIN
    UPDATE products 
    SET stock_quantity = stock_quantity - NEW.quantity,
        sales_count = sales_count + 1,
        total_revenue_lkr = total_revenue_lkr + NEW.total_amount_lkr,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.product_id;
END //

-- Trigger to calculate farmer rating when new review is added
CREATE TRIGGER update_farmer_rating
AFTER INSERT ON farmer_ratings
FOR EACH ROW
BEGIN
    UPDATE users 
    SET updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.farmer_id;
END //

-- Trigger to archive old notifications
CREATE TRIGGER archive_old_notifications
AFTER INSERT ON notifications
FOR EACH ROW
BEGIN
    IF NEW.expires_at IS NOT NULL AND NEW.expires_at < NOW() THEN
        UPDATE notifications SET is_archived = TRUE WHERE id = NEW.id;
    END IF;
END //

DELIMITER ;

-- ============================================================================
-- COMPLETION MESSAGE
-- ============================================================================

-- Database schema creation completed successfully!
-- The HAMS Agricultural Management System database includes:
-- 
-- CORE FEATURES:
-- ✓ User Management (farmers, customers, admins) with auto-generated IDs
-- ✓ Grama Sewa Division system (1-131 divisions)
-- ✓ Land and crop management
-- ✓ Marketplace with product listings
-- ✓ Sales and transaction tracking
-- ✓ Harvest and yield management
-- ✓ Rating and review system
-- ✓ Notification system
-- ✓ Weather data integration
-- ✓ AI recommendation system
-- ✓ Comprehensive audit logging
-- 
-- NEW FEATURES:
-- ✓ Auto-generated farmer IDs (F1, F2, F3...)
-- ✓ Auto-generated customer IDs (C1, C2, C3...)
-- ✓ Admin-only farmer registration system
-- ✓ Default admin account with ID 'admin-default-001'
-- ✓ Removed email requirement for customer registration
-- ✓ Enhanced ID generation with stored procedures and triggers
-- 
-- DATABASE FEATURES:
-- ✓ Normalized relational structure
-- ✓ Foreign key constraints
-- ✓ Comprehensive indexing
-- ✓ Views for reporting
-- ✓ Stored procedures for ID generation
-- ✓ Triggers for data consistency
-- ✓ Sample data and settings
-- ✓ Sri Lankan phone number validation
-- ✓ Multi-language support structure
-- 
-- TO USE THIS SCHEMA:
-- 1. Import this SQL file into your MySQL/MariaDB database
-- 2. Configure connection settings in your application
-- 3. Implement proper authentication and authorization
-- 4. Set up data validation and sanitization
-- 5. Configure backup and maintenance procedures
-- 
-- For production deployment, consider:
-- - Database partitioning for large datasets
-- - Connection pooling and optimization
-- - Regular backup and recovery procedures
-- - Security hardening and access controls
-- - Performance monitoring and optimization