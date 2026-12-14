const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, WidthType, PageNumber, Footer } = require("docx");

const TIMES_NEW_ROMAN = "Times New Roman";

const advantagesData = [
    ["Conflict-Free", "Database transaction locking mathematically guarantees no parking slot is double-booked."],
    ["Time & Fuel Saving", "Guides drivers directly to an open space, eliminating endless circling and reducing urban emissions."],
    ["Real-Time Visibility", "WebSockets broadcast instantaneous occupancy updates (< 1s) to all active connected clients."],
    ["Automated Payments", "Integrated cashless checkout calculation removes the physical bottleneck of manual toll booths."],
    ["Dynamic Layout", "Color-coded facility maps adapt dynamically dynamically without requiring browser refreshes."],
    ["Administrative Analytics", "Privileged dashboard generates real-time revenue and facility occupancy data."],
    ["Role-Based Access Control", "Strictly separates driver view from administrative override capabilities using secure JWT session tokens."],
    ["Web-Based & Responsive", "Accessible instantly from any mobile or desktop browser—no app store installation strictly required."],
    ["Hardware Independent", "The API architecture can ingest status payloads from any standard microcontroller (ESP32) and ultrasonic sensor format."],
    ["Secure Ecosystem", "JWT session validation and bcrypt hashing centrally protect all user data and financial ledger operations."]
];

const enhancementsData = [
    ["Native Mobile Application", "Building dedicated iOS and Android apps using React Native to leverage native push notifications, background GPS routing, and deeper OS-level payment integrations (Apple Pay/Google Pay)."],
    ["ANPR Integration", "Implement Automatic Number Plate Recognition via ML camera models to automatically trigger entry/exit without manual app interaction."],
    ["Dynamic Pricing Algorithm", "Integrate machine learning algorithms to raise parking prices automatically during detected peak hours for optimal load balancing."],
    ["Multi-Tenant / White Labeling", "Expand the database structure to allow different separate parking companies to manage isolated datasets under their own branding."],
    ["Production Database Migration", "Migrate from SQLite to a fully managed PostgreSQL cluster (e.g., Supabase, AWS RDS) for massive geographical scalability."],
    ["Indoor Navigation (BLE Beacons)", "Integrate Bluetooth Low Energy (BLE) beacons to provide turn-by-turn indoor routing directly to the reserved parking slot."],
    ["EV Charging Integration", "Add a specific slot type for Electric Vehicles that tracks not just occupancy, but the active charging telemetry and kWh billed."],
    ["Predictive Booking Analytics", "Use historical data models to warn a user at the time of booking that their requested facility is 'highly likely to be full' upon physical arrival."],
    ["Micro-Service Decoupling", "Separate the IoT telemetry ingestion pipeline into an isolated Go or Rust microservice to handle thousands of concurrent sensor ticks efficiently."],
    ["Payment Gateway Integration", "Integrate actual production Stripe or Razorpay APIs to replace the currently simulated cashless payment transaction flow."]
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
                            width: { size: header === "Advantage" || header === "Enhancement" ? 25 : 75, type: WidthType.PERCENTAGE },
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
                            width: { size: index === 0 ? 25 : 75, type: WidthType.PERCENTAGE },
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

const content = [
    {
        title: "9. CONCLUSION AND FUTURE ENHANCEMENTS",
        paragraphs: []
    },
    {
        title: "9.1 Conclusion",
        paragraphs: [
            {
                text: "The Smart Parking System successfully automates and modernizes the complex, frustrating, and inefficient process of urban parking management. The system addresses all major pain points of manual parking—wasted fuel, traffic congestion, lack of prior space visibility, and bottlenecking at manual toll booths—through a robust IoT-integrated algorithm implemented as a modern full-stack web application."
            },
            {
                text: "The application, built entirely with Next.js App Router and a Prisma ORM backend connecting to an SQLite database, delivers a high-performance, self-documenting REST API tightly coupled with the frontend. The React 19 / Tailwind CSS interface provides an intuitive, highly responsive, browser-accessible layout for both drivers and administrators. JWT-based authentication with bcrypt password hashing ensures secure access to sensitive booking routes and payment processing ledgers. The system transforms minutes of aimless searching into a precise, targeted arrival, mathematically guarantees that no slot is double-booked across concurrent requests, and produces comprehensive real-time occupancy data."
            },
            {
                text: "Through this project, the team gained comprehensive hands-on experience in full-stack JavaScript development, real-time WebSocket communication, relational database modeling and transactional concurrency, IoT telemetry ingestion, and modern UI/UX design—all critical competencies for modern software engineering. The system meets all stated objectives and provides a solid, highly extensible foundation for broader smart city integrations."
            },
            {
                text: "The development of the Smart Parking System proceeded in well-defined iterative phases: requirements elicitation through addressing common driver frustrations, database schema design and Prisma model implementation, REST API development via the Next.js App directory, real-time state broadcasting implementation, React frontend development utilizing Shadcn components, system integration testing, and simulated concurrency testing. This incremental approach allowed early delivery of usable functionality (mall browsing) while allowing the more complex features (concurrent transactional booking) to be developed and tested securely before integration."
            },
            {
                text: "The project demonstrated the practical applicability of modern web frameworks to solve real-world physical infrastructure problems. The integration of IoT concepts and database transaction locking effectively connects software algorithms to professional, commercially viable practice, making the project a holistic exercise in applied software engineering."
            },
            {
                text: "In terms of performance, the system consistently computes fares, locks database transactions, and broadcasts availability status changes to connected clients in under two seconds on standard hardware. By abstracting complex logic into specialized Node services, the application's memory footprint remains extremely low, making it practically deployable onto highly scalable cloud infrastructure frameworks like Vercel or AWS ECS. The Prisma ORM handles read and write operations without performance bottlenecks, validating the technology stack selection made during the architectural design phase."
            }
        ]
    }
];

function processSection(section) {
    let result = [];
    if (section.title) {
        result.push(new Paragraph({
            spacing: { before: section.title === "9. CONCLUSION AND FUTURE ENHANCEMENTS" ? 0 : 300, after: 200 },
            children: [
                new TextRun({
                    text: section.title,
                    font: TIMES_NEW_ROMAN,
                    size: section.title === "9. CONCLUSION AND FUTURE ENHANCEMENTS" ? 32 : (section.title.split('.').length <= 2 ? 28 : 24),
                    bold: true,
                }),
            ],
            alignment: section.title === "9. CONCLUSION AND FUTURE ENHANCEMENTS" ? AlignmentType.CENTER : AlignmentType.LEFT
        }));
    }
    
    if (section.paragraphs) {
        for (const p of section.paragraphs) {
            result.push(new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                spacing: { line: 360, before: 120 },
                children: [
                    ...(p.bold ? [new TextRun({ text: p.bold, font: TIMES_NEW_ROMAN, size: 24, bold: true })] : []),
                    new TextRun({ text: p.text || "", font: TIMES_NEW_ROMAN, size: 24 })
                ]
            }));
        }
    }
    return result;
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
            ...content.flatMap(section => processSection(section)),
            new Paragraph({
                spacing: { before: 400, after: 200 },
                children: [
                    new TextRun({
                        text: "9.2 Advantages of the System",
                        font: TIMES_NEW_ROMAN,
                        size: 28, // 14pt
                        bold: true,
                    }),
                ],
            }),
            ...createTable("Table 9.2 Advantages of the System", ["Advantage", "Explanation"], advantagesData),
            new Paragraph({
                spacing: { before: 400, after: 200 },
                children: [
                    new TextRun({
                        text: "9.3 Future Enhancements",
                        font: TIMES_NEW_ROMAN,
                        size: 28, // 14pt
                        bold: true,
                    }),
                ],
            }),
            ...createTable("Table 9.3 Future Enhancements", ["Enhancement", "Description"], enhancementsData)
        ]
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("Smart_Parking_System_Conclusion_Future.docx", buffer);
    console.log("Document updated successfully at Smart_Parking_System_Conclusion_Future.docx!");
}).catch(console.error);
