import { NextResponse } from "next/server";
import { getMallById, deleteMall } from "@/backend/services/malls-service";
import { handleApiError, APIError } from "@/lib/api-error";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const mall = await getMallById(id);

        if (!mall) {
            throw new APIError("Mall not found", 404);
        }

        return NextResponse.json(mall);
    } catch (error) {
        return handleApiError(error);
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user || session.user.role !== "ADMIN") {
            throw new APIError("Unauthorized", 401);
        }

        const { id } = await params;
        await deleteMall(id);

        return NextResponse.json({ message: "Mall deleted successfully" });
    } catch (error) {
        return handleApiError(error);
    }
}
