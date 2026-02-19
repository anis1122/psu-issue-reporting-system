
import React, { useState, useRef, useEffect } from 'react';
import { 
  LayoutDashboard, PlusCircle, List, User, LogOut, Menu, 
  ChevronRight, Bell, Zap, Home, X, Settings, HelpCircle,
  MessageSquare, AlertTriangle, Check, Search, Phone, ExternalLink, Globe, FileText
} from 'lucide-react';
import { UserRole, AppView } from '../types';

interface DashboardLayoutProps {
  children: React.ReactNode;
  userRole: UserRole;
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
  onOpenStatus: () => void; // New prop to trigger status modal from sidebar
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ 
  children, 
  userRole, 
  currentView,
  onNavigate,
  onLogout,
  onOpenStatus
}) => {
  const [showTicker, setShowTicker] = useState(true);
  
  // Dropdown States
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Mock Notifications
  const notifications = [
    { id: 1, title: 'Critical Alert', msg: 'Water leak reported at Bldg 5', time: '2m ago', type: 'critical' },
    { id: 2, title: 'New Task', msg: 'You were assigned to #TRK-9921', time: '15m ago', type: 'info' },
    { id: 3, title: 'System', msg: 'Maintenance scheduled for tonight', time: '1h ago', type: 'system' },
    { id: 4, title: 'SLA Warning', msg: 'Ticket #TRK-9918 due in 2 hours', time: '3h ago', type: 'warning' },
  ];

  const NavItem = ({ view, icon: Icon, label }: { view: AppView, icon: React.ElementType, label: string }) => {
    const isActive = currentView === view;
    return (
      <button 
        onClick={() => onNavigate(view)}
        className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors duration-200 mb-1 ${
          isActive 
            ? 'bg-psu-blue-soft text-psu-blue shadow-none font-bold' 
            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
        }`}
      >
        <Icon className={`w-4 h-4 transition-transform duration-200 ${isActive ? 'text-psu-blue' : 'text-slate-400 group-hover:text-slate-600'}`} />
        <span className="flex-1 text-left">{label}</span>
        {isActive && <ChevronRight className="w-3.5 h-3.5 text-psu-blue" />}
      </button>
    );
  };

  const ActionItem = ({ onClick, icon: Icon, label }: { onClick: () => void, icon: React.ElementType, label: string }) => {
    return (
      <button 
        onClick={onClick}
        className="group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors duration-200 mb-1"
      >
        <Icon className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
        <span className="flex-1 text-left">{label}</span>
      </button>
    );
  };

  const renderSidebarContent = () => {
      // --- GUEST MENU ---
      if (userRole === UserRole.GUEST) {
          return (
              <>
                  <div className="px-3 pb-2 mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                     <User className="w-3 h-3" /> General User
                  </div>
                  <NavItem view={AppView.STUDENT_REPORT} icon={PlusCircle} label="แจ้งปัญหา (Report Issue)" />
                  {/* Special Action Item for Tracking Modal */}
                  <ActionItem onClick={onOpenStatus} icon={Search} label="ติดตามงาน (Track Status)" />
                  <NavItem view={AppView.HELP} icon={HelpCircle} label="ช่วยเหลือ / FAQ" />
                  
                  <div className="mt-auto pt-6 px-3">
                      <div className="h-px bg-slate-100 mb-4"></div>
                      <a href="https://www.psu.ac.th" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[11px] font-bold text-slate-400 hover:text-psu-blue transition-colors mb-2">
                          <Globe className="w-3.5 h-3.5" /> PSU Main Website
                      </a>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400">
                           <FileText className="w-3 h-3" /> Privacy Policy
                      </div>
                  </div>
              </>
          );
      }

      // --- STUDENT MENU ---
      if (userRole === UserRole.STUDENT) {
          return (
              <>
                  <div className="px-3 pb-2 mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Student Menu</div>
                  <NavItem view={AppView.STUDENT_HOME} icon={Home} label="Home (Dashboard)" />
                  <NavItem view={AppView.STUDENT_REPORT} icon={PlusCircle} label="Report Issue" />
                  <NavItem view={AppView.ALL_ISSUES} icon={List} label="My Reports & Status" />
                  
                  <div className="px-3 pb-2 mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Support</div>
                  <NavItem view={AppView.HELP} icon={HelpCircle} label="Help & Contact" />
                  <NavItem view={AppView.PROFILE} icon={User} label="My Profile" />
              </>
          );
      }

      // --- STAFF MENU ---
      return (
          <>
             <div className="px-3 pb-2 mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Management</div>
             <NavItem view={AppView.ADMIN_DASHBOARD} icon={LayoutDashboard} label="Operation Center" />
             <NavItem view={AppView.ALL_ISSUES} icon={List} label="All Issues (List)" />
             
             <div className="px-3 pb-2 mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Account</div>
             <NavItem view={AppView.PROFILE} icon={User} label="Profile" />
          </>
      );
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden font-sans">
      
      {/* Sidebar - Compact & Enterprise (Increased z-index to 40 to sit above ticker) */}
      <aside className="w-64 bg-white border-r border-slate-100 hidden md:flex flex-col z-40 shadow-[4px_0_24px_rgba(0,0,0,0.01)]">
        <div className="h-14 flex items-center px-5 border-b border-slate-50">
           <div className="text-psu-blue text-xl font-bold tracking-tight">PSU</div>
           <div className="h-5 w-px bg-slate-100 mx-3"></div>
           <div className="text-[10px] text-slate-500 font-bold leading-tight uppercase tracking-wider">Service<br/>Portal</div>
        </div>

        <div className="flex-1 py-3 px-3 space-y-0.5 overflow-y-auto flex flex-col">
           {renderSidebarContent()}
        </div>

        <div className="p-3 border-t border-slate-50">
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 transition-colors duration-200"
          >
            <LogOut className="w-4 h-4" />
            {userRole === UserRole.GUEST ? 'Exit / Home' : 'Sign Out'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        
        {/* Service Status Ticker - Ultra Compact & Dismissible */}
        {showTicker && (
          <div className="bg-slate-800 text-white text-[10px] py-1 px-4 overflow-hidden flex items-center justify-between gap-4 z-30 shadow-sm relative">
             <div className="flex items-center gap-3 overflow-hidden">
                <span className="font-bold flex items-center gap-1.5 text-yellow-400 whitespace-nowrap"><Zap className="w-3 h-3 fill-yellow-400" /> STATUS:</span>
                <div className="opacity-90 font-light truncate">
                  Maintenance scheduled for Building 5 WiFi Access Points (Oct 26, 22:00 - 24:00)
                </div>
             </div>
             <button 
               onClick={() => setShowTicker(false)} 
               className="p-0.5 hover:bg-white/10 rounded text-slate-400 hover:text-white transition-colors"
             >
               <X className="w-3 h-3" />
             </button>
          </div>
        )}

        {/* Header - Compact */}
        <header className="h-14 bg-white border-b border-slate-50 flex items-center justify-between px-6 z-10 sticky top-0 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-4 md:hidden">
            <button className="text-slate-500 hover:text-slate-700 p-2 rounded-lg hover:bg-slate-50">
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-bold text-psu-blue text-lg">PSU IRS</span>
          </div>
          
          <div className="ml-auto flex items-center gap-4">
             
             {/* 1. Notification Bell */}
             <div className="relative" ref={notifRef}>
                <button 
                  onClick={() => { setIsNotifOpen(!isNotifOpen); setIsProfileOpen(false); }}
                  className={`relative p-2 rounded-full transition-all duration-200 ${isNotifOpen ? 'bg-blue-50 text-psu-blue' : 'text-slate-500 hover:text-psu-blue hover:bg-slate-50'}`}
                >
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
                </button>

                {/* Notification Dropdown */}
                {isNotifOpen && (
                  <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50 animate-fade-in-up origin-top-right">
                      <div className="px-4 py-3 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Notifications</h3>
                          <button className="text-[10px] font-bold text-psu-blue hover:underline flex items-center gap-1">
                             <Check className="w-3 h-3" /> Mark all read
                          </button>
                      </div>
                      <div className="max-h-[320px] overflow-y-auto">
                          {notifications.map((n) => (
                             <div key={n.id} className="px-4 py-3 border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer flex gap-3 group">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                                   n.type === 'critical' ? 'bg-red-50 text-red-500' :
                                   n.type === 'warning' ? 'bg-orange-50 text-orange-500' :
                                   'bg-blue-50 text-psu-blue'
                                }`}>
                                   {n.type === 'critical' ? <AlertTriangle className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                   <div className="flex justify-between items-start mb-0.5">
                                      <span className={`text-xs font-bold ${n.type === 'critical' ? 'text-red-600' : 'text-slate-700'}`}>{n.title}</span>
                                      <span className="text-[10px] text-slate-400 whitespace-nowrap">{n.time}</span>
                                   </div>
                                   <p className="text-xs text-slate-500 leading-snug group-hover:text-slate-700 transition-colors">{n.msg}</p>
                                </div>
                             </div>
                          ))}
                      </div>
                      <div className="p-2 bg-slate-50 text-center border-t border-slate-100">
                          <button className="text-xs font-bold text-slate-500 hover:text-psu-blue transition-colors">View All History</button>
                      </div>
                  </div>
                )}
             </div>

             <div className="h-5 w-px bg-slate-100 hidden sm:block"></div>

             {/* 2. User Profile */}
             <div className="relative" ref={profileRef}>
                <button 
                  onClick={() => { setIsProfileOpen(!isProfileOpen); setIsNotifOpen(false); }}
                  className="flex items-center gap-3 cursor-pointer group focus:outline-none"
                >
                    <div className="text-right hidden sm:block">
                      <div className="text-xs font-bold text-slate-700 group-hover:text-psu-blue transition-colors">
                          {userRole === UserRole.GUEST ? 'Guest User' : 'Somchai J.'}
                      </div>
                      <div className="text-[9px] font-medium text-slate-400 uppercase tracking-wider">{userRole}</div>
                    </div>
                    <div className={`w-9 h-9 rounded-full bg-psu-blue-soft flex items-center justify-center text-psu-blue font-bold border-2 shadow-sm transition-all ${isProfileOpen ? 'border-blue-200 ring-2 ring-blue-100' : 'border-white group-hover:border-blue-100'}`}>
                      <User className="w-4 h-4" />
                    </div>
                </button>

                {/* Profile Dropdown */}
                {isProfileOpen && (
                   <div className="absolute right-0 top-full mt-3 w-60 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50 animate-fade-in-up origin-top-right">
                      {userRole !== UserRole.GUEST && (
                          <div className="p-4 border-b border-slate-50 bg-slate-50/80">
                             <div className="text-sm font-bold text-slate-800">Somchai Jaidee</div>
                             <div className="text-xs text-slate-500 truncate">somchai.j@psu.ac.th</div>
                             <div className="mt-2 text-[10px] inline-block bg-blue-100 text-psu-blue px-2 py-0.5 rounded font-bold uppercase tracking-wide">
                                {userRole}
                             </div>
                          </div>
                      )}
                      
                      {/* Guest Dropdown is simplified */}
                      {userRole === UserRole.GUEST ? (
                          <div className="p-2">
                             <button className="w-full text-left px-3 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-psu-blue rounded-xl flex items-center gap-2.5 transition-colors">
                                <Settings className="w-4 h-4 text-slate-400" /> Language: EN/TH
                             </button>
                          </div>
                      ) : (
                          <div className="p-2 space-y-0.5">
                             <button 
                               onClick={() => { onNavigate(AppView.PROFILE); setIsProfileOpen(false); }}
                               className="w-full text-left px-3 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-psu-blue rounded-xl flex items-center gap-2.5 transition-colors"
                             >
                                <User className="w-4 h-4 text-slate-400" /> My Profile
                             </button>
                             <button className="w-full text-left px-3 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-psu-blue rounded-xl flex items-center gap-2.5 transition-colors">
                                <Settings className="w-4 h-4 text-slate-400" /> Settings
                             </button>
                          </div>
                      )}

                      <div className="h-px bg-slate-50 mx-2"></div>

                      <div className="p-2">
                         <button 
                           onClick={onLogout}
                           className="w-full text-left px-3 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl flex items-center gap-2.5 transition-colors"
                         >
                            <LogOut className="w-4 h-4" /> {userRole === UserRole.GUEST ? 'Exit to Landing' : 'Sign Out'}
                         </button>
                      </div>
                   </div>
                )}
             </div>

          </div>
        </header>

        {/* Scrollable Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth bg-[#F8FAFC]">
          <div className="max-w-[1600px] mx-auto h-full flex flex-col">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
