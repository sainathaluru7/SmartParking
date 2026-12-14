const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, AlignmentType, PageNumber, Footer } = require("docx");

const TIMES_NEW_ROMAN = "Times New Roman";

const content = [
    {
        title: "8.5 Test Scanning",
        paragraphs: [
            {
                text: "Test scanning refers to the automated, systematic evaluation of the codebase to identify security vulnerabilities, static code anomalies, and misconfigurations before deployment. In the context of the Smart Parking System, scanning forms a critical layer in the DevSecOps pipeline, ensuring that the integration of IoT data and financial booking logic remains impenetrable to common attack vectors."
            },
            {
                text: "The scanning process is divided into three distinct phases:"
            },
            {
                bold: "1. Static Application Security Testing (SAST):",
                text: " Tools such as ESLint (with security plugins) and SonarQube were integrated into the CI/CD pipeline. These tools scanned the Next.js and Prisma TypeScript codebase during the build process to identify hardcoded credentials, potential SQL injection vulnerabilities within ORM queries, and cross-site scripting (XSS) risks in the React frontend components."
            },
            {
                bold: "2. Software Composition Analysis (SCA):",
                text: " Utilizing 'npm audit', the project continuously scanned third-party libraries (e.g., bcryptjs, jsonwebtoken, Prisma) for known CVEs (Common Vulnerabilities and Exposures). Any library flagged with a high or critical vulnerability was immediately isolated, patched, or replaced to prevent supply chain attacks."
            },
            {
                bold: "3. Dynamic API Scanning:",
                text: " Postman’s automated collection runners were used alongside OWASP ZAP (Zed Attack Proxy) to dynamically scan the operational REST API endpoints (`/api/bookings`, `/api/auth`). This scanning verified that rate-limiting was functioning correctly against brute-force login attempts and that unauthorized JWT tokens were strictly rejected without leaking stack trace errors."
            },
            {
                text: "By implementing comprehensive test scanning protocols, the Smart Parking System guarantees a robust, enterprise-grade security posture, safeguarding both user privacy and the physical integrity of the facility's IoT infrastructure."
            }
        ]
    }
];

function processSection(section) {
    let result = [];
    if (section.title) {
        result.push(new Paragraph({
            spacing: { before: 240, after: 200 },
            children: [
                new TextRun({
                    text: section.title,
                    font: TIMES_NEW_ROMAN,
                    size: 28, // 14pt
                    bold: true,
                }),
            ],
        }));
    }
    
    if (section.paragraphs) {
        for (const p of section.paragraphs) {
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
    fs.writeFileSync("Smart_Parking_System_Test_Scanning.docx", buffer);
    console.log("Document created successfully at Smart_Parking_System_Test_Scanning.docx!");
}).catch(console.error);
