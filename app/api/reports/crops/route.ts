import { NextRequest, NextResponse } from 'next/server'
import { getCropsReportData, getComprehensiveUserReportData } from '@/lib/database'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType } from 'docx'

interface UserData {
  id: string;
  farmer_id: string;
  fullName: string;
  phone: string;
  email: string;
  rating: number;
  subscriptionPlan: string;
  verificationStatus: boolean;
  dateJoined: string;
  accountStatus: boolean;
}

export async function GET(request: NextRequest) {
  try {
    // Simulate authentication check
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.includes('admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const gsd = searchParams.get('gsd')
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')
    const exportFormat = searchParams.get('export') // 'pdf' or 'docx'

    // Get real data from database
    const cropsData = await getCropsReportData(gsd || undefined, dateFrom || undefined, dateTo || undefined)
    const filteredData = cropsData

    // Get user data for contact information
    const usersData = await getComprehensiveUserReportData('farmer', gsd || undefined, 'active')
    const typedUsersData = usersData as UserData[]
    
    // Create a user lookup map
    const userMap = new Map(typedUsersData.map((user: UserData) => [user.farmer_id, user]))
    
    // Enhance crops data with user contact information
    const enhancedData = filteredData.map((crop: any) => {
      const user = userMap.get(crop.farmer_id)
      return {
        ...crop,
        farmerPhone: user?.phone || '',
        farmerEmail: user?.email || '',
        farmerRating: user?.rating || 0,
        farmerSubscription: user?.subscriptionPlan || 'Basic',
        farmerVerified: user?.verificationStatus || false,
        farmerDateJoined: user?.dateJoined || ''
      }
    })

    // If export format is specified, generate the document
    if (exportFormat === 'pdf' || exportFormat === 'docx') {
      const fileName = `crops-report-${new Date().toISOString().split('T')[0]}`
      
      if (exportFormat === 'pdf') {
        const pdfBytes = await generatePDFReport(enhancedData, { gsd, dateFrom, dateTo })
        return new NextResponse(pdfBytes as any, {
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${fileName}.pdf"`
          }
        })
      } else if (exportFormat === 'docx') {
        const docxBuffer = await generateDocxReport(enhancedData, { gsd, dateFrom, dateTo })
        return new NextResponse(docxBuffer as any, {
          headers: {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'Content-Disposition': `attachment; filename="${fileName}.docx"`
          }
        })
      }
    }

    // Calculate summary statistics from real data
    const summary = {
      totalCrops: enhancedData.length,
      totalFarmers: [...new Set(enhancedData.map((crop: any) => crop.farmerName))].length,
      totalArea: enhancedData.reduce((sum: number, crop: any) => sum + (crop.plantedArea || 0), 0),
      organicCertified: enhancedData.filter((crop: any) => crop.organicCertified).length,
      averageGrowth: enhancedData.length > 0 ? Math.round(enhancedData.reduce((sum: number, crop: any) => sum + (crop.currentGrowth || 0), 0) / enhancedData.length) : 0,
      estimatedTotalYield: enhancedData.reduce((sum: number, crop: any) => sum + (crop.estimatedYield || 0), 0),
      totalInvestment: enhancedData.reduce((sum: number, crop: any) => sum + ((crop.laborCosts || 0) + (crop.inputCosts || 0)), 0),
      activeCrops: enhancedData.filter((crop: any) => crop.status === 'Active').length,
      harvestReady: enhancedData.filter((crop: any) => crop.status === 'Harvest').length,
      // User statistics
      verifiedFarmers: enhancedData.filter((crop: any) => crop.farmerVerified).length,
      premiumFarmers: enhancedData.filter((crop: any) => crop.farmerSubscription === 'Premium').length,
      activeFarmers: typedUsersData.filter((user: UserData) => user.accountStatus).length,
      totalFarmersRegistered: typedUsersData.length
    }

    // GSD breakdown
    const gsdBreakdown = enhancedData.reduce((acc: any, crop: any) => {
      if (!acc[crop.gsd]) {
        acc[crop.gsd] = {
          count: 0,
          totalArea: 0,
          farmers: [],
          crops: []
        }
      }
      acc[crop.gsd].count += 1
      acc[crop.gsd].totalArea += crop.plantedArea || 0
      acc[crop.gsd].farmers.push(crop.farmerName)
      acc[crop.gsd].crops.push(crop.cropName)
      return acc
    }, {} as Record<string, { count: number; totalArea: number; farmers: string[]; crops: string[] }>)

    return NextResponse.json({
      success: true,
      data: enhancedData,
      summary,
      gsdBreakdown,
      usersData: typedUsersData,
      metadata: {
        gsdFilter: gsd,
        dateRange: { from: dateFrom, to: dateTo },
        generatedAt: new Date().toISOString(),
        totalRecords: enhancedData.length,
        exportFormats: ['pdf', 'docx'],
        userStats: {
          totalFarmers: typedUsersData.length,
          activeFarmers: typedUsersData.filter((user: UserData) => user.accountStatus).length,
          verifiedFarmers: typedUsersData.filter((user: UserData) => user.verificationStatus).length,
          premiumFarmers: typedUsersData.filter((user: UserData) => user.subscriptionPlan === 'Premium').length
        }
      }
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: 'Failed to generate crops report',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

async function generatePDFReport(data: any[], filters: any) {
  const pdfDoc = await PDFDocument.create()
  const page = pdfDoc.addPage([595, 842]) // A4 size
  const { width, height } = page.getSize()
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

  let yPosition = height - 50
  
  // Title
  page.drawText('HAMS - Crops Report', {
    x: 50,
    y: yPosition,
    size: 20,
    font: fontBold,
    color: rgb(0, 0.5, 0)
  })
  
  yPosition -= 30
  
  // Filters
  if (filters.gsd || filters.dateFrom || filters.dateTo) {
    page.drawText('Filters:', {
      x: 50,
      y: yPosition,
      size: 12,
      font: fontBold
    })
    yPosition -= 15
    
    const filterText = [
      filters.gsd ? `GSD: ${filters.gsd}` : '',
      filters.dateFrom ? `From: ${filters.dateFrom}` : '',
      filters.dateTo ? `To: ${filters.dateTo}` : ''
    ].filter(Boolean).join(' | ')
    
    page.drawText(filterText, {
      x: 50,
      y: yPosition,
      size: 10,
      font
    })
    yPosition -= 20
  }
  
  // Summary
  page.drawText('Summary:', {
    x: 50,
    y: yPosition,
    size: 12,
    font: fontBold
  })
  yPosition -= 15
  
  const summary = [
    `Total Crops: ${data.length}`,
    `Total Farmers: ${[...new Set(data.map((crop: any) => crop.farmerName))].length}`,
    `Total Area: ${data.reduce((sum: number, crop: any) => sum + (crop.plantedArea || 0), 0).toFixed(2)} hectares`,
    `Organic Certified: ${data.filter((crop: any) => crop.organicCertified).length}`,
    `Average Growth: ${data.length > 0 ? Math.round(data.reduce((sum: number, crop: any) => sum + (crop.currentGrowth || 0), 0) / data.length) : 0}%`,
    `Verified Farmers: ${data.filter((crop: any) => crop.farmerVerified).length}`,
    `Premium Farmers: ${data.filter((crop: any) => crop.farmerSubscription === 'Premium').length}`
  ]
  
  summary.forEach(line => {
    page.drawText(line, {
      x: 50,
      y: yPosition,
      size: 10,
      font
    })
    yPosition -= 12
  })
  
  yPosition -= 20
  
  // Table headers
  const headers = ['Farmer', 'Crop', 'Area (ha)', 'Stage', 'Growth %']
  const colWidths = [120, 120, 60, 80, 60]
  let xPosition = 50
  
  headers.forEach((header, index) => {
    page.drawText(header, {
      x: xPosition,
      y: yPosition,
      size: 10,
      font: fontBold
    })
    xPosition += colWidths[index]
  })
  
  yPosition -= 15
  
  // Table data (first 20 rows)
  data.slice(0, 20).forEach((crop: any) => {
    xPosition = 50
    const rowData = [
      crop.farmerName || 'N/A',
      crop.cropName || 'N/A',
      (crop.plantedArea || 0).toString(),
      crop.currentStage || 'N/A',
      (crop.currentGrowth || 0) + '%'
    ]
    
    rowData.forEach((cell, index) => {
      page.drawText(cell, {
        x: xPosition,
        y: yPosition,
        size: 8,
        font
      })
      xPosition += colWidths[index]
    })
    
    yPosition -= 12
  })
  
  if (data.length > 20) {
    page.drawText(`... and ${data.length - 20} more records`, {
      x: 50,
      y: yPosition,
      size: 8,
      font: fontBold
    })
  }
  
  // Footer
  page.drawText(`Generated on: ${new Date().toLocaleString()}`, {
    x: 50,
    y: 30,
    size: 8,
    font
  })
  
  page.drawText('HAMS - Haguranketha Agricultural Management System', {
    x: 50,
    y: 20,
    size: 8,
    font
  })
  
  return await pdfDoc.save()
}

async function generateDocxReport(data: any[], filters: any): Promise<Buffer> {
  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        // Title
        new Paragraph({
          children: [
            new TextRun({
              text: "HAMS - Crops Report",
              bold: true,
              size: 32,
              color: "008000"
            })
          ],
          spacing: { after: 400 }
        }),
        
        // Filters
        ...(filters.gsd || filters.dateFrom || filters.dateTo ? [
          new Paragraph({
            children: [
              new TextRun({
                text: "Filters:",
                bold: true,
                size: 24
              })
            ],
            spacing: { after: 200 }
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: [
                  filters.gsd ? `GSD: ${filters.gsd}` : '',
                  filters.gsd && (filters.dateFrom || filters.dateTo) ? ' | ' : '',
                  filters.dateFrom ? `From: ${filters.dateFrom}` : '',
                  filters.dateFrom && filters.dateTo ? ' | ' : '',
                  filters.dateTo ? `To: ${filters.dateTo}` : ''
                ].filter(Boolean).join(''),
                size: 20
              })
            ],
            spacing: { after: 300 }
          })
        ] : []),
        
        // Summary
        new Paragraph({
          children: [
            new TextRun({
              text: "Summary:",
              bold: true,
              size: 24
            })
          ],
          spacing: { after: 200 }
        }),
        
        ...[
          `Total Crops: ${data.length}`,
          `Total Farmers: ${[...new Set(data.map((crop: any) => crop.farmerName))].length}`,
          `Total Area: ${data.reduce((sum: number, crop: any) => sum + (crop.plantedArea || 0), 0).toFixed(2)} hectares`,
          `Organic Certified: ${data.filter((crop: any) => crop.organicCertified).length}`,
          `Average Growth: ${data.length > 0 ? Math.round(data.reduce((sum: number, crop: any) => sum + (crop.currentGrowth || 0), 0) / data.length) : 0}%`,
          `Verified Farmers: ${data.filter((crop: any) => crop.farmerVerified).length}`,
          `Premium Farmers: ${data.filter((crop: any) => crop.farmerSubscription === 'Premium').length}`
        ].map(stat => 
          new Paragraph({
            children: [
              new TextRun({
                text: stat,
                size: 20
              })
            ],
            spacing: { after: 100 }
          })
        ),
        
        new Paragraph({
          children: [
            new TextRun({
              text: "",
            })
          ],
          spacing: { after: 300 }
        }),
        
        // Data table
        new Paragraph({
          children: [
            new TextRun({
              text: "Detailed Data:",
              bold: true,
              size: 24
            })
          ],
          spacing: { after: 200 }
        }),
        
        // Table headers
        new Table({
          width: {
            size: 100,
            type: WidthType.PERCENTAGE
          },
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: "Farmer",
                          bold: true,
                          size: 20
                        })
                      ]
                    })
                  ]
                }),
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: "Crop",
                          bold: true,
                          size: 20
                        })
                      ]
                    })
                  ]
                }),
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: "Area (ha)",
                          bold: true,
                          size: 20
                        })
                      ]
                    })
                  ]
                }),
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: "Stage",
                          bold: true,
                          size: 20
                        })
                      ]
                    })
                  ]
                }),
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: "Growth %",
                          bold: true,
                          size: 20
                        })
                      ]
                    })
                  ]
                })
              ]
            }),
            
            // Table data (first 20 rows)
            ...data.slice(0, 20).map((crop: any) => 
              new TableRow({
                children: [
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: crop.farmerName || 'N/A',
                            size: 18
                          })
                        ]
                      })
                    ]
                  }),
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: crop.cropName || 'N/A',
                            size: 18
                          })
                        ]
                      })
                    ]
                  }),
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: (crop.plantedArea || 0).toString(),
                            size: 18
                          })
                        ]
                      })
                    ]
                  }),
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: crop.currentStage || 'N/A',
                            size: 18
                          })
                        ]
                      })
                    ]
                  }),
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: (crop.currentGrowth || 0) + '%',
                            size: 18
                          })
                        ]
                      })
                    ]
                  })
                ]
              })
            )
          ]
        }),
        
        // Note about additional records
        ...(data.length > 20 ? [
          new Paragraph({
            children: [
              new TextRun({
                text: `... and ${data.length - 20} more records`,
                italics: true,
                size: 18
              })
            ],
            spacing: { before: 200 }
          })
        ] : []),
        
        // Footer
        new Paragraph({
          children: [
            new TextRun({
              text: `Generated on: ${new Date().toLocaleString()}`,
              size: 16
            })
          ],
          spacing: { before: 400 }
        }),
        
        new Paragraph({
          children: [
            new TextRun({
              text: "HAMS - Haguranketha Agricultural Management System",
              size: 16
            })
          ]
        })
      ]
    }]
  })
  
  return await Packer.toBuffer(doc)
}
