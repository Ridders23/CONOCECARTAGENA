import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const { email, itinerary } = await req.json();

    if (!email || !itinerary) {
      return NextResponse.json({ error: "Faltan datos" }, { status: 400 });
    }

    // HTML Email Template Assembly
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-w: 600px; margin: 0 auto; color: #333;">
        <div style="background-color: #0ea5e9; padding: 24px; text-align: center; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0;">Tu Itinerario en Cartagena</h1>
        </div>
        
        <div style="padding: 24px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
          <p style="font-size: 16px; line-height: 1.5;">${itinerary.summary}</p>
          
          <h2 style="color: #0f172a; margin-top: 24px;">Detalles del viaje</h2>
          
          ${itinerary.itinerary.map((dayPlan: any) => `
            <div style="margin-top: 24px;">
              <h3 style="color: #0ea5e9; border-bottom: 2px solid #e0f2fe; padding-bottom: 8px;">Día ${dayPlan.day}</h3>
              ${dayPlan.blocks.map((block: any) => `
                <div style="margin-left: 12px; margin-top: 12px; border-left: 3px solid #0ea5e9; padding-left: 12px;">
                  <strong style="color: #64748b; font-size: 12px; text-transform: uppercase;">${block.time}</strong>
                  <h4 style="margin: 4px 0 2px 0; color: #0f172a;">${block.title}</h4>
                  <p style="margin: 0; padding: 0; color: #475569; font-size: 14px;">${block.description}</p>
                </div>
              `).join('')}
            </div>
          `).join('')}

          <div style="margin-top: 32px; padding: 16px; background-color: #e0f2fe; border-radius: 8px; text-align: center;">
            <p style="margin: 0; color: #0369a1; font-weight: bold; font-size: 18px;">
              Total Estimado Reservas: $${itinerary.estimatedTotal.toLocaleString()} COP
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 32px;">
            <a href="${process.env.NEXT_PUBLIC_SITE_URL}/planificador-ia" style="background-color: #0ea5e9; color: white; padding: 12px 24px; text-decoration: none; border-radius: 24px; font-weight: bold; display: inline-block;">
              Reservar este Viaje
            </a>
          </div>
        </div>
        
        <p style="text-align: center; color: #94a3b8; font-size: 12px; margin-top: 24px;">
          © ${new Date().getFullYear()} Conoce Cartagena. Todos los derechos reservados.
        </p>
      </div>
    `;

    const data = await resend.emails.send({
      from: "Conoce Cartagena <reservas@conocecartagena.com>",
      to: [email],
      subject: "¡Tu itinerario mágico para Cartagena está listo! 🌴",
      html: htmlContent,
    });

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("Resend Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
