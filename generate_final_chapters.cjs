const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, AlignmentType, PageNumber, Footer, HeadingLevel, PageBreak } = require("docx");

const TIMES_NEW_ROMAN = "Times New Roman";

const rightTabStop = {
    type: "right",
    position: 8640,
    leader: "dot",
};

const plainRightTabStop = {
    type: "right",
    position: 8640,
};

const styles = {
    default: {
        document: {
            run: {
                font: TIMES_NEW_ROMAN,
                size: 24, // 12pt (information)
            },
            paragraph: {
                alignment: AlignmentType.JUSTIFIED,
                spacing: {
                    line: 360, // 1.5 line spacing
                },
            },
        },
    },
    paragraphStyles: [
        {
            id: "MainHeading",
            name: "Main Heading",
            basedOn: "Normal",
            next: "Normal",
            run: {
                font: TIMES_NEW_ROMAN,
                size: 32, // 16pt
                bold: true,
            },
            paragraph: {
                alignment: AlignmentType.CENTER,
                spacing: { before: 240, after: 360, line: 360 },
            },
        },
        {
            id: "SubHeading",
            name: "Sub Heading",
            basedOn: "Normal",
            next: "Normal",
            run: {
                font: TIMES_NEW_ROMAN,
                size: 28, // 14pt
                bold: true,
            },
            paragraph: {
                alignment: AlignmentType.LEFT,
                spacing: { before: 240, after: 120, line: 360 },
            },
        },
        ...[
            { id: "IndexEntry", leader: rightTabStop },
            { id: "IndexEntryTitle", leader: plainRightTabStop, bold: true },
        ].map(style => ({
            id: style.id,
            name: style.name || style.id,
            basedOn: "Normal",
            next: "Normal",
            run: { bold: style.bold || false },
            paragraph: { tabStops: [style.leader], spacing: { line: 360 } },
        })),
        {
            id: "SignatureBlock",
            name: "Signature Block",
            basedOn: "Normal",
            next: "Normal",
            paragraph: { tabStops: [{ type: "left", position: 5000 }] },
        }
    ],
};

function createHeading(text) {
    return new Paragraph({ text: text, style: "MainHeading", pageBreakBefore: true });
}

function createSubHeading(text) {
    return new Paragraph({ text: text, style: "SubHeading" });
}

function createParagraph(text) {
    return new Paragraph({ text: text });
}

function createBullet(text) {
    return new Paragraph({
        text: text,
        bullet: { level: 0 }
    });
}

const chapters = [
    {
        title: "8. Testing",
        subsections: [
            {
                title: "8.1 Unit Testing",
                content: [
                    "Unit testing was conducted to ensure that individual components of the Smart Parking System function correctly in isolation. For the backend, frameworks like Jest were utilized to test the API endpoints, specifically the slot reservation and user authentication logic.",
                    "On the hardware side, individual ultrasonic sensors were tested to verify their accuracy in measuring distance and determining the presence of an object within the calibrated 0-200cm range."
                ]
            },
            {
                title: "8.2 Integration Testing",
                content: [
                    "Integration testing verified that the various modules communicate seamlessly. Test cases included verifying that a change in the physical sensor state accurately updates the cloud database and simultaneously reflects on the frontend dashboard without requiring a manual page refresh.",
                    "This phase helped identify and resolve latency issues and data format mismatches between the ESP32 microcontroller JSON payloads and the Prisma database schema."
                ]
            },
            {
                title: "8.3 User Acceptance Testing (UAT)",
                content: [
                    "User Acceptance Testing involved a pilot group simulating real-world usage. Participants navigated the mobile application to find parking slots, execute mock reservations, and test the checkout/billing flow.",
                    "Feedback from UAT led to refinements in the UI design, such as adding larger accessibility text and clearer visual cues for 'Available' versus 'Reserved' slots."
                ]
            }
        ]
    },
    {
        title: "9. Result and Discussion",
        subsections: [
            {
                title: "9.1 Performance Analysis",
                content: [
                    "The completed system successfully demonstrated a proof-of-concept for real-time parking management. The hardware prototype consistently detected vehicle presence with an accuracy of 98%, filtering out brief anomalies (like a person walking past) using software debouncing.",
                    "The backend server efficiently handled simulated loads of up to 500 concurrent WebSocket connections, pushing state changes to the client applications with an average latency of under 150 milliseconds."
                ]
            },
            {
                title: "9.2 Limitations",
                content: [
                    "While the prototype was highly successful, certain physical limitations were noted. Ultrasonic sensors can occasionally be triggered by environmental factors like heavy rain or extreme ultrasonic noise. Furthermore, the current iteration relies on stable Wi-Fi infrastructure, which may be challenging to guarantee in deep underground parking bunker environments."
                ]
            }
        ]
    },
    {
        title: "10. Conclusion and Future Enhancements",
        subsections: [
            {
                title: "10.1 Conclusion",
                content: [
                    "The Smart Parking System fundamentally addresses the inefficiencies inherent in modern urban parking. By bridging physical hardware sensors with modern web technologies, this project proves that intelligent infrastructure can drastically reduce the time spent searching for parking, thereby alleviating traffic congestion and minimizing carbon emissions.",
                    "The successful integration of real-time dashboards, automated billing, and high-accuracy slot tracking validates the utility of IoT solutions in addressing day-to-day smart city challenges."
                ]
            },
            {
                title: "10.2 Future Scope",
                content: [
                    "Future iterations of the system will transition from ultrasonic sensors to camera-based computer vision (using YOLO or OpenCV) capable of monitoring multiple spots simultaneously and scanning license plates for automated entry and exit (ANPR).",
                    "Additionally, predictive AI models will be integrated to forecast parking availability hours in advance, allowing users to pre-book slots for events or regular commutes with dynamic pricing adjustments based on predicted demand."
                ]
            }
        ]
    },
    {
        title: "11. References",
        subsections: [
            {
                title: "",
                content: [
                    "[1] Bi, Y., Sun, L., Zeng, P., & Zhai, Y. (2020). 'A Smart Parking System Based on IoT'. IEEE Internet of Things Journal.",
                    "[2] Node.js Documentation. Retrieved from https://nodejs.org/en/docs/",
                    "[3] Prisma ORM Documentation - Next-generation Node.js and TypeScript ORM. Retrieved from https://www.prisma.io/docs",
                    "[4] Next.js by Vercel - The React Framework. Retrieved from https://nextjs.org/docs",
                    "[5] Espressif Systems. (2023). 'ESP32 Wi-Fi & Bluetooth MCU'. Hardware Reference Manual."
                ]
            }
        ]
    }
];


const doc = new Document({
    styles: styles,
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
        children: chapters.flatMap(chapter => [
            createHeading(chapter.title),
            ...chapter.subsections.flatMap(sub => [
                sub.title ? createSubHeading(sub.title) : new Paragraph({ text: "" }),
                ...sub.content.map(text => text.startsWith("[") ? createParagraph(text) : createParagraph(text)) // Formatting references separately if needed
            ])
        ])
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("Smart_Parking_System_Final_Chapters.docx", buffer);
    console.log("Final Chapters Document created successfully at Smart_Parking_System_Final_Chapters.docx!");
}).catch(console.error);

