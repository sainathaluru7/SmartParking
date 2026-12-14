const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, WidthType, PageNumber, Footer } = require("docx");

const TIMES_NEW_ROMAN = "Times New Roman";

const bookingPaymentTestCases = [
    ["TC-BP-01", "Fetch Available Slots for Mall", "Returns only slots where status is 'AVAILABLE'", "Pass"],
    ["TC-BP-02", "Initiate Booking for Available Slot", "Booking created; Slot status changes to 'RESERVED'", "Pass"],
    ["TC-BP-03", "Concurrency: Double Booking Attempt", "1st request succeeds; 2nd request gracefully fails (Transaction Lock)", "Pass"],
    ["TC-BP-04", "Dynamic Fare Calculation", "Fare correctly computed based on hours elapsed * pricePerHour", "Pass"],
    ["TC-BP-05", "Process Payment and Checkout", "Payment recorded; Booking COMPLETED; Slot resets to 'AVAILABLE'", "Pass"],
    ["TC-BP-06", "Invalid Booking Timeframe", "Error returned if 'endTime' is before 'startTime'", "Pass"],
    ["TC-BP-07", "WebSocket Broadcast Trigger", "Slot status change instantly pushed to client dashboards", "Pass"]
];

const authManagementTestCases = [
    ["TC-AM-01", "User Registration (Valid Data)", "Account created; Password securely hashed via bcryptjs", "Pass"],
    ["TC-AM-02", "User Login (Valid Credentials)", "Successful login; JWT token securely returned", "Pass"],
    ["TC-AM-03", "User Login (Invalid Password)", "401 Unauthorized HTTP response", "Pass"],
    ["TC-AM-04", "Access Protected API Route", "401 Unauthorized if Request lacks valid Authorization Header", "Pass"],
    ["TC-AM-05", "Admin creates new Mall Facility", "Mall record saved and indexed successfully in DB", "Pass"],
    ["TC-AM-06", "Admin generates Parking Slots", "Specified number of slots generated and linked to Mall", "Pass"],
    ["TC-AM-07", "Admin dashboard analytics load", "Aggregated revenue and occupancy rates computed and returned", "Pass"],
    ["TC-AM-08", "Admin overrides slot status manually", "Slot successfully transitioned from 'AVAILABLE' to 'OCCUPIED'", "Pass"]
];

function createTable(title, pageNo, headers, data) {
    return [
        new Paragraph({
            spacing: { before: 400, after: 120 },
            children: [
                new TextRun({
                    text: title + " \t\t\t\t\t\t\t" + pageNo,
                    font: TIMES_NEW_ROMAN,
                    size: 24, // 12pt
                    bold: true,
                }),
            ],
            tabStops: [{ type: "right", position: 9000 }] // Tab stop for page number alignment
        }),
        new Table({
            width: {
                size: 100,
                type: WidthType.PERCENTAGE,
            },
            rows: [
                new TableRow({
                    children: headers.map(header => 
                        new TableCell({
                            width: { size: header === "Test Description" ? 40 : (header === "Test ID" ? 15 : 22.5), type: WidthType.PERCENTAGE },
                            children: [new Paragraph({
                                children: [new TextRun({ text: header, font: TIMES_NEW_ROMAN, size: 24, bold: true })],
                                spacing: { line: 360 }
                            })],
                            margins: { top: 100, bottom: 100, left: 100, right: 100 },
                        })
                    ),
                }),
                ...data.map(row => new TableRow({
                    children: row.map((cellText, index) => 
                        new TableCell({
                            width: { size: index === 1 ? 40 : (index === 0 ? 15 : 22.5), type: WidthType.PERCENTAGE },
                            children: [new Paragraph({
                                children: [new TextRun({ text: cellText, font: TIMES_NEW_ROMAN, size: 24 })],
                                spacing: { line: 360 }
                            })],
                            margins: { top: 100, bottom: 100, left: 100, right: 100 },
                        })
                    )
                }))
            ]
        })
    ];
}

const doc = new Document({
    sections: [{
        properties: {
            page: {
                margin: {
                    top: 1440,    // 1 inch
                    bottom: 1440, // 1 inch
                    left: 1800,   // 1.25 inches
                    right: 1800,  // 1.25 inches
                },
            },
        },
        footers: {
            default: new Footer({
                children: [
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                            new TextRun({ children: [PageNumber.CURRENT], font: TIMES_NEW_ROMAN, size: 24 }),
                        ],
                    }),
                ],
            }),
        },
        children: [
            new Paragraph({
                spacing: { before: 240, after: 200 },
                children: [
                    new TextRun({
                        text: "7. TEST CASES",
                        font: TIMES_NEW_ROMAN,
                        size: 32, // 16pt
                        bold: true,
                    }),
                ],
                alignment: AlignmentType.CENTER
            }),
            ...createTable("Table 7.1 Test Cases – Booking and Payment", "38", ["Test ID", "Test Description", "Expected Result", "Status"], bookingPaymentTestCases),
            new Paragraph({
                spacing: { before: 800 } // Add vertical space between tables
            }),
            ...createTable("Table 7.2 Test Cases – Authentication and Management", "39", ["Test ID", "Test Description", "Expected Result", "Status"], authManagementTestCases)
        ]
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("Smart_Parking_System_Test_Cases_Tables.docx", buffer);
    console.log("Document created successfully at Smart_Parking_System_Test_Cases_Tables.docx!");
}).catch(console.error);
