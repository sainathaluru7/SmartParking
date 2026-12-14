import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { handleApiError } from "@/lib/api-error";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        // Update any active bookings that have expired
        await prisma.booking.updateMany({
            where: {
                user: { email: session.user.email },
                status: "ACTIVE",
                endTime: { lt: new Date() }
            },
            data: { status: "COMPLETED" }
        });

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            select: {
                id: true,
                name: true,
                email: true,
                phoneNumber: true,
                role: true,
                createdAt: true,
                bookings: {
                    include: {
                        slot: { include: { mall: true } },
                        payments: true,
                    },
                    orderBy: {
                        createdAt: 'desc'
                    }
                }
            }
        });

        if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

        return NextResponse.json(user);
    } catch (error) {
        return handleApiError(error);
    }
}

export async function PUT(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { name, email, phoneNumber, password } = await req.json();

        const dataToUpdate: any = {};
        if (name) dataToUpdate.name = name;
        if (email) dataToUpdate.email = email;
        if (phoneNumber !== undefined) dataToUpdate.phoneNumber = phoneNumber;

        if (password && password.trim().length > 0) {
            dataToUpdate.password = await bcrypt.hash(password, 10);
        }

        const updatedUser = await prisma.user.update({
            where: { email: session.user.email },
            data: dataToUpdate,
            select: { id: true, name: true, email: true, phoneNumber: true }
        });

        return NextResponse.json(updatedUser);
    } catch (error: any) {
        if (error.code === 'P2002') return NextResponse.json({ error: "Email already in use." }, { status: 400 });
        return handleApiError(error);
    }
}
