import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { handleApiError, APIError } from "@/lib/api-error";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            throw new APIError("Unauthorized", 401);
        }

        const bookingId = params.id;

        const booking = await prisma.booking.findUnique({
            where: { id: bookingId },
            include: { slot: true }
        });

        if (!booking) {
            throw new APIError("Booking not found", 404);
        }

        if (booking.userId !== session.user.id && session.user.role !== "ADMIN") {
            throw new APIError("Forbidden", 403);
        }

        if (booking.status !== "ACTIVE") {
            throw new APIError(`Cannot cancel a booking with status ${booking.status}`, 400);
        }

        const oneHourFromNow = new Date();
        oneHourFromNow.setHours(oneHourFromNow.getHours() + 1);

        if (booking.startTime < oneHourFromNow) {
            throw new APIError("Cancellation is only allowed up to 1 hour before the booking time.", 400);
        }

        const updatedBooking = await prisma.booking.update({
            where: { id: bookingId },
            data: { status: "CANCELLED" }
        });

        let fee = 0;
        let refund = 0;
        if (booking.slot.type === "PAID" || booking.slot.type === "HYBRID") {
            fee = booking.totalAmount * 0.05;
            refund = booking.totalAmount - fee;
        } else {
            refund = booking.totalAmount;
        }

        return NextResponse.json({ ...updatedBooking, fee, refund });
    } catch (error) {
        return handleApiError(error);
    }
}

export async function PATCH(request: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            throw new APIError("Unauthorized", 401);
        }

        const bookingId = params.id;
        const body = await request.json();

        if (body.action !== 'checkout') {
            throw new APIError("Invalid action", 400);
        }

        const booking = await prisma.booking.findUnique({
            where: { id: bookingId }
        });

        if (!booking) {
            throw new APIError("Booking not found", 404);
        }

        if (booking.userId !== session.user.id && session.user.role !== "ADMIN") {
            throw new APIError("Forbidden", 403);
        }

        if (booking.status !== "ACTIVE") {
            throw new APIError(`Cannot checkout from a booking with status ${booking.status}`, 400);
        }

        const updatedBooking = await prisma.booking.update({
            where: { id: bookingId },
            data: { 
                status: "COMPLETED",
                endTime: new Date() // End booking right now
            }
        });

        return NextResponse.json(updatedBooking);
    } catch (error) {
        return handleApiError(error);
    }
}
