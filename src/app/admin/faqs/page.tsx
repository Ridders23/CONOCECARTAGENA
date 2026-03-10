"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sanitizePayload } from "@/lib/utils";
import { toast } from "sonner";

type FaqItem = {
  id: string;
  question: string;
  answer: string;
  is_active: boolean;
};

export default function AdminFaqsPage() {
  const supabase = createClient();
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ question: "", answer: "" });

  const loadFaqs = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from("faq_items").select("id, question, answer, is_active").order("sort_order", { ascending: true });
    if (error) {
      toast.error(`No se pudieron cargar las FAQs: ${error.message}`);
    } else {
      setFaqs((data as FaqItem[]) || []);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadFaqs();
  }, [loadFaqs]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = sanitizePayload({ ...formData, is_active: true });
    const { error } = await supabase.from("faq_items").insert([payload]);
    if (error) {
      toast.error(`No se pudo crear la FAQ: ${error.message}`);
      return;
    }
    toast.success("FAQ creada");
    setFormData({ question: "", answer: "" });
    setOpen(false);
    loadFaqs();
  };

  const removeFaq = async (id: string) => {
    const { error } = await supabase.from("faq_items").delete().eq("id", id);
    if (error) {
      toast.error(`No se pudo eliminar: ${error.message}`);
      return;
    }
    toast.success("FAQ eliminada");
    loadFaqs();
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">FAQs</h1>
          <p className="text-slate-500 mt-1">Administra las preguntas frecuentes visibles en el home.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" /> Nueva FAQ</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nueva FAQ</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Pregunta</Label>
                <Input value={formData.question} onChange={(e) => setFormData({ ...formData, question: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Respuesta</Label>
                <Textarea rows={5} value={formData.answer} onChange={(e) => setFormData({ ...formData, answer: e.target.value })} required />
              </div>
              <Button type="submit" className="w-full">Guardar FAQ</Button>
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
          ) : faqs.length === 0 ? (
            <p className="text-slate-500">No hay FAQs registradas.</p>
          ) : (
            <div className="space-y-4">
              {faqs.map((faq) => (
                <div key={faq.id} className="rounded-2xl border p-5 flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-slate-900">{faq.question}</h3>
                      <p className="text-sm text-slate-600 mt-2">{faq.answer}</p>
                    </div>
                    <Button type="button" variant="ghost" size="icon" className="hover:text-rose-600" onClick={() => removeFaq(faq.id)}>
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