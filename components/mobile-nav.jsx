"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Coins, LayoutDashboard, PlusCircle, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/contacts", label: "Groups", icon: Users },
  { href: "/expenses/new", label: "Scan / Add", icon: PlusCircle, primary: true },
  { href: "/rewards", label: "Rewards", icon: Coins },
];

export default function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 border-t bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-4 h-16 items-center px-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon, primary }) => {
          const isActive =
            pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-1 text-xs transition-colors",
                isActive
                  ? "text-emerald-600 font-semibold"
                  : "text-gray-500 hover:text-gray-900"
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5",
                  primary && "h-6 w-6 text-emerald-600"
                )}
              />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
