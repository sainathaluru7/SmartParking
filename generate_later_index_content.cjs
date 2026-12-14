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
            run: { font: TIMES_NEW_ROMAN, size: 24 }, // 12pt
            paragraph: { alignment: AlignmentType.JUSTIFIED, spacing: { line: 360 } }, // 1.5 spacing
        },
    },
    paragraphStyles: [
        {
            id: "MainHeading", name: "Main Heading", basedOn: "Normal", next: "Normal",
            run: { font: TIMES_NEW_ROMAN, size: 32, bold: true }, // 16pt
            paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 240, after: 360, line: 360 } },
        },
        {
            id: "SubHeading", name: "Sub Heading", basedOn: "Normal", next: "Normal",
            run: { font: TIMES_NEW_ROMAN, size: 28, bold: true }, // 14pt
            paragraph: { alignment: AlignmentType.LEFT, spacing: { before: 240, after: 120, line: 360 } },
        },
        {
            id: "SubSubHeading", name: "Sub Sub Heading", basedOn: "Normal", next: "Normal",
            run: { font: TIMES_NEW_ROMAN, size: 24, bold: true }, // 12pt Bold
            paragraph: { alignment: AlignmentType.LEFT, spacing: { before: 240, after: 120, line: 360 } },
        }
    ],
};

function createMainHeading(text) {
    return new Paragraph({ text: text, style: "MainHeading", pageBreakBefore: true });
}

function createSubHeading(text) {
    return new Paragraph({ text: text, style: "SubHeading" });
}

function createSubSubHeading(text) {
    return new Paragraph({ text: text, style: "SubSubHeading" });
}

function createParagraph(text) {
    return new Paragraph({ text: text });
}

const sections = [
    {
        title: "7. Implementation (Continued)",
        subsections: [
            {
                title: "7.3 Environmental Setup",
                level: 2,
                content: [
                    "The environmental setup forms the foundation of our Smart Parking System's reliable operation. The backend server environment was configured on an Ubuntu VPS, leveraging Node.js as the primary runtime. A local PostgreSQL database was provisioned for storing user records, slot states, and booking transactions securely. Environment variables, such as database URIs and authentication secrets, are strictly managed using dot-env configurations to prevent exposure in the source code.",
                    "Additionally, the hardware testing environment utilized an ESP32 microcontroller paired with HC-SR04 ultrasonic sensors. This hardware was mounted onto a scaled-down parking prototype model, using 5V power banks for power supply and a dedicated 2.4GHz Wi-Fi access point for consistent network connectivity."
                ]
            },
            {
                title: "7.4 Implementation of Modules",
                level: 2,
                content: [
                    "The application is structured around discrete modules for scalability. The User Authentication Module utilizes JWT (JSON Web Tokens) and bcrypt for password hashing, ensuring secure login flow. The Booking Module dynamically checks the database constraint tables to ensure a slot is not double-booked simultaneously by two requests.",
                    "The Telemetry Module sits in the core application logic, acting directly as a WebSocket or MQTT listener that interprets incoming signals from the microcontrollers and instantly publishes that updated status matrix to all connected frontend clients."
                ]
            },
            {
                title: "7.5 Integration and Development",
                level: 2,
                content: [
                    "Integration tied these robust independent modules into a cohesive user experience. Utilizing agile sprints, each module was built out completely before linking its API to the Next.js frontend."
                ]
            },
            {
                title: "7.5.1 Backend and Frontend Integration",
                level: 3,
                content: [
                    "Integration between the backend Node.js APIs and the frontend was achieved via standardized RESTful architecture in combination with WebSockets. Axios interceptors were used on the frontend to seamlessly attach the Bearer token to every network request made across different pages, allowing seamless API authorization."
                ]
            },
            {
                title: "7.5.2 Development Process",
                level: 3,
                content: [
                    "A test-driven development (TDD) approach was initially adopted to dictate the architecture. We prioritized defining database schemas through Prisma, generating types for our frontend components simultaneously. Source code management was handled by Git, featuring structured commit history to trace back logical errors during the build phases."
                ]
            },
            {
                title: "7.5.3 Challenges",
                level: 3,
                content: [
                    "Significant challenges included mitigating false sensor readings caused by momentary obstructions. We had to implement a debounce function on the hardware layer that requires the object to remain detected for 3 continuous seconds before updating the central server. On the software side, ensuring real-time UI synchronization without massive server overhead under heavy simulation loads required optimizing the WebSocket channel usage."
                ]
            }
        ]
    },
    {
        title: "8. Testing",
        subsections: [
            {
                title: "8.1 Testing Objective",
                level: 2,
                content: [
                    "The overarching goal of testing was to guarantee that the system consistently reported accurate parking slot locations without crashing under high requests. We needed to validate the integrity of financial transaction simulations, ensure unauthorized individuals could not modify database elements, and confirm physical sensors produced deterministic readings."
                ]
            },
            {
                title: "8.2 Testing Strategies",
                level: 2,
                content: [
                    "Our strategies encompassed both automated integration testing sequences and manual user journey tests. For the physical layer, ‘Black Box’ network isolation tests were executed to ensure microcontrollers could reconnect after sudden Wi-Fi loss and sync up their current state reliably.",
                    "End-to-end (E2E) UI testing was introduced on the browser frontend utilizing automated web drivers to click through registration and slot reservations rapidly."
                ]
            },
            {
                title: "8.3 Testing Methods",
                level: 2,
                content: [
                    "Specific methods included Load Testing (bombarding the Node.js API with continuous POST requests using tools like Apache JMeter) and Unit Testing (utilizing the Jest framework to assert pure functions such as time-to-cost conversion scripts). Hardware was tested systematically by placing stationary objects in front of sensors at variable distances and logging the exact distance threshold prior to signaling ‘occupancy’."
                ]
            },
            {
                title: "8.4 Test Case Specifications",
                level: 2,
                content: [
                    "Test cases were strictly defined with prerequisites, execution steps, expected outcomes, and actual outcomes. For instance: 'Test Case 01 - Verify valid login: Given valid credentials, system should route user to dashboard and store JWT token locally'. 'Test Case 02 - Verify slot reservation conflict: Two clients attempting to POST to the same slot ID at identical timestamps should yield one Success and one 409 Conflict error.'"
                ]
            },
            {
                title: "8.5 Test Scanning",
                level: 2,
                content: [
                    "Security scanning forms the backbone of a trustworthy system. Automated vulnerability scans of NPM package dependencies were executed alongside simple SQL Injection penetration tests on the search and authentication input fields, ensuring strong data sanitization measures stood firm."
                ]
            }
        ]
    },
    {
        title: "9. Conclusion and Future Enhancements",
        subsections: [
            {
                title: "",
                level: 2,
                content: [
                    "The implementation of the Smart Parking System successfully achieved its goal: producing an end-to-end hardware and software prototype capable of mitigating the frustration of manual spot hunting. Drivers can efficiently detect available spots using modern mobile interfaces powered by synchronized cloud architecture.",
                    "Future enhancements will focus on replacing individual sonic sensors with AI-powered Optical Character Recognition (ANPR) cameras handling multiple spots, providing predictive analysis utilizing machine learning algorithms for demand peaks, and integrating local NFC-based or RFID toll systems directly at the gateway barriers."
                ]
            }
        ]
    },
    {
        title: "References",
        subsections: [
            {
                title: "",
                level: 2,
                content: [
                    "[1] Bi, Y., Sun, L., Zeng, P., & Zhai, Y. (2020). 'A Smart Parking System Based on IoT'. IEEE Internet of Things Journal.",
                    "[2] Node.js Documentation. Retrieved from https://nodejs.org/en/docs/",
                    "[3] Prisma ORM Documentation - Next-generation Node.js and TypeScript ORM. Retrieved from https://www.prisma.io/docs",
                    "[4] Espressif Systems. (2023). 'ESP32 Wi-Fi & Bluetooth MCU'. Hardware Reference Manual.",
                    "[5] S. Gupta, 'Cloud Computing for Smart Cities,' Journal of Advanced Tech, vol. 12."
                ]
            }
        ]
    },
    {
        title: "Appendix",
        subsections: [
            {
                title: "A. Source Code",
                level: 2,
                content: [
                    "Key implementation snippets detailing the backend connection via Prisma and the hardware polling interval loops written in C++ for the ESP32 microcontrollers are documented directly within the Git repository. The main API orchestrator resides here, dictating data flows."
                ]
            },
            {
                title: "B. Test Cases",
                level: 2,
                content: [
                    "The comprehensive spreadsheet outlining all 45 manual and automated test cases—including Unit, Integration, and UAT tests along with pass/fail tracking columns—has been retained as a digital artifact aligned with this project documentation."
                ]
            },
            {
                title: "C. User Manual",
                level: 2,
                content: [
                    "The User Manual instructs end-users on how to properly install the application on Android OS or access the web app. It provides step-by-step pictorial guides illustrating the registration process, interactive parking lot layout, and the wallet top-up procedure."
                ]
            },
            {
                title: "D. Sample Scan Reports",
                level: 2,
                content: [
                    "Sample reports outline findings from our security validations."
                ]
            },
            {
                title: "D.1 Android Application Scan Report",
                level: 3,
                content: [
                    "Compiled reports outputting the verification from SonarQube analyzing the Java/Kotlin structural code health alongside a vulnerability index confirming zero critical-tier issues prior to compile time."
                ]
            },
            {
                title: "D.2 Detailed Network Log Components",
                level: 3,
                content: [
                    "Network captures via Postman monitoring that demonstrate API endpoints responding successfully within the designated <200ms latency parameter during stress test benchmarking phases."
                ]
            },
            {
                title: "E. Security Recommendations",
                level: 2,
                content: [
                    "Recommendations generated following scanning include strict CORS deployment configurations for production, rotating the JWT secret hash key periodically, and migrating the hardware telemetry from open HTTP to secure MQTT over TLS where supported by the IoT hardware constraints."
                ]
            },
            {
                title: "F. Future Development Plans",
                level: 2,
                content: [
                    "Extending the service outward towards incorporating electrical vehicle (EV) smart charging notifications dynamically tied into the specific spot reserving mechanics alongside deep integration mapping with Google Maps or Apple Maps native transit APIs."
                ]
            }
        ]
    }
];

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
        children: sections.flatMap(chapter => [
            createMainHeading(chapter.title),
            ...chapter.subsections.flatMap(sub => {
                let headingPara = [];
                if (sub.title) {
                    if (sub.level === 3) {
                        headingPara.push(createSubSubHeading(sub.title));
                    } else {
                        headingPara.push(createSubHeading(sub.title));
                    }
                }

                return [
                    ...headingPara,
                    ...sub.content.map(text => createParagraph(text))
                ];
            })
        ])
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("Smart_Parking_System_Later_Index_Content.docx", buffer);
    console.log("Document created successfully at Smart_Parking_System_Later_Index_Content.docx!");
}).catch(console.error);
