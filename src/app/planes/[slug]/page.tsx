import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Clock, MapPin, CheckCircle2, XCircle, Info, AlertCircle } from "lucide-react";
import BookingWidget from "@/components/plans/booking-widget";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";

export default async function PlanDetailPage({ params }: { params: { slug: string } }) {
  const supabase = createClient();

  const { data: plan, error } = await supabase
    .from("plans")
    .select(`
      *,
      categories (name),
      cities (name),
      plan_images (url, is_primary),
      plan_schedules (time_string, description)
    `)
    .eq("slug", params.slug)
    .eq("status", "active")
    .single();

  if (error || !plan) {
    return (
      <div className="bg-slate-50 min-h-screen pb-20 pt-20 flex justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-rose-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Plan no encontrado</h1>
          <p className="text-slate-500 mb-6">El plan que buscas no existe, no esta activo o fue eliminado.</p>
          <Link href="/planes" className="text-primary font-medium hover:underline">
            Ver todos los planes
          </Link>
        </div>
      </div>
    );
  }

  const includes = Array.isArray(plan.includes) ? plan.includes : [];
  const excludes = Array.isArray(plan.excludes) ? plan.excludes : [];
  const images = plan.plan_images?.length
    ? [...plan.plan_images].sort((a: any, b: any) => Number(b.is_primary) - Number(a.is_primary))
    : [{ url: "https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?q=80&w=2664&auto=format&fit=crop", is_primary: true }];

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "+573022724920";
  const schedules = (plan.plan_schedules || []).map((schedule: any) => ({
    time: schedule.time_string,
    description: schedule.description,
  }));

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      <div className="container py-8">
        <Link href="/planes" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-primary mb-6 transition-colors">
          <ArrowLeft className="h-4 w-4 mr-1" /> Volver a planes
        </Link>

        <div className="mb-6 flex flex-wrap gap-2 items-center">
          <Badge className="bg-white text-primary hover:bg-slate-100 border border-slate-200 text-sm py-1 font-semibold shadow-sm">
            {plan.categories?.name || "General"}
          </Badge>
          <div className="flex items-center gap-1 text-slate-600 text-sm ml-2 font-medium">
            <Clock className="w-4 h-4" /> {plan.duration_hours} Horas
          </div>
          <div className="flex items-center gap-1 text-slate-600 text-sm ml-2 font-medium">
            <MapPin className="w-4 h-4" /> {plan.cities?.name || "Cartagena"}
          </div>
        </div>

        <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 mb-8 tracking-tight leading-tight">{plan.title}</h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12 h-[50vh] min-h-[400px]">
          <div className="md:col-span-2 relative rounded-3xl overflow-hidden group">
            <Image src={images[0].url} alt="Imagen principal" fill className="object-cover transition-transform duration-700 group-hover:scale-105" priority />
          </div>
          {images.length > 1 && (
            <div className="hidden md:grid col-span-2 grid-rows-2 gap-4 h-full">
              <div className="relative rounded-3xl overflow-hidden group">
                <Image src={images[1].url} alt="Interior 1" fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
              </div>
              {images.length > 2 && (
                <div className="relative rounded-3xl overflow-hidden group">
                  <Image src={images[2].url} alt="Interior 2" fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
              )}
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-12 relative">
          <div className="lg:col-span-2 space-y-12">
            <section>
              <h2 className="text-2xl font-bold mb-4">Sobre esta experiencia</h2>
              <p className="text-lg text-slate-600 leading-relaxed font-medium whitespace-pre-wrap">
                {plan.short_description || "Sin descripcion detallada."}
              </p>
            </section>

            {plan.schedule_type === "fixed" && schedules.length > 0 && (
              <section className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                <h3 className="text-xl font-bold mb-4 text-slate-900">Horarios disponibles</h3>
                <div className="flex flex-wrap gap-3">
                  {schedules.map((schedule: any) => (
                    <Badge key={schedule.time} variant="outline" className="px-3 py-2 rounded-full text-sm">
                      {schedule.time}
                    </Badge>
                  ))}
                </div>
              </section>
            )}

            <div className="grid sm:grid-cols-2 gap-8">
              <section className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-900">
                  <span className="bg-emerald-100 p-2 rounded-full text-emerald-600"><CheckCircle2 className="h-5 w-5" /></span>
                  Que incluye?
                </h3>
                {includes.length > 0 ? (
                  <ul className="space-y-4">
                    {includes.map((item: string, i: number) => (
                      <li key={i} className="flex gap-3 text-slate-600">
                        <div className="mt-1.5 min-w-[6px] h-[6px] rounded-full bg-emerald-500" />
                        <span className="font-medium text-[15px]">{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-slate-500 italic">No especificado</p>
                )}
              </section>

              <section className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-900">
                  <span className="bg-rose-100 p-2 rounded-full text-rose-600"><XCircle className="h-5 w-5" /></span>
                  No incluye
                </h3>
                {excludes.length > 0 ? (
                  <ul className="space-y-4">
                    {excludes.map((item: string, i: number) => (
                      <li key={i} className="flex gap-3 text-slate-600">
                        <div className="mt-1.5 min-w-[6px] h-[6px] rounded-full bg-rose-500" />
                        <span className="font-medium text-[15px]">{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-slate-500 italic">No especificado</p>
                )}
              </section>
            </div>

            {plan.meeting_point && (
              <section className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-blue-900">
                  <Info className="h-5 w-5" /> Punto de encuentro e informacion vital
                </h3>
                <p className="text-blue-800 font-medium leading-relaxed">{plan.meeting_point}</p>
              </section>
            )}
          </div>

          <div className="lg:col-span-1">
            <BookingWidget
              planId={plan.id}
              planSlug={plan.slug}
              planTitle={plan.title}
              cityName={plan.cities?.name || "Cartagena"}
              pricePerPax={Number(plan.price_per_pax || 0)}
              currency={plan.currency || "COP"}
              whatsappNumber={whatsappNumber}
              baseMessage={plan.whatsapp_base_message || undefined}
              scheduleType={plan.schedule_type}
              schedules={schedules}
            />
          </div>
        </div>
      </div>
    </div>
  );
}