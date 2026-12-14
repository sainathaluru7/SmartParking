const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, AlignmentType, PageNumber, Footer } = require("docx");

const TIMES_NEW_ROMAN = "Times New Roman";

const content = [
    "With rapid urbanization and the continuous growth of vehicle ownership, finding a suitable parking space in crowded cities has become a significant challenge. The lack of real-time parking data leads to excessive fuel consumption, increased greenhouse gas emissions, severe traffic congestion, and immense frustration for drivers. Traditional parking systems, which rely heavily on manual management or primitive barrier-counter mechanisms, fail to provide precise, slot-level availability to users before they arrive.",
    "",
    "This project proposes a comprehensive, IoT-driven Smart Parking System designed to alleviate these urban mobility issues through automation and real-time intelligence. The system integrates low-latency hardware sensors (such as ultrasonic sensors connected to microcontrollers) with a robust software platform to continuously monitor the occupancy status of individual parking spaces.",
    "",
    "The collected telemetry data is transmitted to a centralized cloud backend built with Node.js and Prisma ORM, and is instantly broadcasted via WebSockets to end-users through responsive mobile and Next.js web applications. Drivers can intuitively view a color-coded, real-time map of the parking lot, guiding them directly to the nearest available spot using optimized search algorithms. The system further augments the user experience by offering integrated cashless payments, while providing facility administrators with a powerful dashboard for viewing analytics, monitoring revenue, and predicting peak usage hours.",
    "",
    "By seamlessly bridging the gap between physical infrastructure and digital accessibility, the Smart Parking System optimizes existing parking facilities, significantly cuts down on search time, reduces environmental impact, and paves the way for a more integrated, tech-enabled Smart City paradigm."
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
                        text: "ABSTRACT",
                        font: TIMES_NEW_ROMAN,
                        size: 32, // 16pt
                        bold: true,
                    }),
                ],
            }),
            ...content.map(text => 
                new Paragraph({
                    text: text,
                    alignment: AlignmentType.JUSTIFIED,
                    spacing: { line: 360 }, // 1.5 line spacing
                    run: {
                        font: TIMES_NEW_ROMAN,
                        size: 24, // 12pt
                    }
                })
            )
        ]
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("Smart_Parking_System_Abstract.docx", buffer);
    console.log("Abstract Document created successfully at Smart_Parking_System_Abstract.docx!");
}).catch(console.error);
