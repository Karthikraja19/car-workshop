import React, { useState } from 'react';
import { MessageCircle, X, Send, Wrench, ShieldAlert } from 'lucide-react';
import { useWorkshop } from '../context/WorkshopContext';
import { WORKSHOP_DETAILS } from '../data/initialData';

export const WhatsAppButton: React.FC = () => {
  const { language } = useWorkshop();
  const [isOpen, setIsOpen] = useState(false);
  const [userMsg, setUserMsg] = useState('');

  const workshopPhone = `91${WORKSHOP_DETAILS.phone}`;

  const handleSendPredefined = (text: string) => {
    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/${workshopPhone}?text=${encoded}`, '_blank');
    setIsOpen(false);
  };

  const handleCustomSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userMsg.trim()) return;
    const defaultPrefix = language === 'ta' 
      ? `வணக்கம் ${WORKSHOP_DETAILS.name}! `
      : `Hello ${WORKSHOP_DETAILS.name}, `;
    const encoded = encodeURIComponent(defaultPrefix + userMsg);
    window.open(`https://wa.me/${workshopPhone}?text=${encoded}`, '_blank');
    setUserMsg('');
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Popover */}
      {isOpen && (
        <div className="mb-3 w-80 sm:w-96 bg-slate-900 border border-emerald-500/40 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-md animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-emerald-600 px-4 py-3.5 flex items-center justify-between text-white">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold">
                <MessageCircle className="w-5 h-5 fill-white" />
              </div>
              <div>
                <h4 className="font-bold text-sm leading-none">{WORKSHOP_DETAILS.name} WhatsApp</h4>
                <p className="text-[11px] text-emerald-100 mt-1 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-ping inline-block" />
                  <span>Service Desk (Tamil & English)</span>
                </p>
              </div>
            </div>
            <button 
              id="close-whatsapp-popover-btn"
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick choices */}
          <div className="p-4 space-y-3 bg-slate-950/90 text-xs">
            <p className="text-slate-300 font-medium">
              {language === 'ta' 
                ? 'எவ்வாறு உங்களுக்கு உதவலாம்?' 
                : 'How can our service team assist you today?'}
            </p>

            <div className="space-y-2">
              <button
                id="wa-quick-opt-1"
                onClick={() => handleSendPredefined(
                  language === 'ta'
                    ? `வணக்கம், எனது காருக்கு சர்வீஸ் முன்பதிவு செய்ய விரும்புகிறேன்.`
                    : `Hi ${WORKSHOP_DETAILS.name}, I would like to book a car service.`
                )}
                className="w-full text-left p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 flex items-center gap-2 transition-colors"
              >
                <Wrench className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{language === 'ta' ? 'சர்வீஸ் முன்பதிவு செய்ய' : 'Book a Car Service'}</span>
              </button>

              <button
                id="wa-quick-opt-2"
                onClick={() => handleSendPredefined(
                  language === 'ta'
                    ? 'வணக்கம், எனது கார் அவசர பழுது அல்லது பிரேக்டவுன் ஏற்பட்டுள்ளது. உதவி தேவை!'
                    : 'URGENT: My vehicle has broken down in Tamil Nadu. Need immediate roadside assistance!'
                )}
                className="w-full text-left p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-rose-300 border border-rose-900/40 flex items-center gap-2 transition-colors"
              >
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{language === 'ta' ? 'அவசர பிரேக்டவுன் உதவி' : 'Urgent Breakdown Support'}</span>
              </button>

              <button
                id="wa-quick-opt-3"
                onClick={() => handleSendPredefined(
                  language === 'ta'
                    ? 'வணக்கம், எனது காரின் ரிப்பேர் மதிப்பீடு மற்றும் உதிரிபாகங்கள் விலை விபரம் தேவை.'
                    : 'Hello, I need an estimate quote for vehicle service and repair.'
                )}
                className="w-full text-left p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 flex items-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{language === 'ta' ? 'ரிப்பேர் கட்டண மதிப்பீடு கேட்க' : 'Request Repair Cost Estimate'}</span>
              </button>
            </div>

            {/* Custom Input */}
            <form onSubmit={handleCustomSend} className="pt-2 border-t border-slate-800 flex gap-2">
              <input
                id="wa-custom-msg-input"
                type="text"
                value={userMsg}
                onChange={(e) => setUserMsg(e.target.value)}
                placeholder={language === 'ta' ? 'செய்தியை தட்டச்சு செய்க...' : 'Type your question...'}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white placeholder:text-slate-500 text-xs focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                id="wa-send-btn"
                className="p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl flex items-center justify-center transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Trigger Button */}
      <button
        id="floating-whatsapp-btn"
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex items-center gap-2.5 bg-emerald-600 hover:bg-emerald-500 text-white p-3.5 sm:px-4 sm:py-3.5 rounded-full shadow-2xl shadow-emerald-900/60 hover:scale-105 transition-all duration-200"
        aria-label="WhatsApp Support"
      >
        <div className="relative">
          <MessageCircle className="w-6 h-6 fill-white" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 border-2 border-emerald-600 rounded-full animate-ping" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 border-2 border-emerald-600 rounded-full" />
        </div>
        <span className="hidden sm:inline font-bold text-sm tracking-wide">
          {language === 'ta' ? 'வாட்ஸ்அப் உதவி' : 'Quick WhatsApp'}
        </span>
      </button>
    </div>
  );
};
