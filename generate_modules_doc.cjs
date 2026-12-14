const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, AlignmentType, PageNumber, Footer } = require("docx");

const TIMES_NEW_ROMAN = "Times New Roman";

const content = [
    {
        title: "5.2 Modules Present",
        paragraphs: [
            {
                bold: "Authentication and Authorization Module:",
                text: " Handles user registration, secure login, JWT token generation, and bcryptjs password hashing. It manages session persistence and protects sensitive API endpoints by verifying user roles (e.g., USER vs. ADMIN) before allowing access to operations."
            },
            {
                bold: "Mall and Facility Management Module:",
                text: " Provides administrative operations (CRUD) for registering and managing parking complexes (Malls). It stores essential geographical metadata, including city locations and latitude/longitude coordinates for map integration."
            },
            {
                bold: "Parking Slot Management Module:",
                text: " Manages individual parking spaces within a facility. It tracks slot identifiers (e.g., A1, B2), designated vehicle types (CAR, BIKE), pricing models (FREE, PAID), and critically, the real-time operational status of each slot (AVAILABLE, OCCUPIED, RESERVED)."
            },
            {
                bold: "Booking and Reservation Module:",
                text: " The core transactional module. It securely links an authenticated User to a specific Parking Slot for a defined timeframe. It ensures slots are marked as RESERVED to prevent conflicting bookings and tracks the active lifecycle of a parking session."
            },
            {
                bold: "Payment and Checkout Module:",
                text: " Computes the final parking fare based on the duration of stay and the slot's hourly rate. It processes the simulated transaction (UPI, CARD), updates the booking status to COMPLETED, and triggers the slot to return to an AVAILABLE state."
            }
        ]
    },
    {
        title: "5.3 Methods",
        paragraphs: [
            {
                bold: "• checkSlotAvailability(slotId):",
                text: " Queries the database to return True only if the specified parking slot's status is strictly registered as 'AVAILABLE'."
            },
            {
                bold: "• calculateTotalFare(startTime, endTime, pricePerHour):",
                text: " Computes the exact parking fee by calculating the precise hour difference between the entry and exit timestamps, applying the slot's specific monetary rate."
            },
            {
                bold: "• createBookingTransaction(userId, slotId, timeRange):",
                text: " An atomic database operation that simultaneously creates a new Booking record and updates the corresponding Parking Slot's status to 'RESERVED' or 'OCCUPIED'."
            },
            {
                bold: "• finalizePayment(bookingId, amount, method):",
                text: " Records a Payment entry linked to the Booking, marks the Booking as 'COMPLETED', and automatically resets the linked Parking Slot's status back to 'AVAILABLE' for the next user."
            },
            {
                bold: "• fetchMallSlots(mallId, vehicleType):",
                text: " Retrieves and filters all parking slots for a specific mall, optionally narrowing down by the required vehicle type, directly feeding the frontend digital map layout."
            }
        ]
    },
    {
        title: "5.4 Algorithms",
        paragraphs: [
            {
                text: "The Smart Parking System heavily relies on real-time data synchronization and transactional integrity to manage the dynamic physical state of the parking facilities. The core algorithmic processes execute as follows:"
            },
            {
                bold: "• Real-Time State Broadcast Algorithm:",
                text: " Whenever a slot's status changes in the database (via a sensor trigger or a user booking), the backend triggers a broadcast event. Connected frontend clients (Next.js/React) consume this real-time feed to instantly mutate the digital color-coded layout (e.g., green to red) without requiring a page refresh, ensuring all users have the absolute latest availability data."
            },
            {
                bold: "• Double-Booking Prevention (Concurrency Control):",
                text: " The system employs strict database-level transactional locks when processing a booking. If two geographically distant users attempt to reserve the exact same 'AVAILABLE' slot at the exact same millisecond, the Prisma ORM transaction ensures only the first request successfully commits and changes the state to 'RESERVED'. The second request safely aborts and prompts the user to select another slot, guaranteeing data integrity."
            },
            {
                bold: "• Nearest Available Slot Routing (Search Optimization):",
                text: " A filtering algorithm scans the array of parking slots for a selected facility, isolating those marked 'AVAILABLE' that match the user's 'vehicleType'. It then sorts or groups these slots to suggest the closest or most optimal parking space, significantly reducing the driver's search time upon physical arrival."
            },
            {
                bold: "• Dynamic Fare Computation Algorithm:",
                text: " Upon checkout, the system calculates the time elapsed (using the 'date-fns' library or native Date objects) between the 'startTime' and the current checkout time. It handles edge cases, such as fractional hours (e.g., rounding up a 1 hour 15 minute stay to 2 hours of billing), and multiplies it by the slot's specific 'pricePerHour' before hitting the Payment Module."
            }
        ]
    }
];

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
        children: content.flatMap(section => [
            new Paragraph({
                spacing: { before: 400, after: 200 },
                children: [
                    new TextRun({
                        text: section.title,
                        font: TIMES_NEW_ROMAN,
                        size: 28, // 14pt
                        bold: true,
                    }),
                ],
            }),
            ...section.paragraphs.map(p => 
                new Paragraph({
                    alignment: AlignmentType.JUSTIFIED,
                    spacing: { line: 360 }, // 1.5 line spacing
                    children: [
                        ...(p.bold ? [new TextRun({ text: p.bold, font: TIMES_NEW_ROMAN, size: 24, bold: true })] : []),
                        new TextRun({ text: p.text, font: TIMES_NEW_ROMAN, size: 24 })
                    ]
                })
            )
        ])
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("Smart_Parking_System_Modules_Methods_Algorithms.docx", buffer);
    console.log("Document created successfully at Smart_Parking_System_Modules_Methods_Algorithms.docx!");
}).catch(console.error);
