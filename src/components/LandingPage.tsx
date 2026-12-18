import React, { useState } from 'react';
import { 
  Wrench, 
  Cpu, 
  Snowflake, 
  Palette, 
  ShieldAlert, 
  Droplet, 
  Disc, 
  Search, 
  CheckCircle2, 
  Calendar, 
  ArrowRight, 
  MapPin, 
  Phone, 
  Clock, 
  Star, 
  ShieldCheck, 
  Zap, 
  ExternalLink,
  Car,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { useWorkshop } from '../context/WorkshopContext';
import { initialServices, WORKSHOP_DETAILS } from '../data/initialData';
import { ServiceOffering } from '../data/initialData';
import { AIServiceAdvisor } from './AIServiceAdvisor';

export const LandingPage: React.FC = () => {
  const { 
    t, 
    language, 
    setActiveView, 
    findRequestByRegOrId, 
    setSelectedJobId,
    serviceRequests,
    addEnquiry
  } = useWorkshop();

  const [heroSearch, setHeroSearch] = useState('');
  const [searchFeedback, setSearchFeedback] = useState<string | null>(null);
  const [activeServiceDetail, setActiveServiceDetail] = useState<ServiceOffering | null>(null);

  // Enquiry / Callback form state
  const [enqName, setEnqName] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqCar, setEnqCar] = useState('');
  const [enqCity, setEnqCity] = useState('Chennai');
  const [enqService, setEnqService] = useState('Periodic Maintenance');
  const [enqMessage, setEnqMessage] = useState('');
  const [enqSubmittedId, setEnqSubmittedId] = useState<string | null>(null);
  const [enqError, setEnqError] = useState<string | null>(null);

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enqName.trim() || !enqPhone.trim()) {
      setEnqError('Please fill in your Name and Mobile Number.');
      return;
    }
    const cleanPhone = enqPhone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      setEnqError('Please enter a valid 10-digit Indian phone number.');
      return;
    }

    setEnqError(null);
    const newEnq = addEnquiry({
      customerName: enqName.trim(),
      customerPhone: cleanPhone,
      vehicleModel: enqCar.trim() || 'Not specified',
      city: enqCity,
      serviceNeeded: enqService,
      message: enqMessage.trim() || 'General consultation callback requested'
    });

    setEnqSubmittedId(newEnq.id);
    setEnqName('');
    setEnqPhone('');
    setEnqCar('');
    setEnqMessage('');
  };

  const handleHeroTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!heroSearch.trim()) return;
    const match = findRequestByRegOrId(heroSearch);
    if (match) {
      setSelectedJobId(match.id);
      setActiveView('customer-portal');
      setSearchFeedback(null);
    } else {
      setSearchFeedback(
        language === 'ta' 
          ? `"${heroSearch}" என்ற வாகன பதிவு எண் அல்லது ஜாப் ஐடி பதிவுகளில் இல்லை. தயவுசெய்து சரியான எண்ணை உள்ளிடவும்.` 
          : `No record found for "${heroSearch}". Please verify your Tamil Nadu vehicle registration (e.g. TN 07 CB 4921) or Job ID.`
      );
    }
  };

  const getServiceIcon = (iconName: string) => {
    switch (iconName) {
      case 'Wrench': return <Wrench className="w-6 h-6 text-amber-400" />;
      case 'Cpu': return <Cpu className="w-6 h-6 text-amber-400" />;
      case 'Snowflake': return <Snowflake className="w-6 h-6 text-sky-400" />;
      case 'Palette': return <Palette className="w-6 h-6 text-amber-400" />;
      case 'ShieldAlert': return <ShieldAlert className="w-6 h-6 text-amber-400" />;
      case 'Droplet': return <Droplet className="w-6 h-6 text-amber-400" />;
      case 'Disc': return <Disc className="w-6 h-6 text-amber-400" />;
      default: return <Wrench className="w-6 h-6 text-amber-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-24 border-b border-slate-800 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950">
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:24px_24px]" />
        
        {/* Glow accents */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-amber-500/10 blur-[130px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-slate-800/90 border border-amber-500/30 text-amber-400 text-xs font-semibold tracking-wide">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span>{WORKSHOP_DETAILS.tamilName} • Tamil Nadu</span>
              </div>

              {/* Headline */}
              <h1 className="text-3xl sm:text-5xl xl:text-6xl font-black tracking-tight text-white leading-tight">
                {language === 'ta' ? (
                  <>
                    தமிழ்நாட்டில் <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-500">நம்பகமான</span> கார் பராமரிப்பு & பழுதுநீக்கம்
                  </>
                ) : (
                  <>
                    Reliable Car Care & <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-500">Expert Repairs</span> in Tamil Nadu
                  </>
                )}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl font-normal leading-relaxed">
                {language === 'ta'
                  ? 'உங்கள் காரின் முழுமையான சர்வீஸ், கணினி வழி இன்ஜின் பரிசோதனை, ஏசி சீரமைப்பு, மற்றும் தரமான பெயிண்டிங். உங்கள் மொபைலிலேயே நேரடி பழுது கண்காணிப்புடன்!'
                  : 'From computerized engine diagnostics and AC overhaul to precision body painting. Enjoy transparent estimate approvals and real-time live progress tracking directly on your smartphone.'}
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  id="hero-book-now-btn"
                  onClick={() => setActiveView('booking')}
                  className="px-6 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-base rounded-xl shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 transition-all flex items-center gap-2 group"
                >
                  <Calendar className="w-5 h-5" />
                  <span>{t.bookService}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  id="hero-view-customer-portal-btn"
                  onClick={() => setActiveView('customer-portal')}
                  className="px-6 py-3.5 bg-slate-800/80 hover:bg-slate-800 text-slate-200 hover:text-white font-semibold text-base rounded-xl border border-slate-700 hover:border-slate-600 transition-all flex items-center gap-2"
                >
                  <Car className="w-5 h-5 text-amber-400" />
                  <span>{t.customerPortal}</span>
                </button>
              </div>

              {/* Instant Vehicle Status Tracking Bar */}
              <div className="pt-6">
                <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                      <Search className="w-4 h-4 text-amber-400" />
                      {language === 'ta' ? 'காரின் நேரடி ரிப்பேர் நிலையை உடனே அறிய' : 'Track Car Live Status Instantly'}
                    </span>
                    <span className="text-[11px] text-amber-400 font-medium">5-Step Live Tracking</span>
                  </div>

                  <form onSubmit={handleHeroTrack} className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <input
                        id="hero-track-input"
                        type="text"
                        value={heroSearch}
                        onChange={(e) => {
                          setHeroSearch(e.target.value);
                          setSearchFeedback(null);
                        }}
                        placeholder={t.searchByReg}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 text-sm focus:outline-none focus:border-amber-500 font-mono uppercase"
                      />
                      <span className="absolute right-3 top-3 text-[11px] font-bold text-amber-400/80 font-mono">
                        TN PLATE
                      </span>
                    </div>
                    <button
                      type="submit"
                      id="hero-track-submit-btn"
                      className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm rounded-xl transition-colors shrink-0"
                    >
                      {t.trackButton}
                    </button>
                  </form>

                  {searchFeedback && (
                    <div className="flex items-start gap-2 p-2.5 rounded-lg bg-rose-950/40 border border-rose-800 text-rose-300 text-xs">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{searchFeedback}</span>
                    </div>
                  )}

                  {/* Helpful hint */}
                  <p className="text-slate-400 text-[11px] pt-1">
                    {language === 'ta' 
                      ? 'உங்கள் வாகனப் பதிவு எண் (எ.கா: TN 07 CB 4921) அல்லது ஜாப் ஐடி உள்ளிட்டு நிலையை அறியலாம்.' 
                      : 'Enter your vehicle plate number (e.g. TN 07 CB 4921) or Workshop Job ID to track.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Card / Visual Showcase */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md bg-gradient-to-b from-slate-800/80 to-slate-900/90 rounded-3xl border border-slate-700 p-6 shadow-2xl backdrop-blur-xl">
                {/* Visual Number Plate Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-700/80">
                  <div className="flex items-center gap-2">
                    <div className="px-3 py-1 bg-amber-400 text-slate-950 font-black text-xs font-mono rounded tracking-wider border border-amber-500">
                      IND
                    </div>
                    <span className="font-mono font-bold text-white tracking-widest text-base">
                      TN 07 CB 4921
                    </span>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40">
                    Active Job Card
                  </span>
                </div>

                {/* Car Details Mini Card */}
                <div className="py-4 space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">Vehicle:</span>
                    <span className="font-bold text-white">Hyundai Creta 1.5 Diesel</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">Chief Engineer:</span>
                    <span className="font-semibold text-amber-400">{WORKSHOP_DETAILS.proprietor} ({WORKSHOP_DETAILS.proprietorTitle})</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">Current Stage:</span>
                    <span className="font-medium text-emerald-400 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
                      Step 3: Work in Progress
                    </span>
                  </div>
                </div>

                {/* 5-Step Mini Visual Indicator */}
                <div className="pt-2 pb-4">
                  <div className="grid grid-cols-5 gap-1.5 text-center">
                    <div className="h-2 rounded-full bg-amber-500" title="1. Received" />
                    <div className="h-2 rounded-full bg-amber-500" title="2. Approved" />
                    <div className="h-2 rounded-full bg-amber-500 animate-pulse" title="3. In Progress" />
                    <div className="h-2 rounded-full bg-slate-700" title="4. Quality Check" />
                    <div className="h-2 rounded-full bg-slate-700" title="5. Ready" />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 pt-2 font-mono">
                    <span>Received</span>
                    <span className="text-amber-400 font-bold">In Progress</span>
                    <span>Ready</span>
                  </div>
                </div>

                {/* Trust Highlights inside Card */}
                <div className="pt-4 border-t border-slate-700/80 grid grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="text-slate-300">100% OEM Genuine Parts</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-slate-300">GST Invoice & Warranty</span>
                  </div>
                </div>

                {/* Fast Action */}
                <div className="mt-5">
                  <button
                    id="hero-card-track-portal-btn"
                    onClick={() => {
                      setActiveView('customer-portal');
                    }}
                    className="w-full py-2.5 bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>{language === 'ta' ? 'வாடிக்கையாளர் போர்ட்டல் திறக்க' : 'Open Customer Service Portal'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STATS BAR */}
      <section className="bg-slate-900 border-b border-slate-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800/80">
              <p className="text-3xl sm:text-4xl font-black text-amber-400">{t.statYears}</p>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 font-medium">{t.statYearsDesc}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800/80">
              <p className="text-3xl sm:text-4xl font-black text-white">{t.statCars}</p>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 font-medium">{t.statCarsDesc}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800/80">
              <p className="text-3xl sm:text-4xl font-black text-amber-400">{t.statMechanics}</p>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 font-medium">{t.statMechanicsDesc}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800/80">
              <div className="flex items-center justify-center gap-1">
                <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
                <p className="text-3xl sm:text-4xl font-black text-white">{t.statRating}</p>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 font-medium">{t.statRatingDesc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SERVICES SECTION */}
      <section id="services-section" className="py-20 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
            <span className="text-amber-400 text-xs font-bold uppercase tracking-wider px-3 py-1 bg-amber-500/10 rounded-full border border-amber-500/20">
              {t.workshopName} Services
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              {t.ourServices}
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              {t.ourServicesSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {initialServices.map((service) => (
              <div
                key={service.id}
                className="group relative bg-slate-900 rounded-2xl border border-slate-800 hover:border-amber-500/50 p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/5"
              >
                {service.popular && (
                  <span className="absolute top-4 right-4 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    Popular
                  </span>
                )}

                <div>
                  <div className="w-12 h-12 rounded-xl bg-slate-800 group-hover:bg-amber-500/20 flex items-center justify-center mb-5 transition-colors">
                    {getServiceIcon(service.iconName)}
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-amber-400 transition-colors">
                    {language === 'ta' ? service.titleTa : service.titleEn}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed mb-6">
                    {language === 'ta' ? service.descTa : service.descEn}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-500 block">Starting from</span>
                    <span className="text-base font-black text-amber-400 font-mono">
                      ₹{service.startingPrice.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <button
                    id={`service-book-${service.id}-btn`}
                    onClick={() => setActiveView('booking')}
                    className="px-3.5 py-2 text-xs font-bold rounded-lg bg-slate-800 group-hover:bg-amber-500 text-slate-200 group-hover:text-slate-950 transition-all flex items-center gap-1"
                  >
                    <span>{t.bookService}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <button
              id="services-book-all-btn"
              onClick={() => setActiveView('booking')}
              className="px-8 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl shadow-lg transition-all"
            >
              {language === 'ta' ? 'அனைத்து சேவைகளுக்கும் முன்பதிவு செய்க' : 'Custom Issue / Schedule Inspection'}
            </button>
          </div>
        </div>
      </section>

      {/* 3.5 AI SERVICE ADVISOR & INSTANT ESTIMATOR */}
      <section id="ai-advisor-section" className="py-16 border-b border-slate-800 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AIServiceAdvisor />
        </div>
      </section>

      {/* 4. ABOUT US & WHY CHOOSE US */}
      <section id="about-section" className="py-20 border-b border-slate-800 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="text-amber-400 text-xs font-bold uppercase tracking-wider px-3 py-1 bg-amber-500/10 rounded-full border border-amber-500/20">
                {t.about}
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white">
                {t.whyChooseUs}
              </h2>
              <p className="text-slate-300 text-sm leading-relaxed">
                Led by qualified engineer {WORKSHOP_DETAILS.proprietor} ({WORKSHOP_DETAILS.proprietorTitle}), {WORKSHOP_DETAILS.name} is dedicated to delivering professional multi-brand automobile servicing, mechanical overhauls, and diagnostic repairs in Arni, Tiruvannamalai. We take pride in "{WORKSHOP_DETAILS.tagline}", providing dependable workmanship and transparent pricing.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">{t.transparentPricing}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{t.transparentPricingDesc}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Wrench className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">{t.genuineParts}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{t.genuinePartsDesc}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">{t.speedTurnaround}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{t.speedTurnaroundDesc}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side: Workshop facility photos / highlights */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="rounded-2xl overflow-hidden border border-slate-700 bg-slate-800 shadow-lg">
                  <img
                    src="https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=500&auto=format&fit=crop&q=80"
                    alt="Engine Inspection Bay"
                    className="w-full h-48 object-cover hover:scale-105 transition-transform duration-300"
                  />
                  <div className="p-3 bg-slate-900 text-[11px] text-slate-300 font-medium">
                    OBD-II Diagnostic Engine Bay
                  </div>
                </div>
                <div className="rounded-2xl overflow-hidden border border-slate-700 bg-slate-800 shadow-lg">
                  <img
                    src="https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=500&auto=format&fit=crop&q=80"
                    alt="Brake Service & Disc Resurfacing"
                    className="w-full h-36 object-cover hover:scale-105 transition-transform duration-300"
                  />
                  <div className="p-3 bg-slate-900 text-[11px] text-slate-300 font-medium">
                    Hydraulic 2-Post Lift & Brake Rig
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-6">
                <div className="rounded-2xl overflow-hidden border border-slate-700 bg-slate-800 shadow-lg">
                  <img
                    src="https://images.unsplash.com/photo-1508974239320-0a029497e820?w=500&auto=format&fit=crop&q=80"
                    alt="Car Painting Booth"
                    className="w-full h-36 object-cover hover:scale-105 transition-transform duration-300"
                  />
                  <div className="p-3 bg-slate-900 text-[11px] text-slate-300 font-medium">
                    Dust-Free Paint Spray Booth
                  </div>
                </div>
                <div className="rounded-2xl overflow-hidden border border-slate-700 bg-slate-800 shadow-lg">
                  <img
                    src="https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=500&auto=format&fit=crop&q=80"
                    alt="Mechanic Team"
                    className="w-full h-48 object-cover hover:scale-105 transition-transform duration-300"
                  />
                  <div className="p-3 bg-slate-900 text-[11px] text-slate-300 font-medium">
                    Certified Senior Technicians
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CONTACT & TAMIL NADU GOOGLE MAP SECTION */}
      <section id="contact-section" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
            <span className="text-amber-400 text-xs font-bold uppercase tracking-wider px-3 py-1 bg-amber-500/10 rounded-full border border-amber-500/20">
              {t.tamilNaduLocations}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              {language === 'ta' ? 'எங்களை எளிதாக அணுகலாம்' : 'Visit Our Main Workshop Hub'}
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              Conveniently connected on the industrial bypass corridor with ample parking and customer air-conditioned lounge.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Contact details Card */}
            <div className="lg:col-span-5 bg-slate-900 rounded-3xl border border-slate-800 p-8 space-y-6 shadow-xl">
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white">{WORKSHOP_DETAILS.name}</h3>
                <p className="text-amber-400 text-xs font-medium">{WORKSHOP_DETAILS.tamilName}</p>
                <p className="text-xs text-slate-400 font-mono pt-1">{WORKSHOP_DETAILS.proprietorTitle}: {WORKSHOP_DETAILS.proprietor}</p>
              </div>

              <div className="space-y-4 text-xs pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-white block">Workshop Address</span>
                    <span className="text-slate-300 leading-relaxed block mt-0.5">
                      {WORKSHOP_DETAILS.address}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-white block">Contact Number</span>
                    <a href={`tel:${WORKSHOP_DETAILS.phone}`} className="text-amber-400 font-mono hover:underline block mt-0.5">
                      {WORKSHOP_DETAILS.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-white block">Secondary Contact</span>
                    <a href={`tel:${WORKSHOP_DETAILS.secondaryPhone}`} className="text-amber-400 font-mono hover:underline block mt-0.5">
                      {WORKSHOP_DETAILS.secondaryPhone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-white block">Operating Hours</span>
                    <span className="text-slate-300 block mt-0.5">
                      Monday - Saturday: 8:30 AM – 8:30 PM<br />
                      Sunday: 9:00 AM – 2:00 PM
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex gap-3">
                <button
                  id="contact-book-btn"
                  onClick={() => setActiveView('booking')}
                  className="flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl text-center transition-colors"
                >
                  {t.bookService}
                </button>
                <a
                  id="contact-google-maps-link"
                  href="https://maps.google.com/?q=Guindy+Industrial+Estate+Chennai+Tamil+Nadu"
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors border border-slate-700"
                >
                  <span>Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Stylized Google Map Embed Simulator */}
            <div className="lg:col-span-7 bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
              {/* Map header toolbar */}
              <div className="px-5 py-3.5 bg-slate-800/90 border-b border-slate-700 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="font-semibold text-slate-200">Google Maps • Live Workshop Coordinates</span>
                </div>
                <span className="text-slate-400 font-mono text-[11px]">13.0067° N, 80.2025° E (Tamil Nadu)</span>
              </div>

              {/* Map Canvas Visual */}
              <div className="relative h-[380px] bg-slate-950 flex items-center justify-center overflow-hidden">
                {/* SVG styled road network background */}
                <svg className="absolute inset-0 w-full h-full opacity-35" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#334155" strokeWidth="0.8"/>
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                  {/* Highways & Roads */}
                  <line x1="0" y1="190" x2="100%" y2="190" stroke="#f59e0b" strokeWidth="8" strokeOpacity="0.8" />
                  <line x1="0" y1="190" x2="100%" y2="190" stroke="#ffffff" strokeWidth="1" strokeDasharray="8,8" />
                  <line x1="280" y1="0" x2="280" y2="100%" stroke="#475569" strokeWidth="6" />
                  <line x1="120" y1="0" x2="480" y2="380" stroke="#475569" strokeWidth="4" />
                </svg>

                {/* Map Labels */}
                <div className="absolute top-6 left-6 bg-slate-900/90 backdrop-blur-md p-3 rounded-xl border border-slate-700 text-xs shadow-lg pointer-events-none">
                  <p className="font-bold text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    Mount-Poonamallee Bypass Corridor
                  </p>
                  <p className="text-slate-400 text-[10px]">Guindy Industrial Area / Airport Access Link</p>
                </div>

                {/* Workshop Location Pin */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="relative group cursor-pointer">
                    <div className="w-12 h-12 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-2xl shadow-amber-500/50 border-4 border-slate-950 animate-bounce">
                      <Wrench className="w-6 h-6 stroke-[2.5]" />
                    </div>
                    <div className="w-8 h-2 rounded-full bg-amber-500/40 blur-xs mt-1 mx-auto" />
                  </div>

                  <div className="mt-2 bg-slate-900/95 border border-amber-500/50 px-4 py-2 rounded-xl shadow-2xl text-center">
                    <p className="font-black text-white text-xs">VEL AUTOMOBILE WORKSHOP</p>
                    <p className="text-amber-400 text-[11px] font-semibold">{WORKSHOP_DETAILS.tamilName}</p>
                    <p className="text-emerald-400 text-[10px] font-medium flex items-center justify-center gap-1 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
                      Open Now • Service Bays Active
                    </p>
                  </div>
                </div>

                {/* Directions Floating Button */}
                <div className="absolute bottom-4 right-4 z-10">
                  <a
                    id="map-directions-btn"
                    href="https://maps.google.com/?q=Guindy+Industrial+Estate+Chennai+Tamil+Nadu"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition-all"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>{t.getDirections}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Consultation & Callback Form */}
          <div className="mt-12 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl">
            <div className="max-w-3xl">
              <span className="text-amber-400 text-xs font-bold uppercase tracking-wider px-3 py-1 bg-amber-500/10 rounded-full border border-amber-500/20">
                {language === 'ta' ? 'உடனடி உதவி & ஆலோசனை' : 'Quick Inquiry & Callback'}
              </span>
              <h3 className="text-2xl font-black text-white mt-3">
                {language === 'ta' ? 'உங்கள் சந்தேகங்களை கேளுங்கள் அல்லது அழைப்பு கோருங்கள்' : 'Have a Question? Request an Immediate Callback'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                {language === 'ta'
                  ? 'விவரங்களை நிரப்பவும். எங்கள் தலைமை மெக்கானிக் 15 நிமிடங்களில் உங்களை தொடர்புகொள்வார்.'
                  : 'Our Tamil Nadu workshop manager will review your car issue and call you back with expert advice.'}
              </p>
            </div>

            {enqSubmittedId ? (
              <div className="mt-6 p-6 rounded-2xl bg-emerald-950/40 border border-emerald-500/50 text-emerald-300 space-y-3 animate-in fade-in">
                <div className="flex items-center gap-2 font-bold text-sm text-white">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>
                    {language === 'ta' ? 'விசாரணை வெற்றிகரமாக பதிவு செய்யப்பட்டது!' : 'Inquiry Submitted Successfully!'}
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  {language === 'ta'
                    ? `உங்கள் கோரிக்கை எண்: ${enqSubmittedId}. எங்கள் சர்வீஸ் அட்வைசர் உடனடியாக உங்களை அழைப்பார்.`
                    : `Inquiry Reference ID: ${enqSubmittedId}. Our senior service advisor will contact you within 15 minutes.`}
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setEnqSubmittedId(null)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl"
                  >
                    {language === 'ta' ? 'மற்றொரு விசாரணை சமர்ப்பிக்க' : 'Submit Another Inquiry'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveView('booking')}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl"
                  >
                    {language === 'ta' ? 'நேரடியாக சர்வீஸ் முன்பதிவு செய்ய' : 'Book Direct Service Bay Instead'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    {language === 'ta' ? 'உங்கள் பெயர்' : 'Your Name'} *
                  </label>
                  <input
                    id="enq-name-input"
                    type="text"
                    required
                    value={enqName}
                    onChange={(e) => setEnqName(e.target.value)}
                    placeholder="e.g. S. Karthik"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-3 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    {language === 'ta' ? 'கைபேசி எண்' : 'Mobile Number'} (10 Digits) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-xs text-slate-400 font-mono">+91</span>
                    <input
                      id="enq-phone-input"
                      type="tel"
                      required
                      maxLength={10}
                      value={enqPhone}
                      onChange={(e) => setEnqPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="9840123456"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-11 pr-3.5 py-3 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>
                </div>

                {/* Car Model */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    {language === 'ta' ? 'கார் மாடல்' : 'Vehicle Model'}
                  </label>
                  <input
                    id="enq-car-input"
                    type="text"
                    value={enqCar}
                    onChange={(e) => setEnqCar(e.target.value)}
                    placeholder="e.g. Creta / Swift / Nexon"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-3 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* City */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    {language === 'ta' ? 'தமிழ்நாடு மாவட்டம்/நகரம்' : 'Tamil Nadu City'}
                  </label>
                  <select
                    id="enq-city-select"
                    value={enqCity}
                    onChange={(e) => setEnqCity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-3 text-white text-xs focus:outline-none focus:border-amber-500"
                  >
                    <option value="Chennai">Chennai (சென்னை)</option>
                    <option value="Coimbatore">Coimbatore (கோயம்புத்தூர்)</option>
                    <option value="Madurai">Madurai (மதுரை)</option>
                    <option value="Trichy">Trichy (திருச்சிராப்பள்ளி)</option>
                    <option value="Salem">Salem (சேலம்)</option>
                    <option value="Tirunelveli">Tirunelveli (திருநெல்வேலி)</option>
                    <option value="Erode">Erode (ஈரோடு)</option>
                    <option value="Vellore">Vellore (வேலூர்)</option>
                    <option value="Thanjavur">Thanjavur (தஞ்சாவூர்)</option>
                    <option value="Other TN">Other Tamil Nadu District</option>
                  </select>
                </div>

                {/* Service Category */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    {language === 'ta' ? 'தேவையான சேவை' : 'Service Required'}
                  </label>
                  <select
                    id="enq-service-select"
                    value={enqService}
                    onChange={(e) => setEnqService(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-3 text-white text-xs focus:outline-none focus:border-amber-500"
                  >
                    <option value="Periodic Maintenance">Periodic Maintenance & Oil Change</option>
                    <option value="AC Cooling Repair">Car AC Cooling & Gas Recharge</option>
                    <option value="Brake Overhaul">Brake Service & Disc Resurfacing</option>
                    <option value="Engine Diagnostics">Engine Warning Light & OBD Diagnostics</option>
                    <option value="Denting & Painting">Denting, Painting & Ceramic Coating</option>
                    <option value="Suspension & Alignment">Suspension, 3D Wheel Alignment & Balancing</option>
                    <option value="Roadside Breakdown">Emergency Roadside Assistance</option>
                    <option value="Other Repair">Other Custom Mechanical / Electrical Issue</option>
                  </select>
                </div>

                {/* Message / Symptoms */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    {language === 'ta' ? 'கூடுதல் விவரங்கள்' : 'Describe Symptoms / Details'}
                  </label>
                  <input
                    id="enq-message-input"
                    type="text"
                    value={enqMessage}
                    onChange={(e) => setEnqMessage(e.target.value)}
                    placeholder="e.g. Mild vibration when braking at 60 km/h"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-3 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Error Banner */}
                {enqError && (
                  <div className="sm:col-span-2 lg:col-span-4 text-rose-400 text-xs font-medium bg-rose-950/40 p-3 rounded-xl border border-rose-800">
                    {enqError}
                  </div>
                )}

                {/* Submit button */}
                <div className="sm:col-span-2 lg:col-span-4 pt-2">
                  <button
                    type="submit"
                    id="enq-submit-btn"
                    className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <span>{language === 'ta' ? 'அழைப்பு கோரிக்கையை சமர்ப்பிக்க' : 'Request Callback from Master Mechanic'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
