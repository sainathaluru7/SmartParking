"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Car, LayoutDashboard, LogIn, LogOut, MapPin, Menu, UserCircle, Home, Store, Shield, Info, Phone, User, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";

export function Navbar() {
    const { data: session, status } = useSession();
    const pathname = usePathname();
    const router = useRouter();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const isLoading = status === "loading";

    const handleSignOut = async () => {
        await signOut({ redirect: false });
        router.push("/login");
        router.refresh();
    };

    const navLinks = [
        { name: "Home", href: "/", icon: <Home className="w-4 h-4" /> },
        { name: "Malls", href: "/malls", icon: <Store className="w-4 h-4" /> },
        { name: "About", href: "/about", icon: <Info className="w-4 h-4" /> },
        { name: "Support", href: "/contact", icon: <Phone className="w-4 h-4" /> },
    ];

    if (session?.user?.role === "ADMIN") {
        navLinks.push({ name: "Admin Panel", href: "/admin", icon: <Shield className="w-4 h-4" /> });
    }

    if (session?.user) {
        if (session.user.role !== "ADMIN") {
            navLinks.push({ name: "Dashboard", href: "/dashboard", icon: <LayoutDashboard className="w-4 h-4" /> });
        }
        navLinks.push({ name: "Account", href: "/account", icon: <User className="w-4 h-4" /> });
    }

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-zinc-800 bg-white/80 dark:bg-black/80 backdrop-blur-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">

                    {/* Logo Area */}
                    {/* Logo Area & Back Button */}
                    <div className="flex items-center gap-2 md:gap-4">
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => router.back()} 
                            className="text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full shrink-0"
                            title="Go Back"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                        <Link href="/" className="flex items-center gap-3 flex-shrink-0 transition-transform hover:scale-105 active:scale-95">
                            <Logo className="w-10 h-10" />
                            <span className="font-extrabold text-2xl tracking-tight hidden sm:block bg-clip-text text-transparent bg-gradient-to-br from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-300 drop-shadow-sm">
                                SmartPark
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-6">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={cn(
                                    "flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary",
                                    pathname === link.href ? "text-primary font-semibold" : "text-slate-600 dark:text-zinc-400"
                                )}
                            >
                                {link.icon}
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    {/* Auth Buttons / Profile */}
                    <div className="hidden md:flex items-center gap-4">
                        {!isLoading && (
                            session ? (
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-zinc-300 bg-slate-100 dark:bg-zinc-900 py-1.5 px-3 rounded-full border border-slate-200 dark:border-zinc-800">
                                        <UserCircle className="w-5 h-5 text-emerald-500" />
                                        <span>{session.user.name?.split(' ')[0]}</span>
                                    </div>
                                    <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-slate-600 hover:text-red-600">
                                        <LogOut className="w-4 h-4 mr-2" /> Logout
                                    </Button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Link href="/login">
                                        <Button variant="ghost" className="text-slate-600 dark:text-zinc-300">
                                            Log in
                                        </Button>
                                    </Link>
                                    <Link href="/register">
                                        <Button className="shadow-sm">Sign up</Button>
                                    </Link>
                                </div>
                            )
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden flex items-center">
                        <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                            <Menu className="w-6 h-6 text-slate-700 dark:text-zinc-300" />
                        </Button>
                    </div>
                </div>
            </div>

            {/* Mobile Navigation Dropdown */}
            {isMobileMenuOpen && (
                <div className="md:hidden border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-black/95 backdrop-blur-xl">
                    <div className="px-4 pt-2 pb-6 space-y-1 shadow-xl">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-3 rounded-md text-base font-medium",
                                    pathname === link.href ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400" : "text-slate-700 hover:bg-slate-50 dark:text-zinc-300 dark:hover:bg-zinc-900"
                                )}
                            >
                                {link.icon}
                                {link.name}
                            </Link>
                        ))}

                        <div className="border-t border-slate-200 dark:border-zinc-800 mt-4 pt-4">
                            {!isLoading && (
                                session ? (
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3 px-3 py-2">
                                            <UserCircle className="w-8 h-8 text-emerald-500" />
                                            <div>
                                                <div className="font-medium text-slate-900 dark:text-zinc-100">{session.user.name}</div>
                                                <div className="text-sm text-slate-500 dark:text-zinc-400">{session.user.email}</div>
                                            </div>
                                        </div>
                                        <Button variant="destructive" className="w-full justify-start mt-2" onClick={handleSignOut}>
                                            <LogOut className="w-4 h-4 mr-2" /> Logout
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-3 px-3 mt-2">
                                        <Link href="/login" className="w-full">
                                            <Button variant="outline" className="w-full">Log in</Button>
                                        </Link>
                                        <Link href="/register" className="w-full">
                                            <Button className="w-full">Sign up</Button>
                                        </Link>
                                    </div>
                                )
                            )}
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
}
