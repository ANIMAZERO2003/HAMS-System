"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Leaf,
  LayoutDashboard,
  Users,
  BarChart3,
  FileText,
  Settings,
  Menu,
  User,
  Bell,
  AlertTriangle,
  Plus,
  DollarSign,
  ShoppingCart,
  Save,
  X,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { NotificationDropdown } from "@/components/notifications/NotificationDropdown"

export default function AdminDashboard() {
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [activeSection, setActiveSection] = useState("dashboard")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRole, setSelectedRole] = useState('all')
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null)
  const [isOfflineMode, setIsOfflineMode] = useState(false)
  
  // Farmer registration state
  const [isFarmerDialogOpen, setIsFarmerDialogOpen] = useState(false)
  const [farmerForm, setFarmerForm] = useState({
    fullName: '',
    phone: '',
    password: '',
    confirmPassword: '',
    gramaSewaDivisionId: ''
  })
  const [gramaSewaDivisions, setGramaSewaDivisions] = useState<any[]>([])
  const [nextFarmerId, setNextFarmerId] = useState('')
  const [farmerLoading, setFarmerLoading] = useState(false)

  // Admin password change state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  })
  const [passwordErrors, setPasswordErrors] = useState<{[key: string]: string}>({})
  const [passwordChangeLoading, setPasswordChangeLoading] = useState(false)

  const router = useRouter()

  useEffect(() => {
    checkAuth()
    if (activeSection === 'users') {
      fetchUsers()
    }
    if (activeSection === 'farmer-register') {
      fetchFarmerRegistrationData()
    }
  }, [activeSection])

  // Auto-refresh users when component mounts or section changes
  useEffect(() => {
    if (activeSection === 'users') {
      fetchUsers()
    }
  }, [])

  const checkAuth = () => {
    const user = JSON.parse(localStorage.getItem("hams_user") || "{}")
    if (!user.fullName || !user.phone || user.role !== "admin") {
      router.push("/")
      return
    }
    setCurrentUser(user)
  }

  const logout = () => {
    localStorage.removeItem("hams_user")
    router.push("/")
  }

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (selectedRole && selectedRole !== 'all') params.append('role', selectedRole)
      if (searchTerm) params.append('search', searchTerm)
      
      const response = await fetch(`/api/admin/users?${params}`, {
        headers: {
          'Authorization': 'Bearer admin'
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setUsers(data.users || [])
        
        // Show note if using fallback query
        if (data.note) {
          console.warn('User section using fallback data:', data.note)
        }
      } else {
        const error = await response.json()
        console.error('API Error:', error)
        alert(`Error loading users: ${error.error || 'Unknown error'}`)
        setUsers([])
      }
    } catch (error) {
      console.error('Error fetching users:', error)
      alert('Failed to connect to server. Please check if the server is running.')
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteUser = async (userId: string, userName: string) => {
    try {
      setDeletingUserId(userId)
      const response = await fetch(`/api/admin/users?id=${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': 'Bearer admin'
        }
      })
      
      if (response.ok) {
        alert(`${userName} has been deleted successfully.`)
        fetchUsers() // Refresh the users list
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to delete user')
      }
    } catch (error) {
      console.error('Error deleting user:', error)
      alert('Failed to delete user')
    } finally {
      setDeletingUserId(null)
    }
  }

  const fetchFarmerRegistrationData = async () => {
    try {
      const response = await fetch('/api/admin/register-farmer')
      if (response.ok) {
        const data = await response.json()
        setGramaSewaDivisions(data.gramaSewaDivisions || [])
        setNextFarmerId(data.nextFarmerId || '')
      }
    } catch (error) {
      console.error('Error fetching farmer registration data:', error)
    }
  }

  const handleFarmerRegistration = async () => {
    if (farmerForm.password !== farmerForm.confirmPassword) {
      alert('Passwords do not match')
      return
    }

    setFarmerLoading(true)
    try {
      const response = await fetch('/api/admin/register-farmer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: farmerForm.fullName,
          phone: farmerForm.phone,
          password: farmerForm.password,
          gramaSewaDivisionId: farmerForm.gramaSewaDivisionId
        })
      })

      if (response.ok) {
        const data = await response.json()
        alert(`Farmer registered successfully! Farmer ID: ${data.user.farmerId}`)
        setIsFarmerDialogOpen(false)
        setFarmerForm({
          fullName: '',
          phone: '',
          password: '',
          confirmPassword: '',
          gramaSewaDivisionId: ''
        })
        fetchUsers()
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to register farmer')
      }
    } catch (error) {
      console.error('Error registering farmer:', error)
      alert('Failed to register farmer')
    } finally {
      setFarmerLoading(false)
    }
  }

  const openFarmerDialog = () => {
    setIsFarmerDialogOpen(true)
    fetchFarmerRegistrationData()
  }

  // Admin password change functions
  const validatePasswordForm = () => {
    const newErrors: {[key: string]: string} = {}
    
    if (!passwordForm.currentPassword) {
      newErrors.currentPassword = "Current password is required"
    }
    
    if (!passwordForm.newPassword) {
      newErrors.newPassword = "New password is required"
    } else if (passwordForm.newPassword.length < 6) {
      newErrors.newPassword = "New password must be at least 6 characters"
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(passwordForm.newPassword)) {
      newErrors.newPassword = "New password must contain at least one uppercase letter, one lowercase letter, and one number"
    }
    
    if (!passwordForm.confirmNewPassword) {
      newErrors.confirmNewPassword = "Please confirm your new password"
    } else if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      newErrors.confirmNewPassword = "New passwords do not match"
    }
    
    setPasswordErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handlePasswordChange = async () => {
    if (!validatePasswordForm()) {
      return
    }

    setPasswordChangeLoading(true)
    try {
      const response = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer admin'
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        })
      })

      const data = await response.json()

      if (response.ok) {
        alert("Password changed successfully!")
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmNewPassword: ''
        })
      } else {
        alert(data.error || "Failed to change password")
      }
    } catch (error) {
      console.error('Error changing password:', error)
      alert("An error occurred while changing password")
    } finally {
      setPasswordChangeLoading(false)
    }
  }

  // Reports state management
  const [reportData, setReportData] = useState<any>(null)
  const [selectedReport, setSelectedReport] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [filters, setFilters] = useState({
    gsd: '',
    dateFrom: '',
    dateTo: '',
    category: '',
    status: '',
    farmer: ''
  })

  const reportTypes = [
    { value: 'crops', label: 'Farmers Crops Report', icon: '🌱' },
    { value: 'lands', label: 'Lands Report', icon: '🏞️' },
    { value: 'harvest', label: 'Harvest Report', icon: '🌾' },
    { value: 'sales-finance', label: 'Sales & Finance Report', icon: '💰' },
    { value: 'equipment', label: 'Equipment Report', icon: '🚜' },
    { value: 'marketplace', label: 'Marketplace Report', icon: '🛒' },
    { value: 'users', label: 'Users Report', icon: '👥' }
  ]

  const generateReport = async () => {
    if (!selectedReport) return
    
    setIsGenerating(true)
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value)
      })

      const response = await fetch(`/api/reports/${selectedReport}?${params}`, {
        headers: {
          'Authorization': 'Bearer admin'
        }
      })
      
      const data = await response.json()
      setReportData(data)
    } catch (error) {
      console.error('Error generating report:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const exportReport = () => {
    if (!reportData) return
    
    const dataStr = JSON.stringify(reportData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${selectedReport}-report-${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const exportReportAs = async (format: 'pdf' | 'docx') => {
    if (!selectedReport) return
    
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value)
      })
      params.append('export', format)

      const response = await fetch(`/api/reports/${selectedReport}?${params}`, {
        headers: {
          'Authorization': 'Bearer admin'
        }
      })
      
      if (response.ok) {
        const blob = await response.blob()
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${selectedReport}-report-${new Date().toISOString().split('T')[0]}.${format}`
        link.click()
        URL.revokeObjectURL(url)
      } else {
        const error = await response.json()
        alert(`Export failed: ${error.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Export error:', error)
      alert('Failed to export report')
    }
  }

  const renderReportTable = () => {
    if (!reportData || !reportData.success) return null

    const { data, summary } = reportData
    
    return (
      <div className="mt-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {Object.entries(summary).slice(0, 4).map(([key, value]) => (
            <Card key={key}>
              <CardContent className="p-4">
                <div className="text-sm font-medium text-gray-600 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {typeof value === 'number' ? value.toLocaleString() : String(value)}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Data Table */}
        <Card>
          <CardHeader>
            <CardTitle>Report Data ({data.length} records)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-50">
                    {data.length > 0 && Object.keys(data[0]).map((key) => (
                      <th key={key} className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-700 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.map((row: any, index: number) => (
                    <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      {Object.values(row).map((value: any, cellIndex: number) => (
                        <td key={cellIndex} className="border border-gray-300 px-4 py-2 text-sm text-gray-900">
                          {typeof value === 'boolean' ? (value ? 'Yes' : 'No') : 
                           typeof value === 'object' ? JSON.stringify(value) : 
                           String(value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white shadow-lg transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 transition-transform duration-200`}
      >
        <div className="flex items-center justify-center h-16 border-b">
          <Leaf className="h-8 w-8 text-green-600 mr-2" />
          <span className="text-xl font-bold">HAMS Admin</span>
        </div>
        <nav className="mt-8">
          <button
            onClick={() => setActiveSection("dashboard")}
            className={`w-full flex items-center px-6 py-3 text-left hover:bg-green-50 hover:text-green-600 ${activeSection === "dashboard" ? "bg-green-600 text-white" : "text-gray-700"}`}
          >
            <LayoutDashboard className="h-5 w-5 mr-3" />
            Dashboard
          </button>
          <button
            onClick={() => setActiveSection("farmer-register")}
            className={`w-full flex items-center px-6 py-3 text-left hover:bg-green-50 hover:text-green-600 ${activeSection === "farmer-register" ? "bg-green-600 text-white" : "text-gray-700"}`}
          >
            <Plus className="h-5 w-5 mr-3" />
            Farmer Register
          </button>
          <button
            onClick={() => setActiveSection("users")}
            className={`w-full flex items-center px-6 py-3 text-left hover:bg-green-50 hover:text-green-600 ${activeSection === "users" ? "bg-green-600 text-white" : "text-gray-700"}`}
          >
            <Users className="h-5 w-5 mr-3" />
            Users
          </button>
          <button
            onClick={() => setActiveSection("reports")}
            className={`w-full flex items-center px-6 py-3 text-left hover:bg-green-50 hover:text-green-600 ${activeSection === "reports" ? "bg-green-600 text-white" : "text-gray-700"}`}
          >
            <FileText className="h-5 w-5 mr-3" />
            Reports
          </button>
          <button
            onClick={() => setActiveSection("settings")}
            className={`w-full flex items-center px-6 py-3 text-left hover:bg-green-50 hover:text-green-600 ${activeSection === "settings" ? "bg-green-600 text-white" : "text-gray-700"}`}
          >
            <Settings className="h-5 w-5 mr-3" />
            Settings
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="lg:ml-64">
        {/* Top Navigation */}
        <header className="bg-white shadow-sm border-b">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center">
              <Button variant="ghost" size="sm" className="lg:hidden mr-4" onClick={() => setSidebarOpen(!sidebarOpen)}>
                <Menu className="h-6 w-6" />
              </Button>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <NotificationDropdown 
                userId={currentUser?.fullName?.replace(/\s+/g, '_').toLowerCase() || 'admin001'} 
                userRole="admin"
              />
              <div className="flex items-center space-x-2">
                <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-green-600" />
                </div>
                <span className="text-sm font-medium">{currentUser?.fullName || "Admin User"}</span>
                <Button variant="ghost" size="sm" onClick={logout} className="text-red-600 hover:text-red-800">
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-6">
          {/* Dashboard Section */}
          {activeSection === "dashboard" && (
            <div>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Total Users</p>
                        <p className="text-3xl font-bold text-gray-900">{users?.length || 0}</p>
                        <p className="text-sm text-green-600">Active users</p>
                      </div>
                      <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Users className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Active Farmers</p>
                        <p className="text-3xl font-bold text-gray-900">
                          {users?.filter(u => u.role === 'farmer').length || 0}
                        </p>
                        <p className="text-sm text-green-600">Registered farmers</p>
                      </div>
                      <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <Leaf className="h-6 w-6 text-green-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Total Customers</p>
                        <p className="text-3xl font-bold text-gray-900">
                          {users?.filter(u => u.role === 'customer').length || 0}
                        </p>
                        <p className="text-sm text-green-600">Registered customers</p>
                      </div>
                      <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                        <User className="h-6 w-6 text-yellow-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Next Farmer ID</p>
                        <p className="text-3xl font-bold text-gray-900">{nextFarmerId || 'F1'}</p>
                        <p className="text-sm text-blue-600">Auto-generated</p>
                      </div>
                      <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <DollarSign className="h-6 w-6 text-purple-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* System Alerts */}
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <AlertTriangle className="h-5 w-5 mr-2 text-orange-500" />
                    System Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex items-center space-x-3">
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded">
                          SUCCESS
                        </span>
                        <span className="text-sm">Auto-generated farmer and customer IDs system is active</span>
                      </div>
                      <span className="text-xs text-gray-500">Active</span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="flex items-center space-x-3">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">INFO</span>
                        <span className="text-sm">Admin-only farmer registration is enabled</span>
                      </div>
                      <span className="text-xs text-gray-500">Enabled</span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg border border-purple-200">
                      <div className="flex items-center space-x-3">
                        <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded">SYSTEM</span>
                        <span className="text-sm">Customer registration without email is enabled</span>
                      </div>
                      <span className="text-xs text-gray-500">Enabled</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Farmer Register Section */}
          {activeSection === "farmer-register" && (
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Register New Farmer</CardTitle>
                  <p className="text-sm text-gray-600">
                    Register a new farmer with auto-generated ID. Next available ID: {nextFarmerId}
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-w-md">
                    <div>
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input
                        id="fullName"
                        value={farmerForm.fullName}
                        onChange={(e) => setFarmerForm({...farmerForm, fullName: e.target.value})}
                        placeholder="Enter farmer's full name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        value={farmerForm.phone}
                        onChange={(e) => setFarmerForm({...farmerForm, phone: e.target.value})}
                        placeholder="+94771234567"
                      />
                    </div>
                    <div>
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        type="password"
                        value={farmerForm.password}
                        onChange={(e) => setFarmerForm({...farmerForm, password: e.target.value})}
                        placeholder="Minimum 6 characters"
                      />
                    </div>
                    <div>
                      <Label htmlFor="confirmPassword">Confirm Password</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={farmerForm.confirmPassword}
                        onChange={(e) => setFarmerForm({...farmerForm, confirmPassword: e.target.value})}
                        placeholder="Confirm password"
                      />
                    </div>
                    <div>
                      <Label htmlFor="gsd">Grama Sewa Division</Label>
                      <Select value={farmerForm.gramaSewaDivisionId} onValueChange={(value) => setFarmerForm({...farmerForm, gramaSewaDivisionId: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select GSD" />
                        </SelectTrigger>
                        <SelectContent>
                          {gramaSewaDivisions.map((gsd) => (
                            <SelectItem key={gsd.id} value={gsd.id.toString()}>
                              GSD {gsd.division_number}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                      <Button variant="outline" onClick={() => {
                        setFarmerForm({
                          fullName: '',
                          phone: '',
                          password: '',
                          confirmPassword: '',
                          gramaSewaDivisionId: ''
                        })
                      }}>
                        Reset
                      </Button>
                      <Button onClick={handleFarmerRegistration} disabled={farmerLoading}>
                        {farmerLoading ? 'Registering...' : 'Register Farmer'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* User Management Section */}
          {activeSection === "users" && (
            <div>
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>User Management - All GSDs</CardTitle>
                    <div className="flex gap-2">
                      <Button onClick={openFarmerDialog}>
                        <Plus className="h-4 w-4 mr-2" />
                        Register Farmer
                      </Button>
                      <Button variant="outline" onClick={fetchUsers} disabled={loading}>
                        <span className="mr-2">↻</span>
                        Refresh
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Filters */}
                  <div className="flex gap-4 mb-4">
                    <Input
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="max-w-xs"
                    />
                    <Select value={selectedRole} onValueChange={setSelectedRole}>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="All Roles" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Roles</SelectItem>
                        <SelectItem value="farmer">Farmers</SelectItem>
                        <SelectItem value="customer">Customers</SelectItem>
                        <SelectItem value="admin">Admins</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button onClick={fetchUsers} disabled={loading}>
                      {loading ? 'Loading...' : 'Filter'}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={async () => {
                        try {
                          const response = await fetch('/api/admin/users', {
                            headers: { 'Authorization': 'Bearer admin' }
                          })
                          const data = await response.json()
                          alert(`API Test: ${response.ok ? 'SUCCESS' : 'FAILED'}\nUsers found: ${data.users?.length || 0}\nError: ${data.error || 'None'}`)
                        } catch (error: any) {
                          alert(`API Test: FAILED\nError: ${error.message || 'Unknown error'}`)
                        }
                      }}
                    >
                      Test API
                    </Button>
                  </div>

                  <div className="overflow-x-auto">
                    {loading ? (
                      <div className="flex justify-center items-center py-8">
                        <div className="text-gray-500">Loading users...</div>
                      </div>
                    ) : users.length === 0 ? (
                      <div className="flex justify-center items-center py-8">
                        <div className="text-gray-500">No users found</div>
                      </div>
                    ) : (
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-3 px-4 font-medium text-gray-600">ID</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-600">Name</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-600">Phone</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-600">Role</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-600">Location</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-600">Status</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-600">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map((user, index) => (
                            <tr key={index} className="border-b hover:bg-gray-50">
                              <td className="py-3 px-4">
                                {user.role === 'farmer' && user.farmer_id && (
                                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded">
                                    {user.farmer_id}
                                  </span>
                                )}
                                {user.role === 'customer' && user.customer_id && (
                                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                                    {user.customer_id}
                                  </span>
                                )}
                                {user.role === 'admin' && (
                                  <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded">
                                    ADMIN
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-4">{user.full_name}</td>
                              <td className="py-3 px-4">{user.phone}</td>
                              <td className="py-3 px-4">
                                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded capitalize">
                                  {user.role}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                {user.division_name ? (
                                  <div>
                                    <div className="text-sm font-medium">GSD {user.grama_sewa_division_id}</div>
                                    <div className="text-xs text-gray-500">{user.district}</div>
                                  </div>
                                ) : (
                                  <span className="text-gray-400">N/A</span>
                                )}
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`px-2 py-1 ${user.is_active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"} text-xs font-medium rounded`}
                                >
                                  {user.is_active ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="text-red-600 hover:text-red-800"
                                  onClick={() => {
                                    if (confirm(`Are you sure you want to delete ${user.full_name}?`)) {
                                      handleDeleteUser(user.id, user.full_name)
                                    }
                                  }}
                                  disabled={loading && user.id === deletingUserId}
                                >
                                  {loading && user.id === deletingUserId ? 'Deleting...' : 'Delete'}
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Reports Section */}
          {activeSection === "reports" && (
            <div>
              <div className="space-y-6">
                {/* Report Type Selection */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <FileText className="h-5 w-5 mr-2" />
                      Comprehensive Admin Reports
                    </CardTitle>
                    <p className="text-sm text-gray-600">
                      Select report type and configure filters to generate detailed reports
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                      {reportTypes.map((type) => (
                        <Card 
                          key={type.value}
                          className={`cursor-pointer transition-colors ${
                            selectedReport === type.value 
                              ? 'ring-2 ring-blue-500 bg-blue-50' 
                              : 'hover:bg-gray-50'
                          }`}
                          onClick={() => setSelectedReport(type.value)}
                        >
                          <CardContent className="p-4">
                            <div className="text-2xl mb-2">{type.icon}</div>
                            <div className="text-sm font-medium">{type.label}</div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>

                    {/* Filters */}
                    {selectedReport && (
                      <div className="border-t pt-6">
                        <h3 className="text-lg font-semibold mb-4">Filters & Options</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          <div>
                            <Label>GSD Filter</Label>
                            <select
                              value={filters.gsd}
                              onChange={(e) => setFilters({...filters, gsd: e.target.value})}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            >
                              <option value="">All GSDs</option>
                              {gramaSewaDivisions.map((gsd) => (
                                <option key={gsd.id} value={gsd.id}>
                                  GSD {gsd.division_number}
                                </option>
                              ))}
                            </select>
                          </div>
                          
                          <div>
                            <Label>Date From</Label>
                            <input
                              type="date"
                              value={filters.dateFrom}
                              onChange={(e) => setFilters({...filters, dateFrom: e.target.value})}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            />
                          </div>
                          
                          <div>
                            <Label>Date To</Label>
                            <input
                              type="date"
                              value={filters.dateTo}
                              onChange={(e) => setFilters({...filters, dateTo: e.target.value})}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            />
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-4 mt-6">
                          <Button 
                            onClick={generateReport}
                            disabled={isGenerating}
                            className="flex items-center"
                          >
                            {isGenerating ? (
                              <>Generating...</>
                            ) : (
                              <>Generate Report</>
                            )}
                          </Button>
                          
                          {reportData && (
                            <div className="flex gap-2">
                              <Button 
                                onClick={exportReport}
                                variant="outline"
                                className="flex items-center"
                              >
                                Export JSON
                              </Button>
                              <Button 
                                onClick={() => exportReportAs('pdf')}
                                variant="outline"
                                className="flex items-center"
                              >
                                Export PDF
                              </Button>
                              <Button 
                                onClick={() => exportReportAs('docx')}
                                variant="outline"
                                className="flex items-center"
                              >
                                Export DOCX
                              </Button>
                            </div>
                          )}
                          
                          <Button 
                            onClick={() => {
                              setSelectedReport('')
                              setReportData(null)
                              setFilters({gsd: '', dateFrom: '', dateTo: '', category: '', status: '', farmer: ''})
                            }}
                            variant="outline"
                          >
                            Reset
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Report Results */}
                {reportData && renderReportTable()}
              </div>
            </div>
          )}

          {/* Settings Section */}
          {activeSection === "settings" && (
            <div className="space-y-6">
              {/* System Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>System Settings</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div>
                      <Label>System Name</Label>
                      <Input
                        defaultValue="HAMS - Haguranketha Agricultural Management System"
                        readOnly
                        className="bg-gray-100"
                      />
                    </div>
                    <div>
                      <Label>Default Admin Password</Label>
                      <Input
                        type="password"
                        defaultValue="password123"
                        readOnly
                        className="bg-gray-100"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Default password for the system administrator account (change recommended)
                      </p>
                    </div>
                    <div>
                      <Label>Next Available Farmer ID</Label>
                      <Input
                        value={nextFarmerId || 'F1'}
                        readOnly
                        className="bg-gray-100"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Auto-generated farmer IDs (F1, F2, F3...)
                      </p>
                    </div>
                    <div>
                      <Label>Next Available Customer ID</Label>
                      <Input
                        value="C1"
                        readOnly
                        className="bg-gray-100"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Auto-generated customer IDs (C1, C2, C3...)
                      </p>
                    </div>
                    <div>
                      <Label>Grama Sewa Divisions</Label>
                      <Input
                        value="131 Active Divisions"
                        readOnly
                        className="bg-gray-100"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Total number of active Grama Sewa Divisions
                      </p>
                    </div>
                    <div>
                      <Label>Admin Registration</Label>
                      <Select defaultValue="admin-only">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin-only">Admin Only</SelectItem>
                          <SelectItem value="disabled">Disabled</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-gray-500 mt-1">
                        Only admins can register new farmers
                      </p>
                    </div>
                    <div>
                      <Label>Customer Registration</Label>
                      <Select defaultValue="email-optional">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="email-optional">Email Optional</SelectItem>
                          <SelectItem value="email-required">Email Required</SelectItem>
                          <SelectItem value="disabled">Disabled</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-gray-500 mt-1">
                        Customer registration without email enabled
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Admin Account Management */}
              <Card>
                <CardHeader>
                  <CardTitle>Admin Account Management</CardTitle>
                  <p className="text-sm text-gray-600">
                    Change your admin account password and manage account settings
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-w-md">
                    <div>
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <Input
                        id="currentPassword"
                        type="password"
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                        className={passwordErrors.currentPassword ? "border-red-500" : ""}
                        placeholder="Enter your current password"
                      />
                      {passwordErrors.currentPassword && <p className="text-red-500 text-sm mt-1">{passwordErrors.currentPassword}</p>}
                    </div>
                    
                    <div>
                      <Label htmlFor="newPassword">New Password</Label>
                      <Input
                        id="newPassword"
                        type="password"
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                        className={passwordErrors.newPassword ? "border-red-500" : ""}
                        placeholder="Enter your new password"
                      />
                      {passwordErrors.newPassword && <p className="text-red-500 text-sm mt-1">{passwordErrors.newPassword}</p>}
                    </div>
                    
                    <div>
                      <Label htmlFor="confirmNewPassword">Confirm New Password</Label>
                      <Input
                        id="confirmNewPassword"
                        type="password"
                        value={passwordForm.confirmNewPassword}
                        onChange={(e) => setPasswordForm({...passwordForm, confirmNewPassword: e.target.value})}
                        className={passwordErrors.confirmNewPassword ? "border-red-500" : ""}
                        placeholder="Confirm your new password"
                      />
                      {passwordErrors.confirmNewPassword && <p className="text-red-500 text-sm mt-1">{passwordErrors.confirmNewPassword}</p>}
                    </div>
                    
                    <div className="flex justify-end gap-2 pt-4">
                      <Button variant="outline" onClick={() => {
                        setPasswordForm({
                          currentPassword: '',
                          newPassword: '',
                          confirmNewPassword: ''
                        })
                        setPasswordErrors({})
                      }}>
                        Reset
                      </Button>
                      <Button onClick={handlePasswordChange} disabled={passwordChangeLoading}>
                        {passwordChangeLoading ? 'Changing Password...' : 'Change Password'}
                      </Button>
                    </div>
                    
                    <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                      <p className="text-xs text-blue-800">
                        <strong>Default Admin Credentials:</strong><br />
                        Phone: +94770000000<br />
                        Password: password123<br />
                        <em>Please change these after first login for security.</em>
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
