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
        title: "1. Introduction",
        subsections: [
            {
                title: "1.1 Overview",
                content: [
                    "With the rapid urbanization and increase in the number of vehicles, finding a suitable parking space in crowded cities has become a significant challenge. The Smart Parking System is designed to alleviate this problem by providing a real-time, technology-driven solution that enables drivers to quickly and efficiently locate available parking spots. Unlike traditional parking systems, which rely heavily on manual management and physical searching, this IoT-based solution brings automation and intelligence to parking management.",
                    "The system integrates hardware sensors with a software platform to continuously monitor the occupancy status of parking spaces. The collected data is transmitted to a centralized server and made available to users through a mobile or web application. This approach reduces traffic congestion, decreases carbon emissions, and saves valuable time for drivers."
                ]
            },
            {
                title: "1.2 Features",
                content: [
                    "• Real-time Parking Availability: The core feature of the system is to display the live status of all parking slots. Users can check availability before arriving at the destination.",
                    "• User-friendly Dashboard: An intuitive interface for both drivers and parking administrators. Drivers can view spots while administrators can monitor revenue and occupancy rates.",
                    "• Advanced Analytics: The system can predict peak hours based on historical data, assisting management in dynamic pricing and resource allocation.",
                    "• Integrated Payment Gateway: Seamless, cashless transactions are facilitated within the application.",
                    "• Security and Surveillance: In addition to tracking availability, the system ensures the safety of vehicles through integrated camera feeds and automated alerts."
                ]
            },
            {
                title: "1.3 Applications",
                content: [
                    "The proposed application can be deployed in various high-traffic environments including shopping malls, airports, corporate campuses, hospitals, and university premises. In shopping malls, it helps shoppers find spots efficiently, leading to a better customer experience. In corporate environments, it can dedicate priority parking for executives and alert employees to available segments.",
                    "Additionally, municipalities can implement this system for street parking to modernize city infrastructure as part of an overarching 'Smart City' initiative, promoting a tech-enabled urban environment."
                ]
            },
            {
                title: "1.4 Social Impact",
                content: [
                    "Traffic congestion significantly contributes to urban air pollution. Studies show that a considerable fraction of city traffic is composed of drivers searching for parking. By guiding vehicles directly to open spots, the Smart Parking System dramatically cuts down on fuel consumption and greenhouse gas emissions.",
                    "Furthermore, the system improves public safety by reducing the likelihood of accidents that occur when distracted drivers are searching for spots. The reduction in frustration levels among drivers also contributes to better overall mental well-being in urban populations."
                ]
            },
            {
                title: "1.5 Examples Illustration",
                content: [
                    "Imagine a scenario where John is visiting a crowded mall on a busy weekend. Instead of circling the parking lot aimlessly, John opens the Smart Parking App, which directs him to the nearest available spot on Level 2, Spot B-14. The system updates the spot status to 'Occupied' as his vehicle pulls in. Upon leaving, the app automatically charges his linked wallet for the duration of stay, and the spot status reverts to 'Available' for the next driver.",
                    "In an administrative example, the mall management views their dashboard and observes that Level 1 is fully occupied 95% of the time, while Level 3 is underutilized. They can implement promotional pricing for Level 3 to balance the load across all parking levels."
                ]
            }
        ]
    },
    {
        title: "2. Problem Definition",
        subsections: [
            {
                title: "2.1 Problem Statement",
                content: [
                    "The primary challenge in modern urban environments is the severe lack of parking management infrastructure. The absence of real-time data on parking availability leads to inefficient use of existing parking facilities, severe traffic congestion, excessive fuel consumption, and frustration among vehicle owners. The problem is a lack of automation and integration in disseminating accurate parking space information to the end-users."
                ]
            },
            {
                title: "2.2 Existing Solution",
                content: [
                    "Current solutions mostly rely on manual ticketing, human attendants guiding vehicles, or completely unmanaged free-for-all parking lots. Some slightly advanced systems use simple barrier counters that track the number of cars entering and exiting to display a rough count of available spaces on an LED board at the entrance.",
                    "However, these existing systems do not guide the user to the exact location of the empty spot. They lack mobile integration, meaning a driver only knows if the lot has space upon arriving at the entrance. They also frequently suffer from inaccuracies if multiple vehicles enter closely together or if a sensor fails."
                ]
            },
            {
                title: "2.3 Problem Background",
                content: [
                    "The proliferation of affordable automobiles has resulted in vehicle growth outpacing infrastructure expansion. Expanding physical parking lots in dense city centers is either impossible or prohibitively expensive. Consequently, the focus must shift towards optimizing the existing parking facilities through technology. The background of this problem is deeply rooted in outdated infrastructural planning that never anticipated the current volume of vehicles on the road."
                ]
            },
            {
                title: "2.4 Proposed Solution",
                content: [
                    "We propose a comprehensive Smart Parking System utilizing Internet of Things (IoT) sensors, edge computing, and cloud integration. Each parking slot will be individually monitored using ultrasonic or infrared sensors that accurately detect the presence of a vehicle.",
                    "This sensor data will be aggregated in real-time and pushed to a cloud database. A web and mobile application will consume this data, offering users a real-time layout of the parking lot with color-coded availability markers (e.g., green for available, red for occupied). This provides absolute precision down to the individual slot level."
                ]
            },
            {
                title: "2.5 Scope",
                content: [
                    "The scope of this project includes the design and development of the software architecture consisting of a backend database, API endpoints, and user interfaces (both web and mobile equivalents). Furthermore, it encompasses the conceptual hardware design specifying the types of sensors and microcontrollers required.",
                    "While physical installation across an entire city is beyond the scope of this initial prototype, the project will demonstrate full functionality through an integrated software simulation and a scaled-down hardware model to prove the concept's viability."
                ]
            },
            {
                title: "2.6 Motivation",
                content: [
                    "The motivation behind this project stems from personal experiences with the chaotic nature of public parking and a desire to leverage modern software engineering to solve tangible, everyday problems. By integrating hardware telemetry with advanced software platforms, this project serves as a compelling exploration into the Internet of Things (IoT) and its capacity to directly improve urban life and environmental sustainability."
                ]
            }
        ]
    },
    {
        title: "3. Literature Survey",
        subsections: [
            {
                title: "3.1 Survey of Industrial Oriented Mini Project Area Relevant to the Project",
                content: [
                    "Recent advancements in IoT and Smart City technologies have seen diverse approaches to parking management. Literature indicates a shift from magnetic loop detectors embedded in concrete, which are expensive and highly invasive to install, towards surface-mounted ultrasonic sensors and overhead camera-based machine learning systems.",
                    "Cloud platforms like AWS and Firebase have made it significantly easier to handle the high-throughput, low-latency data streams generated by hundreds of sensors updating their status simultaneously. Furthermore, the adoption of RESTful APIs and modern frontend frameworks like React and Flutter has streamlined the delivery of realtime data to end-users."
                ]
            },
            {
                title: "3.2 Existing Paper Based System and its Limitations",
                content: [
                    "Historically, parking management relied heavily on paper-based ticketing. A driver collects a paper ticket stamped with the entry time, and a cashier calculates the fare upon exit. Limitations of this system include the physical bottleneck created at entry/exit gates, leading to queues.",
                    "Paper tickets are easily misplaced, resulting in arbitrary fines and customer disputes. Furthermore, manual systems provide zero analytical data regarding peak hours, turnover rates, or precise slot utilization. The environmental impact of printing millions of disposable paper tickets annually is also a significant concern that modern digital systems seek to eliminate."
                ]
            }
        ]
    },
    {
        title: "4. System Design",
        subsections: [
            {
                title: "4.1 System Architecture",
                content: [
                    "The system architecture follows a classic three-tier model: presentation, logic, and data. The physical layer consists of sensors (e.g., ultrasonic) connected to microcontrollers (like ESP32/Arduino) which transmit status codes via Wi-Fi or LoRaWAN to the core backend.",
                    "The backend server, built with Node.js and Express, acts as the application logic layer, processing raw sensor data and updating the central PostgreSQL/MongoDB database. The presentation layer consists of a Next.js web application and an accompanying mobile interface that fetches data from the backend via REST APIs or WebSockets."
                ]
            },
            {
                title: "4.2 Platform Design",
                content: [
                    "The platform is designed to be highly modular and scalable. It employs a microservices-inspired architecture where the user authentication module, the parking telemetry module, and the billing module operate independently. This ensures that a failure in the billing system does not disrupt the live-feed of parking availability.",
                    "The frontend utilizes responsive design principles to ensure compatibility across desktops, tablets, and smartphones, emphasizing clarity, large touch targets, and high contrast for drivers."
                ]
            },
            {
                title: "4.3 Project Structure",
                content: [
                    "The source code is organized clearly into separated concerns. The backend directory handles routing, middleware, models, and controllers. The frontend repository is divided into components, views, utilities, and services for fetching data.",
                    "Database schema migrations, mock seed data, and configuration environments are maintained in root-level configurations to allow local development and staging testing before production deployment."
                ]
            },
            {
                title: "4.3.1 Android Application Structure",
                content: [
                    "For mobile users, the Android application is structured using the MVVM (Model-View-ViewModel) design pattern. This approach cleanly separates the UI components from the business logic. Retrofit is used for API communication, while Room is used for local data caching to handle intermittent network connectivity.",
                    "Activities and Fragments handle the UI, observing LiveData streams from the ViewModels that react to changes in the data repository."
                ]
            },
            {
                title: "4.3.2 Common Features Across Platforms",
                content: [
                    "Across all user interfaces, consistent features include: JWT-based user authentication, interactive maps representing parking layouts, secure payment method integration, and push notifications for booking confirmations or expired session alerts."
                ]
            },
            {
                title: "4.4 Design Considerations",
                content: [
                    "Several factors were considered during planning. Fault tolerance is critical; if a sensor disconnects, the system must fail gracefully by marking it 'unknown' rather than falsely 'available'. Latency must be kept under one second to prevent two users from attempting to park in the same spot.",
                    "Security involves encrypting all data over HTTPS and ensuring database protection against common attack vectors like SQL injection and cross-site scripting."
                ]
            },
            {
                title: "4.5 System Flow",
                content: [
                    "1. Sensor detects a change in state (car arrives or leaves).",
                    "2. Microcontroller filters the raw data and sends a payload containing the Slot ID and State to the backend via MQTT/HTTP.",
                    "3. Backend server updates the database and broadcasts the change via WebSockets to all connected clients.",
                    "4. The user's mobile app immediately changes the color of the respective slot on the UI.",
                    "5. The user books the slot, updates their profile history, and processes payment upon exit."
                ]
            },
            {
                title: "4.6 UML Diagrams",
                content: [
                    "Unified Modeling Language (UML) plays a vital role in conceptualizing the workflow. The Use Case Diagram highlights actors like 'Driver' and 'Admin' and their interactions such as 'View Slots' and 'Generate Reports'.",
                    "The Sequence Diagram maps the chronological flow of messages between the mobile app, server, and database during a booking transaction. The Class Diagram outlines the internal software structural relationships, such as a 'User' having many 'Reservations', and a 'ParkingLot' containing many 'ParkingSlots'."
                ]
            }
        ]
    },
    {
        title: "5. Methodology",
        subsections: [
            {
                title: "5.1 Tools",
                content: [
                    "The project embraces modern software tools. Node.js and the Prisma ORM handle backend processing and database interactions. Frontend development utilizes React/Next.js with Tailwind CSS for rapid UI design. Git and GitHub provide version control and collaborative workflows. Postman is employed for rigorous endpoint testing, while Docker containers are used to standardize the deployment environment."
                ]
            },
            {
                title: "5.2 Modules Present",
                content: [
                    "• User Management Module: Handles registration, login, JWT token generation, and password recovery.",
                    "• Telemetry/IoT Module: The core engine that processes incoming data streams from physical hardware sensors.",
                    "• Booking and Reservation Module: Contains the logic to reserve spots, define time slots, and prevent double-booking.",
                    "• Administrator Dashboard Module: Provides an aggregated overview of system health, active users, and financial reports."
                ]
            },
            {
                title: "5.3 Methods",
                content: [
                    "An Agile Scrum methodology is utilized throughout the development lifecycle. Work is broken into 2-week sprints, focusing first on core API logic, subsequently moving to UI development, and finally hardware integration. Continuous Integration/Continuous Deployment (CI/CD) pipelines ensure that verified code is automatically tested before merging."
                ]
            },
            {
                title: "5.4 Algorithms",
                content: [
                    "To enhance the driving experience, the system implements a 'Nearest Neighbor' search algorithm to suggest the closest available parking slot relative to the user's current GPS coordinates or preferred entrance.",
                    "Additionally, simple debounce algorithms are implemented at the firmware level to prevent false positives when a person walks past a sensor, ensuring that only large, stationary objects trigger the 'Occupied' state."
                ]
            }
        ]
    },
    {
        title: "6. Requirement Specifications",
        subsections: [
            {
                title: "6.1 System Requirements",
                content: [
                    "The system must handle hundreds of concurrent WebSocket connections. It requires a resilient hosting environment capable of horizontal scaling during peak hours. The database must support rapid read/write operations without locking issues under moderate to heavy load."
                ]
            },
            {
                title: "6.1.1 Hardware Requirements",
                content: [
                    "• Server Infrastructure: Cloud VPS with at least 2GB RAM, 2 vCPUs, and 40GB SSD.",
                    "• End-User Hardware: A smartphone (Android 8.0+ or iOS 12+) or modern desktop browser.",
                    "• IoT Nodes: ESP8266/ESP32 microcontrollers, Ultrasonic Sensors (HC-SR04), 5V Power supplies, and stable local Wi-Fi networks in the parking facility."
                ]
            },
            {
                title: "6.1.2 Software Requirements",
                content: [
                    "• OS: Linux (Ubuntu 20.04/22.04) for hosting.",
                    "• Runtime: Node.js (v18 or higher).",
                    "• Database: PostgreSQL (v14+) or MongoDB.",
                    "• Supporting Libraries: Express.js, Prisma ORM, Socket.io for messaging, and React.js for client interfaces."
                ]
            },
            {
                title: "6.2 User Requirements",
                content: [
                    "The application must be completely intuitive so that a driver can understand the parking situation with a momentary glance. Responses to user interactions like navigating to a booking page must occur in under 200ms. Non-registered users should have the ability to view slot availability on a guest basis, creating an account only when making a reservation or payment."
                ]
            },
            {
                title: "6.3 Functional Requirements",
                content: [
                    "• The system SHALL update the status of a parking slot from Available to Occupied within 2 seconds of physical vehicle entry.",
                    "• The application SHALL allow users to securely connect a payment method and view past transaction receipts.",
                    "• The admin portal SHALL provide a real-time override mechanism to manually block off a parking slot for maintenance or VIP reservation."
                ]
            }
        ]
    },
    {
        title: "7. Implementation",
        subsections: [
            {
                title: "7.1 Installation and Usage",
                content: [
                    "Installation requires cloning the repository and running 'npm install' to fetch dependencies. Database schemas are synchronized using the 'npx prisma db push' command. The physical components must be wired according to the schematic, and the microcontroller firmwares flashed via the Arduino IDE with the correct network credentials.",
                    "Usage involves the administrator bringing the server online using 'npm run start', ensuring the sensor nodes connect successfully, and subsequently allowing users to access the frontend URL to begin monitoring slots."
                ]
            },
            {
                title: "7.2 Web Application",
                content: [
                    "The deployed web application provides the full suite of features through a browser interface. Utilizing Next.js ensures fast load times via Server-Side Rendering (SSR). The dashboard presents interactive SVGs that dynamically change color based on WebSocket events fed directly from the IoT layer.",
                    "The web application serves as both the driver-facing informational portal and the highly-privileged administrative control panel, routing access based on the role claims encoded in the user's secure token."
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
                createSubHeading(sub.title),
                ...sub.content.map(text => text.startsWith("•") ? createBullet(text) : createParagraph(text))
            ])
        ])
    }]
});

Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync("Smart_Parking_System_Project_Content.docx", buffer);
    console.log("Full Content Document created successfully at Smart_Parking_System_Project_Content.docx!");
}).catch(console.error);

