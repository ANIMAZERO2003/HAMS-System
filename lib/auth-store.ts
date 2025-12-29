// Shared user data store - in production, this would be a database
export interface User {
  id: string
  fullName: string
  phone: string
  password: string
  role: 'farmer' | 'customer' | 'admin'
  gramaSewaDivision?: string
  createdAt: Date
}

// In-memory user storage (shared across routes - should be database in production)
export let users: User[] = [
  {
    id: '1',
    fullName: 'Admin User',
    phone: '+94771234567',
    password: 'password123', // Plaintext for demo purposes
    role: 'admin',
    createdAt: new Date()
  },
  {
    id: '2',
    fullName: 'John Farmer',
    phone: '+94771234568',
    password: 'password123', // Plaintext for demo purposes
    role: 'farmer',
    gramaSewaDivision: '15',
    createdAt: new Date()
  },
  {
    id: '3',
    fullName: 'Jane Customer',
    phone: '+94771234569',
    password: 'password123', // Plaintext for demo purposes
    role: 'customer',
    createdAt: new Date()
  }
]

// Helper function to validate Sri Lankan phone number
export function validatePhoneNumber(phone: string): boolean {
  const phoneRegex = /^(\+94|0)[1-9][0-9]{8}$/
  return phoneRegex.test(phone.replace(/\s/g, ''))
}

// Helper function to hash password
export async function hashPassword(password: string): Promise<string> {
  const bcrypt = require('bcryptjs')
  return bcrypt.hash(password, 10)
}

// Helper function to compare password
export async function comparePassword(password: string, hashedPassword: string): Promise<boolean> {
  const bcrypt = require('bcryptjs')
  return bcrypt.compare(password, hashedPassword)
}

// Helper function to check admin limit (only 1 admin allowed)
export function checkAdminLimit(): boolean {
  const adminCount = users.filter(user => user.role === 'admin').length
  return adminCount < 1
}

// Helper function to get admin count
export function getAdminCount(): number {
  return users.filter(user => user.role === 'admin').length
}

// Helper function to check phone number usage based on role
export function checkPhoneNumberUsage(phone: string, role: string): boolean {
  const existingUser = users.find(user => user.phone === phone)
  
  if (!existingUser) {
    // Phone number is not used by anyone
    return true
  }
  
  if (role === 'farmer') {
    // Farmers cannot use any phone number that's already used
    return false
  } else if (role === 'customer') {
    // Customers can only use phone numbers that were previously used by farmers
    return existingUser.role === 'farmer'
  }
  
  return false
}