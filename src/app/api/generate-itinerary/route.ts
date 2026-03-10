import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIp } from "@/lib/server-utils";

type PlannerPayload = {
  city?: string;
  days?: string | number;
  pax?: string | number;
  budget?: string;
  vibe?: string;
};

type ReservablePlan = {
  id: string;
  title: string;
  slug: string;
  price_per_pax: number;
  duration_hours: number | null;
  short_description: string | null;
  category: string;
  city: string;
};

function normalizePayload(body: PlannerPayload) {
  return {
    city: body.city?.trim() || "Cartagena",
    days: Number(body.days || 0),
    pax: Number(body.pax || 0),
    budget: body.budget?.trim() || "Medio",
    vibe: body.vibe?.trim() || "Relajado y Cultura",
  };
}

function buildFallbackItinerary(input: ReturnType<typeof normalizePayload>, plans: ReservablePlan[]) {
  const selectedPlans = plans.slice(0, Math.max(1, Math.min(input.days, 3)));
  const itinerary = Array.from({ length: input.days }, (_, index) => {
    const plan = selectedPlans[index % Math.max(selectedPlans.length, 1)];

    return {
      day: index + 1,
      blocks: [
        {
          time: "Manana",
          title: plan?.title || "Recorrido por la ciudad amurallada",
          description: plan?.short_description || "Una recomendacion equilibrada para iniciar el dia.",
          estimatedPrice: plan ? plan.price_per_pax * input.pax : 0,
          isReservable: Boolean(plan),
          slug: plan?.slug || null,
          source: plan ? "plan" : "tip",
        },
        {
          time: "Tarde",
          title: "Tiempo libre recomendado",
          description: "Espacio sugerido para almorzar, descansar o explorar el sector cercano.",
          estimatedPrice: 0,
          isReservable: false,
          slug: null,
          source: "tip",
        },
        {
          time: "Noche",
          title: "Cena y paseo sugerido",
          description: "Cierra el dia con gastronomia local y una caminata por zonas turisticas.",
          estimatedPrice: 0,
          isReservable: false,
          slug: null,
          source: "tip",
        },
      ],
    };
  });

  const estimatedTotal = itinerary.reduce((sum, day) => {
    return sum + day.blocks.reduce((blockSum, block) => blockSum + Number(block.estimatedPrice || 0), 0);
  }, 0);

  return {
    itinerary,
    estimatedTotal,
    summary: `Preparamos una propuesta de ${input.days} dias para ${input.pax} persona(s), combinando experiencias reales y recomendaciones utiles en ${input.city}.`,
    tips: [
      "Reserva con anticipacion los planes mas demandados.",
      "Lleva hidratacion, protector solar y efectivo para gastos menores.",
    ],
  };
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rateLimit = checkRateLimit(`generate-itinerary:${ip}`, 5, 10 * 60_000);

  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Has alcanzado el limite temporal de solicitudes" }, { status: 429 });
  }

  try {
    const input = normalizePayload((await req.json()) as PlannerPayload);

    if (!input.city || input.days < 1 || input.days > 14 || input.pax < 1 || input.pax > 50 || !input.budget || !input.vibe) {
      return NextResponse.json({ error: "Parametros invalidos" }, { status: 400 });
    }

    const adminClient = createAdminClient();
    let availablePlans: ReservablePlan[] = [];

    if (adminClient) {
      const { data: plansData, error: plansError } = await adminClient
        .from("plans")
        .select(`
          id,
          title,
          slug,
          price_per_pax,
          duration_hours,
          short_description,
          status,
          categories (name),
          cities (name)
        `)
        .eq("status", "active")
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(20);

      if (plansError) {
        console.error("Plans query error:", plansError);
      } else {
        const requestedCity = input.city.toLowerCase();
        availablePlans = (plansData || [])
          .map((plan: any) => ({
            id: plan.id,
            title: plan.title,
            slug: plan.slug,
            price_per_pax: Number(plan.price_per_pax || 0),
            duration_hours: plan.duration_hours,
            short_description: plan.short_description,
            category: plan.categories?.name || "General",
            city: plan.cities?.name || "Cartagena",
          }))
          .filter((plan) => plan.city.toLowerCase().includes(requestedCity));
      }
    }

    const fallback = buildFallbackItinerary(input, availablePlans);

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ success: true, data: fallback, meta: { source: "fallback" } });
    }

    const systemPrompt = [
      `Eres un asesor turistico experto en ${input.city}.`,
      "Debes proponer un itinerario realista, claro y comercial.",
      "Solo puedes marcar como reservables los planes incluidos en AVAILABLE_PLANS.",
      "Si recomiendas algo que no existe en AVAILABLE_PLANS, debe ir con isReservable=false y source='tip'.",
      "Responde exclusivamente JSON valido con la forma:",
      '{"itinerary":[{"day":1,"blocks":[{"time":"Manana","title":"","description":"","estimatedPrice":0,"isReservable":true,"slug":"slug-opcional","source":"plan"}]}],"estimatedTotal":0,"summary":"","tips":["",""]}',
    ].join("\n");

    const userPrompt = JSON.stringify({
      traveler_request: input,
      available_plans: availablePlans,
    });

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.5,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      console.error("OpenAI error status:", response.status);
      return NextResponse.json({ success: true, data: fallback, meta: { source: "fallback" } });
    }

    const data = await response.json();
    const parsed = JSON.parse(data.choices?.[0]?.message?.content || "{}");
    const result = {
      itinerary: Array.isArray(parsed.itinerary) ? parsed.itinerary : fallback.itinerary,
      estimatedTotal: Number(parsed.estimatedTotal || fallback.estimatedTotal),
      summary: parsed.summary || fallback.summary,
      tips: Array.isArray(parsed.tips) ? parsed.tips : fallback.tips,
    };

    if (adminClient) {
      const { data: requestInsert } = await adminClient
        .from("itinerary_requests")
        .insert([
          {
            pax_count: input.pax,
            budget_range: input.budget,
            trip_type: input.vibe,
            travel_dates: { days: input.days, city: input.city },
            status: "generated",
          },
        ])
        .select("id")
        .single();

      if (requestInsert?.id) {
        const items = result.itinerary.flatMap((dayPlan: any) =>
          (dayPlan.blocks || []).map((block: any) => ({
            request_id: requestInsert.id,
            day_number: Number(dayPlan.day || 1),
            block_time: block.time || "Actividad",
            recommendation_text: block.title || block.description || "Recomendacion",
            estimated_price: Number(block.estimatedPrice || 0),
          }))
        );

        if (items.length > 0) {
          await adminClient.from("itinerary_items").insert(items);
        }
      }

      await adminClient.from("analytics_events").insert([
        {
          event_name: "itinerary_generated",
          metadata: {
            city: input.city,
            days: input.days,
            pax: input.pax,
            budget: input.budget,
            vibe: input.vibe,
            source: "api",
          },
        },
      ]);
    }

    return NextResponse.json({ success: true, data: result, meta: { source: "openai" } });
  } catch (error: any) {
    console.error("AI Itinerary Error:", error);
    return NextResponse.json({ error: "No se pudo generar el itinerario." }, { status: 500 });
  }
}