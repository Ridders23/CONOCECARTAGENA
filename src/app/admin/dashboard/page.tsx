import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, MousePointerClick, TrendingUp, Sparkles } from "lucide-react";

export default function AdminDashboard() {
  const Kpis = [
    { title: "Vistas Totales de Planes", value: "12,345", change: "+14%", icon: Eye, color: "text-blue-500" },
    { title: "Clics a WhatsApp", value: "482", change: "+21%", icon: MousePointerClick, color: "text-emerald-500" },
    { title: "Conversión Estimada", value: "3.9%", change: "+1.2%", icon: TrendingUp, color: "text-amber-500" },
    { title: "Itinerarios IA Generados", value: "156", change: "+45%", icon: Sparkles, color: "text-purple-500" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">Métricas clave y rendimiento de tu plataforma turística.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Kpis.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">{kpi.title}</p>
                    <p className="text-3xl font-bold">{kpi.value}</p>
                  </div>
                  <div className={`p-2 bg-slate-100 rounded-lg ${kpi.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <span className="text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded flex items-center">
                    {kpi.change}
                  </span>
                  <span className="text-slate-500 ml-2">vs mes anterior</span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Main Charts & Tables Area */}
      <div className="grid lg:grid-cols-3 gap-6 animate-pulse opacity-80">
        <Card className="col-span-2 min-h-[400px]">
          <CardHeader>
            <CardTitle>Tráfico y Clics (Próximamente Chart)</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center p-12 bg-slate-50">
            <span className="text-slate-400">Implementación de gráfica lineal (Recharts)</span>
          </CardContent>
        </Card>
        
        <Card className="min-h-[400px]">
          <CardHeader>
            <CardTitle>Top Planes Más Vistos</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="flex justify-between items-center text-sm border-b pb-2">
                    <span className="font-medium">Plan #{i} VIP</span>
                    <span className="text-slate-500">{(6-i)*120} vistas</span>
                  </div>
                ))}
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
