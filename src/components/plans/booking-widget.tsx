"use client";

import { useEffect, useMemo, useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, startOfDay } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarCheck, Users, Send, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface BookingWidgetProps {
  planId: string;
  planSlug: string;
  planTitle: string;
  cityName: string;
  pricePerPax: number;
  currency: string;
  whatsappNumber: string;
  baseMessage?: string;
  scheduleType?: "fixed" | "flexible";
  schedules?: Array<{ time: string; description?: string | null }>;
}

async function trackEvent(eventName: string, payload: Record<string, unknown>) {
  try {
    await fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventName, metadata: payload, planId: payload.planId }),
    });
  } catch {
    // Silent analytics failure for MVP.
  }
}

export default function BookingWidget({
  planId,
  planSlug,
  planTitle,
  cityName,
  pricePerPax,
  currency,
  whatsappNumber,
  baseMessage,
  scheduleType = "flexible",
  schedules = [],
}: BookingWidgetProps) {
  const [date, setDate] = useState<Date>();
  const [pax, setPax] = useState<number>(2);
  const [time, setTime] = useState<string>(scheduleType === "fixed" && schedules[0] ? schedules[0].time : "");

  const total = useMemo(() => pricePerPax * pax, [pricePerPax, pax]);

  useEffect(() => {
    trackEvent("plan_viewed", { planId, planSlug, cityName });
  }, [planId, planSlug, cityName]);

  const handleWhatsAppRedirect = async () => {
    if (!date) {
      alert("Por favor selecciona una fecha");
      return;
    }

    if (scheduleType === "fixed" && schedules.length > 0 && !time) {
      alert("Selecciona un horario para continuar");
      return;
    }

    const formattedDate = format(date, "PPP", { locale: es });
    const timeslot = time ? `\nHorario: ${time}` : "\nHorario: Flexible";

    const template =
      baseMessage ||
      `Hola, quiero reservar el plan "${planTitle}" en ${cityName}.\n\nFecha: ${formattedDate}${timeslot}\nPersonas: ${pax}\nTotal estimado: $${total.toLocaleString("es-CO")} ${currency}\n\nQuedo atento a disponibilidad y pasos para confirmar.`;

    const encodedMessage = encodeURIComponent(template);
    const cleanNumber = whatsappNumber.replace(/\D/g, "");

    await trackEvent("whatsapp_clicked", {
      planId,
      planSlug,
      cityName,
      pax,
      date: formattedDate,
      time: time || "flexible",
      total,
    });

    window.open(`https://wa.me/${cleanNumber}?text=${encodedMessage}`, "_blank");
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xl border sticky top-24 border-slate-100 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-16 translate-x-16" />

      <div className="mb-6">
        <span className="text-sm font-medium text-slate-500">Precio por persona</span>
        <div className="flex items-end gap-1 mt-1">
          <span className="text-3xl font-extrabold text-slate-900">${pricePerPax.toLocaleString("es-CO")}</span>
          <span className="text-lg font-medium text-slate-500 mb-1">{currency}</span>
        </div>
      </div>

      <div className="space-y-4 relative z-10">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Elige tu fecha</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className={cn("w-full justify-start text-left font-normal rounded-xl h-12", !date && "text-muted-foreground")}
              >
                <CalendarCheck className="mr-2 h-5 w-5 opacity-70" />
                {date ? format(date, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 rounded-2xl" align="start">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                initialFocus
                disabled={(value) => startOfDay(value) < startOfDay(new Date())}
                className="rounded-2xl"
              />
            </PopoverContent>
          </Popover>
        </div>

        {scheduleType === "fixed" && schedules.length > 0 && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Horario</label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 z-10" />
              <Select value={time} onValueChange={setTime}>
                <SelectTrigger className="pl-9 rounded-xl h-12">
                  <SelectValue placeholder="Selecciona un horario" />
                </SelectTrigger>
                <SelectContent>
                  {schedules.map((schedule) => (
                    <SelectItem key={schedule.time} value={schedule.time}>
                      {schedule.time}
                      {schedule.description ? ` - ${schedule.description}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Numero de personas</label>
          <div className="flex items-center gap-4 bg-slate-50 p-2 rounded-xl border">
            <Users className="h-5 w-5 text-slate-400 ml-2" />
            <div className="flex gap-2 items-center ml-auto">
              <Button type="button" variant="outline" size="icon" className="h-8 w-8 rounded-full" onClick={() => setPax(Math.max(1, pax - 1))}>
                -
              </Button>
              <span className="w-8 text-center font-semibold text-lg">{pax}</span>
              <Button type="button" variant="outline" size="icon" className="h-8 w-8 rounded-full" onClick={() => setPax(pax + 1)}>
                +
              </Button>
            </div>
          </div>
        </div>

        <div className="pt-4 mt-4 border-t border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <span className="font-semibold text-slate-700">Total estimado</span>
            <span className="font-bold text-2xl text-slate-900">${total.toLocaleString("es-CO")}</span>
          </div>

          <Button
            type="button"
            className="w-full text-lg h-14 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all flex gap-2 font-bold !bg-[#25D366] hover:!bg-[#22bf5b] !text-white"
            onClick={handleWhatsAppRedirect}
          >
            <Send className="h-5 w-5" /> Reservar por WhatsApp
          </Button>
          <p className="text-xs text-center text-slate-500 font-medium mt-3">
            El pago se coordinara directamente con nuestro asesor. No se realizan cobros automaticos.
          </p>
        </div>
      </div>
    </div>
  );
}