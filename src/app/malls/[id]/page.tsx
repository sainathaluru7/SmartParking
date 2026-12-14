import { SlotGrid } from "./slot-grid";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Building2, MapPin } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function MallDetailsPage(props: { params: Promise<{ id: string }> }) {
    const params = await props.params;

    const mall = await prisma.mall.findUnique({
        where: { id: params.id },
    });

    if (!mall) {
        notFound();
    }

    return (
        <main className="min-h-screen bg-zinc-50 dark:bg-black py-16 px-6 sm:px-12">
            <div className="max-w-6xl mx-auto flex flex-col gap-8">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6">
                    <div>
                        <Link href="/malls">
                            <Button variant="ghost" size="sm" className="mb-4 text-slate-500 hover:text-slate-900 dark:hover:text-white -ml-3">
                                ← Back to Malls
                            </Button>
                        </Link>
                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50 flex items-center gap-3">
                            <Building2 className="w-8 h-8 text-primary" />
                            {mall.name}
                        </h1>
                        <p className="flex items-center text-slate-600 dark:text-zinc-400 mt-2 font-medium">
                            <MapPin className="w-4 h-4 mr-1" />
                            {mall.city}
                        </p>
                    </div>
                </div>

                {/* Interactive Interactive Slot Grid Client Component */}
                <SlotGrid mallId={mall.id} />

            </div>
        </main>
    );
}
