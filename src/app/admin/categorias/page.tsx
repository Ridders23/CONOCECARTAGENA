"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Search, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { sanitizePayload } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminCategoriasPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formData, setFormData] = useState({ name: "", slug: "", icon: "", image_url: "" });
  const supabase = createClient();

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from("categories").select("*").order("created_at", { ascending: false });
    if (error) {
      toast.error("Error al cargar categorías");
    } else {
      setCategories(data || []);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!event.target.files || event.target.files.length === 0) return;
      const file = event.target.files[0];
      setUploadingImage(true);

      const fileExt = file.name.split(".").pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `categorias/${fileName}`;

      const { error: uploadError } = await supabase.storage.from("images").upload(filePath, file);
      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("images").getPublicUrl(filePath);

      setFormData({ ...formData, image_url: publicUrl });
      toast.success("Imagen subida con éxito");
    } catch (error: any) {
      toast.error(`Error subiendo imagen: ${error.message}`);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = sanitizePayload(formData);
    const { error } = await supabase.from("categories").insert([payload]);
    if (error) {
      toast.error(`Error: ${error.message}`);
    } else {
      toast.success("Categoría creada exitosamente");
      setIsOpen(false);
      setFormData({ name: "", slug: "", icon: "", image_url: "" });
      fetchCategories();
    }
  };

  const deleteCategory = async (id: string, imageUrl: string) => {
    if (!confirm("¿Seguro que deseas eliminar esta categoría?")) return;

    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) {
      toast.error(`Error al eliminar: ${error.message}`);
    } else {
      if (imageUrl) {
        const urlParts = imageUrl.split("/images/");
        if (urlParts.length > 1) {
          const storagePath = urlParts[1];
          await supabase.storage.from("images").remove([storagePath]);
        }
      }
      toast.success("Categoría eliminada");
      fetchCategories();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Categorías</h1>
          <p className="text-slate-500 mt-1">Administra los tipos de planes turísticos (playas, yates, etc.).</p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" /> Nueva Categoría
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Agregar Nueva Categoría</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Nombre</Label>
                <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Ej: Islas y Playas" required />
              </div>
              <div className="space-y-2">
                <Label>Slug (URL amistosa)</Label>
                <Input value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} placeholder="ej: islas-y-playas" required />
              </div>
              <div className="space-y-2">
                <Label>Icono (Opcional)</Label>
                <Input value={formData.icon} onChange={(e) => setFormData({ ...formData, icon: e.target.value })} placeholder="Ej: Palmtree" />
              </div>
              <div className="space-y-2">
                <Label>Imagen Representativa</Label>
                {formData.image_url ? (
                  <div className="relative w-full h-32 rounded-md overflow-hidden bg-slate-100 border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={formData.image_url} alt="Vista previa" className="w-full h-full object-cover" />
                    <Button type="button" variant="destructive" size="sm" className="absolute top-2 right-2" onClick={() => setFormData({ ...formData, image_url: "" })}>Cambiar</Button>
                  </div>
                ) : (
                  <Input type="file" accept="image/*" onChange={handleFileUpload} disabled={uploadingImage} />
                )}
                {uploadingImage && <p className="text-sm text-slate-500">Subiendo imagen a la base de datos...</p>}
              </div>
              <DialogFooter>
                <Button type="submit">Guardar Categoría</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center bg-slate-50">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input placeholder="Buscar categorías..." className="pl-9 bg-white" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
              <tr>
                <th className="px-6 py-4 font-medium md:w-16">Imagen</th>
                <th className="px-6 py-4 font-medium">Categoría</th>
                <th className="px-6 py-4 font-medium">Slug</th>
                <th className="px-6 py-4 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="px-6 py-4 text-center text-slate-500">Cargando...</td></tr>
              ) : categories.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-4 text-center text-slate-500">No hay categorías registradas</td></tr>
              ) : categories.map((cat) => (
                <tr key={cat.id} className="border-b last:border-0 hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    {cat.image_url ? (
                      <img src={cat.image_url} alt={cat.name} className="h-10 w-10 rounded-md object-cover border" />
                    ) : (
                      <div className="h-10 w-10 rounded-md bg-slate-100 border flex items-center justify-center text-slate-400 text-xs text-center">Sin img</div>
                    )}
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900">{cat.name}</td>
                  <td className="px-6 py-4 text-slate-500">{cat.slug}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-rose-600" onClick={() => deleteCategory(cat.id, cat.image_url)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}