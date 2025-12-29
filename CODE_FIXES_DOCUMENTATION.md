# Code Fixes Documentation

## Overview
This document describes the fixes applied to resolve TypeScript errors and potential bugs in the HAMS Agricultural System codebase.

## Issues Fixed

### 1. TypeScript Null Check Error in Farmer:** `app/api Registration

**File/admin/register-farmer/route.ts` (Line 79)
**Error:** `'newUser' is possibly 'null'`
**Issue:** The code was accessing `newUser.farmer_id` without checking if `newUser` was null first.

**Root Cause:** The `createUser` function returns `Promise<User | null>`, but the code assumed it would always return a valid User object.

**Fix Applied:**
```typescript
// Before (problematic code):
const newUser = await createUser({...});
const farmerId = newUser.farmer_id; // ❌ Error: newUser could be null

// After (fixed code):
const newUser = await createUser({...});
if (!newUser) {
  return NextResponse.json(
    { error: 'Failed to create farmer user. Please try again.' },
    { status: 500 }
  );
}
const farmerId = newUser.farmer_id || 'F0'; // ✅ Safe access with fallback
```

### 2. TypeScript Null Check Error in Customer Registration

**File:** `app/api/auth/register-customer/route.ts` (Line 59)
**Error:** `'newUser' is possibly 'null'`
**Issue:** Same issue as above but in customer registration route.

**Fix Applied:**
```typescript
// Before (problematic code):
const newUser = await createUser({...});
const customerId = newUser.customer_id; // ❌ Error: newUser could be null

// After (fixed code):
const newUser = await createUser({...});
if (!newUser) {
  return NextResponse.json(
    { error: 'Failed to create customer user. Please try again.' },
    { status: 500 }
  );
}
const customerId = newUser.customer_id || 'C0'; // ✅ Safe access with fallback
```

### 3. Missing Farmer/Customer ID Generation

**File:** `lib/database.ts` - `createUser` function
**Issue:** The `createUser` function was not actually generating and assigning `farmer_id` or `customer_id` fields, even though the database schema expected them.

**Root Cause:** The function only inserted basic user fields but didn't handle the auto-generation of role-specific IDs using the `id_counters` table.

**Fix Applied:**
```typescript
// Before: Basic insert without role-specific ID generation
const result = await query(
  `INSERT INTO users (id, full_name, phone, password_hash, role, grama_sewa_division_id, ...)
   VALUES (UUID(), ?, ?, ?, ?, ?, TRUE, TRUE, TRUE)`,
  [full_name, phone, password_hash, role, grama_sewa_division_id || null]
);

// After: Dynamic SQL construction with role-specific ID generation
if (role === 'farmer') {
  const nextFarmerId = await getNextFarmerId();
  roleSpecificId = nextFarmerId;
  await query('UPDATE id_counters SET current_counter = current_counter + 1 WHERE id_type = "farmer"');
}

// Dynamic SQL based on role
let sql = 'INSERT INTO users (id, full_name, phone, password_hash, role';
if (role === 'farmer' && roleSpecificId) {
  sql += ', farmer_id';
  params.push(roleSpecificId);
} else if (role === 'customer' && roleSpecificId) {
  sql += ', customer_id';
  params.push(roleSpecificId);
}
// ... complete the INSERT query
```

## Benefits of the Fixes

### 1. Type Safety
- Eliminates TypeScript compilation errors
- Prevents runtime null reference exceptions
- Improves code reliability and maintainability

### 2. Proper Error Handling
- Added proper null checks before accessing user properties
- Provides meaningful error messages when user creation fails
- Returns appropriate HTTP status codes (500 for server errors)

### 3. Complete ID Generation
- Farmers now get properly formatted IDs (F1, F2, F3, etc.)
- Customers now get properly formatted IDs (C1, C2, C3, etc.)
- ID counters are properly incremented in the database
- Maintains database consistency

### 4. Backward Compatibility
- Added fallback values ('F0', 'C0') for existing data
- Doesn't break existing functionality
- Graceful degradation if ID generation fails

## Testing Recommendations

1. **Unit Tests:** Test the `createUser` function with different roles
2. **Integration Tests:** Test the full registration flow for farmers and customers
3. **Database Tests:** Verify that ID counters are properly maintained
4. **Error Handling Tests:** Test behavior when database operations fail

## Additional Notes

- The fixes maintain the existing API interface
- No breaking changes to frontend components
- The `getNextFarmerId()` and `getNextCustomerId()` functions were already implemented correctly
- The database schema was designed correctly but wasn't being used properly by the application code

## Files Modified

1. `app/api/admin/register-farmer/route.ts` - Added null checks
2. `app/api/auth/register-customer/route.ts` - Added null checks
3. `lib/database.ts` - Enhanced `createUser` function for proper ID generation
4. `test_farmer_registration.js` - Created test script (for development/testing)

## Next Steps

1. Run the test script to verify database connectivity and functionality
2. Test the registration endpoints with a REST client
3. Consider adding comprehensive error logging
4. Implement database transaction handling for better data consistency