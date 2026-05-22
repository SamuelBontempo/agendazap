"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  CalendarClock,
  Clock,
  LayoutDashboard,
  LogOut,
  Scissors,
  Settings,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/actions/auth";
import type { Profile } from "@/types/database";

const navItems = [
  { href: "/dashboard", label: "Início", icon: LayoutDashboard },
  { href: "/agendamentos", label: "Agendamentos", icon: Calendar },
  { href: "/servicos", label: "Serviços", icon: Scissors },
  { href: "/horarios", label: "Horários", icon: Clock },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];

interface SidebarProps {
  profile: Profile;
  onClose?: () => void;
}

export function Sidebar({ profile, onClose }: SidebarProps) {
  const pathname = usePathname();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";

  return (
    <aside className="flex h-full w-64 flex-col border-r bg-card">
      <div className="flex items-center justify-between p-5">
        <Logo href="/dashboard" />
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose} className="lg:hidden">
            <X className="h-5 w-5" />
          </Button>
        )}
      </div>

      <div className="mx-5 mb-4 rounded-xl bg-muted/50 p-3">
        <p className="truncate text-sm font-medium">{profile.business_name}</p>
        <a
          href={`${appUrl}/${profile.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 flex items-center gap-1 text-xs text-primary hover:underline"
        >
          <CalendarClock className="h-3 w-3" />
          Ver página pública
        </a>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-4">
        <form action={signOut}>
          <Button
            type="submit"
            variant="ghost"
            className="w-full justify-start gap-3 text-muted-foreground"
          >
            <LogOut className="h-4 w-4" />
            Sair
          </Button>
        </form>
      </div>
    </aside>
  );
}
