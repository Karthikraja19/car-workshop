import React from 'react';
import { 
  Wrench, 
  MapPin, 
  Phone, 
  Clock, 
  Mail, 
  ShieldCheck, 
  Car, 
  Award,
  ChevronRight
} from 'lucide-react';
import { useWorkshop } from '../context/WorkshopContext';
import { WORKSHOP_DETAILS } from '../data/initialData';

export const Footer: React.FC = () => {
  const { t, language, setActiveView } = useWorkshop();

  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Col 1: Brand & Tagline */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-amber-500/20">
                <Wrench className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <span className="font-extrabold text-white text-base tracking-tight block">
                  {WORKSHOP_DETAILS.name}
                </span>
                <span className="text-xs text-amber-500 font-semibold block">
                  {WORKSHOP_DETAILS.tamilName}
                </span>
              </div>
            </div>
            
            <p className="text-slate-400 text-xs leading-relaxed">
              {t.tagline}. Multi-brand car repair, mechanical overhaul, engine diagnostics, electrical works, and quality service in Arni, Tiruvannamalai district.
            </p>

            <div className="pt-2 border-t border-slate-800/80 text-xs space-y-1">
              <p className="text-slate-300 font-medium">{WORKSHOP_DETAILS.proprietorTitle}: <span className="text-amber-400 font-semibold">{WORKSHOP_DETAILS.proprietor}</span></p>
              <p className="text-slate-400">District: <span className="text-slate-300">{WORKSHOP_DETAILS.district}, Tamil Nadu</span></p>
            </div>
          </div>

          {/* Col 2: Services */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4 flex items-center gap-2">
              <Car className="w-4 h-4 text-amber-400" />
              <span>{t.services}</span>
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button 
                  onClick={() => {
                    setActiveView('landing');
                    setTimeout(() => document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
                  }}
                  className="hover:text-amber-400 transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-amber-500" />
                  <span>Periodic Maintenance (10K / 20K)</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => {
                    setActiveView('landing');
                    setTimeout(() => document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
                  }}
                  className="hover:text-amber-400 transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-amber-500" />
                  <span>Engine Diagnostic & ECM Scan</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => {
                    setActiveView('landing');
                    setTimeout(() => document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
                  }}
                  className="hover:text-amber-400 transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-amber-500" />
                  <span>Car AC Gas Refill & Cooling Service</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => {
                    setActiveView('landing');
                    setTimeout(() => document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
                  }}
                  className="hover:text-amber-400 transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-amber-500" />
                  <span>Denting & Dust-Free Spray Painting</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => {
                    setActiveView('landing');
                    setTimeout(() => document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
                  }}
                  className="hover:text-amber-400 transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-amber-500" />
                  <span>Brake Disc Skimming & Caliper Care</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => {
                    setActiveView('landing');
                    setTimeout(() => document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
                  }}
                  className="hover:text-amber-400 transition-colors flex items-center gap-1.5"
                >
                  <ChevronRight className="w-3 h-3 text-amber-500" />
                  <span>3D Laser Wheel Alignment & Balancing</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Workshop Hours & Contact */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Workshop Timing</span>
            </h4>
            <div className="space-y-3 text-xs">
              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                <p className="text-slate-200 font-semibold">Monday – Saturday</p>
                <p className="text-amber-400 font-mono">08:30 AM – 08:30 PM</p>
                <p className="text-slate-400 text-[11px] pt-1 border-t border-slate-800">Sunday: 09:00 AM – 02:00 PM</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-300">
                  <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                  <a href={`tel:${WORKSHOP_DETAILS.phone}`} className="hover:text-white font-mono">
                    {WORKSHOP_DETAILS.phone}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-amber-400 font-medium">
                  <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                  <a href={`tel:${WORKSHOP_DETAILS.secondaryPhone}`} className="hover:underline font-mono">
                    {WORKSHOP_DETAILS.secondaryPhone}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Col 4: Location & Tamil Nadu Coverage */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-400" />
              <span>Location (Tamil Nadu)</span>
            </h4>
            <div className="space-y-3 text-xs">
              <p className="text-slate-300 leading-relaxed">
                {WORKSHOP_DETAILS.address}
              </p>
              <div className="flex items-center gap-2 text-amber-400 font-semibold">
                <Award className="w-4 h-4" />
                <span>Multi-Brand Vehicle Workshop</span>
              </div>
              <div className="pt-2">
                <button
                  id="footer-book-service-btn"
                  onClick={() => setActiveView('booking')}
                  className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-center transition-colors shadow"
                >
                  {t.bookService}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {WORKSHOP_DETAILS.name} ({WORKSHOP_DETAILS.tamilName}). All rights reserved. Tamil Nadu, India.</p>
          <div className="flex items-center gap-4">
            <span className="text-slate-600">Privacy Policy</span>
            <span className="text-slate-700">•</span>
            <span className="text-slate-600">Terms of Service</span>
            <span className="text-slate-700">•</span>
            <span className="text-slate-600">Verified Workshop</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
