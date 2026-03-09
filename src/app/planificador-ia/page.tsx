"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Map, Calendar, Users, Wallet, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function PlannerPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const [formData, setFormData] = useState({
    city: "Cartagena",
    days: "3",
    pax: "2",
    budget: "Medio",
    vibe: "Relajado y Cultura"
  });

  const generateItinerary = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Dummy timeout to simulate API call if no key is present,
      // In production this fetches /api/generate-itinerary
      const res = await fetch("/api/generate-itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      
      const json = await res.json();
      
      if (json.success) {
        setResult(json.data);
      } else {
        // Fallback mock if config fails
        setTimeout(() => {
          setResult({
            summary: "Hemos preparado este itinerario balanceando historia, playa y gastronomía para 2 personas.",
            estimatedTotal: 1200000,
            itinerary: [
              {
                day: 1,
                blocks: [
                  { time: "Mañana", title: "Tour Ciudad Amurallada", description: "Recorrido por las calles históricas.", estimatedPrice: 120000, isReservable: true, slug: "tour-historico-san-felipe" },
                  { time: "Tarde", title: "Almuerzo en Getsemaní", description: "Disfruta de la comida local.", estimatedPrice: 80000, isReservable: false },
                  { time: "Noche", title: "Cena Romántica", description: "Cena de 3 tiempos en restaurante top.", estimatedPrice: 450000, isReservable: true, slug: "cena-romantica-ciudad-amurallada" }
                ]
              }
            ]
          });
          setLoading(false);
        }, 2000);
        return;
      }
    } catch(err) {
      console.error(err);
    } finally {
      if(result) setLoading(false);
    }
  };

  return (
    <div className="container py-10 min-h-screen">
      <div className="text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
          <Sparkles className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-slate-900">
          Nos encargamos de tu diversión
        </h1>
        <p className="text-lg text-slate-600">
          Cuéntanos sobre tu viaje ideal y nuestra Inteligencia Artificial diseñará un itinerario a medida con reservas reales en segundos.
        </p>
      </div>

      {!result && (
        <Card className="max-w-2xl mx-auto border-0 shadow-2xl bg-white rounded-3xl overflow-hidden">
          <div className="h-2 bg-primary w-full" />
          <CardContent className="p-8">
            <form onSubmit={generateItinerary} className="space-y-6">
              
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Destino</Label>
                  <div className="relative">
                    <Map className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input className="pl-9" value={formData.city} readOnly />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Días de viaje</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input 
                      type="number" min="1" max="14" className="pl-9" 
                      value={formData.days} onChange={e => setFormData({...formData, days: e.target.value})} 
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Viajeros</Label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input 
                      type="number" min="1" max="50" className="pl-9" 
                      value={formData.pax} onChange={e => setFormData({...formData, pax: e.target.value})} 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Presupuesto</Label>
                  <div className="relative">
                    <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 z-10" />
                    <Select onValueChange={(v) => setFormData({...formData, budget: v})} defaultValue={formData.budget}>
                      <SelectTrigger className="pl-9">
                        <SelectValue placeholder="Selecciona" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Económico">Económico</SelectItem>
                        <SelectItem value="Medio">Medio</SelectItem>
                        <SelectItem value="Premium">Premium / Lujo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>¿Qué vibra buscas?</Label>
                <Select onValueChange={(v) => setFormData({...formData, vibe: v})} defaultValue={formData.vibe}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona el estilo de viaje" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Relajado y Cultura">Relajado y Cultura (Historia, buena comida)</SelectItem>
                    <SelectItem value="Fiesta y Playa">Fiesta y Playa (Beach clubs, yates, rumba)</SelectItem>
                    <SelectItem value="Familiar">Familiar (Planes tranquilos, niños, descanso)</SelectItem>
                    <SelectItem value="Aventura">Aventura (Deportes, islas remotas, caminatas)</SelectItem>
                    <SelectItem value="Romántico">Romántico (Parejas, cenas, atardeceres)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" className="w-full h-14 text-lg rounded-xl mt-4 shrink-0 transition-all hover:-translate-y-1 hover:shadow-xl" disabled={loading}>
                {loading ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Creando magia...</> : "Generar mi itinerario"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Result Display */}
      {result && (
        <div className="max-w-4xl mx-auto mt-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 mb-8 text-center">
            <h2 className="text-2xl font-bold text-primary mb-2">¡Tu viaje está listo!</h2>
            <p className="text-slate-700">{result.summary}</p>
          </div>

          <div className="space-y-8">
            {result.itinerary.map((dayPlan: any) => (
              <div key={dayPlan.day} className="relative">
                <div className="flex items-center gap-4 mb-4">
                  <span className="flex items-center justify-center bg-slate-900 text-white font-bold w-10 h-10 rounded-full">
                    {dayPlan.day}
                  </span>
                  <h3 className="text-xl font-bold">Día {dayPlan.day}</h3>
                </div>
                
                <div className="ml-5 border-l-2 border-slate-200 pl-8 space-y-6 pb-6">
                  {dayPlan.blocks.map((block: any, idx: number) => (
                    <div key={idx} className="bg-white border rounded-2xl p-5 shadow-sm relative">
                      <div className="absolute w-4 h-4 rounded-full bg-primary -left-[41px] top-6 border-4 border-slate-50" />
                      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                        <div>
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{block.time}</span>
                          <h4 className="text-lg font-bold text-slate-800 mt-1">{block.title}</h4>
                          <p className="text-sm text-slate-600 mt-2">{block.description}</p>
                        </div>
                        {block.isReservable && (
                           <Button size="sm" variant="outline" className="shrink-0 bg-primary/5 text-primary border-primary/20 hover:bg-primary/10">
                              Ver Plan
                           </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 bg-slate-900 rounded-3xl p-8 text-white flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl">
            <div>
              <span className="text-slate-400 font-medium block">Total estimado reservas</span>
              <span className="text-4xl font-black">${result.estimatedTotal.toLocaleString()} COP</span>
            </div>
            <div className="flex gap-4 w-full md:w-auto">
              <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20 w-full md:w-auto h-12 px-6">
                Recibir en correo
              </Button>
              <Button className="w-full md:w-auto !bg-[#25D366] hover:!bg-[#22bf5b] text-white h-12 px-6 font-bold shadow-lg shadow-green-900/20">
                Reservar Itinerario
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
