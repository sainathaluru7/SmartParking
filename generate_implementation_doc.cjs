const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, AlignmentType, PageNumber, Footer } = require("docx");

const TIMES_NEW_ROMAN = "Times New Roman";

const content = [
    {
        title: "7. IMPLEMENTATION",
        paragraphs: []
    },
    {
        title: "7.1 Installation and Usage",
        paragraphs: [
            {
                text: "To run the Smart Parking System locally:"
            },
            {
                bold: "Full-Stack Setup (Next.js):",
                text: " Navigate to the project directory. Install all Node.js dependencies using `npm install`. Initialize the SQLite database schema using `npx prisma db push` and populate it with default facilities using `npm run seed` or `npx prisma db seed`. Start the development server using `npm run dev`. The application interface and backend API routes are accessible concurrently at http://localhost:3000."
            }
        ]
    },
    {
        title: "7.2 Web Application",
        paragraphs: [
            {
                text: "The web application provides the following core screens:"
            },
            {
                bold: "• Home Page:",
                text: " Landing page outlining the project's real-time parking features and clearly presenting Login / Signup call-to-action buttons."
            },
            {
                bold: "• Authentication Pages (Login/Register):",
                text: " Forms validating email and password inputs using Zod. On successful authentication, a JWT is securely issued and the user is redirected to the main application."
            },
            {
                bold: "• Malls Directory (Facilities):",
                text: " A grid interface displaying all registered parking complexes (e.g., Inorbit Mall, Galleria Mall), allowing users to browse locations."
            },
            {
                bold: "• Slot Selection & Booking Interface:",
                text: " Interactive view for a specific mall showing all distinct parking slots. Users can filter by vehicle type (CAR, BIKE), view real-time status (AVAILABLE, OCCUPIED, RESERVED), select a time range, and initiate the booking."
            },
            {
                bold: "• User Dashboard:",
                text: " Overview showing the user's active parking sessions, past booking history, and generated electronic payment receipts."
            },
            {
                bold: "• Admin Portal:",
                text: " A highly privileged view displaying aggregated counts of facilities, total slots, revenue streams, and real-time occupancy rates."
            }
        ]
    },
    {
        title: "7.3 Environmental Setup",
        paragraphs: [
            {
                bold: "• Operating System:",
                text: " Windows 11 (primary development environment); easily deployable on macOS or any Linux distribution supporting Node.js."
            },
            {
                bold: "• IDE:",
                text: " Visual Studio Code equipped with ESLint, Prettier, Tailwind CSS IntelliSense, and Prisma extensions for enhanced developer velocity."
            },
            {
                bold: "• Package Management:",
                text: " npm (Node Package Manager) for installing and tracking all frontend and backend dependencies."
            },
            {
                bold: "• Version Control:",
                text: " Git deployed with a feature-branch workflow; source code hosted and versioned on GitHub."
            },
            {
                bold: "• Database Management:",
                text: " Prisma Studio, a built-in visual database browser, utilized for rapid local inspection of SQLite records."
            }
        ]
    },
    {
        title: "7.4 Implementation of Modules",
        paragraphs: [
            {
                bold: "Authentication Module:",
                text: " The application utilizes custom credential authentication. The registration and login routes (in `/api/auth/`) leverage `bcryptjs` for secure password hashing and `jsonwebtoken` for issuing stateless session tokens. These tokens are verified via middleware on protected routes."
            },
            {
                bold: "Backend Services Module:",
                text: " Abstracted business logic scripts (e.g., `malls-service.ts`, `booking-service.ts`) execute Prisma ORM queries, isolating database interactions from the immediate HTTP request handlers to promote code reusability."
            },
            {
                bold: "Transaction Engine:",
                text: " When a booking is initiated, the engine executes an atomic database transaction. It verifies slot availability, computes the fare based on the time range, creates the `Booking` record, generates the `Payment` ledger entry, and mutates the slot's status to `RESERVED` natively in one continuous stroke."
            }
        ]
    },
    {
        title: "7.4.1 Mall and Facility Management Implementation",
        paragraphs: [
            {
                text: "The Mall Management module defines a `Mall` in the SQLite database containing columns for `id`, `name`, `city`, `location_lat`, and `location_lng`. The database is pre-seeded with major local landmarks. Each mall acts as a parent entity in a one-to-many relationship with its respective Parking Slots, allowing easy geographical grouping and UI filtering."
            }
        ]
    },
    {
        title: "7.4.2 Parking Slot Management Implementation",
        paragraphs: [
            {
                text: "Parking Slots are recorded in the `ParkingSlot` table. Each entry links back to its parent `Mall` via a foreign key. The implementation relies heavily on dynamic status flags (`status`: AVAILABLE, OCCUPIED, RESERVED) and categorical metadata (`type`: FREE, PAID; `vehicleType`: CAR, BIKE). These fields directly control the frontend digital map rendering algorithms."
            }
        ]
    },
    {
        title: "7.4.3 Booking and Checkout Implementation",
        paragraphs: [
            {
                text: "The core booking API endpoint (`POST /api/bookings`) receives the `slotId`, `userId`, and the intended timeframe. By offloading complex date mathematics to the `date-fns` library, the system calculates the duration in hours. Checkout implementation transitions the active booking to `COMPLETED`, logs the mock payment success, and immediately broadcasts the freed slot's `AVAILABLE` status to the server."
            }
        ]
    },
    {
        title: "7.5 Integration and Development",
        paragraphs: [
            {
                title: "7.5.1 Backend and Frontend Integration",
                paragraphs: [
                    {
                        text: "Instead of a traditional decoupled architecture, the project leverages Next.js App Router, combining both frontend React components and backend API endpoints into a unified codebase. The frontend communicates with the backend via native `fetch` requests pointing to internal `/api/...` routes. This architecture completely eliminates Cross-Origin Resource Sharing (CORS) complexities during development and allows seamless sharing of TypeScript interfaces across the entire stack, significantly reducing typing errors."
                    }
                ]
            },
            {
                title: "7.5.2 Development Process",
                paragraphs: [
                    {
                        text: "Development adhered to a modular, full-stack approach. Initially, the Prisma `schema.prisma` was drafted to solidify the relational data models. Subsequently, mock seed scripts were created to populate local SQLite databases. API routes and backend services were then written to handle CRUD operations. Finally, the React frontend was heavily stylized using Tailwind CSS and Shadcn UI components, binding the visual layers to the underlying APIs."
                    }
                ]
            },
            {
                title: "7.5.3 Challenges",
                paragraphs: [
                    {
                        bold: "• Transactional Concurrency:",
                        text: " Resolving race conditions where multiple users attempt to book the same slot simultaneously required implementing rigid, atomic Prisma database transactions to guarantee only the first request successfully modifies the resource."
                    },
                    {
                        bold: "• Date and Time Nuances:",
                        text: " Managing booking start and end timestamps strictly required overcoming JavaScript's native date formatting quirks, safely bridged by incorporating the robust `date-fns` manipulation library."
                    },
                    {
                        bold: "• Component State Management:",
                        text: " Prop-drilling dynamic parking lot states deeply into generic React UI components was initially cumbersome. This was resolved by implementing `Zustand` for clean, un-opinionated global state management."
                    }
                ]
            }
        ]
    }
];

function processSection(section) {
    let result = [];
    if (section.title) {
        result.push(new Paragraph({
            spacing: { before: section.title.includes("7.4.") || section.title.includes("7.5.") ? 300 : 400, after: 200 },
            children: [
                new TextRun({
                    text: section.title,
                    font: TIMES_NEW_ROMAN,
                    size: section.title === "7. IMPLEMENTATION" ? 32 : (section.title.split('.').length <= 2 ? 28 : 24),
                    bold: true,
                }),
            ],
        }));
    }
    
    if (section.paragraphs) {
        for (const p of section.paragraphs) {
            if (p.title) {
                result = result.concat(processSection(p));
            } else {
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
    fs.writeFileSync("Smart_Parking_System_Implementation.docx", buffer);
    console.log("Implementation Document created successfully at Smart_Parking_System_Implementation.docx!");
}).catch(console.error);
