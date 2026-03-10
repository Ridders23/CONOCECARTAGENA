import Link from "next/link";
import Hero from "@/components/home/hero";
import PlanCard from "@/components/plans/plan-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquareQuote, ShieldCheck, Sparkles, Star } from "lucide-react";
import { getFaqItems, getFeaturedPlans, getSiteSettings, getTestimonials } from "@/lib/site-data";

export default async function Home() {
  const [settings, featuredPlans, faqs, testimonials] = await Promise.all([
    getSiteSettings(),
    getFeaturedPlans(3),
    getFaqItems(4),
    getTestimonials(3),
  ]);

  return (
    <>
      <Hero
        siteName={settings.name}
        heroHeading={settings.heroHeading}
        heroSubheading={settings.heroSubheading}
        featureCityName={settings.featureCityName}
        heroBanner={settings.heroBanner}
      />

      <section className="py-20 bg-slate-50">
        <div className="container">
          <div className="flex flex-col items-center text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 mb-4">Experiencias destacadas</h2>
            <p className="text-lg text-slate-600 max-w-2xl">
              Seleccionamos planes con mejor intencion comercial para ayudarte a convertir mas rapido desde el primer contacto.
            </p>
          </div>

          {featuredPlans.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-96 rounded-2xl bg-white border shadow-sm animate-pulse flex items-center justify-center">
                  <span className="text-slate-400">Cargando planes...</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredPlans.map((plan) => (
                <PlanCard key={plan.id} plan={plan} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-24 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at center, #fff 1px, transparent 1px)", backgroundSize: "30px 30px" }} />
        <div className="container relative z-10 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">Nos encargamos de tu diversion</h2>
            <p className="text-xl opacity-90 mb-8 max-w-lg">
              Planea en segundos un viaje comercializable, con recomendaciones reales y una salida directa a WhatsApp para cerrar la reserva.
            </p>
            <div className="flex gap-4">
              <Button className="bg-white text-primary px-8 py-6 rounded-full font-bold text-lg hover:shadow-lg hover:scale-105 transition-all">
                <Link href="/planificador-ia">Pruebalo gratis</Link>
              </Button>
            </div>
          </div>
          <div className="bg-white/10 p-8 rounded-3xl backdrop-blur-md border border-white/20 shadow-2xl">
            <div className="space-y-4">
              <div className="rounded-2xl bg-white/15 p-4">
                <p className="text-sm uppercase tracking-wider text-slate-200 mb-2">Salida esperada</p>
                <p className="font-semibold">Itinerario por dias, bloques, precios estimados y CTA de reserva</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-sm text-slate-200">Planes reales</p>
                  <p className="font-bold text-2xl">{featuredPlans.length}</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-sm text-slate-200">Ciudad destacada</p>
                  <p className="font-bold text-2xl">{settings.featureCityName}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="container grid gap-6 md:grid-cols-3">
          {[
            {
              title: "Conversion sin friccion",
              body: "Sin registro obligatorio ni formularios largos antes del contacto comercial.",
              icon: Sparkles,
            },
            {
              title: "Operacion centralizada",
              body: "Todo converge en un WhatsApp global para atender, cerrar y escalar con aliados.",
              icon: ShieldCheck,
            },
            {
              title: "Preparado para evolucionar",
              body: "La base ya soporta branding, multi-ciudad, analytics y automatizacion futura.",
              icon: Star,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="rounded-3xl border-slate-100 shadow-sm">
                <CardContent className="p-8">
                  <div className="mb-4 inline-flex rounded-2xl bg-primary/10 p-3 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-slate-600">{item.body}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="py-20 bg-slate-50">
        <div className="container">
          <div className="flex items-center gap-3 mb-8">
            <MessageSquareQuote className="h-6 w-6 text-primary" />
            <h2 className="text-3xl font-bold text-slate-900">Lo que dicen tus viajeros</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.length === 0 ? (
              <Card className="md:col-span-3 rounded-3xl">
                <CardContent className="p-8 text-slate-500">Aun no hay testimonios activos.</CardContent>
              </Card>
            ) : (
              testimonials.map((testimonial) => (
                <Card key={testimonial.id} className="rounded-3xl border-0 shadow-sm">
                  <CardContent className="p-8">
                    <div className="mb-4 flex gap-1 text-amber-500">
                      {Array.from({ length: testimonial.rating }).map((_, index) => (
                        <Star key={index} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-slate-700 mb-4">&ldquo;{testimonial.content}&rdquo;</p>
                    <p className="font-semibold text-slate-900">{testimonial.authorName}</p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="container max-w-4xl">
          <h2 className="text-3xl font-bold text-slate-900 mb-8">Preguntas frecuentes</h2>
          <div className="space-y-4">
            {faqs.length === 0 ? (
              <Card className="rounded-3xl">
                <CardContent className="p-6 text-slate-500">Aun no hay FAQs publicadas.</CardContent>
              </Card>
            ) : (
              faqs.map((faq) => (
                <Card key={faq.id} className="rounded-3xl border-slate-100 shadow-sm">
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-slate-900 mb-2">{faq.question}</h3>
                    <p className="text-slate-600">{faq.answer}</p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </section>
    </>
  );
}
