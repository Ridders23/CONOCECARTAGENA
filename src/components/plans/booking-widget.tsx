"use client";

import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarCheck, Users, Clock, Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface BookingWidgetProps {
  planTitle: string;
  pricePerPax: number;
  currency: string;
  whatsappNumber: string;
  baseMessage?: string;
}

export default function BookingWidget({
  planTitle,
  pricePerPax,
  currency,
  whatsappNumber,
  baseMessage
}: BookingWidgetProps) {
  const [date, setDate] = useState<Date>();
  const [pax, setPax] = useState<number>(2);
  const [time, setTime] = useState<string>("");

  const total = pricePerPax * pax;

  const handleWhatsAppRedirect = () => {
    if (!date) {
      alert("Por favor selecciona una fecha");
      return;
    }

    const formattedDate = format(date, "PPP", { locale: es });
    const timeslot = time ? ` a las ${time}` : "";
    
    // Default message template if not provided by the DB
    const template = baseMessage 
      || `Hola! Estoy interesado en reservar el plan "${planTitle}".
      
Detalles de mi interés:
- 📅 Fecha: ${formattedDate}${timeslot}
- 👥 Personas: ${pax}
- 💰 Total est. mostrado: $${total.toLocaleString()} ${currency}

¿Podrían confirmarme disponibilidad para proceder con la reserva?`;

    const encodedMessage = encodeURIComponent(template);
    // Remove all non-numeric characters from the phone number
    const cleanNumber = whatsappNumber.replace(/\D/g, "");
    
    // Trigger Analytics Event here (e.g. PostHog) before redirecting
    // posthog.capture('clicked_whatsapp_reservation', { plan: planTitle, pax, total })
    
    window.open(`https://wa.me/${cleanNumber}?text=${encodedMessage}`, "_blank");
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xl border sticky top-24 border-slate-100 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-16 translate-x-16" />
      
      <div className="mb-6">
        <span className="text-sm font-medium text-slate-500">Precio por persona</span>
        <div className="flex items-end gap-1 mt-1">
          <span className="text-3xl font-extrabold text-slate-900">${pricePerPax.toLocaleString()}</span>
          <span className="text-lg font-medium text-slate-500 mb-1">{currency}</span>
        </div>
      </div>

      <div className="space-y-4 relative z-10">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Elige tu fecha</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal rounded-xl h-12",
                  !date && "text-muted-foreground"
                )}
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
                disabled={(date) => date < new Date() || date < new Date("1900-01-01")}
                className="rounded-2xl"
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Número de personas</label>
          <div className="flex items-center gap-4 bg-slate-50 p-2 rounded-xl border">
            <Users className="h-5 w-5 text-slate-400 ml-2" />
            <div className="flex gap-2 items-center ml-auto">
              <Button 
                variant="outline" 
                size="icon" 
                className="h-8 w-8 rounded-full" 
                onClick={() => setPax(Math.max(1, pax - 1))}
              >
                -
              </Button>
              <span className="w-8 text-center font-semibold text-lg">{pax}</span>
              <Button 
                variant="outline" 
                size="icon" 
                className="h-8 w-8 rounded-full"
                onClick={() => setPax(pax + 1)}
              >
                +
              </Button>
            </div>
          </div>
        </div>

        <div className="pt-4 mt-4 border-t border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <span className="font-semibold text-slate-700">Total estimado</span>
            <span className="font-bold text-2xl text-slate-900">${total.toLocaleString()}</span>
          </div>
          
          <Button 
            className="w-full text-lg h-14 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all flex gap-2 font-bold !bg-[#25D366] hover:!bg-[#22bf5b] !text-white"
            onClick={handleWhatsAppRedirect}
          >
            <Send className="h-5 w-5" /> Reservar por WhatsApp
          </Button>
          <p className="text-xs text-center text-slate-500 font-medium mt-3">
            El pago se coordinará directamente con nuestro asesor. No se realizan cobros automáticos.
          </p>
        </div>
      </div>
    </div>
  );
}
