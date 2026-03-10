import { Metadata } from "next";
import PlanCard from "@/components/plans/plan-card";
import { Input } from "@/components/ui/input";
import { Search, Filter, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Catalogo de Planes | Conoce Cartagena",
  description: "Explora y filtra todos los tours, experiencias y pasadias en Cartagena.",
};

export default async function CatalogPage() {
  const supabase = createClient();

  const { data: plansData, error } = await supabase
    .from("plans")
    .select(`
      id,
      title,
      slug,
      price_per_pax,
      duration_hours,
      status,
      short_description,
      schedule_type,
      categories (name),
      cities (name),
      plan_images (url, is_primary)
    `)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  const formattedPlans =
    plansData?.map((plan: any) => {
      const primaryImage = plan.plan_images?.find((image: any) => image.is_primary) || plan.plan_images?.[0];

      return {
        id: plan.id,
        title: plan.title,
        slug: plan.slug,
        price: Number(plan.price_per_pax || 0),
        duration: `${plan.duration_hours} Horas`,
        category: plan.categories?.name || "General",
        city: plan.cities?.name || "Cartagena",
        imageUrl:
          primaryImage?.url ||
          "https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?q=80&w=2664&auto=format&fit=crop",
        rating: 5,
        tags: plan.schedule_type === "flexible" ? ["Horario flexible"] : [],
        description: plan.short_description || "Experiencia recomendada para disfrutar Cartagena.",
      };
    }) || [];

  return (
    <div className="container py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-2">Explora Cartagena</h1>
          <p className="text-slate-500 text-lg">Encuentra la experiencia perfecta para tu viaje.</p>
        </div>

        <div className="w-full md:w-auto flex flex-col sm:flex-row gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input placeholder="Buscar planes..." className="pl-9 w-full rounded-full" />
          </div>
          <Button variant="outline" className="rounded-full flex gap-2">
            <Filter className="h-4 w-4" /> Filtros
          </Button>
        </div>
      </div>

      <div className="flex gap-8">
        <aside className="hidden lg:block w-64 shrink-0 space-y-8">
          <div>
            <h3 className="font-semibold text-lg mb-4">Categorias</h3>
            <ul className="space-y-3">
              {["Todas", "Islas y Playas", "Yates y Botes", "Cultura", "Fiesta", "Gastronomia"].map((cat) => (
                <li key={cat} className="flex items-center gap-2">
                  <input type="checkbox" className="rounded text-primary border-slate-300 focus:ring-primary" id={`cat-${cat}`} />
                  <label htmlFor={`cat-${cat}`} className="text-sm font-medium leading-none">
                    {cat}
                  </label>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="flex-1">
          {error ? (
            <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border-2 border-dashed border-rose-200 bg-rose-50">
              <AlertCircle className="h-8 w-8 text-rose-500 mb-3" />
              <h3 className="text-lg font-bold text-slate-900">Error al cargar el catalogo</h3>
              <p className="text-slate-500 max-w-sm mt-1">Conecta con el administrador. {error.message}</p>
            </div>
          ) : formattedPlans.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50">
              <div className="h-12 w-12 rounded-full bg-slate-200 flex items-center justify-center mb-4">
                <Search className="h-6 w-6 text-slate-400" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">No hay planes disponibles</h3>
              <p className="text-slate-500 max-w-sm mt-1">Actualmente no hay planes activos en el sistema. Vuelve pronto.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {formattedPlans.map((plan: any) => (
                <PlanCard key={plan.id} plan={plan} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}