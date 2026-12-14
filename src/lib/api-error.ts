import { NextResponse } from "next/server";

export class APIError extends Error {
    statusCode: number;

    constructor(message: string, statusCode: number = 500) {
        super(message);
        this.name = "APIError";
        this.statusCode = statusCode;
    }
}

export function handleApiError(error: unknown) {
    if (error instanceof APIError) {
        return NextResponse.json(
            { error: error.message },
            { status: error.statusCode }
        );
    }

    // Handle Prisma Errors or unexpected errors generally
    console.error("Unhandled API Error:", error);
    return NextResponse.json(
        { error: "Internal Server Error" },
        { status: 500 }
    );
}