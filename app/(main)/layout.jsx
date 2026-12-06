"use client";

import MobileNav from "@/components/mobile-nav";
import { Authenticated } from "convex/react";
import React from "react";

const MainLayout = ({ children }) => {
  return (
    <Authenticated>
      <div className="container mx-auto max-w-full overflow-x-hidden mt-20 md:mt-24 pb-24 md:pb-12 px-4">
        {children}
      </div>
      <MobileNav />
    </Authenticated>
  );
};

export default MainLayout;
