import { NextResponse } from "next/server";
import { getMalls, createMall } from "@/backend/services/malls-service";
import { handleApiError, APIError } from "@/lib/api-error";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const city = searchParams.get("city");

        const malls = await getMalls(city);

        return NextResponse.json(malls);
    } catch (error) {
        return handleApiError(error);
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user || session.user.role !== "ADMIN") {
            throw new APIError("Unauthorized", 401);
        }

        const body = await request.json();
        const { name, city, location_lat, location_lng, freeSlots, paidSlots, hybridSlots } = body;

        if (!name || !city || location_lat === undefined || location_lng === undefined) {
            throw new APIError("Missing required fields", 400);
        }

        const newMall = await createMall({
            name,
            city,
            location_lat: parseFloat(location_lat),
            location_lng: parseFloat(location_lng),
            freeSlots: parseInt(freeSlots) || 0,
            paidSlots: parseInt(paidSlots) || 0,
            hybridSlots: parseInt(hybridSlots) || 0
        });

        return NextResponse.json(newMall, { status: 201 });
    } catch (error) {
        return handleApiError(error);
    }
}
