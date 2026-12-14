import prisma from "@/lib/prisma";

export async function getMallSlotsWithAvailability(mallId: string, startTime: Date, endTime: Date) {
    // 1. Get all slots for this mall
    const allSlots = await prisma.parkingSlot.findMany({
        where: { mallId },
        orderBy: { slotNumber: 'asc' }
    });

    if (!allSlots || allSlots.length === 0) {
        return [];
    }

    const slotIds = allSlots.map((s: any) => s.id);

    // 2. Find any active or completed overlapping bookings for these slots
    // A booking overlaps if (bookingStart < reqEnd AND bookingEnd > reqStart)
    const overlappingBookings = await prisma.booking.findMany({
        where: {
            slotId: { in: slotIds },
            status: { in: ["ACTIVE", "COMPLETED"] }, // Only care about active/completed that take up the slot
            startTime: { lt: endTime },
            endTime: { gt: startTime }
        },
        select: {
            slotId: true
        }
    });

    const bookedSlotIds = new Set(overlappingBookings.map((b: any) => b.slotId));

    // 3. Map status to the slots based on the query time
    const slotsWithAvailability = allSlots.map((slot: any) => ({
        ...slot,
        isAvailable: !bookedSlotIds.has(slot.id)
    }));

    return slotsWithAvailability;
}
