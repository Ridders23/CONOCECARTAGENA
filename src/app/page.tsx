import Hero from "@/components/home/hero";

export default function Home() {
  return (
    <>
      <Hero />
      <section className="py-20 bg-slate-50">
        <div className="container">
          <div className="flex flex-col items-center text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 mb-4">Experiencias Destacadas</h2>
            <p className="text-lg text-slate-600 max-w-2xl">
              Seleccionamos los mejores planes para ti. Desde islas privadas hasta tours históricos por la ciudad amurallada.
            </p>
          </div>
          
          {/* We will populate this grid with actual PlanCards later */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Placeholder for PlanCard components */}
            <div className="h-96 rounded-2xl bg-white border shadow-sm animate-pulse flex items-center justify-center">
              <span className="text-slate-400">Cargando planes...</span>
            </div>
            <div className="h-96 rounded-2xl bg-white border shadow-sm animate-pulse flex items-center justify-center">
              <span className="text-slate-400">Cargando planes...</span>
            </div>
            <div className="h-96 rounded-2xl bg-white border shadow-sm animate-pulse flex items-center justify-center hidden md:flex">
              <span className="text-slate-400">Cargando planes...</span>
            </div>
          </div>
        </div>
      </section>

      {/* Seccion Nos Encargamos de tu Diversion (IA Teaser) */}
      <section className="py-24 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at center, #fff 1px, transparent 1px)", backgroundSize: "30px 30px" }} />
        <div className="container relative z-10 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">Nos encargamos de tu diversión</h2>
            <p className="text-xl opacity-90 mb-8 max-w-lg">
              No pierdas tiempo planeando. Cuéntanos qué buscas, con quién viajas y cuál es tu presupuesto. Nuestra IA diseñará el itinerario perfecto para ti en segundos.
            </p>
            <div className="flex gap-4">
              <button className="bg-white text-primary px-8 py-4 rounded-full font-bold text-lg hover:shadow-lg hover:scale-105 transition-all">
                Pruébalo gratis
              </button>
            </div>
          </div>
          <div className="bg-white/10 p-8 rounded-3xl backdrop-blur-md border border-white/20 shadow-2xl">
              <div className="space-y-4">
                <div className="h-12 w-3/4 bg-white/20 rounded animate-pulse" />
                <div className="h-4 w-full bg-white/20 rounded animate-pulse" />
                <div className="h-4 w-5/6 bg-white/20 rounded animate-pulse" />
                <div className="h-32 w-full bg-white/20 rounded mt-6 animate-pulse" />
                <div className="flex justify-end mt-4">
                  <div className="h-10 w-32 bg-white/30 rounded-full animate-pulse" />
                </div>
              </div>
          </div>
        </div>
      </section>
    </>
  );
}
