import { NextRequest, NextResponse } from 'next/server'
import { getUsersReportData, getComprehensiveUserReportData } from '@/lib/database'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType } from 'docx'

interface UserData {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  role: string;
  farmer_id: string;
  customer_id: string;
  gsd: string;
  location: string;
  accountStatus: boolean;
  verificationStatus: boolean;
  rating: number;
  subscriptionPlan: string;
  organicCertified: boolean;
  cooperativeMember: boolean;
  deviceType: string;
  cropsCount: number;
  harvestsCount: number;
  landsCount: number;
  equipmentCount: number;
  marketplaceProducts: number;
  totalRevenue: number;
  transactionCount: number;
  dateJoined: string;
}

export async function GET(request: NextRequest) {
  try {
    // Simulate authentication check
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.includes('admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const role = searchParams.get('role')
    const gsd = searchParams.get('gsd')
    const status = searchParams.get('status')
    const exportFormat = searchParams.get('export') // 'pdf' or 'docx'

    // Get real data from database using comprehensive function
    const usersData = await getComprehensiveUserReportData(role || undefined, gsd || undefined, status || undefined)
    const typedUsersData = usersData as UserData[]

    // If export format is specified, generate the document
    if (exportFormat === 'pdf' || exportFormat === 'docx') {
      const fileName = `users-report-${new Date().toISOString().split('T')[0]}`
      
      if (exportFormat === 'pdf') {
        const pdfBytes = await generatePDFReport(typedUsersData, { role, gsd, status })
        return new NextResponse(pdfBytes as any, {
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${fileName}.pdf"`
          }
        })
      } else if (exportFormat === 'docx') {
        const docxBuffer = await generateDocxReport(typedUsersData, { role, gsd, status })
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
      totalUsers: typedUsersData.length,
      farmers: typedUsersData.filter((user: UserData) => user.role === 'Farmer').length,
      customers: typedUsersData.filter((user: UserData) => user.role === 'Customer').length,
      admins: typedUsersData.filter((user: UserData) => user.role === 'admin').length,
      activeUsers: typedUsersData.filter((user: UserData) => user.accountStatus === true).length,
      verifiedUsers: typedUsersData.filter((user: UserData) => user.verificationStatus === true).length,
      totalGSDs: [...new Set(typedUsersData.map((user: UserData) => user.gsd))].length,
      organicFarmers: typedUsersData.filter((user: UserData) => user.organicCertified === true).length,
      cooperativeMembers: typedUsersData.filter((user: UserData) => user.cooperativeMember === true).length,
      premiumUsers: typedUsersData.filter((user: UserData) => user.subscriptionPlan === 'Premium').length,
      mobileUsers: typedUsersData.filter((user: UserData) => user.deviceType === 'Mobile').length,
      averageRating: typedUsersData.length > 0 ? (typedUsersData.reduce((sum: number, user: UserData) => sum + (user.rating || 0), 0) / typedUsersData.length).toFixed(1) : '0.0',
      totalRevenue: typedUsersData.reduce((sum: number, user: UserData) => sum + (user.totalRevenue || 0), 0),
      totalTransactions: typedUsersData.reduce((sum: number, user: UserData) => sum + (user.transactionCount || 0), 0),
      recentSignups: typedUsersData.filter((user: UserData) => {
        const signupDate = new Date(user.dateJoined)
        const threeMonthsAgo = new Date()
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3)
        return signupDate > threeMonthsAgo
      }).length,
      // Additional farmer statistics
      totalCrops: typedUsersData.reduce((sum: number, user: UserData) => sum + (user.cropsCount || 0), 0),
      totalHarvests: typedUsersData.reduce((sum: number, user: UserData) => sum + (user.harvestsCount || 0), 0),
      totalLands: typedUsersData.reduce((sum: number, user: UserData) => sum + (user.landsCount || 0), 0),
      totalEquipment: typedUsersData.reduce((sum: number, user: UserData) => sum + (user.equipmentCount || 0), 0),
      totalMarketplaceProducts: typedUsersData.reduce((sum: number, user: UserData) => sum + (user.marketplaceProducts || 0), 0)
    }

    // Role breakdown
    const roleBreakdown = typedUsersData.reduce((acc: any, user: UserData) => {
      if (!acc[user.role]) {
        acc[user.role] = { count: 0, active: 0, verified: 0, users: [], totalRevenue: 0, totalTransactions: 0 }
      }
      acc[user.role].count += 1
      if (user.accountStatus === true) acc[user.role].active += 1
      if (user.verificationStatus === true) acc[user.role].verified += 1
      acc[user.role].users.push(user.fullName)
      acc[user.role].totalRevenue += user.totalRevenue || 0
      acc[user.role].totalTransactions += user.transactionCount || 0
      return acc
    }, {})

    // GSD breakdown
    const gsdBreakdown = typedUsersData.reduce((acc: any, user: UserData) => {
      if (!acc[user.gsd]) {
        acc[user.gsd] = { 
          farmers: 0, 
          customers: 0, 
          total: 0,
          locations: [],
          users: [],
          totalRevenue: 0,
          verifiedUsers: 0
        }
      }
      if (user.role === 'Farmer') acc[user.gsd].farmers += 1
      if (user.role === 'Customer') acc[user.gsd].customers += 1
      acc[user.gsd].total += 1
      acc[user.gsd].locations.push(user.location)
      acc[user.gsd].users.push(user.fullName)
      acc[user.gsd].totalRevenue += user.totalRevenue || 0
      if (user.verificationStatus === true) acc[user.gsd].verifiedUsers += 1
      return acc
    }, {})

    return NextResponse.json({
      success: true,
      data: typedUsersData,
      summary,
      roleBreakdown,
      gsdBreakdown,
      metadata: {
        roleFilter: role,
        gsdFilter: gsd,
        statusFilter: status,
        generatedAt: new Date().toISOString(),
        totalRecords: typedUsersData.length,
        exportFormats: ['pdf', 'docx']
      }
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: 'Failed to generate users report',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

async function generatePDFReport(data: UserData[], filters: any) {
  const pdfDoc = await PDFDocument.create()
  const page = pdfDoc.addPage([595, 842]) // A4 size
  const { width, height } = page.getSize()
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

  let yPosition = height - 50
  
  // Title
  page.drawText('HAMS - Users Report', {
    x: 50,
    y: yPosition,
    size: 20,
    font: fontBold,
    color: rgb(0, 0.5, 0)
  })
  
  yPosition -= 30
  
  // Filters
  if (filters.role || filters.gsd || filters.status) {
    page.drawText('Filters:', {
      x: 50,
      y: yPosition,
      size: 12,
      font: fontBold
    })
    yPosition -= 15
    
    const filterText = [
      filters.role ? `Role: ${filters.role}` : '',
      filters.gsd ? `GSD: ${filters.gsd}` : '',
      filters.status ? `Status: ${filters.status}` : ''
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
    `Total Users: ${data.length}`,
    `Farmers: ${data.filter((user: UserData) => user.role === 'Farmer').length}`,
    `Customers: ${data.filter((user: UserData) => user.role === 'Customer').length}`,
    `Active Users: ${data.filter((user: UserData) => user.accountStatus === true).length}`,
    `Verified Users: ${data.filter((user: UserData) => user.verificationStatus === true).length}`,
    `Premium Users: ${data.filter((user: UserData) => user.subscriptionPlan === 'Premium').length}`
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
  const headers = ['Name', 'Role', 'Phone', 'GSD', 'Status']
  const colWidths = [120, 80, 100, 50, 60]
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
  data.slice(0, 20).forEach((user: UserData) => {
    xPosition = 50
    const rowData = [
      user.fullName || 'N/A',
      user.role || 'N/A',
      user.phone || 'N/A',
      user.gsd || 'N/A',
      user.accountStatus === true ? 'Active' : 'Inactive'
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

async function generateDocxReport(data: UserData[], filters: any): Promise<Buffer> {
  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        // Title
        new Paragraph({
          children: [
            new TextRun({
              text: "HAMS - Users Report",
              bold: true,
              size: 32,
              color: "008000"
            })
          ],
          spacing: { after: 400 }
        }),
        
        // Filters
        ...(filters.role || filters.gsd || filters.status ? [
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
                  filters.role ? `Role: ${filters.role}` : '',
                  filters.role && (filters.gsd || filters.status) ? ' | ' : '',
                  filters.gsd ? `GSD: ${filters.gsd}` : '',
                  filters.gsd && filters.status ? ' | ' : '',
                  filters.status ? `Status: ${filters.status}` : ''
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
          `Total Users: ${data.length}`,
          `Farmers: ${data.filter((user: UserData) => user.role === 'Farmer').length}`,
          `Customers: ${data.filter((user: UserData) => user.role === 'Customer').length}`,
          `Active Users: ${data.filter((user: UserData) => user.accountStatus === true).length}`,
          `Verified Users: ${data.filter((user: UserData) => user.verificationStatus === true).length}`,
          `Premium Users: ${data.filter((user: UserData) => user.subscriptionPlan === 'Premium').length}`,
          `Total Revenue: LKR ${data.reduce((sum: number, user: UserData) => sum + (user.totalRevenue || 0), 0).toLocaleString()}`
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
                          text: "Name",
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
                          text: "Role",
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
                          text: "Phone",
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
                          text: "GSD",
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
                          text: "Status",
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
            ...data.slice(0, 20).map((user: UserData) => 
              new TableRow({
                children: [
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: user.fullName || 'N/A',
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
                            text: user.role || 'N/A',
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
                            text: user.phone || 'N/A',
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
                            text: user.gsd || 'N/A',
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
                            text: user.accountStatus === true ? 'Active' : 'Inactive',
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
