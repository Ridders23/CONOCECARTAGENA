"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sanitizePayload } from "@/lib/utils";
import { toast } from "sonner";

type Testimonial = {
  id: string;
  author_name: string;
  content: string;
  rating: number;
};

export default function AdminTestimoniosPage() {
  const supabase = createClient();
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ author_name: "", content: "", rating: 5 });

  const loadTestimonials = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from("testimonials").select("id, author_name, content, rating").order("id", { ascending: false });
    if (error) {
      toast.error(`No se pudieron cargar los testimonios: ${error.message}`);
    } else {
      setItems((data as Testimonial[]) || []);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadTestimonials();
  }, [loadTestimonials]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = sanitizePayload({ ...formData, is_active: true });
    const { error } = await supabase.from("testimonials").insert([payload]);
    if (error) {
      toast.error(`No se pudo crear el testimonio: ${error.message}`);
      return;
    }
    toast.success("Testimonio creado");
    setFormData({ author_name: "", content: "", rating: 5 });
    setOpen(false);
    loadTestimonials();
  };

  const removeTestimonial = async (id: string) => {
    const { error } = await supabase.from("testimonials").delete().eq("id", id);
    if (error) {
      toast.error(`No se pudo eliminar: ${error.message}`);
      return;
    }
    toast.success("Testimonio eliminado");
    loadTestimonials();
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Testimonios</h1>
          <p className="text-slate-500 mt-1">Gestiona las reseñas visibles en la página principal.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" /> Nuevo testimonio</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nuevo testimonio</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Autor</Label>
                <Input value={formData.author_name} onChange={(e) => setFormData({ ...formData, author_name: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Contenido</Label>
                <Textarea rows={5} value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Calificación</Label>
                <Input type="number" min="1" max="5" value={formData.rating} onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })} required />
              </div>
              <Button type="submit" className="w-full">Guardar testimonio</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listado</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-slate-500">Cargando...</p>
          ) : items.length === 0 ? (
            <p className="text-slate-500">No hay testimonios registrados.</p>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="rounded-2xl border p-5 flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="mb-2 flex gap-1 text-amber-500">
                        {Array.from({ length: item.rating }).map((_, index) => (
                          <Star key={index} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <h3 className="font-semibold text-slate-900">{item.author_name}</h3>
                      <p className="text-sm text-slate-600 mt-2">{item.content}</p>
                    </div>
                    <Button type="button" variant="ghost" size="icon" className="hover:text-rose-600" onClick={() => removeTestimonial(item.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}