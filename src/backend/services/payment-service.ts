import prisma from "@/lib/prisma";
import { APIError } from "@/lib/api-error";

export async function processPayment(userId: string, bookingId: string, method: string) {
    const booking = await prisma.booking.findUnique({
        where: { id: bookingId }
    });

    if (!booking) {
        throw new APIError("Booking not found", 404);
    }

    if (booking.userId !== userId) {
        throw new APIError("Forbidden", 403);
    }

    if (booking.status !== "ACTIVE") {
        throw new APIError(`Cannot pay for booking with status ${booking.status}`, 400);
    }

    // Simulate Payment Gateway Delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Create the Payment Record
    const payment = await prisma.payment.create({
        data: {
            bookingId: booking.id,
            amount: booking.totalAmount,
            method: method,
            status: "SUCCESS"
        }
    });

    return payment;
}
