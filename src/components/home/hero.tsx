import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, MapPin } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative w-full h-[85vh] min-h-[600px] flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat transition-transform duration-1000 scale-105"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1583345246755-14f0e470b13d?q=80&w=2669&auto=format&fit=crop')",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80" />
      </div>

      <div className="container relative z-10 flex flex-col items-center text-center px-4">
        <span className="inline-flex items-center rounded-full bg-primary/20 px-3 py-1 text-sm font-medium text-white ring-1 ring-inset ring-primary/30 backdrop-blur-sm mb-6 animate-fade-in-up">
          <MapPin className="mr-2 h-4 w-4" /> La ciudad heroica te espera
        </span>
        
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-tight max-w-4xl drop-shadow-lg mb-6 animate-fade-in-up animation-delay-150">
          Descubre la magia de <span className="text-primary drop-shadow-[0_0_15px_rgba(14,165,233,0.5)]">Cartagena</span>
        </h1>
        
        <p className="text-lg md:text-xl text-slate-200 max-w-2xl mb-10 drop-shadow-md animate-fade-in-up animation-delay-300">
          Los mejores planes, islas exclusivas y experiencias inolvidables diseñadas a tu medida. No te preocupes por nada, nosotros nos encargamos de tu diversión.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto animate-fade-in-up animation-delay-500">
          <Button size="lg" className="text-lg px-8 py-6 rounded-full shadow-[0_0_20px_rgba(14,165,233,0.3)] hover:shadow-[0_0_30px_rgba(14,165,233,0.5)] transition-all">
            <Link href="/planes" className="flex items-center gap-2">
              Explorar planes <ArrowRight className="h-5 w-5" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="text-lg px-8 py-6 rounded-full bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white backdrop-blur-md transition-all">
            <Link href="/planificador-ia" className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" /> Arma tu viaje con IA
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
