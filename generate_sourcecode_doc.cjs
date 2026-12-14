const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, AlignmentType, PageBreak } = require("docx");

const TIMES_NEW_ROMAN = "Times New Roman";
const COURIER_NEW = "Courier New";

// Selected files
const schemaCode = fs.readFileSync("prisma/schema.prisma", "utf-8");
const pageCode = fs.readFileSync("src/app/page.tsx", "utf-8").split("\n").slice(0, 85).join("\n"); // Limit to keep it at ~2 pages

function createCodeBlock(code) {
    return code.split("\n").map(line => new Paragraph({
        children: [new TextRun({ text: line || " ", font: COURIER_NEW, size: 20 })], // 10pt
        spacing: { line: 240 } // Single space
    }));
}

const doc = new Document({
    sections: [{
        properties: {
            page: {
                margin: {
                    top: 1440,
                    bottom: 1440,
                    left: 1440,
                    right: 1440,
                },
            },
        },
        children: [
            new Paragraph({
                spacing: { before: 240, after: 200 },
                children: [
                    new TextRun({ text: "Appendix: System Source Code", font: TIMES_NEW_ROMAN, size: 28, bold: true }),
                ],
            }),
            new Paragraph({
                spacing: { before: 200, after: 120 },
                children: [
                    new TextRun({ text: "1. Database Schema (prisma/schema.prisma)", font: TIMES_NEW_ROMAN, size: 24, bold: true }),
                ],
            }),
            ...createCodeBlock(schemaCode),

            new Paragraph({ children: [new PageBreak()] }),

            new Paragraph({
                spacing: { before: 200, after: 120 },
                children: [
                    new TextRun({ text: "2. Main Application Component (src/app/page.tsx - Excerpt)", font: TIMES_NEW_ROMAN, size: 24, bold: true }),
                ],
            }),
            ...createCodeBlock(pageCode)
        ]
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("Smart_Parking_System_Source_Code.docx", buffer);
    console.log("Source Code Document created successfully at Smart_Parking_System_Source_Code.docx!");
}).catch(console.error);
