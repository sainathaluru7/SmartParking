import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({});

async function main() {
    console.log("Start seeding...");

    // Seed Admin User
    const hashedPassword = await bcrypt.hash("admin123", 10);
    const admin = await prisma.user.upsert({
        where: { email: "admin@smartparking.com" },
        update: {},
        create: {
            email: "admin@smartparking.com",
            name: "Super Admin",
            password: hashedPassword,
            role: "ADMIN",
        },
    });
    console.log(`upserted admin user: ${admin.email}`);

    // Seed User
    const userPassword = await bcrypt.hash("user123", 10);
    const user = await prisma.user.upsert({
        where: { email: "user@example.com" },
        update: {},
        create: {
            email: "user@example.com",
            name: "Demo User",
            password: userPassword,
            role: "USER",
        },
    });
    console.log(`upserted demo user: ${user.email}`);

    // Malls data
    const mallsData = [
        {
            name: "Phoenix Marketcity",
            city: "Bangalore",
            location_lat: 12.9961,
            location_lng: 77.6955,
            slotsCount: 15,
        },
        {
            name: "Orion Mall",
            city: "Bangalore",
            location_lat: 13.0118,
            location_lng: 77.5552,
            slotsCount: 10,
        },
        {
            name: "DLF Mall of India",
            city: "Delhi",
            location_lat: 28.5677,
            location_lng: 77.3211,
            slotsCount: 12,
        },
        {
            name: "Select Citywalk",
            city: "Delhi",
            location_lat: 28.5285,
            location_lng: 77.2185,
            slotsCount: 8,
        },
        {
            name: "Palladium",
            city: "Mumbai",
            location_lat: 18.994,
            location_lng: 72.8247,
            slotsCount: 20,
        },
        {
            name: "Express Avenue",
            city: "Chennai",
            location_lat: 13.058,
            location_lng: 80.2642,
            slotsCount: 16,
        },
        {
            name: "Phoenix Marketcity",
            city: "Pune",
            location_lat: 18.562,
            location_lng: 73.9167,
            slotsCount: 18,
        },
        {
            name: "Inorbit Mall-Madhapur",
            city: "Hyderabad",
            location_lat: 17.4338,
            location_lng: 78.3864,
            slotsCount: 20,
        },
        {
            name: "Galleria Mall-Panjagutta",
            city: "Hyderabad",
            location_lat: 17.4262,
            location_lng: 78.4497,
            slotsCount: 15,
        },
        {
            name: "LuLu Mall-Kukatpally",
            city: "Hyderabad",
            location_lat: 17.4849,
            location_lng: 78.3893,
            slotsCount: 18,
        },
        {
            name: "Nexus Mall-Kukatapally",
            city: "Hyderabad",
            location_lat: 17.4849,
            location_lng: 78.3893,
            slotsCount: 18,
        },
        {
            name: "Sarath City Mall-Gachibowli",
            city: "Hyderabad",
            location_lat: 17.4576,
            location_lng: 78.3643,
            slotsCount: 25,
        },
        {
            name: "Next Galleria Mall-Musarambagh",
            city: "Hyderabad",
            location_lat: 17.37107,
            location_lng: 78.51195,
            slotsCount: 20,
        },
        {
            name: "Tatva Mall-Vanasthalipuram",
            city: "Hyderabad",
            location_lat: 17.37117,
            location_lng: 78.51198,
            slotsCount: 20,
        },

    ];

    for (const mall of mallsData) {
        let createdMall = await prisma.mall.findFirst({
            where: { name: mall.name, city: mall.city },
        });

        if (createdMall) {
            console.log(`Mall already exists: ${createdMall.name}. Skipping...`);
            continue;
        }

        createdMall = await prisma.mall.create({
            data: {
                name: mall.name,
                city: mall.city,
                location_lat: mall.location_lat,
                location_lng: mall.location_lng,
            },
        });
        console.log(`Created Mall: ${createdMall.name}`);

        // Create realistic slots for the mall
        let carSlotNum = 1;
        let bikeSlotNum = 1;

        const numCars = Math.floor(mall.slotsCount * 0.6);
        const numBikes = mall.slotsCount - numCars;

        // Helper to generate slots
        const generateSlots = async (count: number, vehicleType: 'CAR' | 'BIKE', prefix: string, basePrice: number) => {
            let currentNum = vehicleType === 'CAR' ? carSlotNum : bikeSlotNum;

            const numFree = Math.floor(count * 0.5);
            const numPaid = Math.floor(count * 0.25);
            const numHybrid = count - numFree - numPaid;

            for (let i = 0; i < numFree; i++) {
                await prisma.parkingSlot.create({
                    data: {
                        mallId: createdMall.id,
                        slotNumber: `${prefix}-F${currentNum++}`,
                        type: "FREE",
                        vehicleType,
                        pricePerHour: 0.0,
                    } as any,
                });
            }

            for (let i = 0; i < numPaid; i++) {
                await prisma.parkingSlot.create({
                    data: {
                        mallId: createdMall.id,
                        slotNumber: `${prefix}-P${currentNum++}`,
                        type: "PAID",
                        vehicleType,
                        pricePerHour: basePrice,
                    } as any,
                });
            }

            for (let i = 0; i < numHybrid; i++) {
                await prisma.parkingSlot.create({
                    data: {
                        mallId: createdMall.id,
                        slotNumber: `${prefix}-H${currentNum++}`,
                        type: "HYBRID",
                        vehicleType,
                        pricePerHour: basePrice * 0.6,
                    } as any,
                });
            }

            if (vehicleType === 'CAR') carSlotNum = currentNum;
            if (vehicleType === 'BIKE') bikeSlotNum = currentNum;
        };

        // Car slots (Base price 20)
        await generateSlots(numCars, 'CAR', 'C', 20.0);
        // Bike slots (Base price 20)
        await generateSlots(numBikes, 'BIKE', 'B', 20.0);

        console.log(`Seeded ${numCars} Car slots and ${numBikes} Bike slots for ${createdMall.name}`);
    }

    // --- Synchronization logic to remove malls not in mallsData ---
    const allMallsInDb = await prisma.mall.findMany();
    const mallNamesInCode = mallsData.map(m => m.name);

    for (const dbMall of allMallsInDb) {
        if (!mallNamesInCode.includes(dbMall.name)) {
            console.log(`Mall removed from code: ${dbMall.name}. Deleting from DB...`);
            // Delete associated slots first
            await prisma.parkingSlot.deleteMany({
                where: { mallId: dbMall.id }
            });
            // Delete the mall
            await prisma.mall.delete({
                where: { id: dbMall.id }
            });
            console.log(`Successfully deleted ${dbMall.name}`);
        }
    }
    // -------------------------------------------------------------

    console.log("Seeding completed.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
