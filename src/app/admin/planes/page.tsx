"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Search, Trash2, Image as ImageIcon, Upload, Loader2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import Image from "next/image";

export default function AdminPlanesPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  
  // Image Upload States
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [activePlan, setActivePlan] = useState<any>(null);
  const [planImages, setPlanImages] = useState<any[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  
  const [formData, setFormData] = useState({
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
    status: "active"
  });
  
  const supabase = createClient();

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch Cities
    const { data: citiesData } = await supabase.from('cities').select('id, name');
    setCities(citiesData || []);
    
    // Fetch Categories
    const { data: categoriesData } = await supabase.from('categories').select('id, name');
    setCategories(categoriesData || []);

    // Fetch Plans
    const { data: plansData, error } = await supabase
      .from('plans')
      .select(`
        *,
        categories (name)
      `)
      .order('created_at', { ascending: false });
      
    if (error) {
      toast.error("Error al cargar planes");
    } else {
      setPlans(plansData || []);
    }
    
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.city_id || !formData.category_id) {
      toast.error("Debes seleccionar una ciudad y una categoría.");
      return;
    }

    const { error } = await supabase.from('plans').insert([formData]);
    if (error) {
      toast.error(`Error: ${error.message}`);
    } else {
      toast.success("Plan creado exitosamente");
      setIsOpen(false);
      setFormData({
        title: "", slug: "", price_per_pax: 0, city_id: "", category_id: "", 
        duration_hours: 8, schedule_type: "fixed", short_description: "", 
        includes: [], excludes: [], meeting_point: "", whatsapp_base_message: "", status: "active"
      });
      fetchData();
    }
  };

  const deletePlan = async (id: string) => {
    if (!confirm("¿Seguro que deseas eliminar este plan?")) return;
    const { error } = await supabase.from('plans').delete().eq('id', id);
    if (error) {
      toast.error(`Error al eliminar: ${error.message}`);
    } else {
      toast.success("Plan eliminado");
      fetchData();
    }
  };

  // --- Image Management Logic ---
  const openImageManager = async (plan: any) => {
    setActivePlan(plan);
    setIsImageModalOpen(true);
    fetchPlanImages(plan.id);
  };

  const fetchPlanImages = async (planId: string) => {
    const { data, error } = await supabase
      .from('plan_images')
      .select('*')
      .eq('plan_id', planId)
      .order('sort_order', { ascending: true });
      
    if (!error) {
      setPlanImages(data || []);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!event.target.files || event.target.files.length === 0) return;
      const file = event.target.files[0];
      setUploadingImage(true);

      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `planes/${activePlan.id}/${fileName}`;

      // 1. Upload to Supabase Storage Bucket 'images'
      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 2. Get Public URL
      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(filePath);

      // 3. Save URL to Postgres DB
      const { error: dbError } = await supabase
        .from('plan_images')
        .insert([{
          plan_id: activePlan.id,
          url: publicUrl,
          alt_text: activePlan.title,
          is_primary: planImages.length === 0 // Make first image primary
        }]);

      if (dbError) throw dbError;

      toast.success("Imagen subida con éxito");
      fetchPlanImages(activePlan.id);
      
    } catch (error: any) {
      toast.error(`Error subiendo imagen: ${error.message}`);
    } finally {
      setUploadingImage(false);
    }
  };

  const deleteImage = async (imageId: string, imageUrl: string) => {
    if (!confirm("¿Eliminar esta imagen?")) return;
    
    try {
      // 1. Delete from Postgres DB
      await supabase.from('plan_images').delete().eq('id', imageId);
      
      // 2. Extact path from URL to delete from Storage
      // Assuming URL format: "https://[project-id].supabase.co/storage/v1/object/public/images/[path]"
      const urlParts = imageUrl.split('/images/');
      if (urlParts.length > 1) {
        const storagePath = urlParts[1];
        await supabase.storage.from('images').remove([storagePath]);
      }
      
      toast.success("Imagen eliminada");
      fetchPlanImages(activePlan.id);
    } catch (error: any) {
      toast.error(`Error eliminando imagen: ${error.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Planes Turísticos</h1>
          <p className="text-slate-500 mt-1">Gestiona el inventario de planes, precios y sus imágenes.</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" /> Nuevo Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Agregar Nuevo Plan</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Título del Plan</Label>
                  <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Ej: Pasadía Bora Bora" required />
                </div>
                <div className="space-y-2">
                  <Label>Slug (URL amistosa)</Label>
                  <Input value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} placeholder="ej: pasadia-bora-bora" required />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Ciudad</Label>
                  <select 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={formData.city_id}
                    onChange={e => setFormData({...formData, city_id: e.target.value})}
                    required
                  >
                    <option value="">Selecciona una ciudad...</option>
                    {cities.map(city => (
                      <option key={city.id} value={city.id}>{city.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Categoría</Label>
                  <select 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={formData.category_id}
                    onChange={e => setFormData({...formData, category_id: e.target.value})}
                    required
                  >
                    <option value="">Selecciona una categoría...</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Precio por Pax (COP)</Label>
                  <Input type="number" value={formData.price_per_pax} onChange={e => setFormData({...formData, price_per_pax: Number(e.target.value)})} required />
                </div>
                <div className="space-y-2">
                  <Label>Duración (Horas)</Label>
                  <Input type="number" value={formData.duration_hours} onChange={e => setFormData({...formData, duration_hours: Number(e.target.value)})} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Descripción Corta</Label>
                <Textarea value={formData.short_description} onChange={e => setFormData({...formData, short_description: e.target.value})} rows={3} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>¿Qué Incluye? (Separado por comas)</Label>
                  <Textarea 
                    value={formData.includes.join(', ')} 
                    onChange={e => setFormData({...formData, includes: e.target.value.split(',').map(i => i.trim()).filter(Boolean) as never[]})} 
                    placeholder="Ej: Transporte, Almuerzo, Guía" 
                    rows={2} 
                  />
                  <p className="text-xs text-slate-500">Separa cada ítem con una coma.</p>
                </div>
                <div className="space-y-2">
                  <Label>¿Qué NO Incluye? (Separado por comas)</Label>
                  <Textarea 
                    value={formData.excludes.join(', ')} 
                    onChange={e => setFormData({...formData, excludes: e.target.value.split(',').map(i => i.trim()).filter(Boolean) as never[]})} 
                    placeholder="Ej: Propinas, Bebidas extras" 
                    rows={2} 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Punto de Encuentro e Información Vital</Label>
                <Input value={formData.meeting_point} onChange={e => setFormData({...formData, meeting_point: e.target.value})} placeholder="Ej: Muelle de la Bodeguita, Puerta 4. Llegada: 7:30 AM" />
              </div>

              <div className="space-y-2">
                <Label>Mensaje Base WhatsApp (Opcional)</Label>
                <Input value={formData.whatsapp_base_message} onChange={e => setFormData({...formData, whatsapp_base_message: e.target.value})} placeholder="Ej: Hola, quiero reservar..." />
                <p className="text-xs text-slate-500">Si se deja vacío, se usará el mensaje por defecto del sistema.</p>
              </div>

              <DialogFooter>
                <Button type="submit">Guardar Plan</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* TLA: Image Manager Dialog */}
      <Dialog open={isImageModalOpen} onOpenChange={setIsImageModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Imágenes de Galería: {activePlan?.title}</DialogTitle>
          </DialogHeader>
          
          <div className="mt-4 flex flex-col gap-6">
            {/* Upper Section: Upload Zone */}
            <Label htmlFor="image-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 border-slate-300">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                {uploadingImage ? (
                  <>
                    <Loader2 className="h-8 w-8 text-primary animate-spin mb-2" />
                    <p className="text-sm text-slate-500">Subiendo a Supabase...</p>
                  </>
                ) : (
                  <>
                    <Upload className="h-8 w-8 text-slate-400 mb-2" />
                    <p className="text-sm font-medium text-slate-600">Haz click para subir una foto</p>
                    <p className="text-xs text-slate-500">PNG, JPG, WEBP hasta 5MB</p>
                  </>
                )}
              </div>
              <Input id="image-upload" type="file" accept="image/*" className="hidden" onChange={handleFileUpload} disabled={uploadingImage} />
            </Label>

            {/* Lower Section: Image Gallery Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {planImages.length === 0 && !uploadingImage && (
                <div className="col-span-full py-8 text-center text-slate-500">
                  <ImageIcon className="h-12 w-12 mx-auto text-slate-200 mb-3" />
                  <p>Este plan aún no tiene imágenes.</p>
                </div>
              )}
              {planImages.map((img) => (
                <div key={img.id} className="relative group rounded-md overflow-hidden bg-slate-100 aspect-square border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.alt_text || "Photo"} className="object-cover w-full h-full" />
                  
                  {img.is_primary && (
                    <Badge className="absolute top-2 left-2 shadow-sm bg-primary text-white">Portada</Badge>
                  )}
                  
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button variant="destructive" size="icon" className="h-8 w-8 rounded-full" onClick={() => deleteImage(img.id, img.url)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <DialogFooter>
            <Button onClick={() => setIsImageModalOpen(false)}>Cerrar Galería</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center bg-slate-50">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input placeholder="Buscar planes..." className="pl-9 bg-white" />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
              <tr>
                <th className="px-6 py-4 font-medium">Plan</th>
                <th className="px-6 py-4 font-medium">Categoría</th>
                <th className="px-6 py-4 font-medium">Precio (COP)</th>
                <th className="px-6 py-4 font-medium">Estado</th>
                <th className="px-6 py-4 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-4 text-center text-slate-500">Cargando...</td></tr>
              ) : plans.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-4 text-center text-slate-500">No hay planes registrados</td></tr>
              ) : plans.map((plan) => (
                <tr key={plan.id} className="border-b last:border-0 hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{plan.title}</td>
                  <td className="px-6 py-4">
                    <Badge variant="outline">{plan.categories?.name || 'N/A'}</Badge>
                  </td>
                  <td className="px-6 py-4">${plan.price_per_pax.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <Badge className={plan.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}>
                      {plan.status === 'active' ? 'Activo' : 'Agotado'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-primary" onClick={() => openImageManager(plan)} title="Gestionar Imágenes">
                        <ImageIcon className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-rose-600" onClick={() => deletePlan(plan.id)} title="Eliminar Plan">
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
