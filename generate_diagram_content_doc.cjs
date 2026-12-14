const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, AlignmentType, PageNumber, Footer } = require("docx");

const TIMES_NEW_ROMAN = "Times New Roman";

const content = [
    {
        title: "4.6 ARCHITECTURAL DIAGRAMS",
        paragraphs: []
    },
    {
        title: "4.6.1 Class Diagram",
        paragraphs: [
            {
                text: "The Class Diagram describes the key domain classes modeled within the Prisma ORM and their relational database links:"
            },
            {
                text: "• User: Attributes — id, name, email, password (hashed), role (USER/ADMIN). Methods — register(), authenticate(), generate_token(). Relationships — a User has many Bookings and many Payments."
            },
            {
                text: "• Mall: Attributes — id, name, city, location_lat, location_lng. Relationships — acts as the parent facility; one Mall has many ParkingSlots."
            },
            {
                text: "• ParkingSlot: Attributes — id, mall_id, name, type (FREE/PAID), vehicleType (CAR/BIKE), status (AVAILABLE/OCCUPIED/RESERVED), pricePerHour. Relationships — belongs to a specific Mall; linked to many chronological Bookings."
            },
            {
                text: "• Booking: Attributes — id, user_id, slot_id, startTime, endTime, totalFare, status (ACTIVE/COMPLETED/CANCELLED). Relationships — linking entity that associates a User with a ParkingSlot for a specific time window. Has one associated Payment."
            },
            {
                text: "• Payment: Attributes — id, booking_id, amount, method, status, transactionDate. Relationships — securely belongs to one specific Booking."
            },
            {
                text: "• BookingEngine: The core transactional module. Key methods — checkAvailability(), calculateFare(), createTransactionLock(), processCheckout()."
            },
            {
                text: "The constraint-checking methods form the core of the booking transaction's correctness guarantee. The checkAvailability() method implements an atomic database lock using Prisma transactions. It verifies that the requested slot's status is strictly 'AVAILABLE' at the exact moment of database insertion. If the slot was modified by a concurrent request milliseconds prior, the database lock rejects the transaction. This ensures that double-booking a physical parking space is mathematically impossible."
            },
            {
                text: "The calculateFare() method utilizes the date-fns library to precisely calculate the fractional hour difference between startTime and endTime. It then references the slot's inherent pricePerHour attribute to compute a dynamic totalFare footprint before any financial receipt is generated, preventing discrepancies between quoted and billed amounts."
            }
        ]
    },
    {
        title: "4.6.2 Use Case Diagram",
        paragraphs: [
            {
                text: "The Use Case Diagram for the Smart Parking System identifies three primary actors and their interactions with the software ecosystem:"
            },
            {
                text: "Actors: Admin, User (Driver), IoT Sensor Node."
            },
            {
                text: "• Admin: Login, Manage Malls (Add/Edit/Delete), Generate Mass Parking Slots, View Real-Time Dashboard Analytics (Occupancy/Revenue), Manually Override Slot Statuses (e.g., locking a slot for maintenance)."
            },
            {
                text: "• User (Driver): Register, Login, Browse Available Mall Facilities, View Real-Time Slot Availability via Interactive Maps, Filter Slots by Vehicle Type (Car/Bike), Reserve Slot, Process Digital Payment, View Past Booking History."
            },
            {
                text: "• IoT Sensor Node: Authenticate via API Key, Push Real-Time Hardware Sensor Occupancy Status (AVAILABLE/OCCUPIED) directly to the backend."
            },
            {
                text: "The Admin actor has the highest access level and is the only actor authorized to mutate foundational facility data and view aggregated financial analytics. The system stringently enforces these actor boundaries through Next.js middleware evaluating JWT-based credentials and role-based route protection. All human actors must log in before executing specific functional workflows."
            }
        ]
    },
    {
        title: "4.6.3 Sequence Diagram",
        paragraphs: [
            {
                text: "The Sequence Diagram for the Slot Reservation process highlights the chronological interaction between the Client, Next.js API APIs, Prisma ORM, and WebSocket listeners:"
            },
            {
                text: "• 1. User (Browser/Mobile App) sends an HTTP POST to `/api/bookings` containing slotId, startTime, and endTime, attaching a JWT Bearer token in the Authorization header."
            },
            {
                text: "• 2. Next.js API Middleware intercepts the request, decoding and validating the JWT token securely against the server secret."
            },
            {
                text: "• 3. The Backend BookingService invokes checkAvailability() querying the SQLite database via Prisma to confirm the slot remains 'AVAILABLE'."
            },
            {
                text: "• 4. Prisma initiates an atomic database transaction to prevent concurrent insertions."
            },
            {
                text: "• 5. The BookingService calculates the dynamic total fare spanning the requested time block."
            },
            {
                text: "• 6. Prisma simultaneously creates the Booking record, generates a pending Payment ledger entry, and mutates the ParkingSlot status to 'RESERVED' within the transaction lock."
            },
            {
                text: "• 7. The Next.js backend acts as a WebSocket publisher, instantly broadcasting the new 'RESERVED' state to all clients actively viewing that specific Mall."
            },
            {
                text: "• 8. The backend commits the transaction and returns a positive JSON booking confirmation to the User's device."
            },
            {
                text: "• 9. The React Frontend re-renders the DOM, altering the map UI to reflect the reserved slot and presenting the user with an electronic receipt."
            }
        ]
    }
];

function processSection(section) {
    let result = [];
    if (section.title) {
        result.push(new Paragraph({
            spacing: { before: section.title === "4.6 ARCHITECTURAL DIAGRAMS" ? 0 : 300, after: 200 },
            children: [
                new TextRun({
                    text: section.title,
                    font: TIMES_NEW_ROMAN,
                    size: section.title === "4.6 ARCHITECTURAL DIAGRAMS" ? 32 : 28,
                    bold: true,
                }),
            ],
            alignment: section.title === "4.6 ARCHITECTURAL DIAGRAMS" ? AlignmentType.CENTER : AlignmentType.LEFT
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
        children: content.flatMap(section => processSection(section))
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("Smart_Parking_System_Architectural_Diagrams.docx", buffer);
    console.log("Document created successfully at Smart_Parking_System_Architectural_Diagrams.docx!");
}).catch(console.error);
