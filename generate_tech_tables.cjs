const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, WidthType, PageNumber, Footer } = require("docx");

const TIMES_NEW_ROMAN = "Times New Roman";

const backendTech = [
    ["Node.js", "Runtime environment executing JavaScript server-side."],
    ["Next.js (App Router)", "Full-stack framework used for building backend API routes structure alongside the frontend."],
    ["TypeScript", "Primary programming language providing strict structural typing to the backend logic."],
    ["Prisma", "Modern ORM for database access. Maps TypeScript objects to SQLite tables seamlessly."],
    ["SQLite", "Lightweight file-based relational database. No server setup required for initial local development deployments."],
    ["Zod", "Data validation and serialisation schema declaration for strict API request/response models."],
    ["jsonwebtoken", "JWT encoding and decoding for stateless, secure user authentication sessions."],
    ["bcryptjs", "High-security password hashing. Ensures credentials are never stored or exposed in plain text."]
];

const frontendTech = [
    ["React 19", "JavaScript UI library for building the core component-based interactive interfaces."],
    ["Next.js", "Handles Server-Side Rendering (SSR) and dynamic client-side routing, navigating without full reloads."],
    ["Tailwind CSS", "Utility-first custom stylesheet framework for rapid layout, colours, and hyper-responsive design."],
    ["Shadcn UI", "Highly accessible, pre-built component library (built on Radix UI) for uniform modals, buttons, and forms."],
    ["Zustand", "Lightweight, un-opinionated state management tool for managing global client-side states."],
    ["React Hook Form", "Performant, flexible, and extensible forms with easy-to-use validation integrations."]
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
                            width: { size: header === "Technology" ? 30 : 70, type: WidthType.PERCENTAGE },
                            children: [new Paragraph({
                                children: [new TextRun({ text: header, font: TIMES_NEW_ROMAN, size: 24, bold: true })],
                                spacing: { line: 360 }
                            })],
                            margins: { top: 100, bottom: 100, left: 100, right: 100 },
                        })
                    ),
                }),
                ...data.map(row => new TableRow({
                    children: [
                        new TableCell({
                            width: { size: 30, type: WidthType.PERCENTAGE },
                            children: [new Paragraph({
                                children: [new TextRun({ text: row[0], font: TIMES_NEW_ROMAN, size: 24 })],
                                spacing: { line: 360 }
                            })],
                            margins: { top: 100, bottom: 100, left: 100, right: 100 },
                        }),
                        new TableCell({
                            width: { size: 70, type: WidthType.PERCENTAGE },
                            children: [new Paragraph({
                                children: [new TextRun({ text: row[1], font: TIMES_NEW_ROMAN, size: 24 })],
                                spacing: { line: 360 }
                            })],
                            margins: { top: 100, bottom: 100, left: 100, right: 100 },
                        }),
                    ]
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
                alignment: AlignmentType.CENTER,
                spacing: { before: 240, after: 400 },
                children: [
                    new TextRun({
                        text: "TECHNOLOGIES USED",
                        font: TIMES_NEW_ROMAN,
                        size: 32, // 16pt
                        bold: true,
                    }),
                ],
            }),
            new Paragraph({
                spacing: { before: 240, after: 120 },
                children: [
                    new TextRun({
                        text: "The following backend technologies are used:",
                        font: TIMES_NEW_ROMAN,
                        size: 24, // 12pt
                    })
                ]
            }),
            ...createTable("Table 5.1 Backend Technologies Used", ["Technology", "Purpose"], backendTech),
            new Paragraph({
                spacing: { before: 400, after: 120 },
                children: [
                    new TextRun({
                        text: "The following frontend technologies are used:",
                        font: TIMES_NEW_ROMAN,
                        size: 24, // 12pt
                    })
                ]
            }),
            ...createTable("Table 5.2 Frontend Technologies Used", ["Technology", "Purpose"], frontendTech)
        ]
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("Smart_Parking_System_Technologies.docx", buffer);
    console.log("Technologies Document created successfully at Smart_Parking_System_Technologies.docx!");
}).catch(console.error);
