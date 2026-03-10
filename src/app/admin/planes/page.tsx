
"use client";

import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { sanitizePayload } from "@/lib/utils";
import { Download, Eye, EyeOff, FileSpreadsheet, Image as ImageIcon, Loader2, Pencil, Plus, Search, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

type PlanStatus = "active" | "inactive" | "sold_out";

type PlanRecord = {
  id: string;
  title: string;
  slug: string;
  price_per_pax: number;
  city_id: string | null;
  category_id: string | null;
  duration_hours: number | null;
  schedule_type: "fixed" | "flexible";
  short_description: string | null;
  includes: string[] | null;
  excludes: string[] | null;
  meeting_point: string | null;
  whatsapp_base_message: string | null;
  status: PlanStatus;
  is_featured: boolean | null;
  categories?: { name: string } | null;
  cities?: { name: string } | null;
};

type PlanImage = {
  id: string;
  url: string;
  alt_text: string | null;
  is_primary: boolean | null;
  sort_order: number | null;
};

type OptionItem = {
  id: string;
  name: string;
  slug?: string;
};

type PlanFormState = {
  title: string;
  slug: string;
  price_per_pax: number;
  city_id: string;
  category_id: string;
  duration_hours: number;
  schedule_type: "fixed" | "flexible";
  short_description: string;
  includes: string[];
  excludes: string[];
  meeting_point: string;
  whatsapp_base_message: string;
  status: PlanStatus;
  is_featured: boolean;
};

const EMPTY_FORM: PlanFormState = {
  title: "",
  slug: "",
  price_per_pax: 0,
  city_id: "",
  category_id: "",
  duration_hours: 8,
  schedule_type: "fixed",
  short_description: "",
  includes: [],
  excludes: [],
  meeting_point: "",
  whatsapp_base_message: "",
  status: "active",
  is_featured: false,
};

const CSV_COLUMNS = [
  "title",
  "slug",
  "price_per_pax",
  "city",
  "category",
  "duration_hours",
  "schedule_type",
  "short_description",
  "includes",
  "excludes",
  "meeting_point",
  "whatsapp_base_message",
  "status",
  "is_featured",
];

function parseCsvLine(line: string) {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const nextChar = line[index + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  result.push(current.trim());
  return result;
}

function parseCsv(content: string) {
  const lines = content
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error("El CSV debe incluir encabezados y al menos una fila.");
  }

  const headers = parseCsvLine(lines[0]).map((header) => header.trim());
  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    return headers.reduce<Record<string, string>>((accumulator, header, index) => {
      accumulator[header] = values[index] ?? "";
      return accumulator;
    }, {});
  });
}

function toSlug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function parseList(value: string) {
  return value
    .split(/[|;]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function mapPlanToForm(plan: PlanRecord): PlanFormState {
  return {
    title: plan.title || "",
    slug: plan.slug || "",
    price_per_pax: Number(plan.price_per_pax || 0),
    city_id: plan.city_id || "",
    category_id: plan.category_id || "",
    duration_hours: Number(plan.duration_hours || 8),
    schedule_type: plan.schedule_type || "fixed",
    short_description: plan.short_description || "",
    includes: Array.isArray(plan.includes) ? plan.includes : [],
    excludes: Array.isArray(plan.excludes) ? plan.excludes : [],
    meeting_point: plan.meeting_point || "",
    whatsapp_base_message: plan.whatsapp_base_message || "",
    status: plan.status || "active",
    is_featured: Boolean(plan.is_featured),
  };
}

export default function AdminPlanesPage() {
  const supabase = createClient();
  const [plans, setPlans] = useState<PlanRecord[]>([]);
  const [cities, setCities] = useState<OptionItem[]>([]);
  const [categories, setCategories] = useState<OptionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [activePlan, setActivePlan] = useState<PlanRecord | null>(null);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [savingPlan, setSavingPlan] = useState(false);
  const [importingCsv, setImportingCsv] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [planImages, setPlanImages] = useState<PlanImage[]>([]);
  const [formData, setFormData] = useState<PlanFormState>(EMPTY_FORM);

  const filteredPlans = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return plans;

    return plans.filter((plan) => {
      return [plan.title, plan.slug, plan.categories?.name, plan.cities?.name]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(term));
    });
  }, [plans, search]);

  const fetchData = useCallback(async () => {
    setLoading(true);

    const [{ data: citiesData }, { data: categoriesData }, { data: plansData, error }] = await Promise.all([
      supabase.from("cities").select("id, name, slug").order("name", { ascending: true }),
      supabase.from("categories").select("id, name, slug").order("name", { ascending: true }),
      supabase
        .from("plans")
        .select(`
          id,
          title,
          slug,
          price_per_pax,
          city_id,
          category_id,
          duration_hours,
          schedule_type,
          short_description,
          includes,
          excludes,
          meeting_point,
          whatsapp_base_message,
          status,
          is_featured,
          categories (name),
          cities (name)
        `)
        .order("created_at", { ascending: false }),
    ]);

    setCities((citiesData as OptionItem[]) || []);
    setCategories((categoriesData as OptionItem[]) || []);

    if (error) {
      toast.error("No se pudieron cargar los planes");
    } else {
      const normalizedPlans = ((plansData as any[]) || []).map((plan) => ({
        ...plan,
        categories: Array.isArray(plan.categories) ? plan.categories[0] || null : plan.categories,
        cities: Array.isArray(plan.cities) ? plan.cities[0] || null : plan.cities,
      }));
      setPlans(normalizedPlans as PlanRecord[]);
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const resetForm = () => {
    setEditingPlanId(null);
    setActivePlan(null);
    setFormData(EMPTY_FORM);
  };
  const openCreateDialog = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const openEditDialog = (plan: PlanRecord) => {
    setEditingPlanId(plan.id);
    setActivePlan(plan);
    setFormData(mapPlanToForm(plan));
    setIsFormOpen(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!formData.city_id || !formData.category_id) {
      toast.error("Debes seleccionar una ciudad y una categoría.");
      return;
    }

    setSavingPlan(true);
    const payload = sanitizePayload({
      ...formData,
      title: formData.title.trim(),
      slug: toSlug(formData.slug || formData.title),
    });

    const query = editingPlanId
      ? supabase.from("plans").update(payload).eq("id", editingPlanId)
      : supabase.from("plans").insert([payload]);

    const { error } = await query;
    setSavingPlan(false);

    if (error) {
      toast.error(`No se pudo guardar el plan: ${error.message}`);
      return;
    }

    toast.success(editingPlanId ? "Plan actualizado" : "Plan creado");
    setIsFormOpen(false);
    resetForm();
    fetchData();
  };

  const deletePlan = async (id: string) => {
    if (!confirm("¿Seguro que deseas eliminar este plan?")) return;

    const { error } = await supabase.from("plans").delete().eq("id", id);
    if (error) {
      toast.error(`Error al eliminar: ${error.message}`);
      return;
    }

    toast.success("Plan eliminado");
    fetchData();
  };

  const updateVisibility = async (plan: PlanRecord, visible: boolean) => {
    const nextStatus: PlanStatus = visible ? (plan.status === "sold_out" ? "sold_out" : "active") : "inactive";
    const { error } = await supabase.from("plans").update({ status: nextStatus }).eq("id", plan.id);

    if (error) {
      toast.error(`No se pudo actualizar la visibilidad: ${error.message}`);
      return;
    }

    toast.success(visible ? "Plan visible en catálogo" : "Plan oculto del catálogo");
    fetchData();
  };

  const fetchPlanImages = async (planId: string) => {
    const { data, error } = await supabase
      .from("plan_images")
      .select("id, url, alt_text, is_primary, sort_order")
      .eq("plan_id", planId)
      .order("sort_order", { ascending: true });

    if (error) {
      toast.error("No se pudieron cargar las imágenes del plan");
      return;
    }

    setPlanImages((data as PlanImage[]) || []);
  };

  const openImageManager = async (plan: PlanRecord) => {
    setActivePlan(plan);
    setIsImageModalOpen(true);
    fetchPlanImages(plan.id);
  };

  const handleFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    try {
      const files = event.target.files;
      if (!files || files.length === 0 || !activePlan) return;

      setUploadingImage(true);
      const existingCount = planImages.length;
      const uploads = Array.from(files);

      for (let index = 0; index < uploads.length; index += 1) {
        const file = uploads[index];
        const extension = file.name.split(".").pop();
        const fileName = `${Date.now()}-${index}.${extension}`;
        const filePath = `planes/${activePlan.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage.from("images").upload(filePath, file);
        if (uploadError) throw uploadError;

        const {
          data: { publicUrl },
        } = supabase.storage.from("images").getPublicUrl(filePath);

        const { error: insertError } = await supabase.from("plan_images").insert([
          {
            plan_id: activePlan.id,
            url: publicUrl,
            alt_text: activePlan.title,
            is_primary: existingCount === 0 && index === 0,
            sort_order: existingCount + index,
          },
        ]);

        if (insertError) throw insertError;
      }

      toast.success(`${uploads.length} imagen(es) subidas`);
      fetchPlanImages(activePlan.id);
      event.target.value = "";
    } catch (error: any) {
      toast.error(`Error subiendo imágenes: ${error.message}`);
    } finally {
      setUploadingImage(false);
    }
  };

  const deleteImage = async (image: PlanImage) => {
    if (!confirm("¿Eliminar esta imagen?")) return;
    if (!activePlan) return;

    try {
      await supabase.from("plan_images").delete().eq("id", image.id);
      const urlParts = image.url.split("/images/");
      if (urlParts.length > 1) {
        await supabase.storage.from("images").remove([urlParts[1]]);
      }
      toast.success("Imagen eliminada");
      fetchPlanImages(activePlan.id);
    } catch (error: any) {
      toast.error(`Error eliminando imagen: ${error.message}`);
    }
  };

  const setPrimaryImage = async (image: PlanImage) => {
    if (!activePlan) return;

    const resetCurrent = await supabase.from("plan_images").update({ is_primary: false }).eq("plan_id", activePlan.id);
    if (resetCurrent.error) {
      toast.error(`No se pudo actualizar la portada: ${resetCurrent.error.message}`);
      return;
    }

    const { error } = await supabase.from("plan_images").update({ is_primary: true }).eq("id", image.id);
    if (error) {
      toast.error(`No se pudo marcar como portada: ${error.message}`);
      return;
    }

    toast.success("Portada actualizada");
    fetchPlanImages(activePlan.id);
  };

  const handleCsvImport = async (event: ChangeEvent<HTMLInputElement>) => {
    try {
      const file = event.target.files?.[0];
      if (!file) return;

      setImportingCsv(true);
      const content = await file.text();
      const rows = parseCsv(content);

      const cityMap = new Map<string, string>();
      const categoryMap = new Map<string, string>();
      cities.forEach((city) => {
        cityMap.set(city.name.toLowerCase(), city.id);
        if (city.slug) cityMap.set(city.slug.toLowerCase(), city.id);
      });
      categories.forEach((category) => {
        categoryMap.set(category.name.toLowerCase(), category.id);
        if (category.slug) categoryMap.set(category.slug.toLowerCase(), category.id);
      });

      let imported = 0;
      for (const row of rows) {
        const title = row.title?.trim();
        const slug = toSlug(row.slug || title || "");
        if (!title || !slug) continue;

        const cityId = cityMap.get((row.city || "").trim().toLowerCase());
        const categoryId = categoryMap.get((row.category || "").trim().toLowerCase());

        if (!cityId || !categoryId) {
          throw new Error(`No se encontró ciudad o categoría para la fila con slug ${slug}.`);
        }

        const payload = sanitizePayload({
          title,
          slug,
          price_per_pax: Number(row.price_per_pax || 0),
          city_id: cityId,
          category_id: categoryId,
          duration_hours: Number(row.duration_hours || 0),
          schedule_type: row.schedule_type === "flexible" ? "flexible" : "fixed",
          short_description: row.short_description || "",
          includes: parseList(row.includes || ""),
          excludes: parseList(row.excludes || ""),
          meeting_point: row.meeting_point || "",
          whatsapp_base_message: row.whatsapp_base_message || "",
          status: row.status === "inactive" || row.status === "sold_out" ? row.status : "active",
          is_featured: ["1", "true", "si", "sí", "yes"].includes((row.is_featured || "").trim().toLowerCase()),
        });

        const { data: existing } = await supabase.from("plans").select("id").eq("slug", slug).maybeSingle();
        const query = existing?.id
          ? supabase.from("plans").update(payload).eq("id", existing.id)
          : supabase.from("plans").insert([payload]);

        const { error } = await query;
        if (error) {
          throw error;
        }
        imported += 1;
      }

      toast.success(`${imported} planes procesados desde el CSV`);
      setIsImportOpen(false);
      fetchData();
      event.target.value = "";
    } catch (error: any) {
      toast.error(error.message || "No se pudo importar el CSV");
    } finally {
      setImportingCsv(false);
    }
  };

  const downloadTemplate = () => {
    const example = [
      CSV_COLUMNS.join(","),
      'Pasadía Bora Bora,pasadia-bora-bora,270000,Cartagena,Islas y Playas,8,fixed,"Salida a isla con almuerzo incluido","Transporte|Almuerzo|Guía","Impuesto muelle|Bebidas","Muelle de la Bodeguita",,active,true',
    ].join("\n");

    const blob = new Blob([example], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "plantilla-planes.csv";
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Planes turísticos</h1>
          <p className="mt-1 text-slate-500">Edita, oculta, importa por CSV y carga imágenes en lote sin recrear planes.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <FileSpreadsheet className="mr-2 h-4 w-4" /> Importar CSV
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Importación masiva de planes</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 text-sm text-slate-600">
                <p>Usa un CSV con estas columnas en este orden: <span className="font-medium">{CSV_COLUMNS.join(", ")}</span>.</p>
                <p>Para listas usa <span className="font-medium">|</span> como separador en <span className="font-medium">includes</span> y <span className="font-medium">excludes</span>. Si el slug ya existe, el plan se actualiza; si no existe, se crea.</p>
                <div className="rounded-2xl border bg-slate-50 p-4">
                  <p className="font-semibold text-slate-900">Recomendación para imágenes masivas</p>
                  <p className="mt-1">La opción más estable es subir primero las imágenes por carpetas en Supabase Storage o una CDN, y luego referenciarlas por URL en una segunda importación. Para carga rápida dentro del panel, este módulo ya permite subir varias imágenes por plan al mismo tiempo.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" onClick={downloadTemplate}>
                    <Download className="mr-2 h-4 w-4" /> Descargar plantilla
                  </Button>
                  <Label className="inline-flex cursor-pointer items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">
                    <Upload className="mr-2 h-4 w-4" /> {importingCsv ? "Importando..." : "Seleccionar CSV"}
                    <input type="file" accept=".csv" className="hidden" onChange={handleCsvImport} disabled={importingCsv} />
                  </Label>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Button onClick={openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" /> Nuevo plan
          </Button>
        </div>
      </div>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPlanId ? "Editar plan" : "Nuevo plan"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Título</Label>
                <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} placeholder="Se genera si lo dejas vacío" />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Ciudad</Label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={formData.city_id} onChange={(e) => setFormData({ ...formData, city_id: e.target.value })} required>
                  <option value="">Selecciona una ciudad</option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>{city.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Categoría</Label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={formData.category_id} onChange={(e) => setFormData({ ...formData, category_id: e.target.value })} required>
                  <option value="">Selecciona una categoría</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Precio por pax</Label>
                <Input type="number" value={formData.price_per_pax} onChange={(e) => setFormData({ ...formData, price_per_pax: Number(e.target.value) })} required />
              </div>
              <div className="space-y-2">
                <Label>Duración (horas)</Label>
                <Input type="number" value={formData.duration_hours} onChange={(e) => setFormData({ ...formData, duration_hours: Number(e.target.value) })} required />
              </div>
              <div className="space-y-2">
                <Label>Tipo de horario</Label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={formData.schedule_type} onChange={(e) => setFormData({ ...formData, schedule_type: e.target.value as "fixed" | "flexible" })}>
                  <option value="fixed">Fijo</option>
                  <option value="flexible">Flexible</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Descripción corta</Label>
                <Textarea rows={4} value={formData.short_description} onChange={(e) => setFormData({ ...formData, short_description: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Punto de encuentro</Label>
                <Textarea rows={4} value={formData.meeting_point} onChange={(e) => setFormData({ ...formData, meeting_point: e.target.value })} />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Incluye</Label>
                <Textarea rows={3} value={formData.includes.join(", ")} onChange={(e) => setFormData({ ...formData, includes: e.target.value.split(",").map((item) => item.trim()).filter(Boolean) })} placeholder="Transporte, Almuerzo, Guía" />
              </div>
              <div className="space-y-2">
                <Label>No incluye</Label>
                <Textarea rows={3} value={formData.excludes.join(", ")} onChange={(e) => setFormData({ ...formData, excludes: e.target.value.split(",").map((item) => item.trim()).filter(Boolean) })} placeholder="Impuesto, bebidas, propinas" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Mensaje base de WhatsApp</Label>
              <Textarea rows={3} value={formData.whatsapp_base_message} onChange={(e) => setFormData({ ...formData, whatsapp_base_message: e.target.value })} />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="flex items-center gap-3 rounded-xl border p-3 text-sm text-slate-700">
                <input type="checkbox" checked={formData.status !== "inactive"} onChange={(e) => setFormData({ ...formData, status: e.target.checked ? "active" : "inactive" })} />
                Visible en el catálogo
              </label>
              <label className="flex items-center gap-3 rounded-xl border p-3 text-sm text-slate-700">
                <input type="checkbox" checked={formData.is_featured} onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })} />
                Destacar en inicio
              </label>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setIsFormOpen(false); resetForm(); }}>Cancelar</Button>
              <Button type="submit" disabled={savingPlan}>{savingPlan ? "Guardando..." : editingPlanId ? "Guardar cambios" : "Crear plan"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={isImageModalOpen} onOpenChange={setIsImageModalOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Imágenes del plan: {activePlan?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Label htmlFor="image-upload" className="flex h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-center hover:bg-slate-100">
              {uploadingImage ? (
                <>
                  <Loader2 className="mb-2 h-8 w-8 animate-spin text-primary" />
                  <p>Subiendo imágenes...</p>
                </>
              ) : (
                <>
                  <Upload className="mb-2 h-8 w-8 text-slate-400" />
                  <p className="font-medium text-slate-700">Haz clic para cargar varias imágenes</p>
                  <p className="text-xs text-slate-500">PNG, JPG o WEBP. Puedes seleccionar varias a la vez.</p>
                </>
              )}
              <Input id="image-upload" type="file" accept="image/*" multiple className="hidden" onChange={handleFileUpload} disabled={uploadingImage} />
            </Label>

            <div className="rounded-2xl border bg-slate-50 p-4 text-sm text-slate-600">
              Recomendación para cargue masivo: organiza las imágenes por carpeta y nombre de slug del plan. Si vas a cargar cientos, súbelas primero a Storage/CDN y luego relaciónalas por URL; para lotes pequeños y medianos, esta carga múltiple por plan funciona mejor desde el panel.
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {planImages.length === 0 ? (
                <div className="col-span-full py-8 text-center text-slate-500">
                  <ImageIcon className="mx-auto mb-3 h-10 w-10 text-slate-300" />
                  Este plan aún no tiene imágenes.
                </div>
              ) : planImages.map((image) => (
                <div key={image.id} className="rounded-xl border bg-white p-2 shadow-sm">
                  <img src={image.url} alt={image.alt_text || activePlan?.title || "Plan"} className="h-40 w-full rounded-lg object-cover" />
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    {image.is_primary ? <Badge>Portada</Badge> : <Badge variant="outline">Secundaria</Badge>}
                    <div className="flex gap-2">
                      {!image.is_primary && (
                        <Button type="button" variant="outline" size="sm" onClick={() => setPrimaryImage(image)}>Portada</Button>
                      )}
                      <Button type="button" variant="destructive" size="sm" onClick={() => deleteImage(image)}>Eliminar</Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b bg-slate-50 p-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por título, slug, ciudad o categoría" className="pl-9 bg-white" />
          </div>
          <p className="text-sm text-slate-500">{filteredPlans.length} plan(es)</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">Plan</th>
                <th className="px-6 py-4 font-medium">Categoría</th>
                <th className="px-6 py-4 font-medium">Precio</th>
                <th className="px-6 py-4 font-medium">Visible</th>
                <th className="px-6 py-4 font-medium">Estado</th>
                <th className="px-6 py-4 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-6 text-center text-slate-500">Cargando...</td></tr>
              ) : filteredPlans.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-6 text-center text-slate-500">No hay planes para mostrar.</td></tr>
              ) : filteredPlans.map((plan) => {
                const isVisible = plan.status !== "inactive";
                return (
                  <tr key={plan.id} className="border-b last:border-0 hover:bg-slate-50/60">
                    <td className="px-6 py-4 align-top">
                      <div className="font-medium text-slate-900">{plan.title}</div>
                      <div className="text-xs text-slate-500">/{plan.slug}</div>
                      <div className="mt-1 text-xs text-slate-500">{plan.cities?.name || "Sin ciudad"}</div>
                    </td>
                    <td className="px-6 py-4 align-top">
                      <Badge variant="outline">{plan.categories?.name || "Sin categoría"}</Badge>
                      {plan.is_featured ? <div className="mt-2"><Badge>Destacado</Badge></div> : null}
                    </td>
                    <td className="px-6 py-4 align-top">${Number(plan.price_per_pax || 0).toLocaleString("es-CO")}</td>
                    <td className="px-6 py-4 align-top">
                      <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                        <input type="checkbox" checked={isVisible} onChange={(e) => updateVisibility(plan, e.target.checked)} />
                        {isVisible ? "Visible" : "Oculto"}
                      </label>
                    </td>
                    <td className="px-6 py-4 align-top">
                      <Badge className={plan.status === "active" ? "bg-emerald-100 text-emerald-700" : plan.status === "inactive" ? "bg-slate-200 text-slate-700" : "bg-amber-100 text-amber-700"}>
                        {plan.status === "active" ? "Activo" : plan.status === "inactive" ? "Inactivo" : "Agotado"}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 align-top text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" title={isVisible ? "Ocultar plan" : "Mostrar plan"} onClick={() => updateVisibility(plan, !isVisible)}>
                          {isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                        <Button variant="ghost" size="icon" title="Editar plan" onClick={() => openEditDialog(plan)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" title="Gestionar imágenes" onClick={() => openImageManager(plan)}>
                          <ImageIcon className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="hover:text-rose-600" title="Eliminar plan" onClick={() => deletePlan(plan.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

