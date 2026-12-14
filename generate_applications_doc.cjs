const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, AlignmentType, PageNumber, Footer } = require("docx");

const TIMES_NEW_ROMAN = "Times New Roman";

const content = [
    {
        heading: "1. Commercial Shopping Malls and Retail Centers",
        body: "Shopping malls experience high, fluctuating volumes of traffic, especially during weekends and holiday seasons. The system dramatically improves customer experience by guiding shoppers directly to available spots, reducing the time spent circling the lot. Mall administration can also utilize the analytics to implement dynamic pricing (e.g., premium spots near entrances or discounts for underutilized upper levels)."
    },
    {
        heading: "2. Corporate Campuses and Business Parks",
        body: "Large corporate environments often struggle with managing employee and visitor parking. The system can be integrated with employee ID databases to reserve specific zones for executives, allocate generic spaces for employees, and dynamically assign temporary spots for visiting clients, all while tracking accurate utilization rates."
    },
    {
        heading: "3. Smart City Municipal Street Parking",
        body: "As part of broader Smart City initiatives, municipalities can deploy these sensors along public streets. This allows citizens to view available street parking via a mobile app before arriving at their destination. It also heavily automates municipal revenue collection and parking enforcement by immediately identifying vehicles overstaying their paid duration."
    },
    {
        heading: "4. Airports and Transit Hubs",
        body: "Airports require managing multiple distinct parking zones: short-term pickup/drop-off, long-term travel parking, and employee parking. The system can efficiently route hurried travelers to immediate openings in short-term lots, while simultaneously managing the capacity of sprawling long-term parking structures."
    },
    {
        heading: "5. Hospitals and Healthcare Facilities",
        body: "In healthcare environments, time is often critical. Patients and emergency visitors should not be burdened with finding parking. The system can dedicate emergency zones, guide outpatients to available visitor lots, and ensure doctors have guaranteed, immediate access to staff parking."
    },
    {
        heading: "6. University and College Campuses",
        body: "Universities have diverse parking needs serving students, faculty, and event attendees. The application can handle different permit tiers, restrict student access to faculty lots during class hours, and open up all lots dynamically during large campus events or football games."
    },
    {
        heading: "7. Residential Complexes and Gated Communities",
        body: "For large apartment complexes, the system ensures that residents' assigned spots are not taken by unauthorized visitors. It can also manage a pool of 'guest' spots, allowing residents to temporarily reserve a spot for their visitors through the application."
    }
];

const conclusion = "In conclusion, the highly adaptable nature of the Smart Parking System makes it an invaluable asset across virtually any domain requiring structured vehicular management. By replacing outdated, manual infrastructure with intelligent, sensor-driven automation, the system seamlessly scales from single-lot retail environments to comprehensive, city-wide municipal deployments, consistently delivering enhanced operational efficiency and a vastly superior end-user experience.";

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
                        text: "APPLICATIONS OF THE PROJECT",
                        font: TIMES_NEW_ROMAN,
                        size: 32, // 16pt
                        bold: true,
                    }),
                ],
            }),
            ...content.flatMap(item => [
                new Paragraph({
                    spacing: { before: 240, after: 120 },
                    children: [
                        new TextRun({
                            text: item.heading,
                            font: TIMES_NEW_ROMAN,
                            size: 28, // 14pt
                            bold: true,
                        })
                    ]
                }),
                new Paragraph({
                    alignment: AlignmentType.JUSTIFIED,
                    spacing: { line: 360 }, // 1.5 line spacing
                    children: [
                        new TextRun({
                            text: item.body,
                            font: TIMES_NEW_ROMAN,
                            size: 24, // 12pt
                        })
                    ]
                })
            ]),
            new Paragraph({
                spacing: { before: 400, after: 200 },
                children: [
                    new TextRun({
                        text: "Conclusion",
                        font: TIMES_NEW_ROMAN,
                        size: 28, // 14pt
                        bold: true,
                    }),
                ],
            }),
            new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                spacing: { line: 360 }, // 1.5 line spacing
                children: [
                    new TextRun({
                        text: conclusion,
                        font: TIMES_NEW_ROMAN,
                        size: 24, // 12pt
                    })
                ]
            })
        ]
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("Smart_Parking_System_Applications.docx", buffer);
    console.log("Applications Document updated successfully at Smart_Parking_System_Applications.docx!");
}).catch(console.error);
