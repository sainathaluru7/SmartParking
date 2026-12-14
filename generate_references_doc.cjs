const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, AlignmentType, PageNumber, Footer, PageBreak } = require("docx");

const TIMES_NEW_ROMAN = "Times New Roman";

const references = [
    "[1] Vercel Inc. (2024). Next.js Documentation. [Online]. Available: https://nextjs.org/docs",
    "[2] Prisma Data, Inc. (2024). Prisma ORM Documentation. [Online]. Available: https://www.prisma.io/docs",
    "[3] React.dev (2024). React Server Components and Hooks Reference. [Online]. Available: https://react.dev/reference/react",
    "[4] Tailwind Labs. (2024). Tailwind CSS Documentation. [Online]. Available: https://tailwindcss.com/docs",
    "[5] A. Al-Ryalat, A. Al-Naima, 'Smart Parking System based on IoT', 2018 7th International Conference on Computer and Communication Engineering (ICCCE), Kuala Lumpur, Malaysia, 2018.",
    "[6] P. K, R. N, 'Internet of Things (IoT) Based Smart Parking System', International Journal of Computer Applications, vol. 182, no. 18, pp. 29-33, 2018.",
    "[7] Espressif Systems. (2023). ESP32 Series Datasheet for IoT Applications. [Online]. Available: https://www.espressif.com/",
    "[8] OWASP Foundation. (2023). Output Encoding and JWT Cheatsheet. [Online]. Available: https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html",
    "[9] C. Date, 'An Introduction to Database Systems', 8th ed. Addison-Wesley, 2003. (Relational Database Design Principles)."
];

const appendixA = [
    "The complete source code for the Smart Parking System, including the Next.js frontend, Prisma database schema, and backend API routes, is hosted on a private version control repository. The core architectural directories include:",
    "• /src/app/api: Contains all REST endpoint logic and transactional controllers.",
    "• /src/backend/services: Houses the isolated business logic for processing bookings and managing mall records.",
    "• /prisma/schema.prisma: Contains the complete relational database blueprint defining Users, Malls, ParkingSlots, Bookings, and Payments.",
    "• /src/components: Houses all React UI elements built upon Tailwind CSS and Shadcn UI."
];

const appendixB = [
    "The system underwent rigorous testing across unit, integration, and system levels. The complete suite of test cases is documented in the central Testing Chapter, ensuring transactional integrity and security.",
    "Key focus areas included:",
    "• Concurrency Testing: Ensuring strict database-level locks (Prisma transactions) prevent two users from booking the same available slot simultaneously.",
    "• Authentication Scenarios: Enforcing JWT validation mechanics using bcrypt-hashed passwords to prevent unauthorized access to administrative overrides.",
    "• Automated Pricing Calculations: Validating the accuracy of the backend fare calculation algorithms spanning various fractional hour lengths."
];

const appendixC = [
    "To operate the Smart Parking System locally:",
    "1. Prerequisites: Ensure Node.js (v18+) and npm are installed on the host machine.",
    "2. Installation: Clone the repository and execute 'npm install' to fetch all required module dependencies.",
    "3. Database Initialization: Execute 'npx prisma db push' to generate the SQLite database structure, followed by 'npm run seed' to populate default facilities.",
    "4. Execution: Run 'npm run dev' to boot the Next.js development server.",
    "5. Usage: Access http://localhost:3000 via a web browser. Administrators can log in to view the dashboard overview, while standard users can create accounts to browse available parking slots and execute digital bookings."
];

const appendixD = [
    "Based on the implementation architecture, the following security recommendations should be adhered to for production deployments:",
    "• JWT Key Rotation: The secret key utilized to sign JSON Web Tokens must be rotated periodically and strictly managed via environment variables containing high-entropy strings.",
    "• Database Migration: The local SQLite database must be migrated to a fully managed, robust SQL solution (e.g., PostgreSQL natively hosted on AWS RDS or Supabase) before public deployment to support high concurrent reads/writes.",
    "• WAF Implementation: A Web Application Firewall (WAF) should be placed in front of the Next.js server to actively filter out malicious payloads and brute-force login attempts.",
    "• Rate Limiting: Strict rate-limiting middleware must be enforced on the '/api/bookings' endpoint to prevent denial-of-wallet (DoW) attacks or artificial depletion of available parking slots by malicious autonomous scripts."
];

const appendixE = [
    "Future scalable enhancements planned for the system include:",
    "• Automatic Number Plate Recognition (ANPR): Integrating computer vision models at facility entrances to naturally trigger arriving bookings without requiring manual phone interaction from the driver.",
    "• Hardware Telemetry Decoupling: Transitioning the direct microcontroller payload ingestion to a dedicated, high-throughput microservice (e.g., built in Go) connected to a message queue (Kafka/RabbitMQ) to preserve main API performance during massive traffic surges.",
    "• Predictive AI Modeling: Training lightweight machine learning models on historical slot occupancy data to alert users during the booking phase of predicted lot congestion at their intended arrival time.",
    "• EV Charging Additions: Expanding the database taxonomy to track not only the occupancy of Electric Vehicle parking spots but the active charging telemetry and kWh billing."
];

function processSection(title, paragraphs, isList = false) {
    const result = [
        new Paragraph({
            spacing: { before: 400, after: 200 },
            children: [
                new TextRun({
                    text: title,
                    font: TIMES_NEW_ROMAN,
                    size: title.startsWith("Appendix") || title === "References" ? 32 : 28,
                    bold: true,
                }),
            ],
        })
    ];

    if (isList) {
        paragraphs.forEach(text => {
            result.push(new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                spacing: { line: 360, before: 120 },
                children: [
                    new TextRun({
                        text: text,
                        font: TIMES_NEW_ROMAN,
                        size: 24,
                    })
                ]
            }));
        });
    } else {
        paragraphs.forEach(text => {
            result.push(new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                spacing: { line: 360, before: 120 },
                children: [
                    new TextRun({
                        text: text,
                        font: TIMES_NEW_ROMAN,
                        size: 24,
                    })
                ]
            }));
        });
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
            ...processSection("References", references, true),
            new Paragraph({
                children: [new PageBreak()]
            }),
            ...processSection("Appendix", []),
            ...processSection("A. Source Code", appendixA),
            ...processSection("B. Test Cases", appendixB),
            ...processSection("C. User Manual", appendixC),
            ...processSection("D. Security Recommendations", appendixD),
            ...processSection("E. Future Development Plans", appendixE)
        ]
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("Smart_Parking_System_References_Appendix.docx", buffer);
    console.log("Document created successfully at Smart_Parking_System_References_Appendix.docx!");
}).catch(console.error);
