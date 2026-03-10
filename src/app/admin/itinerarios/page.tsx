"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Mail, CalendarDays } from "lucide-react";

type ItineraryRequest = {
  id: string;
  created_at: string;
  status: string;
  budget_range: string | null;
  pax_count: number | null;
  trip_type: string | null;
  travel_dates: { city?: string; days?: number } | null;
};

export default function AdminItinerariosPage() {
  const supabase = createClient();
  const [requests, setRequests] = useState<ItineraryRequest[]>([]);
  const [emailCount, setEmailCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);

    const [{ data: requestData }, { count: emailEvents }] = await Promise.all([
      supabase
        .from("itinerary_requests")
        .select("id, created_at, status, budget_range, pax_count, trip_type, travel_dates")
        .order("created_at", { ascending: false })
        .limit(20),
      supabase
        .from("analytics_events")
        .select("id", { count: "exact", head: true })
        .eq("event_name", "itinerary_emailed"),
    ]);

    setRequests((requestData as ItineraryRequest[]) || []);
    setEmailCount(emailEvents || 0);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Itinerarios IA</h1>
        <p className="text-slate-500 mt-1">Seguimiento de solicitudes generadas y enviadas por correo.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-500">Solicitudes generadas</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <span className="text-3xl font-bold">{requests.length}</span>
            <Sparkles className="h-5 w-5 text-primary" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-500">Correos enviados</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <span className="text-3xl font-bold">{emailCount}</span>
            <Mail className="h-5 w-5 text-emerald-500" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-500">Última actividad</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">{requests[0] ? new Date(requests[0].created_at).toLocaleString("es-CO") : "Sin datos"}</span>
            <CalendarDays className="h-5 w-5 text-amber-500" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Últimos itinerarios</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-slate-500">Cargando...</p>
          ) : requests.length === 0 ? (
            <p className="text-slate-500">Aún no se han registrado itinerarios.</p>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <div key={request.id} className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 rounded-2xl border p-4">
                  <div>
                    <p className="font-semibold text-slate-900">{request.travel_dates?.city || "Cartagena"}</p>
                    <p className="text-sm text-slate-500">
                      {request.pax_count || 0} persona(s) · {request.travel_dates?.days || 0} día(s) · {request.trip_type || "Sin categoría"}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">{new Date(request.created_at).toLocaleString("es-CO")}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">{request.budget_range || "Sin presupuesto"}</Badge>
                    <Badge className="bg-primary/10 text-primary hover:bg-primary/10">{request.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}