import React, { useState } from 'react';
import { 
  Wrench, 
  Phone, 
  User, 
  ShieldCheck, 
  Calendar, 
  Menu, 
  X, 
  Globe, 
  Car,
  Search
} from 'lucide-react';
import { useWorkshop } from '../context/WorkshopContext';

export const Navbar: React.FC = () => {
  const { 
    language, 
    setLanguage, 
    t, 
    activeView, 
    setActiveView, 
    isCustomerLoggedIn,
    customerName,
    isAdminLoggedIn,
    setTrackSearchQuery,
    setSelectedJobId,
    findRequestByRegOrId
  } = useWorkshop();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickSearchInput, setQuickSearchInput] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchError, setSearchError] = useState('');

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSearchInput.trim()) return;
    const found = findRequestByRegOrId(quickSearchInput);
    if (found) {
      setSelectedJobId(found.id);
      setActiveView('customer-portal');
      setShowSearchModal(false);
      setQuickSearchInput('');
      setSearchError('');
    } else {
      setSearchError(language === 'ta' ? 'வாகனம் அல்லது ஜாப் ஐடி கிடைக்கவில்லை' : 'No service record found for this number');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-slate-100 shadow-xl">
      {/* Top emergency announcement bar */}
      <div className="bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 text-slate-950 px-4 py-1.5 text-xs font-semibold">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-red-600 animate-ping" />
            <span className="font-bold tracking-wide uppercase">Tamil Nadu Highway & City Breakdown Support:</span>
            <a href="tel:+919443188990" className="underline font-extrabold hover:text-white transition-colors">
              +91 94431 88990
            </a>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium">
            <span>📍 Chennai • Coimbatore • Madurai</span>
            <span className="hidden sm:inline">GSTIN: 33AAAPV1234F1Z8</span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <div 
            id="brand-logo-btn"
            onClick={() => setActiveView('landing')}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform duration-200">
              <Wrench className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-white group-hover:text-amber-400 transition-colors">
                  VEL AUTOMOBILE
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 font-bold tracking-widest uppercase">
                  TN
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium tracking-wide flex items-center gap-1.5">
                <span>வேல் ஆட்டோமொபைல் ஒர்க்ஷாப்</span>
                <span className="text-slate-600">•</span>
                <span className="text-amber-500 font-semibold">Est. 2011</span>
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            <button
              id="nav-home-btn"
              onClick={() => setActiveView('landing')}
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeView === 'landing' ? 'text-amber-400 bg-slate-800' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              {t.home}
            </button>

            <button
              id="nav-services-btn"
              onClick={() => {
                setActiveView('landing');
                setTimeout(() => {
                  document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50 rounded-lg transition-colors"
            >
              {t.services}
            </button>

            <button
              id="nav-about-btn"
              onClick={() => {
                setActiveView('landing');
                setTimeout(() => {
                  document.getElementById('about-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50 rounded-lg transition-colors"
            >
              {t.about}
            </button>

            <button
              id="nav-contact-btn"
              onClick={() => {
                setActiveView('landing');
                setTimeout(() => {
                  document.getElementById('contact-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50 rounded-lg transition-colors"
            >
              {t.contact}
            </button>

            {/* Quick Track Modal Trigger */}
            <button
              id="nav-track-trigger-btn"
              onClick={() => setShowSearchModal(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>{t.trackRepair}</span>
            </button>
          </nav>

          {/* Action Buttons & Language Switcher */}
          <div className="hidden md:flex items-center gap-3">
            {/* Language Toggle */}
            <div className="flex items-center bg-slate-800/90 p-1 rounded-lg border border-slate-700">
              <button
                id="lang-en-btn"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 text-xs font-semibold rounded ${
                  language === 'en' 
                    ? 'bg-amber-500 text-slate-950 shadow' 
                    : 'text-slate-400 hover:text-white'
                } transition-all`}
              >
                English
              </button>
              <button
                id="lang-ta-btn"
                onClick={() => setLanguage('ta')}
                className={`px-2.5 py-1 text-xs font-semibold rounded ${
                  language === 'ta' 
                    ? 'bg-amber-500 text-slate-950 shadow' 
                    : 'text-slate-400 hover:text-white'
                } transition-all`}
              >
                தமிழ்
              </button>
            </div>

            {/* Customer Portal Button */}
            <button
              id="nav-customer-portal-btn"
              onClick={() => setActiveView('customer-portal')}
              className={`flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg transition-all ${
                activeView === 'customer-portal'
                  ? 'bg-slate-800 text-amber-400 border border-amber-500/40 shadow-sm'
                  : 'bg-slate-800/60 text-slate-200 hover:bg-slate-800 border border-slate-700 hover:border-slate-600'
              }`}
            >
              <User className="w-4 h-4 text-amber-400" />
              <span>{isCustomerLoggedIn ? (customerName || 'My Portal') : t.customerPortal}</span>
            </button>

            {/* Owner / Admin Button */}
            <button
              id="nav-owner-portal-btn"
              onClick={() => setActiveView('admin-dashboard')}
              className={`flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg transition-all ${
                activeView === 'admin-dashboard'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                  : 'bg-slate-800/60 text-slate-200 hover:bg-slate-800 border border-slate-700 hover:border-slate-600'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>{t.ownerPortal}</span>
            </button>

            {/* Book Service Quick Button */}
            <button
              id="nav-book-service-quick-btn"
              onClick={() => setActiveView('booking')}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm rounded-lg shadow-md shadow-amber-500/20 hover:shadow-amber-500/30 transition-all"
            >
              <Calendar className="w-4 h-4" />
              <span>{t.bookService}</span>
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center gap-2 md:hidden">
            {/* Mobile Language Pill */}
            <button
              id="mobile-lang-toggle-btn"
              onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
              className="p-1.5 text-xs font-bold text-amber-400 bg-slate-800 rounded border border-slate-700"
            >
              {language === 'en' ? 'தமிழ்' : 'EN'}
            </button>

            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white border border-slate-700"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 px-4 pt-3 pb-6 space-y-3">
          <div className="grid grid-cols-2 gap-2 pb-2 border-b border-slate-800">
            <button
              id="mobile-nav-home-btn"
              onClick={() => {
                setActiveView('landing');
                setMobileMenuOpen(false);
              }}
              className="p-2.5 text-center text-sm font-medium text-slate-200 bg-slate-800/80 rounded-lg"
            >
              {t.home}
            </button>
            <button
              id="mobile-nav-services-btn"
              onClick={() => {
                setActiveView('landing');
                setMobileMenuOpen(false);
                setTimeout(() => {
                  document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="p-2.5 text-center text-sm font-medium text-slate-200 bg-slate-800/80 rounded-lg"
            >
              {t.services}
            </button>
            <button
              id="mobile-nav-about-btn"
              onClick={() => {
                setActiveView('landing');
                setMobileMenuOpen(false);
                setTimeout(() => {
                  document.getElementById('about-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="p-2.5 text-center text-sm font-medium text-slate-200 bg-slate-800/80 rounded-lg"
            >
              {t.about}
            </button>
            <button
              id="mobile-nav-contact-btn"
              onClick={() => {
                setActiveView('landing');
                setMobileMenuOpen(false);
                setTimeout(() => {
                  document.getElementById('contact-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="p-2.5 text-center text-sm font-medium text-slate-200 bg-slate-800/80 rounded-lg"
            >
              {t.contact}
            </button>
          </div>

          <div className="space-y-2 pt-1">
            <button
              id="mobile-nav-book-btn"
              onClick={() => {
                setActiveView('booking');
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold rounded-lg shadow"
            >
              <Calendar className="w-4 h-4" />
              <span>{t.bookService}</span>
            </button>

            <button
              id="mobile-nav-customer-btn"
              onClick={() => {
                setActiveView('customer-portal');
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-800 text-amber-400 font-semibold rounded-lg border border-amber-500/30"
            >
              <User className="w-4 h-4" />
              <span>{t.customerPortal}</span>
            </button>

            <button
              id="mobile-nav-admin-btn"
              onClick={() => {
                setActiveView('admin-dashboard');
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-800/80 text-slate-200 font-semibold rounded-lg border border-slate-700"
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>{t.ownerPortal}</span>
            </button>

            <button
              id="mobile-nav-track-btn"
              onClick={() => {
                setShowSearchModal(true);
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-800/50 text-slate-300 text-sm font-medium rounded-lg border border-slate-700"
            >
              <Search className="w-4 h-4 text-amber-400" />
              <span>{t.trackRepair}</span>
            </button>
          </div>
        </div>
      )}

      {/* Quick Search Repair Modal */}
      {showSearchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                  <Search className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">{t.trackRepair}</h3>
                  <p className="text-xs text-slate-400">Live 5-step repair status tracking</p>
                </div>
              </div>
              <button 
                id="close-search-modal-btn"
                onClick={() => { setShowSearchModal(false); setSearchError(''); }}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleQuickSearch} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  {t.searchByReg}
                </label>
                <div className="relative">
                  <input
                    id="quick-track-input"
                    type="text"
                    value={quickSearchInput}
                    onChange={(e) => setQuickSearchInput(e.target.value)}
                    placeholder="e.g. TN 07 CB 4921 or VEL-TN-2026-101"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 font-mono text-base tracking-wide uppercase"
                    autoFocus
                  />
                  <div className="absolute right-3 top-3.5 text-xs text-amber-500 font-bold">
                    TN PLATE
                  </div>
                </div>
                {searchError && (
                  <p className="text-rose-400 text-xs mt-2 font-medium">{searchError}</p>
                )}
              </div>

              {/* Quick demo links */}
              <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 text-xs space-y-1.5">
                <span className="text-slate-400 font-medium">Try quick sample registrations:</span>
                <div className="flex flex-wrap gap-2 pt-1 font-mono">
                  <button
                    type="button"
                    onClick={() => setQuickSearchInput('TN 07 CB 4921')}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700"
                  >
                    TN 07 CB 4921 (Creta)
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickSearchInput('TN 38 BJ 8842')}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700"
                  >
                    TN 38 BJ 8842 (Swift)
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickSearchInput('TN 01 AW 9090')}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700"
                  >
                    TN 01 AW 9090 (Nexon EV)
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  id="cancel-search-btn"
                  onClick={() => { setShowSearchModal(false); setSearchError(''); }}
                  className="px-4 py-2 text-sm text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="submit-quick-search-btn"
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm rounded-xl transition-colors"
                >
                  {t.trackButton}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
