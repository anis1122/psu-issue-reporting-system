
import React, { useState } from 'react';
import { Globe, Search, ArrowRight, ShieldCheck, Zap, Smartphone, User, Info, Wifi, Wind, Lightbulb, Sparkles, Droplets, Map, Phone, Clock, FileText, Lock } from 'lucide-react';
import { useLanguage } from './LanguageContext';

interface LandingPageProps {
  onOpenLogin: (tab?: 'student' | 'staff') => void;
  onOpenStatus: (ticketId?: string) => void;
  onQuickReport: (category: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenLogin, onOpenStatus, onQuickReport }) => {
  const { language, toggleLanguage, t } = useLanguage();
  const [trackInput, setTrackInput] = useState('');

  const handleTrackKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
        onOpenStatus(trackInput);
    }
  };

  return (
    <div className="relative h-screen w-full flex flex-col font-sans bg-[#F8FAFC] selection:bg-psu-blue/10 selection:text-psu-blue overflow-hidden">
      
      {/* 1. Background Image with Blur */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat blur-sm scale-105"
            style={{ 
                backgroundImage: "url('/background.jpg')" 
            }}
        ></div>
        <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px]"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#F8FAFC] via-transparent to-transparent"></div>
      </div>

      {/* 2. Navbar (Fixed height) */}
      <nav className="relative z-20 w-full bg-white/75 backdrop-blur-md shadow-sm border-b border-white/40 shrink-0">
        <div className="flex items-center justify-between px-6 py-3 max-w-6xl mx-auto w-full">
            {/* Logo Section */}
            <div className="flex items-center gap-4 cursor-pointer group" onClick={() => window.location.reload()}>
            <img 
                src="/psu-logo.png" 
                alt="PSU Logo" 
                className="h-8 sm:h-6 w-auto object-contain transition-transform group-hover:scale-105" 
            />
            
            <div className="h-6 w-px bg-slate-400/30 hidden sm:block"></div>
            
            <div className="hidden sm:block">
                <div className="text-psu-blue font-bold leading-none tracking-tight text-lg">IRS</div>
                <div className="text-[10px] text-slate-600 font-bold tracking-wide uppercase opacity-80">Service Portal</div>
            </div>
            </div>

            <div className="flex items-center gap-3">
            <button 
                onClick={toggleLanguage}
                className="flex items-center gap-1.5 text-slate-600 hover:text-psu-blue bg-white hover:bg-slate-50 px-3 py-1.5 rounded-full transition-all text-xs font-bold border border-slate-200 hover:border-psu-blue/30 shadow-sm"
            >
                <Globe className="w-3.5 h-3.5" />
                <span>{language === 'th' ? 'TH' : 'EN'}</span>
            </button>

            <button 
                onClick={() => onOpenLogin('student')}
                className="hidden sm:flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-psu-blue px-4 py-1.5 rounded-full bg-white hover:bg-slate-50 transition-all border border-slate-200 hover:border-psu-blue/30 shadow-sm"
            >
                {t('nav.login_short')} <ArrowRight className="w-3.5 h-3.5" />
            </button>
            </div>
        </div>
      </nav>

      {/* 3. Main Hero (Flex-1 to center vertically) */}
      <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 flex flex-col items-center justify-center text-center py-2">
         
         <div className="flex flex-col items-center gap-4 sm:gap-6 w-full">
            {/* System Status Pill */}
            <div className="animate-fade-in-up">
                <button 
                onClick={() => onOpenStatus()}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 backdrop-blur border border-slate-200 text-[10px] font-bold text-slate-600 shadow-sm hover:border-psu-blue/30 transition-colors"
                >
                    <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75 animate-ping"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    {t('landing.status')}
                </button>
            </div>

            {/* Title & Desc */}
            <div className="space-y-2 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                <h1 className="text-3xl md:text-5xl font-bold text-slate-800 tracking-tight leading-tight drop-shadow-sm">
                    {t('landing.title')}
                </h1>
                <p className="text-sm md:text-base text-slate-600 max-w-lg mx-auto leading-relaxed font-light">
                    {t('landing.description')}
                </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 w-full justify-center animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                <button 
                onClick={() => onQuickReport('')}
                className="bg-psu-blue text-white h-12 px-8 rounded-xl font-bold text-sm shadow-xl shadow-blue-900/20 hover:shadow-2xl hover:shadow-blue-900/30 hover:-translate-y-1 hover:bg-[#002C5B] transition-all flex items-center justify-center gap-2 min-w-[180px]"
                >
                    <Smartphone className="w-4 h-4" />
                    {t('landing.cta.report')}
                </button>
                <button 
                onClick={() => onOpenLogin('student')}
                className="bg-white/80 backdrop-blur text-slate-700 h-12 px-8 rounded-xl font-bold text-sm border border-slate-200 hover:border-psu-blue hover:text-psu-blue hover:bg-white hover:shadow-lg transition-all flex items-center justify-center gap-2 min-w-[180px]"
                >
                    <User className="w-4 h-4" />
                    {t('landing.cta.login_secondary')}
                </button>
            </div>

            {/* Tracking Bar */}
            <div className="w-full max-w-sm animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                <div className="relative group">
                    <div className="absolute inset-0 bg-blue-200/50 rounded-xl blur-xl opacity-0 group-hover:opacity-40 transition-opacity duration-500"></div>
                    <div className="relative bg-white/80 backdrop-blur p-1 rounded-xl border border-slate-200 shadow-lg shadow-slate-200/50 flex items-center gap-2 focus-within:ring-2 focus-within:ring-psu-blue/10 focus-within:border-psu-blue/50 transition-all">
                        <Search className="w-4 h-4 text-slate-400 ml-2" />
                        <input 
                        type="text"
                        value={trackInput}
                        onChange={(e) => setTrackInput(e.target.value)}
                        onKeyDown={handleTrackKeyDown}
                        placeholder={t('track.placeholder')}
                        className="flex-1 bg-transparent border-none outline-none text-xs font-medium text-slate-700 placeholder:text-slate-400 h-9 w-full"
                        />
                        <button 
                        onClick={() => onOpenStatus(trackInput)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 h-9 rounded-lg text-[10px] font-bold transition-colors"
                        >
                        {t('track.btn')}
                        </button>
                    </div>
                </div>
                
                <div className="mt-2 flex flex-col sm:flex-row items-center justify-center gap-2 text-[10px] text-slate-500 font-medium">
                    <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1">
                            <Info className="w-3 h-3" /> {t('track.hint')}
                        </span>
                        <span className="hidden sm:inline w-0.5 h-0.5 rounded-full bg-slate-300"></span>
                        <span className="hover:text-psu-blue cursor-pointer transition-colors" onClick={() => onOpenLogin('staff')}>
                        {t('landing.link.staff')}
                        </span>
                    </div>
                </div>
            </div>

            {/* Compact Categories */}
            <div className="w-full animate-fade-in-up mt-4" style={{ animationDelay: '0.4s' }}>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 opacity-80">Quick Services</p>
                <div className="flex flex-wrap justify-center gap-3 sm:gap-5">
                {[
                    { id: 'it', icon: Wifi, label: 'Wi-Fi' },
                    { id: 'facilities', icon: Wind, label: 'Air Con' },
                    { id: 'facilities', icon: Lightbulb, label: 'Lights' },
                    { id: 'cleaning', icon: Sparkles, label: 'Clean' },
                    { id: 'facilities', icon: Droplets, label: 'Water' },
                    { id: 'safety', icon: ShieldCheck, label: 'Safety' },
                ].map((item, idx) => (
                    <button 
                        key={idx} 
                        onClick={() => onQuickReport(item.id)}
                        className="flex flex-col items-center gap-2 group"
                    >
                        <div className="w-10 h-10 rounded-xl bg-white/80 backdrop-blur border border-slate-100 shadow-sm flex items-center justify-center text-slate-500 group-hover:text-psu-blue group-hover:border-psu-blue/30 group-hover:shadow-md group-hover:-translate-y-1 transition-all duration-300">
                        <item.icon className="w-4 h-4" />
                        </div>
                        <span className="text-[9px] font-bold text-slate-500 group-hover:text-slate-700 transition-colors">{item.label}</span>
                    </button>
                ))}
                </div>
            </div>
         </div>
      </main>

      {/* 4. Compact Footer */}
      <footer className="relative z-10 shrink-0 border-t border-slate-200/60 bg-white/60 backdrop-blur-sm">
         <div className="max-w-6xl mx-auto px-6 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] text-slate-500">
             
             {/* Left Info */}
             <div className="flex items-center gap-4 sm:gap-6">
                 <div className="flex items-center gap-1.5">
                     <Clock className="w-3 h-3 text-psu-blue" />
                     <span className="font-medium">08:30 - 16:30</span>
                 </div>
                 <div className="w-px h-3 bg-slate-300 hidden sm:block"></div>
                 <a href="tel:074282000" className="flex items-center gap-1.5 text-red-600 font-bold hover:underline">
                     <Phone className="w-3 h-3" />
                     <span>Emergency: 074-28-2000</span>
                 </a>
             </div>

             {/* Right Legal */}
             <div className="flex items-center gap-4 opacity-80 font-medium">
                 <span>© 2024 PSU</span>
                 <a href="#" className="hover:text-psu-blue">Privacy</a>
                 <a href="#" className="hover:text-psu-blue">Terms</a>
             </div>
         </div>
      </footer>
    </div>
  );
};
