"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  Cloud, 
  Sun, 
  CloudRain, 
  Wind, 
  Droplets, 
  Thermometer,
  Eye,
  Gauge,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Loader
} from "lucide-react"

interface WeatherData {
  temperature: number
  condition: string
  humidity: number
  windSpeed: number
  pressure: number
  visibility: number
  uvIndex: number
  location: string
  lastUpdated: string
  forecast: {
    day: string
    high: number
    low: number
    condition: string
    icon: string
  }[]
}

export function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [location, setLocation] = useState("Colombo")
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  useEffect(() => {
    fetchWeatherData()
  }, [location])

  const fetchWeatherData = async () => {
    setIsLoading(true)
    // Simulate API call with realistic data
    setTimeout(() => {
      const weatherData: WeatherData = {
        temperature: 28 + Math.random() * 8, // 28-36°C
        condition: ["Sunny", "Partly Cloudy", "Cloudy", "Light Rain"][Math.floor(Math.random() * 4)],
        humidity: 65 + Math.random() * 25, // 65-90%
        windSpeed: 5 + Math.random() * 15, // 5-20 km/h
        pressure: 1010 + Math.random() * 20, // 1010-1030 hPa
        visibility: 8 + Math.random() * 7, // 8-15 km
        uvIndex: Math.floor(6 + Math.random() * 4), // 6-10
        location: location,
        lastUpdated: new Date().toLocaleString(),
        forecast: [
          { day: "Today", high: 32, low: 24, condition: "Sunny", icon: "☀️" },
          { day: "Tomorrow", high: 30, low: 23, condition: "Partly Cloudy", icon: "⛅" },
          { day: "Wednesday", high: 28, low: 22, condition: "Light Rain", icon: "🌧️" },
          { day: "Thursday", high: 31, low: 25, condition: "Sunny", icon: "☀️" },
          { day: "Friday", high: 29, low: 24, condition: "Cloudy", icon: "☁️" },
        ]
      }
      setWeather(weatherData)
      setLastUpdate(new Date())
      setIsLoading(false)
    }, 1500)
  }

  const getWeatherIcon = (condition: string, size = "h-8 w-8") => {
    switch (condition.toLowerCase()) {
      case "sunny":
        return <Sun className={`${size} text-yellow-500`} />
      case "partly cloudy":
      case "cloudy":
        return <Cloud className={`${size} text-gray-500`} />
      case "light rain":
      case "rainy":
        return <CloudRain className={`${size} text-blue-500`} />
      default:
        return <Sun className={`${size} text-yellow-500`} />
    }
  }

  const getAgriculturalAdvice = () => {
    if (!weather) return ""
    
    const { temperature, condition, humidity, windSpeed } = weather
    
    if (temperature > 32) {
      return "High temperature detected. Ensure adequate irrigation and provide shade for sensitive crops."
    } else if (temperature < 20) {
      return "Cool weather ideal for cold-season crops. Consider planting leafy vegetables."
    } else if (condition.includes("rain")) {
      return "Rainfall expected. Delay irrigation and ensure proper drainage to prevent waterlogging."
    } else if (humidity > 80) {
      return "High humidity may increase disease risk. Monitor for fungal infections and improve air circulation."
    } else if (windSpeed > 20) {
      return "Strong winds detected. Secure young plants and postpone spraying operations."
    } else {
      return "Weather conditions are favorable for most agricultural activities."
    }
  }

  if (isLoading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center">
            <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
            Weather Update
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-48">
            <Loader className="h-8 w-8 animate-spin text-green-600" />
            <span className="ml-2">Loading weather data...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!weather) return null

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center">
            <Cloud className="h-5 w-5 mr-2 text-blue-500" />
            Weather Dashboard
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Select value={location} onValueChange={setLocation}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Colombo">Colombo</SelectItem>
                <SelectItem value="Kandy">Kandy</SelectItem>
                <SelectItem value="Matale">Matale</SelectItem>
                <SelectItem value="Nuwara Eliya">Nuwara Eliya</SelectItem>
                <SelectItem value="Gampaha">Gampaha</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={fetchWeatherData}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Weather */}
        <div className="bg-gradient-to-r from-blue-500 to-green-500 text-white p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-3xl font-bold">{Math.round(weather.temperature)}°C</div>
              <div className="text-sm opacity-90">{weather.condition}</div>
              <div className="text-xs opacity-75">{weather.location}</div>
            </div>
            <div className="text-right">
              {getWeatherIcon(weather.condition, "h-12 w-12")}
              <div className="text-xs mt-1">Last updated: {weather.lastUpdated}</div>
            </div>
          </div>
        </div>

        {/* Weather Details Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center space-x-2 p-2 bg-blue-50 rounded">
            <Droplets className="h-5 w-5 text-blue-600" />
            <div>
              <div className="text-sm text-gray-600">Humidity</div>
              <div className="font-semibold">{Math.round(weather.humidity)}%</div>
            </div>
          </div>
          <div className="flex items-center space-x-2 p-2 bg-green-50 rounded">
            <Wind className="h-5 w-5 text-green-600" />
            <div>
              <div className="text-sm text-gray-600">Wind</div>
              <div className="font-semibold">{Math.round(weather.windSpeed)} km/h</div>
            </div>
          </div>
          <div className="flex items-center space-x-2 p-2 bg-yellow-50 rounded">
            <Gauge className="h-5 w-5 text-yellow-600" />
            <div>
              <div className="text-sm text-gray-600">Pressure</div>
              <div className="font-semibold">{Math.round(weather.pressure)} hPa</div>
            </div>
          </div>
          <div className="flex items-center space-x-2 p-2 bg-purple-50 rounded">
            <Eye className="h-5 w-5 text-purple-600" />
            <div>
              <div className="text-sm text-gray-600">Visibility</div>
              <div className="font-semibold">{Math.round(weather.visibility)} km</div>
            </div>
          </div>
        </div>

        {/* Agricultural Advisory */}
        <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg">
          <div className="flex items-start space-x-2">
            <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
            <div>
              <div className="font-semibold text-amber-800 mb-1">Agricultural Advisory</div>
              <div className="text-sm text-amber-700">{getAgriculturalAdvice()}</div>
            </div>
          </div>
        </div>

        {/* 5-Day Forecast */}
        <div>
          <h4 className="font-semibold mb-3">5-Day Forecast</h4>
          <div className="space-y-2">
            {weather.forecast.map((day, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{day.icon}</span>
                  <div>
                    <div className="font-medium">{day.day}</div>
                    <div className="text-sm text-gray-600">{day.condition}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">{day.high}° / {day.low}°</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}