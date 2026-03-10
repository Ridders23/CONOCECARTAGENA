import { createClient } from "@/lib/supabase/server";

export type SiteSettings = {
  name: string;
  primaryColorHex: string;
  whatsappNumberGlobal: string;
  heroHeading: string;
  heroSubheading: string;
  featureCityName: string;
  logoMain: string;
  heroBanner: string;
};

export type HomePlan = {
  id: string;
  title: string;
  slug: string;
  price: number;
  duration: string;
  category: string;
  city: string;
  imageUrl: string;
  description: string;
  tags: string[];
};

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export type Testimonial = {
  id: string;
  authorName: string;
  content: string;
  rating: number;
};

const DEFAULT_SETTINGS: SiteSettings = {
  name: "Conoce Cartagena",
  primaryColorHex: "#0ea5e9",
  whatsappNumberGlobal: "+573022724920",
  heroHeading: "Descubre la magia de Cartagena",
  heroSubheading: "Los mejores planes y experiencias en la ciudad heroica, disenados a tu medida.",
  featureCityName: "Cartagena",
  logoMain: "",
  heroBanner:
    "https://images.unsplash.com/photo-1583345246755-14f0e470b13d?q=80&w=2669&auto=format&fit=crop",
};

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = createClient();

  const { data } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .single();

  let featureCityName = DEFAULT_SETTINGS.featureCityName;

  if (data?.feature_city_id) {
    const { data: city } = await supabase
      .from("cities")
      .select("name")
      .eq("id", data.feature_city_id)
      .single();

    if (city?.name) {
      featureCityName = city.name;
    }
  }

  return {
    name: data?.name || DEFAULT_SETTINGS.name,
    primaryColorHex: data?.primary_color_hex || DEFAULT_SETTINGS.primaryColorHex,
    whatsappNumberGlobal: data?.whatsapp_number_global || DEFAULT_SETTINGS.whatsappNumberGlobal,
    heroHeading: data?.hero_heading || DEFAULT_SETTINGS.heroHeading,
    heroSubheading: data?.hero_subheading || DEFAULT_SETTINGS.heroSubheading,
    featureCityName,
    logoMain: data?.logo_main || DEFAULT_SETTINGS.logoMain,
    heroBanner: data?.hero_banner || DEFAULT_SETTINGS.heroBanner,
  };
}

export async function getFeaturedPlans(limit = 3): Promise<HomePlan[]> {
  const supabase = createClient();

  const { data } = await supabase
    .from("plans")
    .select(`
      id,
      title,
      slug,
      price_per_pax,
      duration_hours,
      short_description,
      schedule_type,
      categories (name),
      cities (name),
      plan_images (url, is_primary)
    `)
    .eq("status", "active")
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  return (data || []).map((plan: any) => {
    const primaryImage = plan.plan_images?.find((image: any) => image.is_primary) || plan.plan_images?.[0];
    const category = Array.isArray(plan.categories) ? plan.categories[0] : plan.categories;
    const city = Array.isArray(plan.cities) ? plan.cities[0] : plan.cities;

    return {
      id: plan.id,
      title: plan.title,
      slug: plan.slug,
      price: Number(plan.price_per_pax || 0),
      duration: `${plan.duration_hours || 0} Horas`,
      category: category?.name || "General",
      city: city?.name || DEFAULT_SETTINGS.featureCityName,
      imageUrl:
        primaryImage?.url ||
        "https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?q=80&w=2664&auto=format&fit=crop",
      description: plan.short_description || "Experiencia recomendada para disfrutar la ciudad.",
      tags: plan.schedule_type === "flexible" ? ["Horario flexible"] : [],
    };
  });
}

export async function getFaqItems(limit = 4): Promise<FaqItem[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from("faq_items")
    .select("id, question, answer")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .limit(limit);

  return (data || []).map((item: any) => ({
    id: item.id,
    question: item.question,
    answer: item.answer,
  }));
}

export async function getTestimonials(limit = 3): Promise<Testimonial[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from("testimonials")
    .select("id, author_name, content, rating")
    .eq("is_active", true)
    .order("id", { ascending: false })
    .limit(limit);

  return (data || []).map((item: any) => ({
    id: item.id,
    authorName: item.author_name,
    content: item.content,
    rating: Number(item.rating || 5),
  }));
}
