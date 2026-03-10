import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildSiteUrl, checkRateLimit, escapeHtml, getClientIp, isValidEmail } from "@/lib/server-utils";
import { Resend } from "resend";

type ItineraryBlock = {
  time?: string;
  title?: string;
  description?: string;
};

type ItineraryDay = {
  day?: number;
  blocks?: ItineraryBlock[];
};

type ItineraryPayload = {
  summary?: string;
  estimatedTotal?: number;
  itinerary?: ItineraryDay[];
};

function sanitizeItinerary(itinerary: ItineraryPayload) {
  return {
    summary: escapeHtml(itinerary.summary?.trim() || "Tu itinerario personalizado esta listo."),
    estimatedTotal: Number(itinerary.estimatedTotal || 0),
    itinerary: Array.isArray(itinerary.itinerary)
      ? itinerary.itinerary.map((day, index) => ({
          day: Number(day.day || index + 1),
          blocks: Array.isArray(day.blocks)
            ? day.blocks.map((block) => ({
                time: escapeHtml(block.time?.trim() || "Actividad"),
                title: escapeHtml(block.title?.trim() || "Experiencia sugerida"),
                description: escapeHtml(block.description?.trim() || "Sin descripcion adicional."),
              }))
            : [],
        }))
      : [],
  };
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rateLimit = checkRateLimit(`send-itinerary:${ip}`, 5, 10 * 60_000);

  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Has alcanzado el limite temporal de envios" }, { status: 429 });
  }

  try {
    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json({ error: "El servicio de correo no esta configurado" }, { status: 503 });
    }

    const { email, itinerary } = await req.json();

    if (!email || !itinerary || !isValidEmail(email)) {
      return NextResponse.json({ error: "Datos invalidos" }, { status: 400 });
    }

    const safeItinerary = sanitizeItinerary(itinerary);
    const resend = new Resend(process.env.RESEND_API_KEY);

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
        <div style="background-color: #0ea5e9; padding: 24px; text-align: center; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0;">Tu itinerario en Cartagena</h1>
        </div>

        <div style="padding: 24px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
          <p style="font-size: 16px; line-height: 1.5;">${safeItinerary.summary}</p>

          <h2 style="color: #0f172a; margin-top: 24px;">Detalles del viaje</h2>

          ${safeItinerary.itinerary
            .map(
              (dayPlan) => `
                <div style="margin-top: 24px;">
                  <h3 style="color: #0ea5e9; border-bottom: 2px solid #e0f2fe; padding-bottom: 8px;">Dia ${dayPlan.day}</h3>
                  ${dayPlan.blocks
                    .map(
                      (block) => `
                        <div style="margin-left: 12px; margin-top: 12px; border-left: 3px solid #0ea5e9; padding-left: 12px;">
                          <strong style="color: #64748b; font-size: 12px; text-transform: uppercase;">${block.time}</strong>
                          <h4 style="margin: 4px 0 2px 0; color: #0f172a;">${block.title}</h4>
                          <p style="margin: 0; padding: 0; color: #475569; font-size: 14px;">${block.description}</p>
                        </div>
                      `
                    )
                    .join("")}
                </div>
              `
            )
            .join("")}

          <div style="margin-top: 32px; padding: 16px; background-color: #e0f2fe; border-radius: 8px; text-align: center;">
            <p style="margin: 0; color: #0369a1; font-weight: bold; font-size: 18px;">
              Total estimado: $${safeItinerary.estimatedTotal.toLocaleString("es-CO")} COP
            </p>
          </div>

          <div style="text-align: center; margin-top: 32px;">
            <a href="${buildSiteUrl("/planificador-ia")}" style="background-color: #0ea5e9; color: white; padding: 12px 24px; text-decoration: none; border-radius: 24px; font-weight: bold; display: inline-block;">
              Terminar reserva por WhatsApp
            </a>
          </div>
        </div>

        <p style="text-align: center; color: #94a3b8; font-size: 12px; margin-top: 24px;">
          &copy; ${new Date().getFullYear()} Conoce Cartagena. Todos los derechos reservados.
        </p>
      </div>
    `;

    const data = await resend.emails.send({
      from: "Conoce Cartagena <reservas@conocecartagena.com>",
      to: [email],
      subject: "Tu itinerario para Cartagena ya esta listo",
      html: htmlContent,
    });

    const adminClient = createAdminClient();
    if (adminClient) {
      await adminClient.from("analytics_events").insert([
        {
          event_name: "itinerary_emailed",
          metadata: { email },
        },
      ]);
    }

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("Resend Error:", error);
    return NextResponse.json({ error: error.message || "No se pudo enviar el itinerario" }, { status: 500 });
  }
}