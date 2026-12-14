import { NextResponse } from "next/server";
import { processPayment } from "@/backend/services/payment-service";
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
        const { bookingId, method } = body;

        if (!bookingId || !method) {
            throw new APIError("Missing required fields", 400);
        }

        const payment = await processPayment(session.user.id, bookingId, method);

        return NextResponse.json({ success: true, payment }, { status: 201 });
    } catch (error) {
        return handleApiError(error);
    }
}
