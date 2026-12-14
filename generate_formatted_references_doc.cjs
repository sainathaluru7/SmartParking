const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, AlignmentType, PageNumber, Footer } = require("docx");

const TIMES_NEW_ROMAN = "Times New Roman";

const books = [
    "[1] Banks, A. and Porcello, E. (2020). Learning React: Modern Patterns for Developing React Apps, 2nd Edition. O'Reilly Media. [React component architecture and Hooks]",
    "[2] Date, C. J. (2003). An Introduction to Database Systems, 8th Edition. Addison-Wesley. [Relational Database Design Principles and Concurrency Control]",
    "[3] Haverbeke, M. (2018). Eloquent JavaScript, 3rd Edition. No Starch Press. [Asynchronous JavaScript and API integration patterns]"
];

const papers = [
    "[4] Al-Ryalat, A., and Al-Naima, A. (2018). 'Smart Parking System based on IoT', 2018 7th International Conference on Computer and Communication Engineering (ICCCE), Kuala Lumpur, Malaysia.",
    "[5] Pham, T.N., Tsai, M.F., Nguyen, D.B., Dow, C.R., and Deng, D.J. (2015). 'A Cloud-Based Smart-Parking System Based on Internet-of-Things Technologies', IEEE Access, vol. 3, pp. 1581-1591.",
    "[6] Baloosh, M. M., et al. (2021). 'Cloud-based Smart Parking System using IoT', 2021 International Conference on Electronics, Communications and Information Technology (ICECIT)."
];

const webResources = [
    "[7] Next.js Documentation — https://nextjs.org/docs",
    "[8] React Documentation — https://react.dev/",
    "[9] Prisma ORM Documentation — https://www.prisma.io/docs/",
    "[10] Tailwind CSS Documentation — https://tailwindcss.com/docs",
    "[11] Shadcn UI Documentation — https://ui.shadcn.com/docs",
    "[12] bcryptjs Documentation (npm) — https://www.npmjs.com/package/bcryptjs",
    "[13] jsonwebtoken Documentation (npm) — https://www.npmjs.com/package/jsonwebtoken",
    "[14] SQLite Documentation — https://www.sqlite.org/docs.html"
];

function processSection(title, items) {
    const result = [
        new Paragraph({
            spacing: { before: 300, after: 120 },
            children: [
                new TextRun({
                    text: title,
                    font: TIMES_NEW_ROMAN,
                    size: 24, // 12pt
                    bold: true,
                }),
            ],
            alignment: AlignmentType.LEFT
        })
    ];

    items.forEach(text => {
        result.push(new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            spacing: { line: 360, before: 60, after: 60 },
            children: [
                new TextRun({
                    text: text,
                    font: TIMES_NEW_ROMAN,
                    size: 24, // 12pt
                })
            ]
        }));
    });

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
            new Paragraph({
                spacing: { before: 240, after: 300 },
                children: [
                    new TextRun({
                        text: "REFERENCES",
                        font: TIMES_NEW_ROMAN,
                        size: 32, // 16pt
                        bold: true,
                    }),
                ],
                alignment: AlignmentType.CENTER
            }),
            ...processSection("Books", books),
            ...processSection("Research Papers", papers),
            ...processSection("Web Resources", webResources)
        ]
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("Smart_Parking_System_References_Formatted.docx", buffer);
    console.log("Document created successfully at Smart_Parking_System_References_Formatted.docx!");
}).catch(console.error);
