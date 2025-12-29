"use client"

import { useState, useEffect } from "react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts"

interface SalesChartProps {
  data?: any[]
  type?: "line" | "bar" | "pie"
  title?: string
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

export function SalesChart({ data, type = "line", title = "Sales Analytics" }: SalesChartProps) {
  const [chartData, setChartData] = useState(data || [])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate loading and set up zero data when no actual data is available
    const timer = setTimeout(() => {
      if (!data || (Array.isArray(data) && data.length === 0)) {
        // Show zero values when no data is available
        const zeroData = [
          { month: "Jan", sales: 0, orders: 0, customers: 0 },
          { month: "Feb", sales: 0, orders: 0, customers: 0 },
          { month: "Mar", sales: 0, orders: 0, customers: 0 },
          { month: "Apr", sales: 0, orders: 0, customers: 0 },
          { month: "May", sales: 0, orders: 0, customers: 0 },
          { month: "Jun", sales: 0, orders: 0, customers: 0 },
          { month: "Jul", sales: 0, orders: 0, customers: 0 },
          { month: "Aug", sales: 0, orders: 0, customers: 0 },
          { month: "Sep", sales: 0, orders: 0, customers: 0 },
          { month: "Oct", sales: 0, orders: 0, customers: 0 },
          { month: "Nov", sales: 0, orders: 0, customers: 0 },
          { month: "Dec", sales: 0, orders: 0, customers: 0 },
        ]
        setChartData(zeroData)
      } else {
        setChartData(data)
      }
      setIsLoading(false)
    }, 1000)

    return () => clearTimeout(timer)
  }, [data])

  if (isLoading) {
    return (
      <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        <span className="ml-2 text-gray-600">Loading chart data...</span>
      </div>
    )
  }

  const renderChart = () => {
    switch (type) {
      case "bar":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value: any) => [`Rs. ${value.toLocaleString()}`, 'Sales']} />
              <Legend />
              <Bar dataKey="sales" fill="#10b981" name="Sales (Rs.)" />
            </BarChart>
          </ResponsiveContainer>
        )

      case "pie":
        const pieData = chartData.slice(0, 6).map((item, index) => ({
          name: item.month,
          value: item.sales,
          color: COLORS[index % COLORS.length],
        }))
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: any) => [`Rs. ${value.toLocaleString()}`, 'Sales']} />
            </PieChart>
          </ResponsiveContainer>
        )

      default:
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value: any) => [`Rs. ${value.toLocaleString()}`, 'Sales']} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="sales" 
                stroke="#10b981" 
                strokeWidth={3}
                dot={{ fill: "#10b981", strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
                name="Sales (Rs.)"
              />
              <Line 
                type="monotone" 
                dataKey="orders" 
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
                name="Orders"
              />
            </LineChart>
          </ResponsiveContainer>
        )
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      {renderChart()}
    </div>
  )
}