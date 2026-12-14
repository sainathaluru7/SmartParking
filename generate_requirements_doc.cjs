const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, WidthType, PageNumber, Footer } = require("docx");

const TIMES_NEW_ROMAN = "Times New Roman";

const hardwareMinimum = [
    ["Processor", "Intel Core i3 / equivalent", "Intel Core i5 / AMD Ryzen 5 or higher"],
    ["RAM", "2 GB", "4 GB or more"],
    ["Storage", "20 GB free space", "40 GB or more (SSD)"],
    ["Network", "Reliable Wi-Fi for Edge Nodes", "High-speed broadband for Cloud Backend"],
    ["Display", "1024 × 768 resolution (Admin)", "1920 × 1080 Full HD (Dashboard/Kiosk)"]
];

const softwareMinimum = [
    ["Operating System", "Linux (Ubuntu 20.04+) or Windows 10/11"],
    ["Node.js", "18.x or higher"],
    ["Web Browser", "Chrome 90+, Safari 14+, Edge 90+"],
    ["Next.js", "14.x or higher"],
    ["React", "18.x or higher"],
    ["Database", "SQLite (Local) / PostgreSQL 14+ (Production)"],
    ["Prisma ORM", "5.x"],
    ["Socket.io / WebSockets", "Latest stable version"],
    ["bcryptjs & jsonwebtoken", "Latest stable versions"]
];

const functionalRequirements = [
    ["FR-01", "System shall allow Users and Admins to register and log in with securely hashed credentials.", "High"],
    ["FR-02", "System shall issue JWT tokens upon successful authentication for stateless session bridging.", "High"],
    ["FR-03", "System shall support full CRUD operations for managing Mall facilities.", "High"],
    ["FR-04", "System shall support CRUD operations for individual Parking Slots within a facility.", "High"],
    ["FR-05", "System shall ingest real-time hardware telemetry to update slot status (Available/Occupied).", "High"],
    ["FR-06", "System shall instantly broadcast slot status changes to all connected client dashboards via WebSockets.", "High"],
    ["FR-07", "System shall physically prevent double-booking of a single slot through database transaction locks.", "High"],
    ["FR-08", "System shall provide an interactive, color-coded digital map of the parking lot to the user.", "High"],
    ["FR-09", "System shall calculate dynamic fares based on total elapsed parking duration and the slot's hourly rate.", "High"],
    ["FR-10", "System shall process mock payments (UPI/Card) and generate digital transaction receipts.", "High"],
    ["FR-11", "System shall allow Administrators to manually override a slot's status (e.g., locking it for maintenance).", "Medium"],
    ["FR-12", "System shall suggest the nearest/most optimal parking spot based on user vehicle type.", "Medium"],
    ["FR-13", "System shall generate revenue and occupancy analytics specifically for the Admin portal.", "Medium"]
];

function createTable(title, headers, data) {
    return [
        new Paragraph({
            spacing: { before: 400, after: 120 },
            children: [
                new TextRun({
                    text: title,
                    font: TIMES_NEW_ROMAN,
                    size: 24, // 12pt
                    bold: true,
                }),
            ],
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
                            width: { size: Math.floor(100 / headers.length), type: WidthType.PERCENTAGE },
                            children: [new Paragraph({
                                children: [new TextRun({ text: header, font: TIMES_NEW_ROMAN, size: 24, bold: true })],
                                spacing: { line: 360 }
                            })],
                            margins: { top: 100, bottom: 100, left: 100, right: 100 },
                        })
                    ),
                }),
                ...data.map(row => new TableRow({
                    children: row.map(cellText => 
                        new TableCell({
                            width: { size: Math.floor(100 / row.length), type: WidthType.PERCENTAGE },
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
                        text: "6.1 System Requirements",
                        font: TIMES_NEW_ROMAN,
                        size: 28, // 14pt
                        bold: true,
                    }),
                ],
            }),
            new Paragraph({
                spacing: { before: 200, after: 120 },
                children: [
                    new TextRun({
                        text: "6.1.1 Hardware Requirements",
                        font: TIMES_NEW_ROMAN,
                        size: 24, // 12pt
                        bold: true,
                    }),
                ],
            }),
            ...createTable("Table 6.1 Hardware Requirements", ["Component", "Minimum", "Recommended"], hardwareMinimum),
            
            new Paragraph({
                spacing: { before: 400, after: 120 },
                children: [
                    new TextRun({
                        text: "6.1.2 Software Requirements",
                        font: TIMES_NEW_ROMAN,
                        size: 24, // 12pt
                        bold: true,
                    }),
                ],
            }),
            ...createTable("Table 6.2 Software Requirements", ["Software / Tool", "Version / Specification"], softwareMinimum),

            new Paragraph({
                spacing: { before: 400, after: 200 },
                children: [
                    new TextRun({
                        text: "6.2 User Requirements",
                        font: TIMES_NEW_ROMAN,
                        size: 28, // 14pt
                        bold: true,
                    }),
                ],
            }),
            new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                spacing: { line: 360 },
                children: [
                    new TextRun({ text: "• Administrator:", bold: true, font: TIMES_NEW_ROMAN, size: 24 }),
                    new TextRun({ text: " Must be able to log in securely to a highly-privileged dashboard, manage all parent facilities (Malls), oversee all detailed parking slots, view aggregated revenue and occupancy reports, and manually override slot statuses for maintenance operations.", font: TIMES_NEW_ROMAN, size: 24 })
                ]
            }),
            new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                spacing: { line: 360 },
                children: [
                    new TextRun({ text: "• Driver / End-User:", bold: true, font: TIMES_NEW_ROMAN, size: 24 }),
                    new TextRun({ text: " Must be able to securely register/log in via a mobile-responsive interface, browse various parking facilities, view instantaneous real-time slot availability mapped out digitally, filter slots by vehicle type (Car/Bike), reserve a slot, and securely process an automated digital payment upon leaving.", font: TIMES_NEW_ROMAN, size: 24 })
                ]
            }),
            new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                spacing: { line: 360 },
                children: [
                    new TextRun({ text: "• IoT Edge Node:", bold: true, font: TIMES_NEW_ROMAN, size: 24 }),
                    new TextRun({ text: " As an automated system user, the physical hardware microcontrollers must be capable of establishing a persistent network connection to push instantaneous binary occupancy states to the backend APIs.", font: TIMES_NEW_ROMAN, size: 24 })
                ]
            }),
            new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                spacing: { before: 240, line: 360 },
                children: [
                    new TextRun({
                        text: "The User Requirements described above were synthesized through direct feedback regarding universal pain points with existing manual parking processes: (1) The massive amount of time and fuel wasted by drivers aimlessly circling structures hunting for an opening; (2) The total lack of visibility into facility capacity before the driver arrives at the physical gate; and (3) The inefficiency and bottlenecking caused by manual paper-ticket toll booths upon exit. The Smart Parking System’s real-time digital layout directly addresses points (1) and (2), while the integrated cashless payment flow eliminates (3), demonstrating a deeply user-centric design approach.",
                        font: TIMES_NEW_ROMAN,
                        size: 24
                    })
                ]
            }),

            new Paragraph({
                spacing: { before: 400, after: 200 },
                children: [
                    new TextRun({
                        text: "6.3 Functional Requirements",
                        font: TIMES_NEW_ROMAN,
                        size: 28, // 14pt
                        bold: true,
                    }),
                ],
            }),
            ...createTable("Table 6.3 Functional Requirements", ["Req. ID", "Description", "Priority"], functionalRequirements)
        ]
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("Smart_Parking_System_Requirements.docx", buffer);
    console.log("Requirements Document created successfully at Smart_Parking_System_Requirements.docx!");
}).catch(console.error);
