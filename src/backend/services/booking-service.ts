import prisma from "@/lib/prisma";
import { APIError } from "@/lib/api-error";

export async function createBooking(userId: string, slotId: string, startTime: Date, endTime: Date) {
    if (startTime >= endTime) {
        throw new APIError("End time must be after start time", 400);
    }

    const slot = await prisma.parkingSlot.findUnique({
        where: { id: slotId }
    });

    if (!slot) {
        throw new APIError("Parking slot not found", 404);
    }

    // Calculate Pricing
    const hours = Math.ceil((endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60));
    let totalAmount = 0;

    if (slot.type === "PAID") {
        totalAmount = hours * slot.pricePerHour;
    } else if (slot.type === "HYBRID" || slot.type === "FREE") {
        const freeHours = 2; // Business Logic: 2 hours free
        const paidHours = Math.max(0, hours - freeHours);
        totalAmount = paidHours * 20; // 20 Rs per hour after free hours
    }

    // Use a transaction to prevent race conditions during booking creation
    const booking = await prisma.$transaction(async (tx: any) => {
        const overlappingBookings = await tx.booking.findMany({
            where: {
                slotId: slotId,
                status: { not: "CANCELLED" },
                startTime: { lt: endTime },
                endTime: { gt: startTime }
            }
        });

        if (overlappingBookings.length > 0) {
            throw new APIError("Slot is no longer available for this time", 409);
        }

        return await tx.booking.create({
            data: {
                userId,
                slotId,
                startTime,
                endTime,
                totalAmount,
                status: "ACTIVE"
            }
        });
    });

    return booking;
}

export async function getUserBookings(userId: string) {
    return await prisma.booking.findMany({
        where: {
            userId: userId
        },
        include: {
            slot: {
                include: {
                    mall: true
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    });
}
