# HAMS System Analysis - Use Cases

## 3. Use Case Analysis

### 3.1 Primary Actors
- **Farmer:** Agricultural producer managing land, crops, and sales
- **Customer:** Consumer purchasing agricultural products
- **Admin:** System administrator managing users and system operations
- **Grama Sewa Officer:** Government official overseeing agricultural activities

### 3.2 Farmer Use Cases

#### UC-F01: Register as Farmer
**Actor:** Farmer
**Goal:** Create account to access farming management features
**Preconditions:** Farmer has valid NIC and operates in GSD 131
**Main Flow:**
1. Farmer navigates to registration page
2. System displays registration form
3. Farmer enters personal details (name, email, phone, NIC, address)
4. Farmer specifies farm size and location within GSD 131
5. System validates information
6. System creates farmer account
7. System sends confirmation notification

**Alternative Flows:**
- 3a. Invalid data entered → System shows validation errors
- 5a. Duplicate email → System requests different email

#### UC-F02: Manage Land Parcels
**Actor:** Farmer
**Goal:** Register and manage farm land information
**Preconditions:** Farmer is logged in
**Main Flow:**
1. Farmer accesses Land Management section
2. System displays current land parcels
3. Farmer clicks "Add New Land"
4. System displays land registration form
5. Farmer enters land details (name, size, type, location, soil type, GPS coordinates)
6. System validates and saves land information
7. System updates farmer's land portfolio

**Extensions:**
- Edit existing land parcel details
- View land utilization analytics
- Generate land reports

#### UC-F03: Track Crop Lifecycle
**Actor:** Farmer
**Goal:** Monitor crops from planting to harvest
**Preconditions:** Farmer has registered land parcels
**Main Flow:**
1. Farmer selects "Add New Crop"
2. System displays crop registration form
3. Farmer enters crop details (name, variety, land parcel, planting date, expected harvest)
4. System creates crop record
5. Farmer updates crop status periodically (health, growth stage, treatments)
6. System tracks crop progress and sends reminders
7. System generates yield predictions

**Alternative Flows:**
- Update crop health status
- Record pest/disease treatments
- Schedule irrigation and fertilization

#### UC-F04: Record Sales Transactions
**Actor:** Farmer
**Goal:** Track sales and revenue
**Preconditions:** Farmer has harvestable crops
**Main Flow:**
1. Farmer accesses Sales section
2. Farmer clicks "Record New Sale"
3. System displays sales form
4. Farmer enters sale details (product, quantity, price, customer, payment method)
5. System calculates total amount
6. System records transaction
7. System updates financial dashboard

#### UC-F05: Generate Farm Reports
**Actor:** Farmer
**Goal:** Analyze farm performance and make data-driven decisions
**Preconditions:** Farmer has recorded farm activities
**Main Flow:**
1. Farmer accesses Reports section
2. System displays report options (monthly, financial, crop analysis)
3. Farmer selects report type and date range
4. System generates comprehensive report
5. System displays charts and analytics
6. Farmer can export or print report

### 3.3 Customer Use Cases

#### UC-C01: Browse Marketplace
**Actor:** Customer
**Goal:** Find and purchase fresh agricultural products
**Preconditions:** Customer has system access
**Main Flow:**
1. Customer accesses marketplace
2. System displays available products from GSD 131 farmers
3. Customer applies filters (category, location, price, organic)
4. System shows filtered results
5. Customer views product details and farmer information
6. Customer adds desired items to cart

#### UC-C02: Place Order
**Actor:** Customer
**Goal:** Purchase products from farmers
**Preconditions:** Customer has items in cart
**Main Flow:**
1. Customer reviews cart contents
2. Customer proceeds to checkout
3. System displays order summary and delivery options
4. Customer enters delivery address and payment information
5. System processes payment
6. System creates order and notifies farmer
7. System sends order confirmation to customer

#### UC-C03: Track Order Status
**Actor:** Customer
**Goal:** Monitor order progress from placement to delivery
**Preconditions:** Customer has placed an order
**Main Flow:**
1. Customer accesses "My Orders" section
2. System displays order history with current status
3. Customer selects specific order
4. System shows detailed tracking information
5. System provides estimated delivery time
6. Customer receives notifications on status changes

#### UC-C04: Connect with Farmers
**Actor:** Customer
**Goal:** Establish direct relationship with local farmers
**Preconditions:** Customer is registered
**Main Flow:**
1. Customer browses farmer profiles
2. System displays farmer information (specialty, location, ratings, products)
3. Customer selects farmer to contact
4. System provides communication options (message, phone)
5. Customer sends inquiry or places custom order
6. System notifies farmer of customer interest

### 3.4 Admin Use Cases

#### UC-A01: Manage System Users
**Actor:** Admin
**Goal:** Oversee user accounts and system access
**Preconditions:** Admin is authenticated
**Main Flow:**
1. Admin accesses User Management dashboard
2. System displays all users (farmers, customers) in GSD 131
3. Admin can view user details, status, and activity
4. Admin can approve/reject new registrations
5. Admin can suspend or activate user accounts
6. System logs all administrative actions

#### UC-A02: Monitor System Performance
**Actor:** Admin
**Goal:** Ensure system operates efficiently
**Preconditions:** Admin has system access
**Main Flow:**
1. Admin accesses Analytics dashboard
2. System displays key performance metrics
3. Admin reviews user activity, sales data, system usage
4. System shows alerts for issues or anomalies
5. Admin can drill down into specific metrics
6. Admin generates system performance reports

#### UC-A03: Generate Administrative Reports
**Actor:** Admin
**Goal:** Create reports for stakeholders and decision-making
**Preconditions:** System has operational data
**Main Flow:**
1. Admin selects report type (user activity, sales summary, system usage)
2. Admin specifies parameters (date range, user segments, geographic area)
3. System compiles data and generates report
4. Admin reviews report for accuracy
5. System exports report in required format
6. Admin distributes report to stakeholders

### 3.5 System Integration Use Cases

#### UC-I01: Payment Processing
**Actor:** System
**Goal:** Process customer payments securely
**Preconditions:** Customer has initiated payment
**Main Flow:**
1. System receives payment request
2. System validates payment information
3. System connects to payment gateway
4. Payment gateway processes transaction
5. System receives payment confirmation
6. System updates order status
7. System notifies relevant parties

#### UC-I02: Notification Management
**Actor:** System
**Goal:** Keep users informed of important events
**Preconditions:** System event triggers notification
**Main Flow:**
1. System detects trigger event (new order, status change, reminder)
2. System determines relevant users to notify
3. System formats notification message
4. System sends notification via appropriate channel (email, SMS, in-app)
5. System logs notification delivery
6. System tracks user engagement with notifications

### 3.6 Use Case Relationships

#### Include Relationships
- All use cases include "User Authentication"
- Sales-related use cases include "Calculate Totals"
- Report generation includes "Data Validation"

#### Extend Relationships
- "Browse Marketplace" extends to "Save Favorites"
- "Manage Crops" extends to "Set Reminders"
- "View Reports" extends to "Export Data"

#### Generalization Relationships
- "Farmer Registration" and "Customer Registration" generalize "User Registration"
- Various report types generalize "Generate Report"
