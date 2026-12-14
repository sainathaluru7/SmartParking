const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, WidthType, PageNumber, Footer } = require("docx");

const TIMES_NEW_ROMAN = "Times New Roman";

const abbreviations = [
    ["CA", "Certificate Authority"],
    ["C2", "Command and Control"],
    ["CSE", "Computer Science and Engineering"],
    ["DNS", "Domain Name System"],
    ["DPI", "Deep Packet Inspection"],
    ["HTTP", "Hypertext Transfer Protocol"],
    ["HYD", "Hyderabad"],
    ["IoT", "Internet of Things"],
    ["iOS", "Apple's mobile operating system"],
    ["IP", "Internet Protocol"],
    ["MDM", "Mobile Device Management"],
    ["PCAP", "Packet Capture"],
    ["SDK", "Software Development Kit"],
    ["SIEM", "Security Information and Event Management"],
    ["SNI", "Server Name Indication"],
    ["SSLKEYLOGFILE", "SSL Key Log File"],
    ["TCP", "Transmission Control Protocol"],
    ["TLS", "Transport Layer Security"],
    ["UDP", "User Datagram Protocol"],
    ["UI", "User Interface"],
    ["UID", "User ID"],
    ["VPN", "Virtual Private Network"]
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
        children: [
            new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 400 },
                children: [
                    new TextRun({
                        text: "LIST OF ABBREVIATIONS",
                        font: TIMES_NEW_ROMAN,
                        size: 32, // 16pt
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
                        children: [
                            new TableCell({
                                width: { size: 30, type: WidthType.PERCENTAGE },
                                children: [new Paragraph({
                                    children: [new TextRun({ text: "Abbreviation Used", font: TIMES_NEW_ROMAN, size: 24, bold: true })],
                                    spacing: { line: 360 }
                                })],
                                margins: { top: 100, bottom: 100, left: 100, right: 100 },
                            }),
                            new TableCell({
                                width: { size: 70, type: WidthType.PERCENTAGE },
                                children: [new Paragraph({
                                    alignment: AlignmentType.CENTER,
                                    children: [new TextRun({ text: "Full Form", font: TIMES_NEW_ROMAN, size: 24, bold: true })],
                                    spacing: { line: 360 }
                                })],
                                margins: { top: 100, bottom: 100, left: 100, right: 100 },
                            }),
                        ],
                    }),
                    ...abbreviations.map(row => new TableRow({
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
        ]
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("List_of_Abbreviations.docx", buffer);
    console.log("Abbreviations Document created successfully at List_of_Abbreviations.docx!");
}).catch(console.error);
