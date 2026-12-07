"use client";

import React from "react";
import { Button } from "./ui/button";
import { Coins, LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { useStoreUser } from "@/hooks/use-store-user";
import { BarLoader } from "react-spinners";
import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Image from "next/image";
import { usePathname } from "next/navigation";

function HeaderCoinBadge() {
  const rewardsData = useQuery(api.rewards.getRewardsDashboard);
  const coinBalance = rewardsData?.coinBalance ?? 0;

  return (
    <Link href="/rewards">
      <Button
        variant="outline"
        className="inline-flex items-center gap-1.5 border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 hover:text-amber-900"
      >
        <Coins className="h-4 w-4 text-amber-600" />
        <span className="font-semibold">{coinBalance}</span>
        <span className="hidden sm:inline">Coins</span>
      </Button>
    </Link>
  );
}

export default function Header() {
  const { isLoading } = useStoreUser();
  const path = usePathname();

  return (
    <header className="fixed top-0 w-full border-b bg-white/95 backdrop-blur z-50 supports-[backdrop-filter]:bg-white/60">
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src={"/logos/logo-s.png"}
            alt="SmartSplit Logo"
            width={36}
            height={36}
            className="h-8 w-8 sm:h-9 sm:w-9 object-contain"
          />
          <span className="text-xl sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-green-600 to-teal-500 bg-clip-text text-transparent">
            SmartSplit
          </span>
        </Link>

        {path === "/" && (
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="#features"
              className="text-sm font-medium hover:text-green-600 transition"
            >
              Features
            </Link>
            <Link
              href="#how-it-works"
              className="text-sm font-medium hover:text-green-600 transition"
            >
              How It Works
            </Link>
          </div>
        )}

        <div className="flex items-center gap-2 sm:gap-4">
          <Authenticated>
            <HeaderCoinBadge />

            <Link href="/dashboard">
              <Button
                variant="outline"
                className="hidden md:inline-flex items-center gap-2 hover:text-green-600 hover:border-green-600 transition"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Button>
              <Button variant="ghost" className="md:hidden w-10 h-10 p-0">
                <LayoutDashboard className="h-4 w-4" />
              </Button>
            </Link>

            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-10 h-10",
                  userButtonPopoverCard: "shadow-xl",
                  userPreviewMainIdentifier: "font-semibold",
                },
              }}
              afterSignOutUrl="/"
            />
          </Authenticated>

          <Unauthenticated>
            <SignInButton>
              <Button variant="ghost">Sign In</Button>
            </SignInButton>

            <SignUpButton>
              <Button className="bg-green-600 hover:bg-green-700 border-none">
                Get Started
              </Button>
            </SignUpButton>
          </Unauthenticated>
        </div>
      </nav>
      {isLoading && <BarLoader width={"100%"} color="#36d7b7" />}
    </header>
  );
}
