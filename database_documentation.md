# HAMS Database Documentation

## Overview
This documentation provides detailed information about the HAMS (Haguranketha Agricultural Management System) database schema, designed specifically for Sri Lankan farmers and agricultural stakeholders.

## Database Features

### 🏗️ Architecture
- **Relational Database**: MySQL/MariaDB compatible
- **Normalized Design**: 3rd Normal Form with proper relationships
- **Scalable Structure**: Supports thousands of users and transactions
- **Audit Trail**: Complete logging of all system activities

### 🔐 Security Features
- Password hashing with bcrypt
- User session management
- Audit logging for compliance
- Data validation and constraints
- Foreign key relationships

## Core Tables

### User Management
| Table | Purpose | Key Features |
|-------|---------|--------------|
| `users` | User accounts | Role-based access (farmer/customer/admin) |
| `user_profiles` | Extended profile data | Multi-language support, contact info |
| `user_sessions` | Session management | JWT-like token management |
| `grama_sewa_divisions` | Sri Lankan GSD data | 1-131 divisions |

### Agricultural Data
| Table | Purpose | Key Features |
|-------|---------|--------------|
| `lands` | Land registration | GPS coordinates, soil data, ownership |
| `crops` | Crop tracking | Growth stages, health monitoring |
| `crop_categories` | Crop classification | Hierarchical categories |
| `harvests` | Harvest records | Yield tracking, quality assessment |

### Marketplace
| Table | Purpose | Key Features |
|-------|---------|--------------|
| `products` | Product listings | Stock management, pricing, images |
| `product_categories` | Product classification | E-commerce categories |
| `sales_transactions` | Sales records | Commission tracking, payments |
| `purchases` | Customer purchases | Order history, ratings |

### System Features
| Table | Purpose | Key Features |
|-------|---------|--------------|
| `notifications` | System messaging | Multi-type notifications |
| `weather_data` | Weather integration | GSD-specific weather |
| `ai_recommendations` | AI suggestions | Personalized farming advice |
| `audit_logs` | System logging | Complete activity tracking |

## Key Features Implementation

### 1. Sri Lankan Phone Number Validation
```sql
-- Phone format: +94771234567 or 0771234567
CREATE TABLE users (
    phone VARCHAR(20) UNIQUE NOT NULL,
    -- Additional validation in application layer
);
```

### 2. Grama Sewa Division System
```sql
-- 131 divisions with hierarchical structure
CREATE TABLE grama_sewa_divisions (
    division_number INT UNIQUE NOT NULL, -- 1-131
    division_name VARCHAR(100) NOT NULL,
    district VARCHAR(50) NOT NULL,
    province VARCHAR(50) NOT NULL
);
```

### 3. Multi-language Support
```sql
-- Supported languages: Sinhala, Tamil, English
CREATE TABLE user_profiles (
    preferred_language ENUM('sinhala', 'tamil', 'english') DEFAULT 'sinhala'
);
```

### 4. Organic Certification
```sql
-- Track organic certification across products
CREATE TABLE products (
    organic_certified BOOLEAN DEFAULT FALSE,
    certifications JSON -- Array of certification documents
);
```

### 5. Rating System
```sql
-- Comprehensive rating system
CREATE TABLE farmer_ratings (
    rating_type ENUM('overall', 'product_quality', 'delivery', 'communication', 'reliability'),
    rating INT CHECK (rating >= 1 AND rating <= 5)
);
```

## Views for Reporting

### User Summary View
```sql
CREATE VIEW v_user_summary AS
SELECT 
    u.id, u.full_name, u.phone, u.role,
    gsd.division_number as grama_sewa_division,
    COUNT(DISTINCT l.id) as total_lands,
    COUNT(DISTINCT c.id) as total_crops,
    COUNT(DISTINCT p.id) as total_products,
    COALESCE(SUM(st.net_amount_lkr), 0) as total_revenue,
    COALESCE(AVG(fr.rating), 0) as average_rating
FROM users u
-- ... joins and conditions
```

### Sales Summary View
```sql
CREATE VIEW v_sales_summary AS
SELECT 
    st.order_number, u.full_name as farmer_name,
    p.product_name, st.quantity, st.total_amount_lkr,
    st.payment_status, st.transaction_date
FROM sales_transactions st
-- ... complex join for comprehensive sales data
```

### Crop Performance View
```sql
CREATE VIEW v_crop_performance AS
SELECT 
    c.crop_name, c.variety, cc.name as category,
    u.full_name as farmer_name,
    c.planted_area_hectares, c.health_status,
    COUNT(h.id) as harvest_count,
    COALESCE(SUM(h.total_yield_kg), 0) as total_harvested
FROM crops c
-- ... performance metrics calculation
```

## Stored Procedures

### Farmer Statistics Calculation
```sql
CREATE PROCEDURE CalculateFarmerStats(IN farmer_id VARCHAR(36))
-- Returns comprehensive farmer statistics
-- - Total lands, crops, products
-- - Revenue, sales count
-- - Average rating
```

## Performance Optimizations

### Indexing Strategy
```sql
-- Composite indexes for common queries
CREATE INDEX idx_users_role_gsd ON users(role, grama_sewa_division_id);
CREATE INDEX idx_products_category_status ON products(category_id, status);
CREATE INDEX idx_sales_farmer_date ON sales_transactions(farmer_id, transaction_date);

-- Full-text search for products and reviews
ALTER TABLE products ADD FULLTEXT(product_name, description, variety);
ALTER TABLE product_reviews ADD FULLTEXT(review_text, review_title);

-- Spatial indexing for GPS data
CREATE SPATIAL INDEX idx_gps ON lands(gps_coordinates);
```

### Triggers for Data Consistency
```sql
-- Auto-update product stock after sales
CREATE TRIGGER update_product_stock_after_sale
AFTER INSERT ON sales_transactions
FOR EACH ROW
BEGIN
    UPDATE products 
    SET stock_quantity = stock_quantity - NEW.quantity,
        sales_count = sales_count + 1
    WHERE id = NEW.product_id;
END;
```

## Data Types and Standards

### Currency Handling
- All monetary values in Sri Lankan Rupees (LKR)
- Decimal precision for accurate financial calculations
- Commission and net amount tracking

### Date/Time Standards
- ISO 8601 format for timestamps
- Sri Lankan timezone considerations
- Harvest timing precision

### Measurement Units
- Area in hectares
- Weight in kilograms
- Temperature in Celsius
- Currency in LKR

## Sample Data

### System Settings
```sql
INSERT INTO system_settings VALUES
('max_admin_accounts', '3', 'integer', 'Maximum admin accounts'),
('phone_validation_enabled', 'true', 'boolean', 'Enable phone validation'),
('commission_rate_percentage', '5.0', 'float', 'Default commission rate'),
('weather_update_interval_hours', '3', 'integer', 'Weather update frequency');
```

### Grama Sewa Divisions
```sql
INSERT INTO grama_sewa_divisions (division_number, division_name, district, province) VALUES
(45, 'Haguranketha West', 'Kandy', 'Central Province'),
(67, 'Haguranketha East', 'Matale', 'Central Province'),
(89, 'Highland Division', 'Nuwara Eliya', 'Central Province'),
(23, 'Coconut Grove', 'Kegalle', 'Sabaragamuwa Province');
```

## Integration Guidelines

### API Integration
- Use UUID primary keys for API compatibility
- JSON fields for flexible data structures
- Consistent timestamp formats

### Security Considerations
- Password hashing with bcrypt
- Session token management
- Audit logging for all actions
- Role-based access control

### Backup Strategy
- Daily automated backups
- Point-in-time recovery capability
- Cross-region backup storage
- Data retention policies

## Maintenance Procedures

### Regular Maintenance
- Index rebuilding and optimization
- Statistics updates for query optimization
- Archive old audit logs
- Cleanup expired sessions and notifications

### Performance Monitoring
- Query execution time monitoring
- Index usage analysis
- Table size monitoring
- Connection pool optimization

## Migration Guidelines

### Version Control
- All schema changes tracked in version control
- Migration scripts for updates
- Backward compatibility considerations
- Data migration procedures

### Testing Strategy
- Unit tests for stored procedures
- Integration tests for triggers
- Performance testing with production data volumes
- Security testing for data access patterns

## Error Handling

### Constraint Violations
- Foreign key constraint handling
- Unique constraint violations
- Check constraint validation
- Data type conversion errors

### Transaction Management
- Proper transaction boundaries
- Rollback procedures for failures
- Deadlock detection and handling
- Connection management best practices

This documentation serves as a comprehensive guide for developers, database administrators, and system integrators working with the HAMS Agricultural Management System database.