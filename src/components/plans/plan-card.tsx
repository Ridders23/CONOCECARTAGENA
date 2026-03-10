import Image from "next/image";
import Link from "next/link";
import { Clock, MapPin, Star } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PlanCardProps {
  plan: {
    id: string;
    title: string;
    slug: string;
    price: number;
    duration: string;
    category: string;
    city: string;
    imageUrl: string;
    description?: string;
    rating?: number;
    tags?: string[];
  };
}

export default function PlanCard({ plan }: PlanCardProps) {
  return (
    <Card className="group overflow-hidden rounded-2xl border-0 shadow-sm hover:shadow-xl transition-all duration-300">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Link href={`/planes/${plan.slug}`}>
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10" />
          <Image
            src={plan.imageUrl}
            alt={plan.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </Link>
        <Badge className="absolute top-4 left-4 z-20 bg-white/90 text-primary hover:bg-white backdrop-blur-sm border-0 font-medium">
          {plan.category}
        </Badge>
        {plan.tags && plan.tags.length > 0 && (
          <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
            {plan.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="bg-primary text-primary-foreground border-0 font-medium">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <CardContent className="p-5">
        <div className="flex justify-between items-start mb-2 gap-4">
          <Link href={`/planes/${plan.slug}`} className="hover:text-primary transition-colors">
            <h3 className="font-bold text-xl line-clamp-2 leading-tight">{plan.title}</h3>
          </Link>
          {plan.rating && (
            <div className="flex items-center gap-1 text-amber-500 bg-amber-50 px-2 py-1 rounded-full text-xs font-medium shrink-0">
              <Star className="w-3 h-3 fill-current" />
              <span>{plan.rating}</span>
            </div>
          )}
        </div>

        <p className="text-sm text-slate-500 line-clamp-2 min-h-10">{plan.description}</p>

        <div className="flex items-center gap-4 text-sm text-slate-500 mt-4">
          <div className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            <span>{plan.city}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{plan.duration}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-5 pt-0 flex items-center justify-between gap-4">
        <div>
          <span className="text-xs text-slate-400 font-medium block">Desde</span>
          <span className="font-bold text-2xl text-slate-900">${plan.price.toLocaleString("es-CO")}</span>
          <span className="text-sm text-slate-500 font-medium"> COP</span>
        </div>
        <Link
          href={`/planes/${plan.slug}`}
          className="text-primary font-semibold text-sm hover:underline translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300"
        >
          Ver detalle ?
        </Link>
      </CardFooter>
    </Card>
  );
}