"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  LayoutDashboard, Radio, Target, ShieldCheck, BarChart2, LogOut, ChevronLeft, ChevronRight, LayoutList,
} from "lucide-react";
import { useState } from "react";

const nav = [
  { href: "/dashboard",      label: "Dashboard",              icon: LayoutDashboard, roles: null },
  { href: "/social",         label: "Social Listening",       icon: Radio,           roles: null },
  { href: "/segmentacion",   label: "Segmentación",           icon: Target,          roles: null },
  { href: "/publicaciones",  label: "Análisis Publicación",   icon: BarChart2,       roles: null },
  { href: "/comparar",       label: "Reporte Semanal",        icon: LayoutList,      roles: null },
  { href: "/admin/usuarios", label: "Usuarios",               icon: ShieldCheck,     roles: ["ADMIN"] },
];

const ROLE_LABELS: Record<string, string> = {
  ADMIN:       "Administrador",
  ESTRATEGA:   "Estratega",
  ANALISTA:    "Analista",
  ENCUESTADOR: "Encuestador",
};

export default function Sidebar() {
  const pathname   = usePathname();
  const { data: session } = useSession();
  const [collapsed, setCollapsed] = useState(false);

  const user = session?.user as any;

  return (
    <aside style={{ backgroundColor: "#111827", color: "#f9fafb" }} className={`sticky top-0 h-screen flex flex-col border-r border-gray-800 transition-all duration-300 shrink-0 ${collapsed ? "w-16" : "w-56"}`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-800">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
          <span className="text-white font-bold text-sm">IP</span>
        </div>
        {!collapsed && (
          <span className="font-semibold text-sm text-white leading-tight">
            Inteligencia<br />Política
          </span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-1 px-2 overflow-y-auto">
        {nav
          .filter(({ roles }) => !roles || roles.includes(user?.role))
          .map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                active
                  ? "bg-indigo-600 text-white"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User + logout */}
      <div className="border-t border-gray-800 p-2">
        {!collapsed && user && (
          <a href="/perfil" className="flex items-center gap-2 px-3 py-2 mb-1 rounded-lg hover:bg-gray-800 transition-colors group">
            <div className="w-6 h-6 rounded-full bg-indigo-900 flex items-center justify-center text-xs font-bold text-indigo-300 shrink-0">
              {user.name?.split(" ").slice(0, 2).map((w: string) => w[0]).join("").toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-indigo-400">{ROLE_LABELS[user.role] ?? user.role}</p>
            </div>
          </a>
        )}
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:bg-red-950 hover:text-red-400 transition-colors"
          title="Cerrar sesión"
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && <span>Cerrar sesión</span>}
        </button>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-center py-3 border-t border-gray-800 text-gray-500 hover:text-white transition-colors"
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </aside>
  );
}
