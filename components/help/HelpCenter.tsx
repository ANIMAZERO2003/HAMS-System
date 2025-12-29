"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  HelpCircle, 
  Search, 
  Book, 
  Video, 
  MessageCircle, 
  Mail, 
  Phone, 
  Download,
  ChevronRight,
  Star,
  Clock,
  User,
  Lightbulb,
  AlertCircle,
  CheckCircle,
  Leaf,
  BarChart3,
  Cloud,
  Bell,
  Database,
  Settings
} from "lucide-react"

export function HelpCenter() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")

  const downloadGuide = () => {
    const guideContent = `HAMS Farmer Guide
==================

Welcome to the Haguranketha Agricultural Management System (HAMS)!

This comprehensive guide will help you make the most of your farming experience.

TABLE OF CONTENTS
================

1. Getting Started
   - Account Setup
   - Farm Profile Configuration
   - Basic Navigation

2. Core Features
   - Land Management
   - Crop Management
   - Harvest Records
   - Sales & Finance
   - Equipment Management

3. Advanced Tools
   - AI Crop Recommendations
   - Weather Integration
   - Analytics & Reports
   - Notifications

4. Troubleshooting
   - Common Issues
   - Data Import/Export
   - Account Management

GETTING STARTED
=============

Account Setup:
- Register with your full name, phone number, and select your role
- Choose your Grama Sewa Division from the available options
- Verify your account via SMS or email

Farm Profile:
- Navigate to "Land Management" to add your land parcels
- Include GPS coordinates, soil type, and land size
- Register crops with planting dates and expected harvest times
- Set up equipment with maintenance schedules

CORE FEATURES
===========

Land Management:
- Add multiple land parcels with detailed information
- Track soil health and land usage
- Monitor land productivity over time
- Generate land utilization reports

Crop Management:
- Record planting and harvesting activities
- Track crop health and growth stages
- Set irrigation and fertilization schedules
- Monitor pest and disease issues

Harvest Records:
- Log harvest quantities and quality grades
- Track yield performance across seasons
- Generate harvest analytics
- Plan future planting based on historical data

Sales & Finance:
- Record sales transactions and customer information
- Track income and expenses
- Generate financial reports
- Monitor market trends and pricing

ADVANCED TOOLS
============

AI Recommendations:
- Receive personalized crop suggestions
- Get optimal planting and harvesting times
- Access weather-based farming advice
- Monitor soil health recommendations

Weather Integration:
- View real-time weather data
- Receive agricultural advisories
- Get irrigation recommendations
- Monitor pest risk assessments

Analytics:
- Track farm performance metrics
- Generate custom reports
- Compare seasonal data
- Monitor financial trends

TROUBLESHOOTING
==============

Common Issues:
- Data not saving: Check internet connection and try again
- Slow loading: Clear browser cache or try a different browser
- Login problems: Reset password or contact support

Data Management:
- Export data: Use Data Management section for CSV/Excel exports
- Import data: Follow format guidelines in Data Management
- Backup: Data is automatically backed up to secure servers

For additional support:
- Email: support@hams.lk
- Phone: +94 11 123 4567
- Live Chat: Available 9 AM - 6 PM

Last Updated: December 2025
Version: 1.0
`

    const blob = new Blob([guideContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'HAMS_Farmer_Guide.txt'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const helpCategories = [
    { id: "getting-started", title: "Getting Started", icon: Book, color: "blue" },
    { id: "features", title: "Features & Tools", icon: Star, color: "green" },
    { id: "troubleshooting", title: "Troubleshooting", icon: AlertCircle, color: "red" },
    { id: "faq", title: "FAQ", icon: HelpCircle, color: "yellow" },
    { id: "contact", title: "Contact Support", icon: MessageCircle, color: "purple" }
  ]

  const helpArticles = [
    {
      id: 1,
      category: "getting-started",
      title: "Complete Setup Guide",
      description: "Step-by-step guide to set up your farm profile and get started with HAMS",
      readTime: "5 min read",
      difficulty: "Beginner",
      rating: 4.9,
      featured: true,
      content: `
        <h3>Welcome to HAMS!</h3>
        <p>This comprehensive guide will help you set up your farm profile and start using all the powerful features of the Haguranketha Agricultural Management System.</p>
        
        <h4>Step 1: Create Your Account</h4>
        <ul>
          <li>Click "Register Now" on the homepage</li>
          <li>Choose your role (Farmer, Customer, or Admin)</li>
          <li>Fill in your personal details</li>
          <li>Select your Grama Sewa Division</li>
        </ul>
        
        <h4>Step 2: Set Up Your Farm Profile</h4>
        <ul>
          <li>Navigate to "Land Management" in your dashboard</li>
          <li>Add your land parcels with GPS coordinates</li>
          <li>Register your crops and set planting schedules</li>
          <li>Configure equipment and maintenance schedules</li>
        </ul>
        
        <h4>Step 3: Explore AI Features</h4>
        <ul>
          <li>Visit "AI Recommendations" for personalized crop advice</li>
          <li>Check "Weather & Climate" for farming insights</li>
          <li>Set up notifications for important alerts</li>
          <li>Start recording your harvests and sales</li>
        </ul>
      `
    },
    {
      id: 2,
      category: "features",
      title: "AI Crop Recommendations",
      description: "Learn how to use AI-powered insights to optimize your crop yields",
      readTime: "8 min read",
      difficulty: "Intermediate",
      rating: 4.8,
      featured: true,
      content: `
        <h3>AI Crop Recommendations</h3>
        <p>HAMS uses advanced machine learning to provide personalized recommendations based on:</p>
        
        <h4>Data Sources</h4>
        <ul>
          <li>Your farm's soil composition and history</li>
          <li>Local weather patterns and forecasts</li>
          <li>Market demand and pricing trends</li>
          <li>Optimal planting and harvest timing</li>
        </ul>
        
        <h4>How to Use</h4>
        <ol>
          <li>Navigate to "AI Recommendations" in your dashboard</li>
          <li>Select the land parcel you want advice for</li>
          <li>Choose your preferred crop or let AI suggest options</li>
          <li>Review the detailed recommendations and action items</li>
        </ol>
        
        <h4>Features</h4>
        <ul>
          <li>Yield optimization suggestions</li>
          <li>Pest and disease prevention advice</li>
          <li>Irrigation recommendations</li>
          <li>Market timing insights</li>
        </ul>
      `
    },
    {
      id: 3,
      category: "troubleshooting",
      title: "Common Data Import Issues",
      description: "Fix problems with importing your farm data from other systems",
      readTime: "3 min read",
      difficulty: "Beginner",
      rating: 4.7,
      featured: false,
      content: `
        <h3>Common Data Import Issues</h3>
        
        <h4>Problem: File Format Not Supported</h4>
        <p><strong>Solution:</strong> HAMS supports CSV, JSON, and XLSX formats. Ensure your file is in one of these formats.</p>
        
        <h4>Problem: Large File Upload Fails</h4>
        <p><strong>Solution:</strong> Files larger than 10MB may fail. Split large datasets into smaller files.</p>
        
        <h4>Problem: Data Validation Errors</h4>
        <p><strong>Solution:</strong> Check that your data follows the required field structure and data types.</p>
        
        <h4>Problem: Duplicate Records</h4>
        <p><strong>Solution:</strong> Remove duplicates before importing or use the merge option during import.</p>
      `
    },
    {
      id: 4,
      category: "features",
      title: "Weather Integration Guide",
      description: "Maximize your farming efficiency with real-time weather data",
      readTime: "6 min read",
      difficulty: "Intermediate",
      rating: 4.6,
      featured: false,
      content: `
        <h3>Weather Integration Guide</h3>
        <p>HAMS provides comprehensive weather data to help you make informed farming decisions.</p>
        
        <h4>Weather Dashboard Features</h4>
        <ul>
          <li>Current conditions and forecast</li>
          <li>Agricultural advisories</li>
          <li>Irrigation recommendations</li>
          <li>Pest risk assessments</li>
        </ul>
        
        <h4>Using Weather Data</h4>
        <ol>
          <li>Check daily weather updates in your dashboard</li>
          <li>Review agricultural advisories before field operations</li>
          <li>Use rainfall data for irrigation planning</li>
          <li>Monitor temperature trends for crop protection</li>
        </ol>
      `
    }
  ]

  const videoTutorials = [
    {
      title: "Getting Started with HAMS",
      duration: "12:34",
      views: "2.1K",
      thumbnail: "🎥"
    },
    {
      title: "Setting Up AI Recommendations",
      duration: "8:45",
      views: "1.5K",
      thumbnail: "🎥"
    },
    {
      title: "Recording Harvest Data",
      duration: "6:23",
      views: "987",
      thumbnail: "🎥"
    },
    {
      title: "Managing Sales & Finance",
      duration: "10:12",
      views: "1.2K",
      thumbnail: "🎥"
    }
  ]

  const faqs = [
    {
      question: "How do I change my Grama Sewa Division?",
      answer: "Contact your local agricultural officer to update your division. The system is designed to serve all 131 GSDs in your region."
    },
    {
      question: "Can I export my data to other farm management systems?",
      answer: "Yes! HAMS supports CSV, JSON, and Excel exports. Use the Data Management section to export your data in various formats."
    },
    {
      question: "How accurate are the AI recommendations?",
      answer: "Our AI models achieve 85-92% accuracy based on local conditions, weather patterns, and historical data. Recommendations are updated daily."
    },
    {
      question: "Is my data secure?",
      answer: "Absolutely! We use enterprise-grade encryption and follow strict data protection protocols. Your farm data is never shared with third parties."
    },
    {
      question: "Can multiple farmers share the same account?",
      answer: "Each farmer needs their own account for proper data management. You can share specific reports or insights with team members."
    }
  ]

  const filteredArticles = helpArticles.filter(article => {
    const matchesSearch = searchQuery === "" || 
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || article.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "Book": return Book
      case "Star": return Star
      case "AlertCircle": return AlertCircle
      case "HelpCircle": return HelpCircle
      case "MessageCircle": return MessageCircle
      default: return HelpCircle
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <HelpCircle className="h-6 w-6 mr-2 text-blue-600" />
            HAMS Help Center
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search help articles, tutorials, or FAQs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={downloadGuide}>
                <Download className="h-4 w-4 mr-2" />
                Download Guide
              </Button>
              <Button>
                <MessageCircle className="h-4 w-4 mr-2" />
                Contact Support
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="articles" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="articles">Help Articles</TabsTrigger>
          <TabsTrigger value="videos">Video Tutorials</TabsTrigger>
          <TabsTrigger value="faq">FAQ</TabsTrigger>
          <TabsTrigger value="support">Support</TabsTrigger>
        </TabsList>

        <TabsContent value="articles" className="space-y-4">
          {/* Categories */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedCategory === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory("all")}
            >
              All Categories
            </Button>
            {helpCategories.map((category) => {
              const Icon = category.icon
              return (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                >
                  <Icon className="h-4 w-4 mr-1" />
                  {category.title}
                </Button>
              )
            })}
          </div>

          {/* Articles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredArticles.map((article) => (
              <Card key={article.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="secondary">{article.difficulty}</Badge>
                    {article.featured && (
                      <Badge className="bg-yellow-100 text-yellow-800">Featured</Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg">{article.title}</CardTitle>
                  <p className="text-sm text-gray-600">{article.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {article.readTime}
                    </div>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 mr-1 fill-yellow-400 text-yellow-400" />
                      {article.rating}
                    </div>
                  </div>
                  <Button variant="outline" className="w-full">
                    Read Article
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="videos" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {videoTutorials.map((video, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <div className="aspect-video bg-gray-200 rounded-lg flex items-center justify-center mb-4">
                    <span className="text-4xl">{video.thumbnail}</span>
                  </div>
                  <h4 className="font-semibold mb-2">{video.title}</h4>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>{video.duration}</span>
                    <span>{video.views} views</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="faq" className="space-y-4">
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <HelpCircle className="h-5 w-5 mr-2 text-blue-600" />
                    {faq.question}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700">{faq.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="support" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MessageCircle className="h-5 w-5 mr-2 text-blue-600" />
                  Contact Support
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                  <Mail className="h-5 w-5 text-blue-600" />
                  <div>
                    <div className="font-medium">Email Support</div>
                    <div className="text-sm text-gray-600">support@hams.lk</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                  <Phone className="h-5 w-5 text-green-600" />
                  <div>
                    <div className="font-medium">Phone Support</div>
                    <div className="text-sm text-gray-600">+94 11 123 4567</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                  <User className="h-5 w-5 text-purple-600" />
                  <div>
                    <div className="font-medium">Live Chat</div>
                    <div className="text-sm text-gray-600">Available 9 AM - 6 PM</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start" variant="outline" onClick={downloadGuide}>
                  <Download className="h-4 w-4 mr-2" />
                  Download User Manual
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Book className="h-4 w-4 mr-2" />
                  Browse All Tutorials
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Submit Feedback
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Report an Issue
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}