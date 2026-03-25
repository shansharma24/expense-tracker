import { Link, useLocation } from "wouter";
import { LayoutDashboard, Receipt, PieChart, Wallet, Settings, LogOut, ChevronLeft, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: Receipt, label: "Expenses", href: "/expenses" },
  { icon: PieChart, label: "Analytics", href: "/analytics" },
  { icon: Wallet, label: "Budget", href: "/budget" },
];

const bottomNavItems = [
  { icon: Settings, label: "Settings", href: "/settings" },
];

export function Sidebar() {
  const [location] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const NavContent = () => (
    <>
      <div className="flex items-center justify-between p-6">
        <Link href="/">
          <div className="flex items-center gap-3 cursor-pointer group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/25 group-hover:scale-110 transition-transform">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <span className="font-display font-bold text-xl tracking-tight text-foreground whitespace-nowrap">
                Flow<span className="text-primary">AI</span>
              </span>
            )}
          </div>
        </Link>
        {!collapsed && (
          <button 
            onClick={() => setCollapsed(true)}
            className="hidden md:flex items-center justify-center w-8 h-8 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
        {collapsed && (
          <button 
            onClick={() => setCollapsed(false)}
            className="hidden md:flex absolute -right-4 top-7 items-center justify-center w-8 h-8 rounded-full bg-card border shadow-sm text-muted-foreground hover:text-foreground transition-colors z-50"
          >
            <ChevronLeft className="w-4 h-4 rotate-180" />
          </button>
        )}
      </div>

      <div className="flex-1 px-4 py-6 space-y-8 overflow-y-auto">
        <div className="space-y-1.5">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href}>
                <div className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 group relative",
                  isActive 
                    ? "bg-primary/10 text-primary font-semibold" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}>
                  {isActive && (
                    <motion.div 
                      layoutId="active-nav"
                      className="absolute left-0 w-1 h-6 bg-primary rounded-r-full"
                    />
                  )}
                  <item.icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                  {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
                  
                  {/* Tooltip for collapsed state */}
                  {collapsed && (
                    <div className="absolute left-full ml-4 px-2 py-1 bg-popover border text-popover-foreground text-xs rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                      {item.label}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="p-4 mt-auto border-t border-border/50">
        <div className="space-y-1.5">
          {bottomNavItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 group",
                location === item.href 
                  ? "bg-primary/10 text-primary font-semibold" 
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}>
                <item.icon className="w-5 h-5" />
                {!collapsed && <span>{item.label}</span>}
              </div>
            </Link>
          ))}
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-200 group">
            <LogOut className="w-5 h-5" />
            {!collapsed && <span>Sign Out</span>}
          </div>
        </div>
        
        {!collapsed && (
          <div className="mt-6 flex items-center gap-3 px-3 py-2 bg-muted/50 rounded-2xl border border-white/5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold text-sm shadow-inner">
              SM
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-semibold truncate">Shivam Mishra</p>
              <p className="text-xs text-muted-foreground truncate">Pro Member</p>
            </div>
          </div>
        )}
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Header & Trigger */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-md border-b z-40 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-foreground">
            Flow<span className="text-primary">AI</span>
          </span>
        </div>
        <button 
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-lg bg-muted text-foreground"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Desktop Sidebar */}
      <motion.aside 
        animate={{ width: collapsed ? 80 : 260 }}
        className="hidden md:flex flex-col h-screen sticky top-0 bg-card border-r z-30 transition-all duration-300 ease-in-out"
      >
        <NavContent />
      </motion.aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="md:hidden fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
            />
            <motion.aside 
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="md:hidden fixed top-0 left-0 bottom-0 w-72 bg-card border-r z-50 flex flex-col shadow-2xl"
            >
              <NavContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
