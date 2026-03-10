import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, MousePointerClick, TrendingUp, Sparkles, Mail, ClipboardList } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";

type AnalyticsEventRow = {
  event_name: string;
  plan_id: string | null;
  created_at: string;
};

type PlanRow = {
  id: string;
  title: string;
  status: string;
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("es-CO").format(value);
}

export default async function AdminDashboard() {
  const adminClient = createAdminClient();

  if (!adminClient) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">Falta configurar `SUPABASE_SERVICE_ROLE_KEY` para mostrar metricas reales.</p>
        </div>
      </div>
    );
  }

  const [analyticsResult, plansResult, itineraryResult] = await Promise.all([
    adminClient
      .from("analytics_events")
      .select("event_name, plan_id, created_at")
      .order("created_at", { ascending: false })
      .limit(500),
    adminClient.from("plans").select("id, title, status").order("created_at", { ascending: false }).limit(100),
    adminClient.from("itinerary_requests").select("id, created_at, status").order("created_at", { ascending: false }).limit(100),
  ]);

  const analyticsRows = (analyticsResult.data || []) as AnalyticsEventRow[];
  const plans = (plansResult.data || []) as PlanRow[];
  const itineraryRequests = itineraryResult.data || [];

  const totalViews = analyticsRows.filter((event) => event.event_name === "plan_viewed").length;
  const whatsappClicks = analyticsRows.filter((event) => event.event_name === "whatsapp_clicked").length;
  const itineraryGenerated = analyticsRows.filter((event) => event.event_name === "itinerary_generated").length;
  const itineraryEmailed = analyticsRows.filter((event) => event.event_name === "itinerary_emailed").length;
  const conversion = totalViews > 0 ? ((whatsappClicks / totalViews) * 100).toFixed(1) : "0.0";

  const planTitleMap = new Map(plans.map((plan) => [plan.id, plan.title]));
  const planViewRanking = analyticsRows
    .filter((event) => event.event_name === "plan_viewed" && event.plan_id)
    .reduce<Record<string, number>>((acc, event) => {
      const key = event.plan_id as string;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

  const topPlans = Object.entries(planViewRanking)
    .map(([planId, count]) => ({
      planId,
      title: planTitleMap.get(planId) || "Plan sin titulo",
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const recentActivity = analyticsRows.slice(0, 8);

  const kpis = [
    { title: "Vistas totales de planes", value: formatNumber(totalViews), icon: Eye, color: "text-blue-500" },
    { title: "Clicks a WhatsApp", value: formatNumber(whatsappClicks), icon: MousePointerClick, color: "text-emerald-500" },
    { title: "Conversion estimada", value: `${conversion}%`, icon: TrendingUp, color: "text-amber-500" },
    { title: "Itinerarios IA generados", value: formatNumber(itineraryGenerated), icon: Sparkles, color: "text-purple-500" },
    { title: "Itinerarios enviados por correo", value: formatNumber(itineraryEmailed), icon: Mail, color: "text-cyan-500" },
    { title: "Planes activos", value: formatNumber(plans.filter((plan) => plan.status === "active").length), icon: ClipboardList, color: "text-rose-500" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">Metricas reales de comportamiento, reservas e itinerarios desde Supabase.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.title}>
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
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 min-h-[360px]">
          <CardHeader>
            <CardTitle>Actividad reciente</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentActivity.length === 0 ? (
              <p className="text-slate-500">Aun no hay eventos registrados.</p>
            ) : (
              recentActivity.map((event, index) => (
                <div key={`${event.created_at}-${index}`} className="flex items-center justify-between border-b pb-3 text-sm last:border-0">
                  <div>
                    <p className="font-medium text-slate-900">{event.event_name}</p>
                    <p className="text-slate-500">{event.plan_id ? planTitleMap.get(event.plan_id) || event.plan_id : "Evento global"}</p>
                  </div>
                  <span className="text-slate-400">{new Date(event.created_at).toLocaleString("es-CO")}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="min-h-[360px]">
          <CardHeader>
            <CardTitle>Top planes mas vistos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topPlans.length === 0 ? (
                <p className="text-slate-500">Sin suficientes datos aun.</p>
              ) : (
                topPlans.map((plan) => (
                  <div key={plan.planId} className="flex justify-between items-center text-sm border-b pb-2 last:border-0">
                    <span className="font-medium text-slate-900">{plan.title}</span>
                    <span className="text-slate-500">{formatNumber(plan.count)} vistas</span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Resumen operativo</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border p-4">
            <p className="text-sm text-slate-500">Solicitudes de itinerario guardadas</p>
            <p className="text-2xl font-bold text-slate-900">{formatNumber(itineraryRequests.length)}</p>
          </div>
          <div className="rounded-2xl border p-4">
            <p className="text-sm text-slate-500">Ultima solicitud</p>
            <p className="text-sm font-semibold text-slate-900">
              {itineraryRequests[0] ? new Date(itineraryRequests[0].created_at).toLocaleString("es-CO") : "Sin actividad"}
            </p>
          </div>
          <div className="rounded-2xl border p-4">
            <p className="text-sm text-slate-500">Estado mas reciente</p>
            <p className="text-2xl font-bold text-slate-900">{itineraryRequests[0]?.status || "N/A"}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}