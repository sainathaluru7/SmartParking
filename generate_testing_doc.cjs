const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, WidthType, PageNumber, Footer } = require("docx");

const TIMES_NEW_ROMAN = "Times New Roman";

const testCases = [
    ["TC-01", "User Login with valid credentials", "JWT token returned; redirect to dashboard", "Pass"],
    ["TC-02", "User Login with incorrect password", "401 Unauthorized HTTP response", "Pass"],
    ["TC-03", "Access protected API endpoint without JWT", "401 Unauthorized HTTP response", "Pass"],
    ["TC-04", "Register new User account", "Account created securely; password hashed in DB", "Pass"],
    ["TC-05", "Admin creates new Mall facility", "Mall saved; appears in Mall Directory", "Pass"],
    ["TC-06", "Admin generates 50 Parking Slots for a Mall", "50 Slots generated with default 'AVAILABLE' status", "Pass"],
    ["TC-07", "User fetches available slots for a Mall", "Returns only slots where status === 'AVAILABLE'", "Pass"],
    ["TC-08", "User initiates Booking for an Available Slot", "Booking created; Slot status changes to 'RESERVED'", "Pass"],
    ["TC-09", "Concurrency: Two users book same slot simultaneously", "1st succeeds; 2nd receives 'Slot Unavailable' error (Transaction Lock)", "Pass"],
    ["TC-10", "Verify dynamic fare calculation", "Fare correctly calculated based on hours * pricePerHour", "Pass"],
    ["TC-11", "User processes checkout/payment", "Payment recorded; Booking COMPLETED; Slot resets to 'AVAILABLE'", "Pass"],
    ["TC-12", "WebSocket Broadcast on Status Change", "Connected clients receive status update instantly (< 1s)", "Pass"],
    ["TC-13", "Admin views Dashboard Analytics", "Aggregated revenue and occupancy rates load correctly", "Pass"],
    ["TC-14", "Admin manually overrides Slot status", "Slot transitions from 'AVAILABLE' to 'OCCUPIED' via Admin Portal", "Pass"]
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
                            width: { size: header === "Test Description" ? 40 : 20, type: WidthType.PERCENTAGE },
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
                            width: { size: index === 1 ? 40 : 20, type: WidthType.PERCENTAGE },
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
        title: "8. TESTING",
        paragraphs: []
    },
    {
        title: "8.1 Testing Objective",
        paragraphs: [
            {
                text: "The testing phase aims to verify that the Smart Parking System correctly satisfies all functional requirements, securely processes monetary bookings under varied concurrent inputs, handles hardware sensor failures gracefully, and strictly enforces JWT-based authentication and role-based access control."
            },
            {
                text: "The testing strategy for the Smart Parking System covers four critical levels of the testing pyramid: unit tests for individual pricing/time functions, integration tests for Next.js API endpoints, system tests for end-to-end user workflows, and concurrency testing for database transaction locks. This layered approach ensures that defects—especially financial or double-booking errors—are caught at the earliest possible stage. "
            },
            {
                text: "A particular focus of the testing effort was the correctness of the Booking Transaction Engine. Since this is the core value-generating component of the system, it was tested against a comprehensive suite of edge cases. These included tests for fractional hour fare computations, users attempting to book already reserved slots, and massive simulated concurrent payload requests from mock IoT sensors. For each test case, the resulting database state was programmatically verified to ensure absolute consistency."
            }
        ]
    },
    {
        title: "8.2 Testing Strategies",
        paragraphs: [
            {
                bold: "• Unit Testing:",
                text: " Individual utility functions—particularly `calculateTotalFare()`, `checkSlotAvailability()`, and JWT signature generation—were tested in isolation using Jest with fabricated time ranges and user payloads."
            },
            {
                bold: "• Integration Testing:",
                text: " All Next.js REST API endpoints (e.g., `/api/bookings`, `/api/auth`) were tested to verify correct HTTP status codes (200, 400, 401, 500), response JSON schemas, and intended database side-effects for both valid and maliciously structured inputs."
            },
            {
                bold: "• System Testing:",
                text: " End-to-end testing was performed through the browser interface utilizing tools like Cypress, simulating complete driver workflows from account creation and mall discovery through to slot reservation and simulated checkout."
            },
            {
                bold: "• Concurrency Testing:",
                text: " Specialized scripts utilizing Promise.all() were executed to simulate multiple users calling the Booking API for the exact same slot at the exact same millisecond, validating the integrity of Prisma's database transaction locking mechanics."
            }
        ]
    },
    {
        title: "8.3 Testing Methods",
        paragraphs: [
            {
                text: "Black-box testing was utilized for all API endpoint and UI tests, verifying output JSON payloads against expected results without examining internal implementation. White-box testing was heavily utilized for the Booking Engine to verify all branching logic (e.g., fractional hour rounding logic, varying vehicle-type pricing models) evaluated corectly."
            },
            {
                text: "The integration testing suite utilized the Prisma testing environment. The test database was an isolated SQLite instance that reset entirely between test runs to guarantee absolute test isolation. Integration tests verified the complete request-response cycle for all the Functional Requirements listed previously, checking for proper database mutations. Edge cases such as generating a booking for an unverified user, uploading malformed JSON payloads mimicking failing IoT sensors, and attempting to delete a Mall Facility referenced in active user bookings were all explicitly tested to ensure robust error handling."
            }
        ]
    }
];

function processSection(section) {
    let result = [];
    if (section.title) {
        result.push(new Paragraph({
            spacing: { before: section.title === "8. TESTING" ? 0 : 300, after: 200 },
            children: [
                new TextRun({
                    text: section.title,
                    font: TIMES_NEW_ROMAN,
                    size: section.title === "8. TESTING" ? 32 : (section.title.split('.').length <= 2 ? 28 : 24),
                    bold: true,
                }),
            ],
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
                        text: "8.4 Test Case Specifications",
                        font: TIMES_NEW_ROMAN,
                        size: 24, // 12pt
                        bold: true,
                    }),
                ],
            }),
            ...createTable("Table 8.4 Test Case Specifications", ["Test ID", "Test Description", "Expected Result", "Status"], testCases)
        ]
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("Smart_Parking_System_Testing.docx", buffer);
    console.log("Testing Document created successfully at Smart_Parking_System_Testing.docx!");
}).catch(console.error);
