"use client";

import { motion } from "framer-motion";
import { Bell } from "lucide-react";
import Link from "next/link";

export const Navbar = () => {
    return (
        <motion.nav
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="fixed top-0 left-0 right-0 z-50 border-b glass border-white/5"
        >
            <div className="container flex items-center justify-between h-16 px-4 mx-auto">
                <Link href="/" className="flex items-center gap-2">
                    <div className="p-1.5 bg-purple-600 rounded-lg">
                        <Bell className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xl font-bold tracking-tight">PushNitro</span>
                </Link>

                <div className="hidden space-x-8 md:flex">
                    <NavLink href="#features">Features</NavLink>
                    <NavLink href="#docs">Documentation</NavLink>
                    <NavLink href="#wp-plugin">WP Plugin</NavLink>
                </div>

                <div className="flex items-center gap-4">
                    <button className="px-4 py-2 text-sm font-medium transition-colors hover:text-white/80">
                        Login
                    </button>
                    <button className="px-5 py-2 text-sm font-bold text-white transition-all bg-purple-600 rounded-lg hover:bg-purple-700">
                        Sign Up
                    </button>
                </div>
            </div>
        </motion.nav>
    );
};

const NavLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
    <Link
        href={href}
        className="text-sm font-medium transition-colors text-white/60 hover:text-white"
    >
        {children}
    </Link>
);
