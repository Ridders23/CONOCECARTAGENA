"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Search, Edit2, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export default function AdminCiudadesPage() {
  const [cities, setCities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formData, setFormData] = useState({ name: "", slug: "", image_url: "", is_active: true });
  const supabase = createClient();

  const fetchCities = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('cities').select('*').order('created_at', { ascending: false });
    if (error) {
      toast.error("Error al cargar ciudades");
    } else {
      setCities(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCities();
  }, []);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!event.target.files || event.target.files.length === 0) return;
      const file = event.target.files[0];
      setUploadingImage(true);

      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `ciudades/${fileName}`;

      const { error: uploadError } = await supabase.storage.from('images').upload(filePath, file);
      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.from('images').getPublicUrl(filePath);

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
    const { error } = await supabase.from('cities').insert([formData]);
    if (error) {
      toast.error(`Error: ${error.message}`);
    } else {
      toast.success("Ciudad creada exitosamente");
      setIsOpen(false);
      setFormData({ name: "", slug: "", image_url: "", is_active: true });
      fetchCities();
    }
  };

  const deleteCity = async (id: string, imageUrl: string) => {
    if (!confirm("¿Seguro que deseas eliminar esta ciudad?")) return;
    
    // Attempt delete
    const { error } = await supabase.from('cities').delete().eq('id', id);
    if (error) {
      toast.error(`Error al eliminar: ${error.message}`);
    } else {
      // Cleanup image if exists
      if (imageUrl) {
        const urlParts = imageUrl.split('/images/');
        if (urlParts.length > 1) {
          const storagePath = urlParts[1];
          await supabase.storage.from('images').remove([storagePath]);
        }
      }
      toast.success("Ciudad eliminada");
      fetchCities();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Ciudades Destino</h1>
          <p className="text-slate-500 mt-1">Gestiona las ciudades donde operas los planes.</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" /> Nueva Ciudad
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Agregar Nueva Ciudad</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Nombre</Label>
                <Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Ej: Santa Marta" required />
              </div>
              <div className="space-y-2">
                <Label>Slug (URL amistosa)</Label>
                <Input value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} placeholder="ej: santa-marta" required />
              </div>
              <div className="space-y-2">
                <Label>Imagen Resumen</Label>
                {formData.image_url ? (
                  <div className="relative w-full h-32 rounded-md overflow-hidden bg-slate-100 border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={formData.image_url} alt="Vista previa" className="w-full h-full object-cover" />
                    <Button type="button" variant="destructive" size="sm" className="absolute top-2 right-2" onClick={() => setFormData({...formData, image_url: ""})}>Cambiar</Button>
                  </div>
                ) : (
                  <Input type="file" accept="image/*" onChange={handleFileUpload} disabled={uploadingImage} />
                )}
                {uploadingImage && <p className="text-sm text-slate-500">Subiendo imagen a la base de datos...</p>}
              </div>
              <DialogFooter>
                <Button type="submit">Guardar Ciudad</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

      </div>

      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center bg-slate-50">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input placeholder="Buscar ciudades..." className="pl-9 bg-white" />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
              <tr>
                <th className="px-6 py-4 font-medium md:w-16">Imagen</th>
                <th className="px-6 py-4 font-medium">Ciudad</th>
                <th className="px-6 py-4 font-medium">Slug</th>
                <th className="px-6 py-4 font-medium">Estado</th>
                <th className="px-6 py-4 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-4 text-center text-slate-500">Cargando...</td></tr>
              ) : cities.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-4 text-center text-slate-500">No hay ciudades registradas</td></tr>
              ) : cities.map((city) => (
                <tr key={city.id} className="border-b last:border-0 hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    {city.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={city.image_url} alt={city.name} className="h-10 w-10 rounded-md object-cover border" />
                    ) : (
                      <div className="h-10 w-10 rounded-md bg-slate-100 border flex items-center justify-center text-slate-400 text-xs text-center">Sin img</div>
                    )}
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900">{city.name}</td>
                  <td className="px-6 py-4 text-slate-500">{city.slug}</td>
                  <td className="px-6 py-4">
                    <Badge className={city.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}>
                      {city.is_active ? 'Activa' : 'Inactiva'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-rose-600" onClick={() => deleteCity(city.id, city.image_url)}>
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
