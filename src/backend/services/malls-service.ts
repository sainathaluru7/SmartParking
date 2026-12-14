import prisma from "@/lib/prisma";

export async function getMalls(city: string | null) {
    if (city) {
        // Fetch all malls and do case-insensitive filtering in memory
        // since SQLite doesn't support case-insensitive Prisma queries natively.
        const allMalls = await prisma.mall.findMany({
            include: {
                _count: {
                    select: { slots: true },
                },
            },
        });

        const searchCity = city.toLowerCase().trim();
        return allMalls.filter((m: any) => {
            const mCity = m.city.toLowerCase();
            return mCity === searchCity || mCity.includes(searchCity) || searchCity.includes(mCity);
        });
    }

    // Return all malls if no city specified or city has 0 malls
    return await prisma.mall.findMany({
        include: {
            _count: {
                select: { slots: true },
            },
        },
    });
}

export async function getMallById(id: string) {
    return await prisma.mall.findUnique({
        where: { id },
        include: {
            slots: true,
        }
    });
}

export async function createMall(data: {
    name: string;
    city: string;
    location_lat: number;
    location_lng: number;
    freeSlots: number;
    paidSlots: number;
    hybridSlots: number;
}) {
    const slots: any[] = [];
    
    let carSlotNum = 1;
    let bikeSlotNum = 1;

    const generateSlotsSync = (countFree: number, countPaid: number, countHybrid: number, vehicleType: 'CAR' | 'BIKE', prefix: string, basePrice: number) => {
        let currentNum = vehicleType === 'CAR' ? carSlotNum : bikeSlotNum;

        for (let i = 0; i < countFree; i++) {
            slots.push({
                slotNumber: `${prefix}-F${currentNum++}`,
                type: "FREE",
                vehicleType,
                pricePerHour: 0.0,
            });
        }

        for (let i = 0; i < countPaid; i++) {
            slots.push({
                slotNumber: `${prefix}-P${currentNum++}`,
                type: "PAID",
                vehicleType,
                pricePerHour: basePrice,
            });
        }

        for (let i = 0; i < countHybrid; i++) {
            slots.push({
                slotNumber: `${prefix}-H${currentNum++}`,
                type: "HYBRID",
                vehicleType,
                pricePerHour: basePrice * 0.6,
            });
        }

        if (vehicleType === 'CAR') carSlotNum = currentNum;
        if (vehicleType === 'BIKE') bikeSlotNum = currentNum;
    };

    const carFree = Math.floor(data.freeSlots * 0.6);
    const bikeFree = data.freeSlots - carFree;

    const carPaid = Math.floor(data.paidSlots * 0.6);
    const bikePaid = data.paidSlots - carPaid;

    const carHybrid = Math.floor(data.hybridSlots * 0.6);
    const bikeHybrid = data.hybridSlots - carHybrid;

    generateSlotsSync(carFree, carPaid, carHybrid, 'CAR', 'C', 20.0);
    generateSlotsSync(bikeFree, bikePaid, bikeHybrid, 'BIKE', 'B', 20.0);

    return await prisma.mall.create({
        data: {
            name: data.name,
            city: data.city,
            location_lat: data.location_lat,
            location_lng: data.location_lng,
            slots: {
                create: slots
            }
        }
    });
}

export async function deleteMall(id: string) {
    // Find associated parking slots
    const slots = await prisma.parkingSlot.findMany({
        where: { mallId: id },
        select: { id: true }
    });
    const slotIds = slots.map(s => s.id);

    // Find associated bookings
    const bookings = await prisma.booking.findMany({
        where: { slotId: { in: slotIds } },
        select: { id: true }
    });
    const bookingIds = bookings.map(b => b.id);

    // Perform cascaded delete in a transaction
    return await prisma.$transaction([
        prisma.payment.deleteMany({ where: { bookingId: { in: bookingIds } } }),
        prisma.booking.deleteMany({ where: { slotId: { in: slotIds } } }),
        prisma.parkingSlot.deleteMany({ where: { mallId: id } }),
        prisma.mall.delete({ where: { id } })
    ]);
}
