/**
 * HAMS Documentation Generator
 * Generates a Word document (.docx) with implementation and testing documentation structures
 */

import { 
  Document, 
  Packer, 
  Paragraph, 
  TextRun, 
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  WidthType,
  UnderlineType,
  ShadingType
} from 'docx';
import * as fs from 'fs';
import * as path from 'path';

// Color definitions
const COLORS = {
  primary: '1F4E79',
  secondary: '2E75B6',
  accent: 'C00000',
  text: '333333',
  lightGray: 'F2F2F2',
  darkGray: '595959'
};

// Helper function to create a styled heading
function createHeading(text, level = HeadingLevel.HEADING_1) {
  return new Paragraph({
    text: text,
    heading: level,
    spacing: { before: 200, after: 100 },
    indent: { left: 0 }
  });
}

// Helper function to create a paragraph with styling
function createParagraph(text, bold = false, italic = false, align = AlignmentType.LEFT) {
  return new Paragraph({
    children: [
      new TextRun({
        text: text,
        bold: bold,
        italic: italic,
        color: COLORS.text,
        size: 24 // 12pt
      })
    ],
    spacing: { before: 100, after: 100 },
    alignment: align
  });
}

// Helper function to create a bullet point
function createBullet(text, indentLevel = 0) {
  return new Paragraph({
    text: text,
    indent: { left: 720 * (indentLevel + 1) },
    spacing: { before: 100, after: 50 },
    children: [
      new TextRun({
        text: '• ' + text,
        color: COLORS.text,
        size: 22 // 11pt
      })
    ]
  });
}

// Helper function to create a numbered item
function createNumbered(text, number, indentLevel = 0) {
  return new Paragraph({
    text: text,
    indent: { left: 720 * (indentLevel + 1) },
    spacing: { before: 100, after: 50 },
    children: [
      new TextRun({
        text: `${number}. ${text}`,
        color: COLORS.text,
        size: 22 // 11pt
      })
    ]
  });
}

// Create Implementation Documentation Structure
function createImplementationDocs() {
  const children = [];
  
  // Section 1: System Overview
  children.push(createHeading('1. SYSTEM OVERVIEW', HeadingLevel.HEADING_1));
  children.push(createParagraph('This section provides a comprehensive overview of the HAMS (Ham\'s Agricultural Management System) implementation.'));
  
  children.push(createHeading('1.1 System Architecture', HeadingLevel.HEADING_2));
  children.push(createBullet('Frontend Architecture'));
  children.push(createBullet('Backend Architecture'));
  children.push(createBullet('Database Architecture'));
  children.push(createBullet('API Layer Architecture'));
  
  children.push(createHeading('1.2 Technology Stack', HeadingLevel.HEADING_2));
  children.push(createBullet('Frontend: Next.js 15, React 18, TypeScript'));
  children.push(createBullet('Backend: Next.js API Routes'));
  children.push(createBullet('Database: MySQL with MySQL2 driver'));
  children.push(createBullet('UI Components: Radix UI, Tailwind CSS'));
  children.push(createBullet('Authentication: JWT-based with bcrypt'));
  
  children.push(createHeading('1.3 Module Structure', HeadingLevel.HEADING_2));
  children.push(createBullet('Admin Module - User management, system configuration'));
  children.push(createBullet('Farmer Module - Land management, crops, harvests'));
  children.push(createBullet('Customer Module - Marketplace browsing, purchases'));
  children.push(createBullet('Analytics Module - Reports, charts, insights'));
  
  // Section 2: Database Implementation
  children.push(createHeading('2. DATABASE IMPLEMENTATION', HeadingLevel.HEADING_1));
  children.push(createParagraph('This section details the database schema, tables, relationships, and data management strategies.'));
  
  children.push(createHeading('2.1 Database Schema', HeadingLevel.HEADING_2));
  children.push(createBullet('Users Table - User accounts and authentication'));
  children.push(createBullet('Farmers Table - Farmer profiles and GSD division mapping'));
  children.push(createBullet('Lands Table - Land parcels and ownership'));
  children.push(createBullet('Crops Table - Crop types and categories'));
  children.push(createBullet('Harvests Table - Harvest records and yields'));
  children.push(createBullet('Equipment Table - Farm equipment inventory'));
  children.push(createBullet('Payments Table - Financial transactions'));
  children.push(createBullet('Marketplace Tables - Products, purchases, notifications'));
  
  children.push(createHeading('2.2 Database Relationships', HeadingLevel.HEADING_2));
  children.push(createBullet('Foreign key constraints and referential integrity'));
  children.push(createBullet('One-to-many relationships (User → Lands, Farmer → Harvests)'));
  children.push(createBullet('Many-to-many relationships (Crops → Lands via mappings)'));
  
  children.push(createHeading('2.3 Data Access Layer', HeadingLevel.HEADING_2));
  children.push(createBullet('lib/database.ts - Database connection management'));
  children.push(createBullet('Query optimization and connection pooling'));
  children.push(createBullet('Error handling and transaction management'));
  
  // Section 3: API Implementation
  children.push(createHeading('3. API IMPLEMENTATION', HeadingLevel.HEADING_1));
  children.push(createParagraph('This section covers the REST API endpoints, request/response formats, and authentication.'));
  
  children.push(createHeading('3.1 Authentication API', HeadingLevel.HEADING_2));
  children.push(createBullet('POST /api/auth/login - User authentication'));
  children.push(createBullet('POST /api/auth/register - User registration'));
  children.push(createBullet('POST /api/auth/register-customer - Customer registration'));
  children.push(createBullet('POST /api/admin/change-password - Password management'));
  
  children.push(createHeading('3.2 Farmer Management API', HeadingLevel.HEADING_2));
  children.push(createBullet('GET/POST /api/farmer/lands - Land management'));
  children.push(createBullet('GET/POST /api/farmer/crops - Crop management'));
  children.push(createBullet('GET/POST /api/farmer/harvests - Harvest tracking'));
  children.push(createBullet('GET/POST /api/farmer/equipment - Equipment inventory'));
  children.push(createBullet('GET/POST /api/farmer/activities - Activity logging'));
  
  children.push(createHeading('3.3 Admin API', HeadingLevel.HEADING_2));
  children.push(createBullet('GET/POST /api/admin/users - User management'));
  children.push(createBullet('POST /api/admin/register-farmer - Farmer registration'));
  
  children.push(createHeading('3.4 Marketplace API', HeadingLevel.HEADING_2));
  children.push(createBullet('GET/POST /api/marketplace/products - Product management'));
  children.push(createBullet('POST /api/marketplace/purchase - Purchase processing'));
  children.push(createBullet('GET/POST /api/marketplace/notifications - Notifications'));
  
  children.push(createHeading('3.5 Reports API', HeadingLevel.HEADING_2));
  children.push(createBullet('GET /api/reports/crops - Crop reports'));
  children.push(createBullet('GET /api/reports/harvest - Harvest reports'));
  children.push(createBullet('GET /api/reports/lands - Land reports'));
  children.push(createBullet('GET /api/reports/equipment - Equipment reports'));
  children.push(createBullet('GET /api/reports/marketplace - Marketplace reports'));
  children.push(createBullet('GET /api/reports/sales-finance - Financial reports'));
  children.push(createBullet('GET /api/reports/users - User reports'));
  
  // Section 4: Frontend Implementation
  children.push(createHeading('4. FRONTEND IMPLEMENTATION', HeadingLevel.HEADING_1));
  children.push(createParagraph('This section describes the frontend components, pages, and user interface implementation.'));
  
  children.push(createHeading('4.1 Page Structure', HeadingLevel.HEADING_2));
  children.push(createBullet('app/page.tsx - Landing page'));
  children.push(createBullet('app/admin/page.tsx - Admin dashboard'));
  children.push(createBullet('app/farmer/page.tsx - Farmer dashboard'));
  children.push(createBullet('app/customer/page.tsx - Customer dashboard'));
  children.push(createBullet('app/customer-register/page.tsx - Customer registration'));
  
  children.push(createHeading('4.2 Component Library', HeadingLevel.HEADING_2));
  children.push(createBullet('components/ui/ - Reusable UI components (shadcn/ui)'));
  children.push(createBullet('components/analytics/ - Analytics and charts'));
  children.push(createBullet('components/activity/ - Activity feed components'));
  children.push(createBullet('components/notifications/ - Notification system'));
  children.push(createBullet('components/ai/ - AI-powered recommendations'));
  
  children.push(createHeading('4.3 State Management', HeadingLevel.HEADING_2));
  children.push(createBullet('React Hook Form for form management'));
  children.push(createBullet('Zod for validation'));
  children.push(createBullet('Context providers for global state'));
  
  children.push(createHeading('4.4 Theming and Styling', HeadingLevel.HEADING_2));
  children.push(createBullet('Tailwind CSS for styling'));
  children.push(createBullet('next-themes for dark/light mode'));
  children.push(createBullet('Custom theme configuration'));
  
  // Section 5: Security Implementation
  children.push(createHeading('5. SECURITY IMPLEMENTATION', HeadingLevel.HEADING_1));
  children.push(createParagraph('This section covers security measures, authentication, and data protection.'));
  
  children.push(createHeading('5.1 Authentication & Authorization', HeadingLevel.HEADING_2));
  children.push(createBullet('JWT token-based authentication'));
  children.push(createBullet('Role-based access control (Admin, Farmer, Customer)'));
  children.push(createBullet('Password hashing with bcrypt'));
  children.push(createBullet('Session management'));
  
  children.push(createHeading('5.2 Data Protection', HeadingLevel.HEADING_2));
  children.push(createBullet('Input validation and sanitization'));
  children.push(createBullet('SQL injection prevention'));
  children.push(createBullet('XSS protection'));
  children.push(createBullet('Environment variable management'));
  
  children.push(createHeading('5.3 API Security', HeadingLevel.HEADING_2));
  children.push(createBullet('Rate limiting'));
  children.push(createBullet('CORS configuration'));
  children.push(createBullet('Request validation'));
  
  // Section 6: Deployment & Configuration
  children.push(createHeading('6. DEPLOYMENT & CONFIGURATION', HeadingLevel.HEADING_1));
  children.push(createParagraph('This section covers deployment procedures and configuration management.'));
  
  children.push(createHeading('6.1 Environment Setup', HeadingLevel.HEADING_2));
  children.push(createBullet('.env configuration'));
  children.push(createBullet('Database connection settings'));
  children.push(createBullet('API endpoints configuration'));
  
  children.push(createHeading('6.2 Build & Deployment', HeadingLevel.HEADING_2));
  children.push(createBullet('Next.js build process'));
  children.push(createBullet('Production deployment'));
  children.push(createBullet('Database migration procedures'));
  
  return children;
}

// Create Testing Documentation Structure
function createTestingDocs() {
  const children = [];
  
  // Section 1: Testing Overview
  children.push(createHeading('1. TESTING OVERVIEW', HeadingLevel.HEADING_1));
  children.push(createParagraph('This section provides an overview of the testing strategy, methodologies, and quality assurance processes for the HAMS system.'));
  
  children.push(createHeading('1.1 Testing Philosophy', HeadingLevel.HEADING_2));
  children.push(createBullet('Comprehensive test coverage'));
  children.push(createBullet('Automated vs manual testing balance'));
  children.push(createBullet('Continuous integration approach'));
  children.push(createBullet('User-centric testing focus'));
  
  children.push(createHeading('1.2 Testing Objectives', HeadingLevel.HEADING_2));
  children.push(createBullet('Ensure functionality meets requirements'));
  children.push(createBullet('Verify system reliability and performance'));
  children.push(createBullet('Identify and fix defects early'));
  children.push(createBullet('Validate security measures'));
  
  children.push(createHeading('1.3 Testing Scope', HeadingLevel.HEADING_2));
  children.push(createBullet('Unit testing - Individual components'));
  children.push(createBullet('Integration testing - Component interactions'));
  children.push(createBullet('API testing - Backend endpoints'));
  children.push(createBullet('End-to-end testing - User workflows'));
  children.push(createBullet('Performance testing - System under load'));
  children.push(createBullet('Security testing - Vulnerability assessment'));
  
  // Section 2: Unit Testing
  children.push(createHeading('2. UNIT TESTING', HeadingLevel.HEADING_1));
  children.push(createParagraph('This section details unit testing procedures for individual components and functions.'));
  
  children.push(createHeading('2.1 Component Testing', HeadingLevel.HEADING_2));
  children.push(createBullet('React component rendering tests'));
  children.push(createBullet('Component state management tests'));
  children.push(createBullet('Props validation tests'));
  children.push(createBullet('Event handler tests'));
  
  children.push(createHeading('2.2 Function Testing', HeadingLevel.HEADING_2));
  children.push(createBullet('Utility function tests'));
  children.push(createBullet('Database query function tests'));
  children.push(createBullet('Validation function tests'));
  children.push(createBullet('Data transformation tests'));
  
  children.push(createHeading('2.3 Test Coverage Requirements', HeadingLevel.HEADING_2));
  children.push(createBullet('Minimum 80% code coverage'));
  children.push(createBullet('100% coverage for critical functions'));
  children.push(createBullet('All edge cases tested'));
  
  // Section 3: Integration Testing
  children.push(createHeading('3. INTEGRATION TESTING', HeadingLevel.HEADING_1));
  children.push(createParagraph('This section covers integration testing procedures for component interactions and data flow.'));
  
  children.push(createHeading('3.1 API Integration', HeadingLevel.HEADING_2));
  children.push(createBullet('Request/response validation'));
  children.push(createBullet('Error handling tests'));
  children.push(createBullet('Authentication flow tests'));
  children.push(createBullet('Rate limiting tests'));
  
  children.push(createHeading('3.2 Database Integration', HeadingLevel.HEADING_2));
  children.push(createBullet('CRUD operation tests'));
  children.push(createBullet('Transaction tests'));
  children.push(createBullet('Relationship integrity tests'));
  children.push(createBullet('Performance tests'));
  
  children.push(createHeading('3.3 Third-Party Integration', HeadingLevel.HEADING_2));
  children.push(createBullet('External API integration tests'));
  children.push(createBullet('Payment gateway tests'));
  children.push(createBullet('Notification service tests'));
  
  // Section 4: End-to-End Testing
  children.push(createHeading('4. END-TO-END TESTING', HeadingLevel.HEADING_1));
  children.push(createParagraph('This section details end-to-end testing procedures for complete user workflows.'));
  
  children.push(createHeading('4.1 User Journey Tests', HeadingLevel.HEADING_2));
  children.push(createBullet('Farmer registration workflow'));
  children.push(createBullet('Land management workflow'));
  children.push(createBullet('Crop addition workflow'));
  children.push(createBullet('Harvest tracking workflow'));
  children.push(createBullet('Customer registration workflow'));
  children.push(createBullet('Marketplace purchase workflow'));
  
  children.push(createHeading('4.2 Admin Workflows', HeadingLevel.HEADING_2));
  children.push(createBullet('User management workflows'));
  children.push(createBullet('System configuration workflows'));
  children.push(createBullet('Report generation workflows'));
  
  children.push(createHeading('4.3 Critical Path Testing', HeadingLevel.HEADING_2));
  children.push(createBullet('Authentication flow'));
  children.push(createBullet('Data submission and storage'));
  children.push(createBullet('Report generation and export'));
  children.push(createBullet('Payment processing'));
  
  // Section 5: Performance Testing
  children.push(createHeading('5. PERFORMANCE TESTING', HeadingLevel.HEADING_1));
  children.push(createParagraph('This section covers performance testing procedures and benchmarks.'));
  
  children.push(createHeading('5.1 Load Testing', HeadingLevel.HEADING_2));
  children.push(createBullet('Concurrent user simulation'));
  children.push(createBullet('API response time benchmarks'));
  children.push(createBullet('Database query performance'));
  children.push(createBullet('Resource utilization monitoring'));
  
  children.push(createHeading('5.2 Stress Testing', HeadingLevel.HEADING_2));
  children.push(createBullet('System breaking point identification'));
  children.push(createBullet('Recovery testing'));
  children.push(createBullet('Graceful degradation testing'));
  
  children.push(createHeading('5.3 Performance Benchmarks', HeadingLevel.HEADING_2));
  children.push(createBullet('API response time: < 200ms'));
  children.push(createBullet('Page load time: < 3s'));
  children.push(createBullet('Database query time: < 100ms'));
  children.push(createBullet('Concurrent users: 100+'));
  
  // Section 6: Security Testing
  children.push(createHeading('6. SECURITY TESTING', HeadingLevel.HEADING_1));
  children.push(createParagraph('This section details security testing procedures and vulnerability assessment.'));
  
  children.push(createHeading('6.1 Authentication Testing', HeadingLevel.HEADING_2));
  children.push(createBullet('Login security tests'));
  children.push(createBullet('Password strength validation'));
  children.push(createBullet('Session management tests'));
  children.push(createBullet('Token validation tests'));
  
  children.push(createHeading('6.2 Authorization Testing', HeadingLevel.HEADING_2));
  children.push(createBullet('Role-based access tests'));
  children.push(createBullet('Permission validation tests'));
  children.push(createBullet('Horizontal privilege escalation tests'));
  children.push(createBullet('Vertical privilege escalation tests'));
  
  children.push(createHeading('6.3 Vulnerability Assessment', HeadingLevel.HEADING_2));
  children.push(createBullet('SQL injection tests'));
  children.push(createBullet('XSS vulnerability tests'));
  children.push(createBullet('CSRF protection tests'));
  children.push(createBullet('Data encryption tests'));
  
  // Section 7: Test Documentation
  children.push(createHeading('7. TEST DOCUMENTATION', HeadingLevel.HEADING_1));
  children.push(createParagraph('This section describes the test documentation requirements and templates.'));
  
  children.push(createHeading('7.1 Test Case Templates', HeadingLevel.HEADING_2));
  children.push(createBullet('Test case ID and description'));
  children.push(createBullet('Preconditions and prerequisites'));
  children.push(createBullet('Test steps'));
  children.push(createBullet('Expected results'));
  children.push(createBullet('Actual results'));
  children.push(createBullet('Pass/fail status'));
  
  children.push(createHeading('7.2 Test Reports', HeadingLevel.HEADING_2));
  children.push(createBullet('Test summary reports'));
  children.push(createBullet('Defect reports'));
  children.push(createBullet('Coverage reports'));
  children.push(createBullet('Performance reports'));
  
  children.push(createHeading('7.3 Defect Tracking', HeadingLevel.HEADING_2));
  children.push(createBullet('Defect severity levels'));
  children.push(createBullet('Defect priority levels'));
  children.push(createBullet('Defect lifecycle'));
  children.push(createBullet('Resolution criteria'));
  
  // Section 8: Testing Tools & Environment
  children.push(createHeading('8. TESTING TOOLS & ENVIRONMENT', HeadingLevel.HEADING_1));
  children.push(createParagraph('This section describes the testing tools, frameworks, and environment setup.'));
  
  children.push(createHeading('8.1 Testing Frameworks', HeadingLevel.HEADING_2));
  children.push(createBullet('Jest - Unit testing'));
  children.push(createBullet('React Testing Library - Component testing'));
  children.push(createBullet('Cypress - E2E testing'));
  children.push(createBullet('Postman - API testing'));
  
  children.push(createHeading('8.2 Test Environment', HeadingLevel.HEADING_2));
  children.push(createBullet('Development test database'));
  children.push(createBullet('Staging environment'));
  children.push(createBullet('Test data management'));
  children.push(createBullet('Environment configuration'));
  
  children.push(createHeading('8.3 CI/CD Integration', HeadingLevel.HEADING_2));
  children.push(createBullet('Automated test execution'));
  children.push(createBullet('Test reporting in CI pipeline'));
  children.push(createBullet('Quality gates'));
  children.push(createBullet('Release criteria'));
  
  return children;
}

// Main function to create the complete document
async function generateDocumentation() {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          // Title
          new Paragraph({
            children: [
              new TextRun({
                text: 'HAMS',
                bold: true,
                size: 72,
                color: COLORS.primary,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 400, after: 200 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: "Ham's Agricultural Management System",
                bold: true,
                size: 32,
                color: COLORS.secondary,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 400 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Documentation Structure',
                size: 28,
                color: COLORS.text,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 400 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Implementation & Testing Guide',
                size: 24,
                color: COLORS.darkGray,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 400 },
          }),
          // Date
          new Paragraph({
            children: [
              new TextRun({
                text: `Generated: ${new Date().toISOString().split('T')[0]}`,
                size: 20,
                color: COLORS.darkGray,
                italic: true,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 400, after: 200 },
          }),
          // Page break
          new Paragraph({
            text: '',
            pageBreakBefore: true,
          }),
          // Table of Contents
          createHeading('TABLE OF CONTENTS', HeadingLevel.HEADING_1),
          createParagraph('Part 1: Implementation Documentation', true),
          createBullet('1. System Overview'),
          createBullet('2. Database Implementation'),
          createBullet('3. API Implementation'),
          createBullet('4. Frontend Implementation'),
          createBullet('5. Security Implementation'),
          createBullet('6. Deployment & Configuration'),
          createParagraph(''),
          createParagraph('Part 2: Testing Documentation', true),
          createBullet('1. Testing Overview'),
          createBullet('2. Unit Testing'),
          createBullet('3. Integration Testing'),
          createBullet('4. End-to-End Testing'),
          createBullet('5. Performance Testing'),
          createBullet('6. Security Testing'),
          createBullet('7. Test Documentation'),
          createBullet('8. Testing Tools & Environment'),
          // Page break
          new Paragraph({
            text: '',
            pageBreakBefore: true,
          }),
          // Part 1 Header
          new Paragraph({
            children: [
              new TextRun({
                text: 'PART 1',
                bold: true,
                size: 36,
                color: COLORS.primary,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 200, after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'IMPLEMENTATION DOCUMENTATION',
                bold: true,
                size: 44,
                color: COLORS.primary,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 400 },
          }),
          ...createImplementationDocs(),
          // Page break
          new Paragraph({
            text: '',
            pageBreakBefore: true,
          }),
          // Part 2 Header
          new Paragraph({
            children: [
              new TextRun({
                text: 'PART 2',
                bold: true,
                size: 36,
                color: COLORS.primary,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 200, after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'TESTING DOCUMENTATION',
                bold: true,
                size: 44,
                color: COLORS.primary,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 400 },
          }),
          ...createTestingDocs(),
        ],
      },
    ],
  });

  // Generate the DOCX file
  const buffer = await Packer.toBuffer(doc);
  
  // Save to file
  const outputPath = path.join(process.cwd(), 'HAMS_Documentation_Structure.docx');
  fs.writeFileSync(outputPath, buffer);
  
  console.log(`Documentation generated successfully at: ${outputPath}`);
  console.log(`File size: ${(buffer.length / 1024).toFixed(2)} KB`);
}

// Run the generator
generateDocumentation().catch(console.error);
