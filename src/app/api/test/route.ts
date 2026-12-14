import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
    const b = await prisma.booking.findFirst({
        where: { status: 'ACTIVE' }
    });
    if(!b) return NextResponse.json({ message: "No active booking" });
    
    const obs = await prisma.booking.findMany({
        where: {
            slotId: b.slotId,
            status: { not: "CANCELLED" },
            startTime: { lt: b.endTime },
            endTime: { gt: b.startTime }
        }
    });

    const obs2 = await prisma.booking.findMany({
        where: {
            slotId: b.slotId,
            status: { not: "CANCELLED" },
            startTime: { lte: b.endTime },
            endTime: { gte: b.startTime }
        }
    });

    return NextResponse.json({
        existing: b,
        overlapsLtGt: obs.length,
        overlapsLteGte: obs2.length
    });
}
