"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sanitizePayload } from "@/lib/utils";
import { toast } from "sonner";

type SettingsForm = {
  name: string;
  primary_color_hex: string;
  whatsapp_number_global: string;
  hero_heading: string;
  hero_subheading: string;
  logo_main: string;
  hero_banner: string;
};

const DEFAULT_SETTINGS: SettingsForm = {
  name: "Conoce Cartagena",
  primary_color_hex: "#0ea5e9",
  whatsapp_number_global: "+573022724920",
  hero_heading: "Descubre la magia de Cartagena",
  hero_subheading: "Los mejores planes y experiencias en la ciudad heroica, disenados a tu medida.",
  logo_main: "",
  hero_banner: "",
};

export default function AdminAjustesPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [formData, setFormData] = useState<SettingsForm>(DEFAULT_SETTINGS);

  const loadSettings = useCallback(async () => {
    setLoading(true);

    const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).single();

    if (error) {
      toast.error(`No se pudieron cargar los ajustes: ${error.message}`);
      setLoading(false);
      return;
    }

    if (data) {
      setFormData({
        name: data.name || DEFAULT_SETTINGS.name,
        primary_color_hex: data.primary_color_hex || DEFAULT_SETTINGS.primary_color_hex,
        whatsapp_number_global: data.whatsapp_number_global || DEFAULT_SETTINGS.whatsapp_number_global,
        hero_heading: data.hero_heading || DEFAULT_SETTINGS.hero_heading,
        hero_subheading: data.hero_subheading || DEFAULT_SETTINGS.hero_subheading,
        logo_main: data.logo_main || DEFAULT_SETTINGS.logo_main,
        hero_banner: data.hero_banner || DEFAULT_SETTINGS.hero_banner,
      });
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const updateField = (field: keyof SettingsForm, value: string) => {
    setFormData((current) => ({ ...current, [field]: value }));
  };

  const uploadAsset = async (file: File, assetType: "logo" | "banner") => {
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const baseName = file.name.replace(/\.[^.]+$/, "");
    const safeName = baseName.replace(/[^a-zA-Z0-9-]/g, "-").toLowerCase();
    const path = `branding/${assetType}-${Date.now()}-${safeName}.${extension}`;

    const { error: uploadError } = await supabase.storage.from("images").upload(path, file, {
      cacheControl: "3600",
      upsert: true,
    });

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage.from("images").getPublicUrl(path);
    return data.publicUrl;
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, assetType: "logo" | "banner") => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const setUploading = assetType === "logo" ? setUploadingLogo : setUploadingBanner;
    const field = assetType === "logo" ? "logo_main" : "hero_banner";

    setUploading(true);

    try {
      const publicUrl = await uploadAsset(file, assetType);
      updateField(field, publicUrl);
      toast.success(assetType === "logo" ? "Logo cargado correctamente" : "Banner cargado correctamente");
    } catch (error: any) {
      toast.error(`No se pudo cargar el archivo: ${error.message || "Error desconocido"}`);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = sanitizePayload({ id: 1, ...formData });
    const { error } = await supabase.from("site_settings").upsert([payload]);

    if (error) {
      toast.error(`No se pudieron guardar los ajustes: ${error.message}`);
    } else {
      toast.success("Ajustes guardados correctamente");
    }

    setSaving(false);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Branding y ajustes</h1>
        <p className="mt-1 text-slate-500">Ahora puedes administrar el logo del home y la imagen banner principal desde este panel.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configuracion principal</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-slate-500">Cargando ajustes...</p>
          ) : (
            <form onSubmit={saveSettings} className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Nombre comercial</Label>
                  <Input value={formData.name} onChange={(e) => updateField("name", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Color principal</Label>
                  <div className="flex gap-3">
                    <Input type="color" value={formData.primary_color_hex} onChange={(e) => updateField("primary_color_hex", e.target.value)} className="h-11 w-16 p-1" />
                    <Input value={formData.primary_color_hex} onChange={(e) => updateField("primary_color_hex", e.target.value)} />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>WhatsApp global</Label>
                <Input value={formData.whatsapp_number_global} onChange={(e) => updateField("whatsapp_number_global", e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label>Titulo del hero</Label>
                <Input value={formData.hero_heading} onChange={(e) => updateField("hero_heading", e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label>Subtitulo del hero</Label>
                <Input value={formData.hero_subheading} onChange={(e) => updateField("hero_subheading", e.target.value)} />
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-3 rounded-2xl border bg-slate-50 p-4">
                  <div className="space-y-1">
                    <Label>Logo principal</Label>
                    <p className="text-sm text-slate-500">Se muestra en el encabezado del home. Usa PNG o SVG con fondo transparente si es posible.</p>
                  </div>
                  <Input value={formData.logo_main} onChange={(e) => updateField("logo_main", e.target.value)} placeholder="https://..." />
                  <Input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, "logo")} disabled={uploadingLogo} />
                  <div className="flex min-h-32 items-center justify-center rounded-2xl border border-dashed bg-white p-4">
                    {formData.logo_main ? (
                      <img src={formData.logo_main} alt="Vista previa del logo" className="max-h-20 w-auto object-contain" />
                    ) : (
                      <p className="text-sm text-slate-400">Aun no hay logo cargado.</p>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">{uploadingLogo ? "Subiendo logo..." : "Tambien puedes pegar una URL si ya lo tienes alojado."}</p>
                </div>

                <div className="space-y-3 rounded-2xl border bg-slate-50 p-4">
                  <div className="space-y-1">
                    <Label>Banner del home</Label>
                    <p className="text-sm text-slate-500">Esta imagen se usa como fondo principal del hero en la pagina de inicio.</p>
                  </div>
                  <Input value={formData.hero_banner} onChange={(e) => updateField("hero_banner", e.target.value)} placeholder="https://..." />
                  <Input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, "banner")} disabled={uploadingBanner} />
                  <div className="overflow-hidden rounded-2xl border bg-white">
                    {formData.hero_banner ? (
                      <img src={formData.hero_banner} alt="Vista previa del banner" className="h-40 w-full object-cover" />
                    ) : (
                      <div className="flex h-40 items-center justify-center text-sm text-slate-400">Aun no hay banner cargado.</div>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">{uploadingBanner ? "Subiendo banner..." : "Recomendado: imagen horizontal, minima de 1600px de ancho."}</p>
                </div>
              </div>

              <div className="rounded-2xl border bg-slate-50 p-4">
                <p className="mb-2 text-sm text-slate-500">Vista rapida del color</p>
                <div className="h-12 rounded-xl" style={{ backgroundColor: formData.primary_color_hex }} />
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                Si al guardar aparece un error relacionado con <code>hero_banner</code>, ejecuta el SQL nuevo de <code>supabase_setup.sql</code> para agregar esa columna en Supabase.
              </div>

              <Button type="submit" disabled={saving || uploadingLogo || uploadingBanner}>
                {saving ? "Guardando..." : "Guardar ajustes"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
