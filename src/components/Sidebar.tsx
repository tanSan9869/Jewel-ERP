"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Box,
  Users,
  Receipt,
  Wallet,
  HandCoins,
  ArrowRightLeft,
  BarChart4,
  UserCheck,
  Settings
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/inventory", label: "Inventory", icon: Box },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/billing", label: "Billing", icon: Receipt },
  { href: "/udhari", label: "Udhari", icon: Wallet },
  { href: "/girvi", label: "Girvi", icon: HandCoins },
  { href: "/transactions", label: "Transactions", icon: ArrowRightLeft },
  { href: "/reports", label: "Reports", icon: BarChart4 },
  { href: "/employees", label: "Employees", icon: UserCheck },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-64 flex-col border-r bg-muted/40 px-3 py-4">
      <div className="mb-8 px-4 text-2xl font-bold tracking-tight text-primary">
        Jewel ERP
      </div>
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
             <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-primary",
                isActive ? "bg-primary/10 text-primary" : "text-muted-foreground"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto px-4 py-4">
        <p className="text-xs text-muted-foreground">© 2026 Jewel ERP v1.0</p>
      </div>
    </div>
  );
}
