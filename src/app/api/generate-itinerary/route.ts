import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { city, days, pax, budget, vibe } = body;

    // Validate request
    if (!city || !days || !pax || !budget || !vibe) {
      return NextResponse.json(
        { error: "Faltan parámetros requeridos" },
        { status: 400 }
      );
    }

    // In a real scenario, we would query the database for plans here
    // const { data: plans } = await supabase.from('plans').select('*');
    // Then pass this JSON text into the system prompt for GPT-4o context

    const systemPrompt = `
Eres un asesor turístico experto en ${city}. Tu objetivo es diseñar un itinerario de ${days} días para ${pax} personas con un presupuesto ${budget} y una vibra ${vibe}.
Debes estructurar el itinerario en bloques (mañana, tarde, noche) y retornar la respuesta EXCLUSIVAMENTE en formato JSON válido.
No devuelvas markdown, ni explicaciones extra. SOLO el JSON.
Formato esperado:
{
  "itinerary": [
    {
      "day": 1,
      "blocks": [
        { "time": "Mañana", "title": "Actividad", "description": "Breve justificación", "estimatedPrice": 0, "isReservable": true, "slug": "slug-del-plan-si-aplica" }
      ]
    }
  ],
  "estimatedTotal": 0,
  "summary": "Resumen amigable del viaje"
}
    `;

    // Make the actual call to OpenAI API
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [{ role: "system", content: systemPrompt }],
        temperature: 0.7,
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to generate itinerary with OpenAI");
    }

    const data = await response.json();
    const result = JSON.parse(data.choices[0].message.content);

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    console.error("AI Itinerary Error:", error);
    return NextResponse.json(
      { error: "No se pudo generar el itinerario." },
      { status: 500 }
    );
  }
}
