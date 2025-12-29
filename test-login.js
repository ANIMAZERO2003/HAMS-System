// Test script to verify admin login functionality
const testLogin = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fullName: 'Admin User',
        phone: '+94771234567',
        password: 'password123'
      }),
    })

    const data = await response.json()
    console.log('Login Test Result:', {
      status: response.status,
      success: response.ok,
      data: data
    })

    if (response.ok) {
      console.log('✅ Admin login test PASSED!')
    } else {
      console.log('❌ Admin login test FAILED:', data.error)
    }
  } catch (error) {
    console.error('Test error:', error)
  }
}

// Export for testing
if (typeof module !== 'undefined') {
  module.exports = { testLogin }
}

// Auto-run if in Node.js environment
if (typeof window === 'undefined') {
  testLogin()
}