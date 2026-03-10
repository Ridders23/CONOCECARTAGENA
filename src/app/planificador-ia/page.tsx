"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Map, Calendar, Users, Wallet, Loader2, Mail, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type ItineraryBlock = {
  time: string;
  title: string;
  description: string;
  estimatedPrice?: number;
  isReservable?: boolean;
  slug?: string | null;
  source?: "plan" | "tip";
};

type ItineraryDay = {
  day: number;
  blocks: ItineraryBlock[];
};

type ItineraryResult = {
  summary: string;
  estimatedTotal: number;
  itinerary: ItineraryDay[];
  tips?: string[];
};

const DEFAULT_FORM = {
  city: "Cartagena",
  days: "3",
  pax: "2",
  budget: "Medio",
  vibe: "Relajado y Cultura",
};

async function trackEvent(eventName: string, metadata?: Record<string, unknown>) {
  try {
    await fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventName, metadata }),
    });
  } catch {
    // Silent analytics failure for MVP.
  }
}

export default function PlannerPage() {
  const [loading, setLoading] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [result, setResult] = useState<ItineraryResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [formData, setFormData] = useState(DEFAULT_FORM);

  const totalPax = useMemo(() => Number(formData.pax || 0), [formData.pax]);

  const generateItinerary = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate-itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "No pudimos generar tu itinerario por ahora.");
      }

      setResult(json.data);
      await trackEvent("itinerary_generated_client", {
        city: formData.city,
        days: formData.days,
        pax: formData.pax,
        budget: formData.budget,
        vibe: formData.vibe,
      });
    } catch (err: any) {
      setError(err.message || "No pudimos generar tu itinerario por ahora.");
    } finally {
      setLoading(false);
    }
  };

  const handleSendEmail = async () => {
    if (!result) {
      return;
    }

    setSendingEmail(true);
    setError(null);

    try {
      const res = await fetch("/api/send-itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, itinerary: result }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "No fue posible enviar el itinerario.");
      }

      setEmailDialogOpen(false);
      setEmail("");
      await trackEvent("itinerary_email_requested", { emailDomain: email.split("@")[1] || "unknown" });
    } catch (err: any) {
      setError(err.message || "No fue posible enviar el itinerario.");
    } finally {
      setSendingEmail(false);
    }
  };

  const handleReserveItinerary = async () => {
    if (!result) {
      return;
    }

    const summary = [
      `Hola, quiero reservar un itinerario en ${formData.city}.`,
      `Dias: ${formData.days}`,
      `Personas: ${formData.pax}`,
      `Presupuesto: ${formData.budget}`,
      `Tipo de viaje: ${formData.vibe}`,
      `Resumen: ${result.summary}`,
      `Total estimado: $${result.estimatedTotal.toLocaleString("es-CO")} COP`,
    ].join("\n");

    await trackEvent("itinerary_whatsapp_clicked", {
      city: formData.city,
      days: formData.days,
      pax: formData.pax,
    });

    window.open(`https://wa.me/573022724920?text=${encodeURIComponent(summary)}`, "_blank");
  };

  const resetPlanner = () => {
    setResult(null);
    setError(null);
    setFormData(DEFAULT_FORM);
  };

  return (
    <>
      <div className="container py-10 min-h-screen">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-slate-900">
            Nos encargamos de tu diversion
          </h1>
          <p className="text-lg text-slate-600">
            Cuentanos sobre tu viaje ideal y nuestra Inteligencia Artificial disenara un itinerario a medida con planes reales y tips utiles en segundos.
          </p>
        </div>

        {error && (
          <div className="max-w-2xl mx-auto mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 flex items-start gap-3">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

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
                    <Label>Dias de viaje</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input
                        type="number"
                        min="1"
                        max="14"
                        className="pl-9"
                        value={formData.days}
                        onChange={(e) => setFormData({ ...formData, days: e.target.value })}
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
                        type="number"
                        min="1"
                        max="50"
                        className="pl-9"
                        value={formData.pax}
                        onChange={(e) => setFormData({ ...formData, pax: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Presupuesto</Label>
                    <div className="relative">
                      <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 z-10" />
                      <Select onValueChange={(v) => setFormData({ ...formData, budget: v })} defaultValue={formData.budget}>
                        <SelectTrigger className="pl-9">
                          <SelectValue placeholder="Selecciona" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Economico">Economico</SelectItem>
                          <SelectItem value="Medio">Medio</SelectItem>
                          <SelectItem value="Premium">Premium / Lujo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Que vibra buscas?</Label>
                  <Select onValueChange={(v) => setFormData({ ...formData, vibe: v })} defaultValue={formData.vibe}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona el estilo de viaje" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Relajado y Cultura">Relajado y Cultura (Historia, buena comida)</SelectItem>
                      <SelectItem value="Fiesta y Playa">Fiesta y Playa (Beach clubs, yates, rumba)</SelectItem>
                      <SelectItem value="Familiar">Familiar (Planes tranquilos, ninos, descanso)</SelectItem>
                      <SelectItem value="Aventura">Aventura (Deportes, islas remotas, caminatas)</SelectItem>
                      <SelectItem value="Romantico">Romantico (Parejas, cenas, atardeceres)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button type="submit" className="w-full h-14 text-lg rounded-xl mt-4 shrink-0 transition-all hover:-translate-y-1 hover:shadow-xl" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Creando magia...
                    </>
                  ) : (
                    "Generar mi itinerario"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {result && (
          <div className="max-w-4xl mx-auto mt-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 mb-8 text-center">
              <h2 className="text-2xl font-bold text-primary mb-2">Tu viaje esta listo</h2>
              <p className="text-slate-700">{result.summary}</p>
            </div>

            <div className="space-y-8">
              {result.itinerary.map((dayPlan) => (
                <div key={dayPlan.day} className="relative">
                  <div className="flex items-center gap-4 mb-4">
                    <span className="flex items-center justify-center bg-slate-900 text-white font-bold w-10 h-10 rounded-full">
                      {dayPlan.day}
                    </span>
                    <h3 className="text-xl font-bold">Dia {dayPlan.day}</h3>
                  </div>

                  <div className="ml-5 border-l-2 border-slate-200 pl-8 space-y-6 pb-6">
                    {dayPlan.blocks.map((block, idx) => (
                      <div key={`${dayPlan.day}-${idx}`} className="bg-white border rounded-2xl p-5 shadow-sm relative">
                        <div className="absolute w-4 h-4 rounded-full bg-primary -left-[41px] top-6 border-4 border-slate-50" />
                        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                          <div>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{block.time}</span>
                            <h4 className="text-lg font-bold text-slate-800 mt-1">{block.title}</h4>
                            <p className="text-sm text-slate-600 mt-2">{block.description}</p>
                            {typeof block.estimatedPrice === "number" && block.estimatedPrice > 0 && (
                              <p className="text-sm font-semibold text-slate-900 mt-3">
                                Estimado: ${block.estimatedPrice.toLocaleString("es-CO")} COP
                              </p>
                            )}
                          </div>
                          {block.isReservable && block.slug && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="shrink-0 bg-primary/5 text-primary border-primary/20 hover:bg-primary/10"
                              onClick={() => {
                                window.location.href = `/planes/${block.slug}`;
                              }}
                            >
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

            {result.tips && result.tips.length > 0 && (
              <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-3">Tips utiles</h3>
                <ul className="space-y-2 text-sm text-slate-600">
                  {result.tips.map((tip, index) => (
                    <li key={index}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-12 bg-slate-900 rounded-3xl p-8 text-white flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl">
              <div>
                <span className="text-slate-400 font-medium block">Total estimado reservas</span>
                <span className="text-4xl font-black">${result.estimatedTotal.toLocaleString("es-CO")} COP</span>
                <span className="block text-sm text-slate-400 mt-2">Calculado para {totalPax} persona(s)</span>
              </div>
              <div className="flex gap-4 w-full md:w-auto">
                <Button
                  type="button"
                  variant="outline"
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20 w-full md:w-auto h-12 px-6"
                  onClick={() => setEmailDialogOpen(true)}
                >
                  Recibir en correo
                </Button>
                <Button
                  type="button"
                  className="w-full md:w-auto !bg-[#25D366] hover:!bg-[#22bf5b] text-white h-12 px-6 font-bold shadow-lg shadow-green-900/20"
                  onClick={handleReserveItinerary}
                >
                  Reservar Itinerario
                </Button>
              </div>
            </div>

            <div className="mt-6 text-center">
              <Button type="button" variant="ghost" onClick={resetPlanner}>
                Crear otro itinerario
              </Button>
            </div>
          </div>
        )}
      </div>

      <Dialog open={emailDialogOpen} onOpenChange={setEmailDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Recibe tu itinerario por correo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="itinerary-email">Correo electronico</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  id="itinerary-email"
                  type="email"
                  className="pl-9"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                />
              </div>
            </div>
            <Button type="button" className="w-full" onClick={handleSendEmail} disabled={sendingEmail || !email}>
              {sendingEmail ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Enviando...
                </>
              ) : (
                "Enviar itinerario"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}