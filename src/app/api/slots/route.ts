import { NextResponse } from "next/server";
import { getMallSlotsWithAvailability } from "@/backend/services/slots-service";
import { handleApiError, APIError } from "@/lib/api-error";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const mallId = searchParams.get("mallId");
        const startTimeStr = searchParams.get("startTime");
        const endTimeStr = searchParams.get("endTime");

        if (!mallId) {
            throw new APIError("mallId is required", 400);
        }

        if (!startTimeStr || !endTimeStr) {
            throw new APIError("startTime and endTime are required to check availability", 400);
        }

        const startTime = new Date(startTimeStr);
        const endTime = new Date(endTimeStr);

        if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) {
            throw new APIError("Invalid time format", 400);
        }

        if (startTime >= endTime) {
            throw new APIError("endTime must be after startTime", 400);
        }

        const slotsWithAvailability = await getMallSlotsWithAvailability(mallId, startTime, endTime);

        return NextResponse.json(slotsWithAvailability);
    } catch (error) {
        return handleApiError(error);
    }
}
