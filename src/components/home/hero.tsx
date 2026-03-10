import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, MapPin } from "lucide-react";

type HeroProps = {
  siteName: string;
  heroHeading: string;
  heroSubheading: string;
  featureCityName: string;
  heroBanner: string;
};

export default function Hero({ siteName, heroHeading, heroSubheading, featureCityName, heroBanner }: HeroProps) {
  return (
    <section className="relative flex min-h-[600px] h-[85vh] w-full items-center justify-center overflow-hidden">
      <div
        className="absolute inset-0 z-0 scale-105 bg-cover bg-center bg-no-repeat transition-transform duration-1000"
        style={{
          backgroundImage: `url('${heroBanner}')`,
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80" />
      </div>

      <div className="container relative z-10 flex flex-col items-center px-4 text-center">
        <span className="mb-6 inline-flex animate-fade-in-up items-center rounded-full bg-primary/20 px-3 py-1 text-sm font-medium text-white ring-1 ring-inset ring-primary/30 backdrop-blur-sm">
          <MapPin className="mr-2 h-4 w-4" /> {featureCityName} te espera
        </span>

        <h1 className="mb-6 max-w-4xl animate-fade-in-up text-4xl font-extrabold leading-tight tracking-tight text-white drop-shadow-lg animation-delay-150 md:text-6xl lg:text-7xl">
          {heroHeading}
        </h1>

        <p className="mb-10 max-w-2xl animate-fade-in-up text-lg text-slate-200 drop-shadow-md animation-delay-300 md:text-xl">
          {heroSubheading}
        </p>

        <div className="flex w-full animate-fade-in-up flex-col gap-4 animation-delay-500 sm:w-auto sm:flex-row">
          <Button size="lg" className="px-8 py-6 text-lg rounded-full shadow-[0_0_20px_rgba(14,165,233,0.3)] hover:shadow-[0_0_30px_rgba(14,165,233,0.5)] transition-all">
            <Link href="/planes" className="flex items-center gap-2">
              Explorar planes <ArrowRight className="h-5 w-5" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="px-8 py-6 text-lg rounded-full bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white backdrop-blur-md transition-all">
            <Link href="/planificador-ia" className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" /> Arma tu viaje con IA
            </Link>
          </Button>
        </div>

        <p className="mt-6 text-xs uppercase tracking-[0.3em] text-slate-300">{siteName}</p>
      </div>
    </section>
  );
}
