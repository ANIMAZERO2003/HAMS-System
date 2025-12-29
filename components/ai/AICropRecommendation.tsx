"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { 
  Brain, 
  Leaf, 
  Sprout, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle, 
  Star,
  Loader,
  MapPin,
  Calendar,
  Thermometer,
  Droplets,
  Lightbulb,
  Target,
  Award
} from "lucide-react"

interface CropRecommendation {
  id: string
  name: string
  variety: string
  suitability_score: number
  expected_yield: number
  growing_season: string
  soil_requirements: string
  water_needs: string
  climate_suitability: string
  market_demand: number
  profitability: number
  difficulty_level: "Easy" | "Moderate" | "Advanced"
  growth_duration: string
  pest_resistance: number
  nutrition_value: number
  recommended_planting_time: string
  harvest_season: string
  precautions: string[]
  benefits: string[]
  ai_reasoning: string
  alternative_crops: string[]
}

export function AICropRecommendation() {
  const [recommendations, setRecommendations] = useState<CropRecommendation[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [selectedLand, setSelectedLand] = useState("")
  const [farmerPreferences, setFarmerPreferences] = useState({
    soil_type: "",
    location: "",
    experience_level: "beginner",
    budget_range: "medium",
    water_availability: "moderate",
    market_focus: "local"
  })
  const [analysisResults, setAnalysisResults] = useState<any>(null)

  const soilTypes = [
    { value: "clay", label: "Clay Soil", description: "Heavy, retains water well" },
    { value: "sandy", label: "Sandy Soil", description: "Light, drains quickly" },
    { value: "loam", label: "Loam Soil", description: "Well-balanced, ideal for most crops" },
    { value: "red-earth", label: "Red Earth", description: "Common in Sri Lanka, good drainage" },
    { value: "alluvial", label: "Alluvial Soil", description: "Fertile, found near rivers" }
  ]

  const locationOptions = [
    "Kandy", "Matale", "Nuwara Eliya", "Kegalle", "Colombo", 
    "Gampaha", "Kalutara", "Galle", "Matara", "Hambantota",
    "Anuradhapura", "Polonnaruwa", "Jaffna", "Mannar", "Kilinochchi"
  ]

  const generateRecommendations = async () => {
    setIsAnalyzing(true)
    setAnalysisResults(null)

    // Simulate AI analysis with sophisticated algorithm
    setTimeout(() => {
      const allCrops: CropRecommendation[] = [
        {
          id: "1",
          name: "Basmati Rice",
          variety: "Premium White",
          suitability_score: 95,
          expected_yield: 4.5,
          growing_season: "Yala & Maha",
          soil_requirements: "Clay or clay-loam with good water retention",
          water_needs: "High - 2000-2500mm",
          climate_suitability: "Tropical, 25-35°C",
          market_demand: 90,
          profitability: 85,
          difficulty_level: "Moderate",
          growth_duration: "120-150 days",
          pest_resistance: 75,
          nutrition_value: 88,
          recommended_planting_time: "Maha: Oct-Jan, Yala: May-Aug",
          harvest_season: "Maha: Feb-Apr, Yala: Aug-Oct",
          precautions: ["Monitor for blast disease", "Ensure proper water management"],
          benefits: ["High market value", "Export potential", "Nutritious staple"],
          ai_reasoning: "Your soil type and climate conditions are highly suitable for rice cultivation. The alluvial soil provides excellent water retention, and the moderate temperatures fall within the optimal range. Rice shows strong profitability in your area with established market channels.",
          alternative_crops: ["Samba Rice", "Red Rice", "Aromatic Rice"]
        },
        {
          id: "2", 
          name: "Tomatoes",
          variety: "Cherry Roma",
          suitability_score: 88,
          expected_yield: 35,
          growing_season: "Year-round (cooler months preferred)",
          soil_requirements: "Well-drained loam with organic matter",
          water_needs: "Moderate - 600-800mm",
          climate_suitability: "Cooler tropical, 18-27°C",
          market_demand: 95,
          profitability: 92,
          difficulty_level: "Easy",
          growth_duration: "90-120 days",
          pest_resistance: 70,
          nutrition_value: 92,
          recommended_planting_time: "Dec-Mar & Jun-Sep",
          harvest_season: "90 days after planting",
          precautions: ["Watch for late blight", "Support plants with stakes"],
          benefits: ["Quick returns", "High demand", "Good nutrition"],
          ai_reasoning: "Your location experiences ideal temperature ranges for tomato cultivation. The red earth soil type, when enriched with organic matter, provides excellent drainage. Cherry varieties show high market demand and quick returns with relatively low difficulty level.",
          alternative_crops: ["Bell Peppers", "Chili", "Eggplant"]
        },
        {
          id: "3",
          name: "Organic Vegetables",
          variety: "Mixed Leafy Greens",
          suitability_score: 82,
          expected_yield: 25,
          growing_season: "Year-round",
          soil_requirements: "Rich, well-drained soil with high organic content",
          water_needs: "Moderate - 500-700mm",
          climate_suitability: "Tropical, adaptable",
          market_demand: 88,
          profitability: 78,
          difficulty_level: "Easy",
          growth_duration: "45-90 days",
          pest_resistance: 65,
          nutrition_value: 95,
          recommended_planting_time: "Year-round successional planting",
          harvest_season: "45-90 days depending on variety",
          precautions: ["Ensure proper spacing", "Regular harvesting"],
          benefits: ["Organic premium", "Quick turnover", "Health benefits"],
          ai_reasoning: "Your farming experience and the focus on sustainable agriculture makes organic vegetables an excellent choice. The diverse climate allows for year-round cultivation with proper timing. Growing organic produce can command premium prices in local and export markets.",
          alternative_crops: ["Herbs", "Microgreens", "Baby Vegetables"]
        },
        {
          id: "4",
          name: "Cinnamon",
          variety: "True Cinnamon (Cinnamomum verum)",
          suitability_score: 90,
          expected_yield: 2.5,
          growing_season: "Perennial tree crop",
          soil_requirements: "Well-drained sandy loam to clay loam",
          water_needs: "Moderate - 1200-1500mm",
          climate_suitability: "Tropical, 24-28°C, high humidity",
          market_demand: 95,
          profitability: 98,
          difficulty_level: "Advanced",
          growth_duration: "3-5 years to first harvest",
          pest_resistance: 85,
          nutrition_value: 75,
          recommended_planting_time: "May-October (rainy season)",
          harvest_season: "Year-round after maturity",
          precautions: ["Requires patience for first harvest", "Proper pruning essential"],
          benefits: ["Very high export value", "Long-term income", "Sustainable crop"],
          ai_reasoning: "Sri Lanka's climate and soil conditions are ideal for cinnamon cultivation. The high humidity and tropical temperatures provide perfect growing conditions. While requiring patience for initial returns, cinnamon offers exceptional long-term profitability and global market demand.",
          alternative_crops: ["Cardamom", "Pepper", "Cloves"]
        }
      ]

      // Apply AI filtering based on farmer preferences
      let filteredCrops = allCrops.filter(crop => {
        if (farmerPreferences.experience_level === "beginner" && crop.difficulty_level === "Advanced") return false
        if (farmerPreferences.soil_type === "sandy" && crop.soil_requirements.includes("Clay")) return false
        return true
      })

      // Sort by suitability score and profitability
      filteredCrops.sort((a, b) => (b.suitability_score + b.profitability) - (a.suitability_score + a.profitability))

      setRecommendations(filteredCrops)

      // Generate analysis results
      const analysis = {
        soil_compatibility: Math.round((filteredCrops.reduce((acc, crop) => acc + crop.suitability_score, 0) / filteredCrops.length)),
        market_potential: Math.round(filteredCrops.reduce((acc, crop) => acc + crop.market_demand, 0) / filteredCrops.length),
        risk_assessment: "Low to Moderate",
        climate_fit: "Excellent",
        investment_required: farmerPreferences.budget_range === "low" ? "Rs. 50,000 - 100,000" : 
                            farmerPreferences.budget_range === "medium" ? "Rs. 100,000 - 250,000" : 
                            "Rs. 250,000+",
        expected_roi: "25-40% annually",
        sustainability_score: 88
      }

      setAnalysisResults(analysis)
      setIsAnalyzing(false)
    }, 3000)
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600 bg-green-100"
    if (score >= 80) return "text-blue-600 bg-blue-100"
    if (score >= 70) return "text-yellow-600 bg-yellow-100"
    return "text-red-600 bg-red-100"
  }

  const getDifficultyIcon = (level: string) => {
    switch (level) {
      case "Easy": return <CheckCircle className="h-4 w-4 text-green-600" />
      case "Moderate": return <AlertCircle className="h-4 w-4 text-yellow-600" />
      case "Advanced": return <Target className="h-4 w-4 text-red-600" />
      default: return null
    }
  }

  return (
    <div className="space-y-6">
      {/* AI Analysis Interface */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Brain className="h-6 w-6 mr-2 text-purple-600" />
            AI Crop Recommendation Engine
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <Label>Soil Type</Label>
              <Select value={farmerPreferences.soil_type} onValueChange={(value) => 
                setFarmerPreferences({...farmerPreferences, soil_type: value})
              }>
                <SelectTrigger>
                  <SelectValue placeholder="Select soil type" />
                </SelectTrigger>
                <SelectContent>
                  {soilTypes.map((soil) => (
                    <SelectItem key={soil.value} value={soil.value}>
                      {soil.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Location</Label>
              <Select value={farmerPreferences.location} onValueChange={(value) => 
                setFarmerPreferences({...farmerPreferences, location: value})
              }>
                <SelectTrigger>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  {locationOptions.map((location) => (
                    <SelectItem key={location} value={location}>
                      {location}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Experience Level</Label>
              <Select value={farmerPreferences.experience_level} onValueChange={(value) => 
                setFarmerPreferences({...farmerPreferences, experience_level: value})
              }>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="experienced">Experienced</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Budget Range</Label>
              <Select value={farmerPreferences.budget_range} onValueChange={(value) => 
                setFarmerPreferences({...farmerPreferences, budget_range: value})
              }>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low (Rs. 50K-100K)</SelectItem>
                  <SelectItem value="medium">Medium (Rs. 100K-250K)</SelectItem>
                  <SelectItem value="high">High (Rs. 250K+)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Water Availability</Label>
              <Select value={farmerPreferences.water_availability} onValueChange={(value) => 
                setFarmerPreferences({...farmerPreferences, water_availability: value})
              }>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Market Focus</Label>
              <Select value={farmerPreferences.market_focus} onValueChange={(value) => 
                setFarmerPreferences({...farmerPreferences, market_focus: value})
              }>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="local">Local Market</SelectItem>
                  <SelectItem value="regional">Regional Market</SelectItem>
                  <SelectItem value="export">Export Market</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button 
            onClick={generateRecommendations} 
            disabled={isAnalyzing || !farmerPreferences.soil_type || !farmerPreferences.location}
            className="w-full"
            size="lg"
          >
            {isAnalyzing ? (
              <>
                <Loader className="h-4 w-4 mr-2 animate-spin" />
                Analyzing with AI...
              </>
            ) : (
              <>
                <Brain className="h-4 w-4 mr-2" />
                Generate AI Recommendations
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysisResults && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
              AI Analysis Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{analysisResults.soil_compatibility}%</div>
                <div className="text-sm text-gray-600">Soil Compatibility</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{analysisResults.market_potential}%</div>
                <div className="text-sm text-gray-600">Market Potential</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{analysisResults.sustainability_score}%</div>
                <div className="text-sm text-gray-600">Sustainability Score</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <div className="text-lg font-bold text-yellow-600">{analysisResults.expected_roi}</div>
                <div className="text-sm text-gray-600">Expected ROI</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold flex items-center">
            <Award className="h-5 w-5 mr-2 text-yellow-600" />
            Top AI Recommendations for Your Farm
          </h3>
          
          {recommendations.map((crop) => (
            <Card key={crop.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-xl font-bold">{crop.name}</h4>
                    <p className="text-gray-600">{crop.variety}</p>
                    <div className="flex items-center space-x-2 mt-2">
                      {getDifficultyIcon(crop.difficulty_level)}
                      <span className="text-sm text-gray-600">{crop.difficulty_level} Level</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className={`${getScoreColor(crop.suitability_score)} mb-2`}>
                      {crop.suitability_score}% Match
                    </Badge>
                    <div className="text-2xl font-bold text-green-600">
                      Rs. {(crop.expected_yield * 1000).toLocaleString()}/acre
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <h5 className="font-semibold mb-2 flex items-center">
                      <Leaf className="h-4 w-4 mr-1 text-green-600" />
                      Growing Details
                    </h5>
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1 text-gray-400" />
                        {crop.growth_duration}
                      </div>
                      <div className="flex items-center">
                        <Droplets className="h-3 w-3 mr-1 text-blue-400" />
                        {crop.water_needs}
                      </div>
                      <div className="flex items-center">
                        <Thermometer className="h-3 w-3 mr-1 text-red-400" />
                        {crop.climate_suitability}
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h5 className="font-semibold mb-2 flex items-center">
                      <TrendingUp className="h-4 w-4 mr-1 text-blue-600" />
                      Market Analysis
                    </h5>
                    <div className="space-y-1 text-sm">
                      <div>Market Demand: {crop.market_demand}%</div>
                      <div>Profitability: {crop.profitability}%</div>
                      <div>Pest Resistance: {crop.pest_resistance}%</div>
                      <div>Nutrition Value: {crop.nutrition_value}%</div>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg mb-4">
                  <h5 className="font-semibold mb-2 flex items-center">
                    <Lightbulb className="h-4 w-4 mr-1 text-yellow-600" />
                    AI Reasoning
                  </h5>
                  <p className="text-sm text-gray-700">{crop.ai_reasoning}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h5 className="font-semibold text-red-600 mb-2">Precautions</h5>
                    <ul className="text-sm space-y-1">
                      {crop.precautions.map((precaution, index) => (
                        <li key={index} className="flex items-start">
                          <AlertCircle className="h-3 w-3 mr-1 text-red-500 mt-0.5" />
                          {precaution}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h5 className="font-semibold text-green-600 mb-2">Benefits</h5>
                    <ul className="text-sm space-y-1">
                      {crop.benefits.map((benefit, index) => (
                        <li key={index} className="flex items-start">
                          <CheckCircle className="h-3 w-3 mr-1 text-green-500 mt-0.5" />
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {crop.alternative_crops.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <h5 className="font-semibold mb-2">Alternative Recommendations</h5>
                    <div className="flex flex-wrap gap-2">
                      {crop.alternative_crops.map((alt, index) => (
                        <Badge key={index} variant="outline">
                          {alt}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex space-x-2 mt-4">
                  <Button className="flex-1">
                    <Sprout className="h-4 w-4 mr-2" />
                    Start Growing This Crop
                  </Button>
                  <Button variant="outline">
                    <Star className="h-4 w-4 mr-2" />
                    Save for Later
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}