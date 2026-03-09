import Link from "next/link";
import { LayoutDashboard, Map, List, Settings, MessageSquare, LogOut, Globe } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const menu = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/admin/dashboard" },
    { icon: Globe, label: "Ciudades Destino", href: "/admin/ciudades" },
    { icon: Map, label: "Planes Turísticos", href: "/admin/planes" },
    { icon: List, label: "Categorías", href: "/admin/categorias" },
    { icon: MessageSquare, label: "Itinerarios IA", href: "/admin/itinerarios" },
    { icon: Settings, label: "Apariencia y Ajustes", href: "/admin/ajustes" },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 flex-shrink-0 text-slate-300 hidden md:flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <span className="text-white font-bold text-lg tracking-tight">Admin | Cartagena</span>
        </div>
        
        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
          {menu.map((item) => {
            const Icon = item.icon;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-sm hover:bg-slate-800 hover:text-white transition-colors"
                // En un caso real usariamos usePathname para el estado activo
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <form action="/auth/signout" method="post">
            <button className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-sm text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors">
              <LogOut className="h-5 w-5" />
              Cerrar Sesión
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
