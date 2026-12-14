import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { handleApiError, APIError } from "@/lib/api-error";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            throw new APIError("Unauthorized", 401);
        }

        const body = await request.json();
        const { slotId, startTime: startTimeStr, endTime: endTimeStr } = body;

        if (!slotId || !startTimeStr || !endTimeStr) {
            throw new APIError("Missing required fields", 400);
        }

        const startTime = new Date(startTimeStr);
        const endTime = new Date(endTimeStr);

        if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) {
            throw new APIError("Invalid time format", 400);
        }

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
                    status: { in: ["ACTIVE", "COMPLETED"] },
                    startTime: { lt: endTime },
                    endTime: { gt: startTime }
                }
            });

            if (overlappingBookings.length > 0) {
                throw new APIError("Slot is no longer available for this time", 409);
            }

            return await tx.booking.create({
                data: {
                    userId: session.user.id,
                    slotId,
                    startTime,
                    endTime,
                    totalAmount,
                    status: "ACTIVE"
                }
            });
        });

        return NextResponse.json(booking, { status: 201 });
    } catch (error) {
        return handleApiError(error);
    }
}

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            throw new APIError("Unauthorized", 401);
        }

        // Automatically update expired active bookings
        await prisma.booking.updateMany({
            where: {
                userId: session.user.id,
                status: "ACTIVE",
                endTime: { lt: new Date() }
            },
            data: { status: "COMPLETED" }
        });

        const bookings = await prisma.booking.findMany({
            where: {
                userId: session.user.id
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

        return NextResponse.json(bookings);
    } catch (error) {
        return handleApiError(error);
    }
}
