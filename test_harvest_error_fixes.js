// Test script to verify harvest section error fixes
const fs = require('fs');
const path = require('path');

console.log('🧪 Testing Harvest Section Error Fixes');
console.log('=====================================\n');

// Test 1: Check if ErrorBoundary component exists
console.log('1. Checking ErrorBoundary component...');
try {
  const errorBoundaryPath = path.join(__dirname, 'components', 'error-boundary.tsx');
  const errorBoundaryContent = fs.readFileSync(errorBoundaryPath, 'utf8');
  
  if (errorBoundaryContent.includes('ErrorBoundary') && 
      errorBoundaryContent.includes('getDerivedStateFromError') &&
      errorBoundaryContent.includes('componentDidCatch')) {
    console.log('✅ ErrorBoundary component exists and has proper error handling');
  } else {
    console.log('❌ ErrorBoundary component missing required methods');
  }
} catch (error) {
  console.log('❌ ErrorBoundary component not found:', error.message);
}

// Test 2: Check if farmer page has error boundary protection
console.log('\n2. Checking farmer page error boundary protection...');
try {
  const farmerPagePath = path.join(__dirname, 'app', 'farmer', 'page.tsx');
  const farmerPageContent = fs.readFileSync(farmerPagePath, 'utf8');
  
  // Check for harvest section error boundary
  const harvestSectionMatch = farmerPageContent.match(
    /{activeSection === "harvest" && \([\s\S]*?ErrorBoundary[\s\S]*?fallback[\s\S]*?Harvest section temporarily unavailable[\s\S]*?ErrorBoundary[\s\S]*?}\)/
  );
  
  if (harvestSectionMatch) {
    console.log('✅ Harvest section has error boundary protection');
  } else {
    console.log('❌ Harvest section missing error boundary protection');
  }
  
  // Check for analytics section error boundary
  const analyticsSectionMatch = farmerPageContent.match(
    /{activeSection === "analytics" && \([\s\S]*?ErrorBoundary[\s\S]*?Analytics temporarily unavailable[\s\S]*?ErrorBoundary[\s\S]*?}\)/
  );
  
  if (analyticsSectionMatch) {
    console.log('✅ Analytics section has error boundary protection');
  } else {
    console.log('❌ Analytics section missing error boundary protection');
  }
  
  // Check for land activity feed error boundary
  const landActivityMatch = farmerPageContent.match(
    /section="land"[\s\S]*?ErrorBoundary[\s\S]*?Activity feed temporarily unavailable[\s\S]*?ErrorBoundary/
  );
  
  if (landActivityMatch) {
    console.log('✅ Land activity feed has error boundary protection');
  } else {
    console.log('❌ Land activity feed missing error boundary protection');
  }
  
  // Check for crop activity feed error boundary
  const cropActivityMatch = farmerPageContent.match(
    /section="crop"[\s\S]*?ErrorBoundary[\s\S]*?Activity feed temporarily unavailable[\s\S]*?ErrorBoundary/
  );
  
  if (cropActivityMatch) {
    console.log('✅ Crop activity feed has error boundary protection');
  } else {
    console.log('❌ Crop activity feed missing error boundary protection');
  }
  
  // Check for harvest activity feed error boundary
  const harvestActivityMatch = farmerPageContent.includes('section="harvest"') &&
                               farmerPageContent.includes('Activity feed temporarily unavailable') &&
                               farmerPageContent.includes('ErrorBoundary') &&
                               farmerPageContent.includes('section="harvest"') &&
                               farmerPageContent.indexOf('section="harvest"') < farmerPageContent.indexOf('Activity feed temporarily unavailable');
  
  if (harvestActivityMatch) {
    console.log('✅ Harvest activity feed has error boundary protection');
  } else {
    console.log('❌ Harvest activity feed missing error boundary protection');
  }


  
} catch (error) {
  console.log('❌ Error reading farmer page:', error.message);
}

// Test 3: Check ActivityFeed component error handling
console.log('\n3. Checking ActivityFeed component error handling...');
try {
  const activityFeedPath = path.join(__dirname, 'components', 'activity', 'ActivityFeed.tsx');
  const activityFeedContent = fs.readFileSync(activityFeedPath, 'utf8');
  
  if (activityFeedContent.includes('try {') && 
      activityFeedContent.includes('catch (err') &&
      activityFeedContent.includes('setActivities([])')) {
    console.log('✅ ActivityFeed has proper error handling');
  } else {
    console.log('❌ ActivityFeed missing proper error handling');
  }
  
  // Check for safe parameter encoding
  if (activityFeedContent.includes('encodeURIComponent')) {
    console.log('✅ ActivityFeed uses safe parameter encoding');
  } else {
    console.log('❌ ActivityFeed missing safe parameter encoding');
  }
  
} catch (error) {
  console.log('❌ Error reading ActivityFeed component:', error.message);
}

// Test 4: Check AnalyticsSection component error handling
console.log('\n4. Checking AnalyticsSection component error handling...');
try {
  const analyticsPath = path.join(__dirname, 'components', 'analytics', 'AnalyticsSection.tsx');
  const analyticsContent = fs.readFileSync(analyticsPath, 'utf8');
  
  // Check for safe array handling
  if (analyticsContent.includes('Array.isArray(lands)') && 
      analyticsContent.includes('Array.isArray(crops)') &&
      analyticsContent.includes('Array.isArray(harvests)')) {
    console.log('✅ AnalyticsSection has safe array handling');
  } else {
    console.log('❌ AnalyticsSection missing safe array handling');
  }
  
  // Check for safe property access
  if (analyticsContent.includes('stats || {}')) {
    console.log('✅ AnalyticsSection has safe property access');
  } else {
    console.log('❌ AnalyticsSection missing safe property access');
  }
  
} catch (error) {
  console.log('❌ Error reading AnalyticsSection component:', error.message);
}

// Test 5: Check for import statements
console.log('\n5. Checking import statements...');
try {
  const farmerPagePath = path.join(__dirname, 'app', 'farmer', 'page.tsx');
  const farmerPageContent = fs.readFileSync(farmerPagePath, 'utf8');
  
  if (farmerPageContent.includes('import { ErrorBoundary } from "@/components/error-boundary"')) {
    console.log('✅ ErrorBoundary import found');
  } else {
    console.log('❌ ErrorBoundary import missing');
  }
  
} catch (error) {
  console.log('❌ Error checking imports:', error.message);
}

console.log('\n📋 Summary');
console.log('==========');
console.log('The harvest section error fixes include:');
console.log('• ErrorBoundary component for catching JavaScript errors');
console.log('• Error boundary protection around harvest section content');
console.log('• Error boundary protection around analytics section');
console.log('• Error boundary protection around all activity feeds');
console.log('• Enhanced error handling in ActivityFeed component');
console.log('• Safe array handling in AnalyticsSection component');
console.log('• Graceful error recovery with fallback UI');
console.log('\n🎯 Result: Harvest section should now be protected from client-side exceptions');
console.log('Users will see friendly error messages instead of application crashes');