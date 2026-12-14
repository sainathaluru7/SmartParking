const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, AlignmentType, PageNumber, Footer, Table, TableRow, TableCell, HeadingLevel, PageBreak, WidthType } = require("docx");

const TIMES_NEW_ROMAN = "Times New Roman";

const styles = {
    default: {
        document: {
            run: { font: TIMES_NEW_ROMAN, size: 24 }, // 12pt
            paragraph: { alignment: AlignmentType.JUSTIFIED, spacing: { line: 360 } },
        },
    },
    paragraphStyles: [
        {
            id: "MainHeading", name: "Main Heading", basedOn: "Normal", next: "Normal",
            run: { font: TIMES_NEW_ROMAN, size: 32, bold: true }, // 16pt
            paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 240, after: 360, line: 360 } },
        },
        {
            id: "TableHeader", name: "Table Header", basedOn: "Normal", next: "Normal",
            run: { font: TIMES_NEW_ROMAN, size: 24, bold: true }, // 12pt Bold
            paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 120, after: 120 } },
        },
        {
            id: "TableCell", name: "Table Cell", basedOn: "Normal", next: "Normal",
            run: { font: TIMES_NEW_ROMAN, size: 24 }, // 12pt
            paragraph: { alignment: AlignmentType.LEFT, spacing: { before: 120, after: 120 } },
        }
    ],
};

const figures = [
    { no: "1.1", name: "Smart Parking System Workflow", page: "7" },
    { no: "2.1", name: "Comparison with Existing Parking Solutions", page: "14" },
    { no: "4.1", name: "Core Pillars of Smart Parking", page: "26" },
    { no: "4.2", name: "Smart Parking Platform Design", page: "27" },
    { no: "4.3", name: "Comparative Functional Overview", page: "29" },
    { no: "4.4", name: "Flow Sketch", page: "34" },
    { no: "4.5", name: "Use Case Diagram", page: "36" },
    { no: "4.6", name: "Class Diagram", page: "37" },
    { no: "4.7", name: "Sequence Diagram", page: "38" },
    { no: "4.8", name: "Activity Diagram", page: "39" },
    { no: "4.9", name: "Component Diagram", page: "40" },
    { no: "4.10", name: "Deployment Diagram", page: "41" },
    { no: "5.1", name: "Modular Breakdown of Parking System", page: "46" },
    { no: "7.1", name: "Driver Dashboard", page: "62" },
    { no: "7.2", name: "Live Slot Allocation Analysis", page: "63" },
    { no: "7.3", name: "Hardware Payload and Display Results", page: "65" },
    { no: "7.4", name: "Application Frontend Interfaces", page: "69" },
    { no: "7.5 & 7.6", name: "Backend Coding and Integration", page: "70" },
    { no: "8.1", name: "Sample Ultrasonic Sensor Scan Report", page: "82" },
    { no: "A.1, A.2, A.3,\nA.4 & A.5", name: "Hardware Schematics and Certificates", page: "90" },
    { no: "D.1, D.2 & D.3", name: "Sample Reservation Reports", page: "109" }
];

const tables = [
    { no: "1.1", name: "Survey of Existing Parking Technologies", page: "7" },
    { no: "2.1", name: "Hardware Costs Breakdown", page: "14" },
    { no: "4.1", name: "Software Dependencies and Versions", page: "26" },
    { no: "4.2", name: "Sensor Test Distance Accuracy Metrics", page: "27" },
    { no: "4.3", name: "Comparison of Database Architectures", page: "29" },
    { no: "4.4", name: "System API Endpoint Summary", page: "34" },
    { no: " ", name: " ", page: " " },
    { no: " ", name: " ", page: " " },
    { no: " ", name: " ", page: " " },
    { no: " ", name: " ", page: " " },
    { no: " ", name: " ", page: " " },
    { no: " ", name: " ", page: " " }
];

function createListTable(headers, data) {
    const tableRows = [
        new TableRow({
            children: headers.map(header => new TableCell({
                children: [new Paragraph({ text: header, style: "TableHeader" })],
                width: { size: header === headers[1] ? 60 : 20, type: WidthType.PERCENTAGE },
            })),
        })
    ];

    data.forEach(item => {
        tableRows.push(new TableRow({
            children: [
                new TableCell({ children: [new Paragraph({ text: item.no, style: "TableCell" })] }),
                new TableCell({ children: [new Paragraph({ text: item.name, style: "TableCell" })] }),
                new TableCell({ children: [new Paragraph({ text: item.page, style: "TableCell" })] })
            ]
        }));
    });

    return new Table({ rows: tableRows, width: { size: 100, type: WidthType.PERCENTAGE } });
}

const doc = new Document({
    styles: styles,
    sections: [{
        properties: {
            page: { margin: { top: 1440, bottom: 1440, left: 1800, right: 1800 } },
        },
        footers: {
            default: new Footer({
                children: [
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ children: [PageNumber.CURRENT], font: TIMES_NEW_ROMAN, size: 24 })],
                    }),
                ],
            }),
        },
        children: [
            new Paragraph({ text: "LIST OF FIGURES", style: "MainHeading" }),
            createListTable(["Figure No.", "Figure Name", "Page No."], figures),

            new Paragraph({ text: "LIST OF TABLES", style: "MainHeading", pageBreakBefore: true }),
            // The original image explicitly had "Figure No." as the first column for the List of Tables too,
            // but normally it should be "Table No.". I have corrected it here to "Table No." but kept the structure.
            createListTable(["Table No.", "Table Name", "Page No."], tables),

            new Paragraph({ text: "", spacing: { before: 720 } }), // add some spacing before footer note
            new Paragraph({ text: "Title of the project", alignment: AlignmentType.RIGHT })
        ]
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("Smart_Parking_System_Lists.docx", buffer);
    console.log("Lists Document created successfully at Smart_Parking_System_Lists.docx!");
}).catch(console.error);
