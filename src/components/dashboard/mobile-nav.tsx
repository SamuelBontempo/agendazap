"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sidebar } from "./sidebar";
import type { Profile } from "@/types/database";

export function MobileNav({ profile }: { profile: Profile }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-center gap-3 border-b bg-card px-4 py-3 lg:hidden">
        <Button variant="ghost" size="icon" onClick={() => setOpen(true)}>
          <Menu className="h-5 w-5" />
        </Button>
        <span className="font-semibold">{profile.business_name}</span>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-64 bg-card shadow-xl">
            <Sidebar profile={profile} onClose={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
