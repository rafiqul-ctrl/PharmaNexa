import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "./utils";
import {
  LayoutDashboard,
  ClipboardCheck,
  Activity,
  Truck,
  FileText,
  Menu,
  X,
  Shield,
  AlertTriangle
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Layout({ children, currentPageName }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: "Executive Dashboard", page: "Dashboard", icon: LayoutDashboard },
    { name: "Compliance MIS", page: "ComplianceMIS", icon: ClipboardCheck },
    { name: "Manufacturing Analytics", page: "ManufacturingAnalytics", icon: Activity },
    { name: "Supply Chain Risk", page: "SupplyChainRisk", icon: Truck },
    { name: "Reports & Exports", page: "Reports", icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <style>{`
        :root {
          --primary: 222.2 47.4% 11.2%;
          --primary-foreground: 210 40% 98%;
          --accent: 210 40% 96.1%;
        }
        .gradient-header {
          background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
        }
        .risk-critical { background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); }
        .risk-high { background: linear-gradient(135deg, #ea580c 0%, #c2410c 100%); }
        .risk-medium { background: linear-gradient(135deg, #ca8a04 0%, #a16207 100%); }
        .risk-low { background: linear-gradient(135deg, #16a34a 0%, #15803d 100%); }
      `}</style>

      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-72 bg-slate-900 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-slate-700">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-white font-bold text-lg tracking-tight">PharmaNexa</h1>
                <p className="text-slate-400 text-xs">PCSRI Alpha v0.1</p>
              </div>
            </div>
          </div>

          {/* Prototype Badge */}
          <div className="px-4 py-3">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span className="text-amber-300 text-xs font-medium">Prototype — Demo Only</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = currentPageName === item.page;
              return (
                <Link
                  key={item.page}
                  to={createPageUrl(item.page)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                    isActive
                      ? "bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-white border border-emerald-500/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon className={`w-5 h-5 ${isActive ? "text-emerald-400" : "group-hover:text-emerald-400"}`} />
                  <span className="font-medium text-sm">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-slate-700">
            <div className="text-center">
              <p className="text-slate-500 text-xs">
                Compliance & Shortage Risk Intelligence
              </p>
              <p className="text-slate-600 text-xs mt-1">
                © 2024 Independent Development
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-72">
        {/* Top bar */}
        <header className="gradient-header sticky top-0 z-30 h-16 flex items-center justify-between px-4 lg:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden text-white hover:bg-white/10"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </Button>
          
          <div className="flex-1 lg:flex-none">
            <h2 className="text-white font-semibold text-sm lg:text-base truncate">
              {navigation.find(n => n.page === currentPageName)?.name || "Dashboard"}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-white/80 text-xs font-medium">Multi-Facility Active</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}