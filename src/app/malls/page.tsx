import { MallList } from "./mall-list";

export default function MallsPage() {
    return (
        <main className="min-h-screen bg-zinc-50 dark:bg-black py-16 px-6 sm:px-12">
            <div className="max-w-5xl mx-auto flex flex-col gap-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-50 mb-2">
                        Malls
                    </h1>
                    <p className="text-slate-600 dark:text-zinc-400">
                        Select a mall to check parking availability
                    </p>
                </div>

                <MallList />
            </div>
        </main>
    );
}
