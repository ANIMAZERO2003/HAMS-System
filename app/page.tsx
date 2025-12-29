"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Leaf, CheckCircle, ShoppingCart, BarChart3 } from "lucide-react"
import { useRouter } from "next/navigation"

export default function HomePage() {
  const [showLogin, setShowLogin] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [loginData, setLoginData] = useState({ fullName: "", phone: "", password: "" })
  const [registerData, setRegisterData] = useState({
    fullName: "",
    role: "customer", // Default to customer
    phone: "",
    gramaSewaDivision: "",
    password: "",
    confirmPassword: "",
  })
  const [errors, setErrors] = useState<{[key: string]: string}>({})
  const [successMessage, setSuccessMessage] = useState("")
  const router = useRouter()

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {}
    
    // Full name validation
    if (!registerData.fullName.trim()) {
      newErrors.fullName = "Full name is required"
    } else if (registerData.fullName.trim().length < 2) {
      newErrors.fullName = "Full name must be at least 2 characters"
    } else if (!/^[a-zA-Z\s]+$/.test(registerData.fullName.trim())) {
      newErrors.fullName = "Full name should only contain letters and spaces"
    }
    
    // Phone number validation (Sri Lankan format)
    if (!registerData.phone.trim()) {
      newErrors.phone = "Phone number is required"
    } else {
      const phoneRegex = /^(\+94|0)[1-9][0-9]{8}$/
      const cleanPhone = registerData.phone.replace(/\s/g, '')
      if (!phoneRegex.test(cleanPhone)) {
        newErrors.phone = "Invalid phone number. Use Sri Lankan format like +94771234567 or 0771234567"
      }
    }
    
    // Password validation
    if (!registerData.password) {
      newErrors.password = "Password is required"
    } else if (registerData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(registerData.password)) {
      newErrors.password = "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    }
    
    // Confirm password validation
    if (!registerData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password"
    } else if (registerData.password !== registerData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match"
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Real-time validation for individual fields
  const validateField = (field: string, value: string) => {
    const newErrors = { ...errors }
    
    switch (field) {
      case 'fullName':
        if (!value.trim()) {
          newErrors.fullName = "Full name is required"
        } else if (value.trim().length < 2) {
          newErrors.fullName = "Full name must be at least 2 characters"
        } else if (!/^[a-zA-Z\s]+$/.test(value.trim())) {
          newErrors.fullName = "Full name should only contain letters and spaces"
        } else {
          delete newErrors.fullName
        }
        break
        
      case 'phone':
        if (!value.trim()) {
          newErrors.phone = "Phone number is required"
        } else {
          const phoneRegex = /^(\+94|0)[1-9][0-9]{8}$/
          const cleanPhone = value.replace(/\s/g, '')
          if (!phoneRegex.test(cleanPhone)) {
            newErrors.phone = "Invalid phone number. Use Sri Lankan format"
          } else {
            delete newErrors.phone
          }
        }
        break
        
      case 'password':
        if (!value) {
          newErrors.password = "Password is required"
        } else if (value.length < 6) {
          newErrors.password = "Password must be at least 6 characters"
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(value)) {
          newErrors.password = "Password must contain uppercase, lowercase, and number"
        } else {
          delete newErrors.password
        }
        break
        
      case 'confirmPassword':
        if (!value) {
          newErrors.confirmPassword = "Please confirm your password"
        } else if (value !== registerData.password) {
          newErrors.confirmPassword = "Passwords do not match"
        } else {
          delete newErrors.confirmPassword
        }
        break
    }
    
    setErrors(newErrors)
  }

  const showSuccess = (message: string) => {
    setSuccessMessage(message)
    setTimeout(() => setSuccessMessage(""), 3000)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!loginData.fullName.trim() || !loginData.phone.trim() || !loginData.password) {
      showSuccess("Please fill in all fields")
      return
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: loginData.fullName.trim(),
          phone: loginData.phone.trim(),
          password: loginData.password,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        const user = {
          id: data.user.id,
          fullName: data.user.fullName,
          phone: data.user.phone,
          role: data.user.role,
          gramaSewaDivision: data.user.gramaSewaDivision,
          token: data.token,
        }

        localStorage.setItem("hams_user", JSON.stringify(user))
        showSuccess("Login successful! Redirecting...")

        setTimeout(() => {
          if (user.role === "admin") {
            router.push("/admin")
          } else if (user.role === "farmer") {
            router.push("/farmer")
          } else {
            router.push("/customer")
          }
        }, 1500)
      } else {
        showSuccess(data.error || "Login failed. Please check your credentials.")
      }
    } catch (error) {
      console.error('Login error:', error)
      showSuccess("An error occurred during login. Please try again.")
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Only allow customer registration
    if (registerData.role !== "customer") {
      showSuccess("Customer registration is only available. Farmers must be registered by admin.")
      return
    }
    
    if (!validateForm()) {
      return
    }

    try {
      const response = await fetch('/api/auth/register-customer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: registerData.fullName.trim(),
          phone: registerData.phone.trim(),
          password: registerData.password,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        showSuccess("Customer registration successful! You can now login.")
        setShowRegister(false)
        setShowLogin(true)
        // Clear form
        setRegisterData({
          fullName: "",
          role: "customer",
          phone: "",
          gramaSewaDivision: "",
          password: "",
          confirmPassword: "",
        })
      } else {
        showSuccess(data.error || "Registration failed. Please try again.")
      }
    } catch (error) {
      console.error('Registration error:', error)
      showSuccess("An error occurred during registration. Please try again.")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Success Message */}
      {successMessage && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center">
          <CheckCircle className="h-5 w-5 mr-2" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <Leaf className="h-8 w-8 text-green-600 mr-3" />
              <h1 className="text-xl font-bold text-gray-900">HAMS</h1>
            </div>
            <div className="flex items-center space-x-4">
              <a href="#features" className="text-gray-600 hover:text-green-600">
                Features
              </a>
              <a href="#about" className="text-gray-600 hover:text-green-600">
                About
              </a>
              <Button onClick={() => setShowLogin(true)}>Login</Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-12">
        {/* Hero Content */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Haguranketha Agricultural
            <br />
            <span className="text-green-600">Management System</span>
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Empowering farmers across all Grama Sewa Divisions with modern technology for better crop management, sales
            tracking, and marketplace connectivity.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={() => setShowLogin(true)}>
              Get Started
            </Button>
          </div>
        </div>

        {/* Features Section */}
        <div id="features" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <Leaf className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle>Smart Crop Management</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                AI-powered crop recommendations, health monitoring, and yield optimization for your GSD.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <ShoppingCart className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle>Digital Marketplace</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Direct farmer-to-consumer sales platform with real-time pricing within your division.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <BarChart3 className="h-6 w-6 text-purple-600" />
              </div>
              <CardTitle>Analytics & Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Comprehensive financial tracking and performance analytics for better decision making.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Login Modal */}
      <Dialog open={showLogin} onOpenChange={setShowLogin}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-center mb-4">
              <Leaf className="h-12 w-12 text-green-600" />
            </div>
            <DialogTitle className="text-center">Login to HAMS</DialogTitle>
            <DialogDescription className="text-center">Access your agricultural dashboard</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label htmlFor="loginFullName">Full Name</Label>
              <Input
                id="loginFullName"
                type="text"
                value={loginData.fullName}
                onChange={(e) => setLoginData({ ...loginData, fullName: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="loginPhone">Phone Number</Label>
              <Input
                id="loginPhone"
                type="tel"
                value={loginData.phone}
                onChange={(e) => setLoginData({ ...loginData, phone: e.target.value })}
                placeholder="+94771234567"
                required
              />
            </div>
            <div>
              <Label htmlFor="loginPassword">Password</Label>
              <Input
                id="loginPassword"
                type="password"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                required
              />
            </div>
            <Button type="submit" className="w-full">
              Login
            </Button>
          </form>

          <div className="text-center mt-4">
            <Button
              variant="link"
              onClick={() => {
                setShowLogin(false)
                setShowRegister(true)
              }}
            >
              {"Don't have an account? Register here"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Register Modal - Customer Only */}
      <Dialog open={showRegister} onOpenChange={setShowRegister}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-center mb-4">
              <Leaf className="h-12 w-12 text-green-600" />
            </div>
            <DialogTitle className="text-center">Customer Registration</DialogTitle>
            <DialogDescription className="text-center">
              Create your customer account
              <br />
              <span className="text-xs text-gray-500">Note: Farmers must be registered by admin</span>
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <Label htmlFor="registerFullName">Full Name *</Label>
              <Input
                id="registerFullName"
                value={registerData.fullName}
                onChange={(e) => {
                  setRegisterData({ ...registerData, fullName: e.target.value })
                  validateField('fullName', e.target.value)
                }}
                className={errors.fullName ? "border-red-500" : ""}
                required
              />
              {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>}
            </div>
            
            <div>
              <Label htmlFor="registerPhone">Phone Number *</Label>
              <Input
                id="registerPhone"
                value={registerData.phone}
                onChange={(e) => {
                  setRegisterData({ ...registerData, phone: e.target.value })
                  validateField('phone', e.target.value)
                }}
                className={errors.phone ? "border-red-500" : ""}
                placeholder="+94771234567 or 0771234567"
                required
              />
              {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
            </div>
            
            <div>
              <Label htmlFor="registerPassword">Password *</Label>
              <Input
                id="registerPassword"
                type="password"
                value={registerData.password}
                onChange={(e) => {
                  setRegisterData({ ...registerData, password: e.target.value })
                  validateField('password', e.target.value)
                }}
                className={errors.password ? "border-red-500" : ""}
                placeholder="At least 6 characters with uppercase, lowercase, and number"
                required
              />
              {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
            </div>
            
            <div>
              <Label htmlFor="confirmPassword">Confirm Password *</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={registerData.confirmPassword}
                onChange={(e) => {
                  setRegisterData({ ...registerData, confirmPassword: e.target.value })
                  validateField('confirmPassword', e.target.value)
                }}
                className={errors.confirmPassword ? "border-red-500" : ""}
                placeholder="Re-enter your password"
                required
              />
              {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
            </div>
            
            <Button type="submit" className="w-full">
              Register as Customer
            </Button>
          </form>

          <div className="text-center mt-4">
            <Button
              variant="link"
              onClick={() => {
                setShowRegister(false)
                setShowLogin(true)
              }}
            >
              Already have an account? Login here
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
