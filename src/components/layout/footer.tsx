import Link from "next/link";
import { Plane, Instagram, Facebook, MapPin, Mail, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 py-12 md:py-16">
      <div className="container grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="flex flex-col gap-4">
          <Link href="/" className="flex items-center gap-2 text-white">
            <Plane className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl tracking-tight">Conoce Cartagena</span>
          </Link>
          <p className="text-sm text-slate-400 mt-2 max-w-xs">
            Descubre los mejores planes y experiencias en la ciudad heroica. Hacemos que la magia de Cartagena sea inolvidable para ti.
          </p>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-4">Enlaces Rápidos</h4>
          <ul className="flex flex-col gap-2 text-sm">
            <li><Link href="/planes" className="hover:text-primary transition-colors">Todos los planes</Link></li>
            <li><Link href="/planificador-ia" className="hover:text-primary transition-colors">Planeador Inteligente</Link></li>
            <li><Link href="/#nosotros" className="hover:text-primary transition-colors">Sobre Nosotros</Link></li>
            <li><Link href="/faqs" className="hover:text-primary transition-colors">Preguntas Frecuentes</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-4">Contacto</h4>
          <ul className="flex flex-col gap-3 text-sm">
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> Cartagena de Indias, Colombia</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" /> +57 300 000 0000</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /> reservas@conocecartagena.com</li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-4">Síguenos</h4>
          <div className="flex gap-4">
            <a href="#" className="bg-slate-800 p-2 rounded-full hover:bg-primary hover:text-white transition-all">
              <Instagram className="h-5 w-5" />
            </a>
            <a href="#" className="bg-slate-800 p-2 rounded-full hover:bg-primary hover:text-white transition-all">
              <Facebook className="h-5 w-5" />
            </a>
          </div>
          <p className="text-xs text-slate-500 mt-6">
            © {new Date().getFullYear()} Conoce Cartagena. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
