# HAMS System Architecture Documentation

## 4.1 System Architecture Overview

This document provides comprehensive descriptive overviews of the HAMS (Haguranketha Agricultural Management System) architecture, covering the frontend, backend, database, and API layer components.

---

## 4.1.1 Frontend Architecture

### Overview

The HAMS frontend is a modern web application built using Next.js 14 with React, designed to provide an optimal user experience for farmers, customers, and administrators in the Haguranketha agricultural region. The frontend implements a component-based architecture that separates concerns and enables code reusability across different sections of the application. The architecture leverages server-side rendering for improved performance and SEO, while also supporting interactive client-side features for dynamic user interactions.

The frontend follows a mobile-first design philosophy, ensuring that farmers can access the system from various devices including basic smartphones commonly used in rural areas of Sri Lanka. The design language is clean and intuitive, with clear visual hierarchies that guide users through complex agricultural data management workflows without requiring extensive technical knowledge.

### Technology Foundation

The frontend technology stack centers around Next.js 14 as the primary framework, which provides server-side rendering capabilities, automatic code splitting, and a file-based routing system. React 18+ serves as the UI library, enabling the creation of reusable components that manage their own state and presentation logic. Tailwind CSS handles the styling needs through a utility-first approach, allowing rapid prototyping and easy customization of the user interface without maintaining large separate stylesheet files.

TypeScript provides type safety throughout the frontend codebase, catching potential errors during development and improving code maintainability. The state management approach combines React Context for global application state with custom hooks for component-specific state, avoiding the complexity of external state management libraries while still providing the necessary functionality. Vercel Analytics integration enables monitoring of application performance and user behavior patterns.

### Application Structure

The application follows the Next.js App Router convention, organizing routes in a directory structure that mirrors the URL paths. The root layout file establishes the global structure including font optimization using Geist Sans and Geist Mono fonts, global style imports, and analytics tracking. Each major section of the application has its own route directory containing page components, layout components, and associated files.

The page components serve as the entry points for each route and can be either server components or client components depending on their functionality. Server components handle data fetching directly on the server, reducing client-side JavaScript and improving initial page load times. Client components manage user interactions, form submissions, and dynamic updates without requiring full page reloads.

### Component Organization

The component library is organized into logical categories based on functionality. Base UI components from the shadcn/ui library provide fundamental elements like buttons, inputs, dialogs, cards, and form elements that are used throughout the application. These components are designed to be accessible, customizable, and consistent with modern design standards.

Feature-specific components handle domain logic for different areas of the application. Analytics components display charts and data visualizations that help farmers understand their crop performance and sales trends. Marketplace components manage product listings, shopping carts, and payment processing interfaces. Notification components handle system alerts, reminders, and updates for users. AI recommendation components display intelligent crop suggestions based on weather data, soil conditions, and historical performance.

The component composition pattern allows complex interfaces to be built by combining simpler components. For example, a dashboard page might compose a layout component with sidebar navigation, a main content area containing analytics and activity components, and a notification dropdown for updates. This approach promotes code reusability and makes the application easier to maintain and extend.

### Responsive Design Implementation

The frontend implements a comprehensive responsive design strategy that adapts the user interface to different screen sizes. Mobile devices receive a single-column layout with stacked elements and touch-friendly interactive areas. Tablet devices introduce sidebar collapse behavior and grid adjustments for better space utilization. Laptop and desktop displays show full navigation with multi-column content grids that maximize information density.

The responsive implementation uses Tailwind CSS breakpoints systematically throughout the design system. Each component is tested across multiple device sizes to ensure consistent functionality and visual appeal. Special attention is given to form inputs and navigation elements to ensure they remain usable on touch screens with varying precision levels.

### Performance Considerations

Performance optimization is integrated into every aspect of the frontend architecture. Next.js automatically splits code by route, ensuring that users only download the JavaScript needed for the current page. Server components reduce the client-side bundle size by rendering content on the server and sending only HTML to the browser. Images use unoptimized loading for external sources while leveraging browser caching for static assets.

The application implements lazy loading for components that are not immediately visible, reducing initial load times and improving perceived performance. React Suspense boundaries handle loading states gracefully, showing skeleton loaders while data is being fetched. The combination of these techniques ensures that the application performs well even on slower mobile connections common in rural areas.

### Security Measures

The frontend implements multiple layers of security to protect user data and prevent common vulnerabilities. React's built-in escaping prevents cross-site scripting attacks by automatically encoding user-generated content. Form inputs are validated both on the client and server sides to ensure data integrity. Environment variables store sensitive configuration like API keys and database credentials, preventing accidental exposure in the client-side code.

Authentication tokens are stored securely and included in API requests through authorization headers. Session management handles token expiration and renewal transparently to users. Error boundaries catch unexpected errors without exposing sensitive implementation details to end users, providing graceful degradation when issues occur.

---

## 4.1.2 Backend Architecture

### Overview

The HAMS backend implements a RESTful API architecture using Next.js API routes, providing a serverless-like computing model that automatically scales with demand while maintaining simplicity in deployment and management. The backend serves as the computational center of the application, handling business logic, data validation, database operations, and integration with external services. The architecture is designed to support the unique requirements of agricultural management in the Haguranketha region, including complex crop tracking workflows, marketplace transactions, and multi-role access control.

The backend follows a clean separation of concerns, with distinct layers for request handling, business logic, and data access. This separation makes the codebase easier to understand, test, and maintain while also providing flexibility for future modifications. The API design prioritizes predictability and consistency, making it straightforward for frontend developers and potential external integrators to work with the system.

### Request Handling Framework

Each API endpoint follows a consistent pattern that handles HTTP requests and generates appropriate responses. GET endpoints retrieve data based on query parameters, supporting filtering, pagination, and sorting to handle large datasets efficiently. POST endpoints create new resources after validating input data and checking user permissions. PUT endpoints update existing resources with partial or complete data. DELETE endpoints remove resources while handling related data cleanup automatically.

The request handling flow starts with extracting parameters from the request URL, query string, or body depending on the HTTP method. Input validation follows, checking required fields, data types, and business rules. The validated data then flows to the business logic layer, which coordinates database operations and any external service calls. Finally, the response is constructed with appropriate status codes and JSON data, providing clear feedback to the client.

### Authentication and Authorization

The authentication system uses phone numbers as the primary identifier, reflecting the communication preferences of rural Sri Lankan users. The login process validates the phone format against Sri Lankan standards, retrieves the user record, and compares the provided password against the stored bcrypt hash. Successful authentication updates login metrics and generates a session token that encodes the user identity for subsequent requests.

Role-based access control determines what operations each user can perform. Administrators have full system access including user management and system configuration. Farmers can manage their own crops, harvests, lands, equipment, and marketplace products. Customers can browse products, manage shopping carts, and place orders. The authorization checks verify the user's role and ownership of relevant resources before allowing sensitive operations.

### Database Integration Layer

The database integration layer provides a centralized mechanism for all database operations using a connection pool for efficient resource utilization. The pool maintains up to 10 database connections, reusing them across requests to reduce connection overhead. Event handlers monitor connection status, logging new connections and handling errors gracefully.

The query helper function wraps database operations with error handling and result processing. It manages the promise-based API of the mysql2 driver, transforming raw results into usable JavaScript objects. Connection failures are handled with fallback behavior, allowing the application to continue operating with limited functionality when database issues occur. This resilience is particularly important for agricultural operations where system availability may affect critical business activities.

### Business Logic Implementation

The crop management logic handles the complete lifecycle of crop records from initial planting through harvest. The system tracks growth stages, health status, pest issues, and weather impacts, providing farmers with comprehensive visibility into their agricultural operations. Validation ensures that required fields are present and that data types match expected formats before database insertion.

Harvest management implements a sophisticated workflow that links harvests to crops and lands while automatically creating marketplace product listings. The system calculates yield per hectare from the harvested area and total yield, enabling farmers to understand their productivity metrics. Integration with the marketplace system means that harvest records can immediately generate product listings for sale, streamlining the path from field to market.

The marketplace logic handles product listings, shopping cart management, and purchase processing. Products can be created manually or automatically generated from harvest records, ensuring complete traceability from crop to customer. The system supports filtering by category, location, organic certification status, and featured status, enabling customers to find products that meet their specific requirements.

### Error Handling Strategy

The backend implements a comprehensive error handling strategy that categorizes errors and generates appropriate responses. Validation errors return 400 status codes with details about which fields failed validation. Authentication errors return 401 status codes without revealing whether the phone number or password was incorrect. Authorization errors return 403 status codes when users attempt operations beyond their permissions.

System errors return 500 status codes with sanitized error messages that help developers diagnose issues without exposing sensitive implementation details. The error handling includes logging for debugging purposes while maintaining user-friendly error presentations. Connection failures to external services are handled with graceful degradation, allowing the application to continue serving requests when possible.

### Performance Optimization

Database query optimization focuses on efficient use of indexes and proper JOIN operations. Complex queries that retrieve data from multiple tables use indexed foreign keys to minimize full table scans. Pagination limits the number of records returned for large datasets, reducing memory usage and response times. Connection pooling prevents the overhead of establishing new database connections for each request.

Response optimization includes data transformation at the database layer where possible, reducing the need for post-processing in JavaScript. Selective field retrieval allows endpoints to return only the data that clients need, reducing payload sizes. Caching headers inform browsers and proxies about appropriate caching behavior for static or slowly changing data.

---

## 4.1.3 Database Architecture

### Overview

The HAMS database implements a relational architecture using MySQL, designed to support the comprehensive data management needs of an agricultural management system serving the Haguranketha region. The schema follows normalization principles to reduce data redundancy and maintain referential integrity, while also incorporating application-specific features like auto-generated identifiers and automated triggers. The database structure reflects the agricultural domain model, with entities for users, lands, crops, harvests, products, transactions, and supporting systems like notifications and weather data.

The database serves as the single source of truth for all application data, with strict constraints ensuring data validity at the storage level. Relationships between entities are enforced through foreign keys that prevent orphaned records and maintain data consistency. The schema design anticipates future growth, with appropriate data types and index strategies that will scale with increasing users and agricultural data.

### Geographic and Administrative Structure

The geographic foundation of the database centers on Grama Sewa Divisions, the administrative units used in Sri Lankan local governance. The grama_sewa_divisions table stores information about the 131 divisions within the Haguranketha region, including division numbers, names, districts, provinces, population figures, and land area measurements. This geographic context enables location-based queries, regional reporting, and administrative coordination across the agricultural community.

Each division can be marked as active or inactive, allowing the system to accommodate administrative boundary changes without losing historical data. The division information ties directly to user records, enabling regional organization of farmers and customers while supporting district-level and province-level aggregation for broader reporting needs.

### User Management Schema

The users table serves as the central repository for all system users, implementing a multi-role architecture that distinguishes between farmers, customers, and administrators. User records store authentication credentials including phone numbers and bcrypt password hashes, contact information, and administrative flags for account status and verification. The role-based design enables a single authentication system to serve multiple user types with appropriate permissions and features.

A sophisticated ID generation system provides auto-incrementing identifiers for farmers and customers, creating memorable codes like F1, F2, F3 for farmers and C1, C2, C3 for customers. The id_counters table tracks the current sequence values, while stored procedures and database triggers handle ID generation automatically when new records are inserted. This system ensures unique, sequential identifiers without requiring application-level coordination.

The user profile extension table stores additional information including personal details, emergency contacts, banking information for payment processing, and notification preferences. JSON columns handle structured preference data without requiring additional tables. The soft delete pattern using is_active flags preserves historical data while preventing inactive users from accessing the system.

### Agricultural Data Management

The lands table captures comprehensive information about agricultural properties including title details, land type classifications, area measurements, and ownership information. Land types include paddy fields, home gardens, tea estates, coconut estates, mixed farmland, vegetable farms, and fruit orchards, reflecting the diverse agricultural activities in the region. Soil analysis data covers pH levels, quality ratings, and composition details that inform crop recommendations and yield predictions.

The crops table tracks individual crop plantings with detailed information about varieties, planting dates, expected harvest dates, and current growth stages. The growth stage progression from seed through germination, seedling, vegetative, flowering, fruiting, maturity, and harvest enables farmers to monitor crop development and receive timely recommendations. Health status tracking captures pest issues, disease problems, and weather impacts that may affect yields.

Harvest records store detailed yield information including harvest dates, harvested areas, total yields, and calculated yields per hectare. Quality grading, organic certification status, and moisture content measurements enable accurate product classification for marketplace listings. Financial tracking captures revenue, costs, and profit calculations that help farmers understand their operational economics.

### Marketplace and Commerce Schema

The marketplace structure supports product listings, sales transactions, and customer purchases through a normalized design that maintains data integrity while enabling flexible queries. Product categories provide hierarchical organization for marketplace listings, with support for parent categories and sort ordering. Products link to farmers, optional harvests for traceability, and categories for organization.

The products table captures extensive product information including names, descriptions, quality grades, pricing, and stock quantities. Quality grades distinguish between standard, premium, organic, and grade-specific classifications. Stock status tracking handles in_stock, limited_stock, out_of_stock, and discontinued states. Analytics fields track views, inquiries, and sales metrics for seller dashboards.

Sales transactions record complete order information including product references, buyer and seller identification, quantities, prices, and financial breakdowns. Commission calculations, net amounts, and payment status tracking enable financial reconciliation. Delivery information tracks order status, addresses, and timestamps throughout the fulfillment process. Customer feedback and ratings provide quality signals for the marketplace reputation system.

### Supporting Systems

The notifications table implements a flexible messaging system that supports multiple notification types, categories, and priority levels. Information, success, warning, error, reminder, and alert notifications serve different communication needs. Categories including order, payment, crop, weather, and market enable users to filter and manage their notification preferences. Priority levels from low through urgent help users focus on important messages.

Weather data storage captures daily conditions by geographic division, including temperature, humidity, rainfall, wind, and atmospheric measurements. Weather alerts warn of heavy rain, drought, high temperatures, and other conditions that may affect agricultural operations. This data integrates with AI recommendation systems to provide context-aware suggestions for crop management.

The AI recommendations table stores intelligent suggestions for farmers including planting guidance, irrigation recommendations, fertilization advice, and pest control strategies. Each recommendation carries confidence scores and priority levels that help farmers evaluate and prioritize suggestions. Implementation tracking enables farmers to accept, reject, or mark recommendations as implemented, building a feedback loop for improving recommendation quality.

### Database Automation and Integrity

Database triggers automate routine maintenance tasks and enforce business rules at the data layer. The stock update trigger automatically adjusts product quantities when sales occur, maintaining inventory accuracy without application-level coordination. Rating triggers update farmer timestamps when new reviews are added, ensuring profile freshness indicators remain current. Notification archival triggers handle expired notification cleanup.

Stored procedures encapsulate complex operations like farmer statistics calculation, providing efficient, reusable implementations that the application can invoke with simple calls. Views simplify common reporting queries by pre-joining related tables and aggregating metrics, reducing the complexity of data retrieval code in the application layer.

### Indexing and Performance

Strategic indexing ensures efficient query execution across the database. Primary indexes cover all foreign keys, enabling fast joins and lookups. Status and date columns are indexed to support filtering and range queries commonly used in reporting and filtering operations. Composite indexes optimize frequently combined filter conditions.

Full-text indexes enable efficient searching of product names, descriptions, and review text, supporting marketplace search functionality. Spatial indexes handle geographic queries involving GPS coordinates stored for land records. The indexing strategy balances query performance against insert and update overhead, targeting the read-heavy workload typical of web applications.

---

## 4.1.4 API Layer Architecture

### Overview

The API layer implements a RESTful architecture that serves as the interface between frontend clients and backend services, following industry best practices for web API design. The API provides consistent, predictable endpoints that handle all application functionality including authentication, agricultural data management, marketplace operations, and reporting. The design prioritizes ease of use for frontend developers while maintaining security and performance characteristics suitable for production deployment.

The API architecture embraces resource-oriented URL design, mapping each endpoint to a specific data resource or operation. HTTP methods carry semantic meaning, with GET requests retrieving data, POST requests creating resources, PUT requests updating resources, and DELETE requests removing resources. Response formats follow consistent patterns across all endpoints, reducing client-side parsing complexity and improving developer experience.

### Authentication Endpoints

The authentication API provides login, registration, and token management capabilities that secure access to the system. The login endpoint accepts phone numbers and passwords, validating credentials against the user database and generating session tokens for authenticated sessions. Phone number validation enforces Sri Lankan format requirements, ensuring that phone numbers meet the expected pattern before database queries.

Registration endpoints handle new user creation with role-specific logic for farmers, customers, and administrators. Customer self-registration allows new customers to create accounts independently, while farmer registration requires administrative oversight to prevent unauthorized system access. Password storage uses bcrypt hashing with appropriate work factors to protect credentials against unauthorized access.

### Farmer Management API

The farmer API provides endpoints for managing agricultural data including crops, harvests, lands, and equipment. The crops endpoint supports full CRUD operations, allowing farmers to record plantings with variety details, planting dates, expected harvest dates, and growth characteristics. Filtering capabilities enable farmers to view crops by status, growth stage, or planting date range.

The harvests endpoint manages the complete harvest workflow from initial recording through marketplace integration. Harvest creation validates crop ownership, calculates yield metrics, generates unique identifiers, and optionally creates marketplace product listings. The system automatically links harvests to their source crops and associated land records, maintaining complete traceability from planting through sale.

Land and equipment endpoints provide asset management capabilities for farmers to track their agricultural resources. Land records capture location details, ownership information, soil characteristics, and irrigation capabilities. Equipment tracking covers machinery details, maintenance schedules, and operational status.

### Marketplace API

The marketplace API serves both farmers managing products and customers browsing and purchasing goods. The products endpoint supports product creation with rich attributes including descriptions, quality grades, pricing, and stock quantities. The auto-creation feature generates product listings directly from harvest records, ensuring that fresh produce appears in the marketplace without manual data entry.

Filtering and search capabilities enable customers to find products matching their preferences. Filters include category selection, geographic origin, organic certification status, and featured product highlighting. The results support pagination for large product catalogs, maintaining responsive performance regardless of catalog size.

Shopping cart and checkout endpoints manage the purchase flow from product selection through order placement. Cart operations track selected items, quantities, and pricing. Checkout processes create sales transactions, update inventory, and generate order confirmations.

### Reporting and Analytics API

The reports API provides comprehensive analytics endpoints that aggregate data for dashboard displays and business intelligence purposes. Crop reports summarize planting activities, growth progress, and yield expectations across individual farmers or geographic regions. Harvest reports track actual yields, quality grades, and revenue generated.

Marketplace reports aggregate sales data, product performance metrics, and customer behavior patterns. Financial reports calculate revenue, expenses, and profitability metrics at various levels of granularity. User reports provide administrative visibility into system adoption, activity levels, and engagement metrics.

All report endpoints support filtering by time periods, geographic regions, and specific entities to enable targeted analysis. Response formats include summary totals alongside detailed records, supporting both high-level dashboards and deep-dive investigations.

### Request and Response Patterns

The API implements consistent request and response patterns that simplify client integration. Query parameters control filtering, pagination, and sorting for GET requests. Request bodies for POST and PUT operations use JSON format with clear field naming conventions. Response bodies wrap data in consistent structures that include success indicators, data payloads, and optional messages.

Error responses follow a standard format that includes error codes, human-readable messages, and technical details when appropriate. HTTP status codes convey the general result category, with 200 for success, 400 for client errors, 401 for authentication failures, 403 for authorization denials, 404 for missing resources, and 500 for server errors.

### Authentication and Authorization

API authentication uses token-based sessions that the client includes in subsequent requests. The token encoding carries user identity information securely, enabling the server to determine permissions for each request without repeated database lookups. Token expiration and renewal mechanisms maintain security while minimizing authentication friction.

Role-based authorization controls access to endpoints based on user roles and ownership relationships. Administrative endpoints require admin role membership. Farmer endpoints verify that the requesting user owns the affected resources. Customer endpoints enforce purchase-related permissions. These checks occur at the API layer before any data modification operations.

### Validation and Security

Input validation occurs at multiple levels to ensure data quality and prevent security vulnerabilities. Phone number validation enforces Sri Lankan format requirements with proper country code handling. Required field validation prevents incomplete submissions. Data type validation ensures numeric fields contain numbers, date fields contain valid dates, and string fields fall within length limits.

SQL injection prevention relies on parameterized queries that separate SQL code from data values. The mysql2 driver's prepared statement functionality ensures that user input cannot alter query structure. Output encoding in JSON responses prevents cross-site scripting vulnerabilities when browser clients display API responses.

### Performance and Scalability

The API leverages connection pooling to efficiently utilize database resources across concurrent requests. The pool configuration balances connection availability against resource consumption, maintaining performance under load while preventing connection exhaustion. Query optimization ensures that API endpoints execute efficiently, with indexes supporting common access patterns.

Caching strategies reduce database load for frequently requested data. Response headers inform clients and proxies about cacheability, enabling efficient reuse of unchanged responses. The serverless deployment model automatically scales to handle demand variations, ensuring consistent performance during peak usage periods.

### Future API Enhancements

The API architecture anticipates future enhancements including GraphQL integration for more flexible querying, WebSocket support for real-time updates, and comprehensive rate limiting to prevent abuse. API versioning will enable backward-compatible evolution while maintaining support for existing clients. OpenAPI specification documentation will provide interactive API exploration for developers.

---

## Summary

The HAMS system architecture represents a modern, well-designed approach to agricultural management software, combining proven technologies with domain-specific features that address the unique needs of farmers in the Haguranketha region of Sri Lanka. The frontend provides an accessible, responsive interface that works across devices commonly used in rural communities. The backend implements clean, maintainable code patterns that support complex agricultural workflows. The database provides a solid foundation for data management with appropriate constraints, indexes, and automation features. The API layer enables integration with frontend clients and potential future extensions while maintaining security and performance characteristics suitable for production use.

This architecture supports the core mission of HAMS: empowering farmers with technology that improves their agricultural productivity, market access, and overall livelihood while contributing to regional food security and economic development.
