
import React, { useState, useEffect } from 'react';
import { PlusCircle, List, Wifi, Wind, Lightbulb, Droplets, Sparkles, ShieldCheck, X, ChevronRight, Clock, CheckCircle2, Phone, Search, BellRing, ArrowRight, User, Loader2, MapPin, Camera, AlertOctagon, Megaphone } from 'lucide-react';
import { AppView, Issue } from '../types';
import { IssueDetailModal } from './IssueDetailModal';
import { ToastType } from './Toast';
import { apiService } from '../services/apiService';

interface StudentHomeProps {
  onNavigate: (view: AppView) => void;
  onQuickReport: (category: string) => void;
  onTrackTicket: (id: string) => void;
  onFilterNavigate: (status: string) => void; // New callback for stat clicking
  addToast?: (message: string, type?: ToastType) => void;
}

export const StudentHome: React.FC<StudentHomeProps> = ({ onNavigate, onQuickReport, onTrackTicket, onFilterNavigate, addToast }) => {
  const [trackId, setTrackId] = useState('');
  const [viewingTicket, setViewingTicket] = useState<Issue | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  
  // Real Data State
  const [activeTickets, setActiveTickets] = useState<Issue[]>([]);
  const [stats, setStats] = useState({ open: 0, progress: 0, waiting: 0, completed: 0 });
  const [isLoadingTickets, setIsLoadingTickets] = useState(true);

  // Quick Report Modal State
  const [quickReportModal, setQuickReportModal] = useState<{ isOpen: boolean; category: string; icon?: React.ElementType }>({
      isOpen: false, category: '', icon: undefined
  });
  const [quickForm, setQuickForm] = useState({ location: '', description: '', files: [] as File[] });
  const [isSubmittingQuick, setIsSubmittingQuick] = useState(false);

  // Mock Announcements
  const announcements = [
      { id: 1, title: 'Maintenance: Building 5 Network', date: 'Oct 26', type: 'maintenance' },
      { id: 2, title: 'Library AC Service Scheduled', date: 'Oct 28', type: 'maintenance' },
      { id: 3, title: 'Safety Inspection: Dormitory 1', date: 'Nov 01', type: 'info' }
  ];

  // Fetch real tickets on mount
  useEffect(() => {
    const fetchActiveTickets = async () => {
        try {
            const allIssues = await apiService.getIssues();
            
            // Calculate Stats for Student
            const s = {
                open: allIssues.filter(i => i.status === 'pending').length,
                progress: allIssues.filter(i => i.status === 'in-progress').length,
                waiting: allIssues.filter(i => i.status === 'waiting').length,
                completed: allIssues.filter(i => i.status === 'completed').length,
            };
            setStats(s);

            // Filter only active issues (not completed/cancelled) and take recent 3
            const active = allIssues
                .filter(i => i.status !== 'completed' && i.status !== 'cancelled')
                .sort((a, b) => new Date(b.reportedDate).getTime() - new Date(a.reportedDate).getTime())
                .slice(0, 3);
            setActiveTickets(active);
        } catch (error) {
            console.error("Failed to load active tickets", error);
        } finally {
            setIsLoadingTickets(false);
        }
    };
    fetchActiveTickets();
  }, []);

  const handleTrackSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!trackId.trim()) return;
    
    setIsSearching(true);
    try {
        const foundTicket = await apiService.getIssueById(trackId.trim());
        
        if (foundTicket) {
            setViewingTicket(foundTicket);
            addToast?.('Ticket found!', 'success');
        } else {
            addToast?.(`Ticket ID "${trackId}" not found.`, 'error');
        }
    } catch (error) {
        addToast?.('Error searching for ticket.', 'error');
    } finally {
        setIsSearching(false);
    }
  };

  const openQuickReport = (id: string, icon: React.ElementType) => {
      setQuickReportModal({ isOpen: true, category: id, icon });
      setQuickForm({ location: '', description: '', files: [] });
  };

  const submitQuickReport = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!quickForm.location || !quickForm.description) {
          addToast?.('Please fill in location and description', 'error');
          return;
      }
      setIsSubmittingQuick(true);
      try {
          const payload = new FormData();
          payload.append('topic', `Quick Report: ${quickReportModal.category}`);
          payload.append('category', quickReportModal.category);
          payload.append('location', quickForm.location);
          payload.append('description', quickForm.description);
          payload.append('priority', 'medium');
          payload.append('reportedBy', 'Student (Quick)');
          
          quickForm.files.forEach(f => payload.append('files', f));

          await apiService.addIssueWithFiles(payload);
          addToast?.('Quick report submitted!', 'success');
          setQuickReportModal({ isOpen: false, category: '', icon: undefined });
          // Refresh list
          const allIssues = await apiService.getIssues();
          setActiveTickets(allIssues.filter(i => i.status !== 'completed' && i.status !== 'cancelled').slice(0, 3));
      } catch (err) {
          addToast?.('Failed to submit', 'error');
      } finally {
          setIsSubmittingQuick(false);
      }
  };

  // Improved Progress Stepper Logic
  const getProgressState = (currentStatus: string, stepIndex: number) => {
      // 1: Pending/Received, 2: Processing/Waiting, 3: Completed
      let activeStep = 1;
      if (currentStatus === 'in-progress' || currentStatus === 'waiting') activeStep = 2;
      if (currentStatus === 'completed') activeStep = 3;

      if (stepIndex < activeStep) return 'completed';
      if (stepIndex === activeStep) return 'current';
      return 'pending';
  };

  // Logic to determine SLA Color based on fake calculation
  const getSLAColorStyle = (status: string) => {
      // In a real app, compare dueDate with Now
      // Mocking for visual demo:
      if (status === 'waiting') return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      return 'bg-blue-50 text-psu-blue border-blue-100';
  };

  return (
    <>
    <div className="space-y-6 animate-fade-in-up pb-24 relative">
      
      {/* 1. Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Hello, Somchai 👋</h1>
          <p className="text-slate-500 text-sm">Student ID: 6310110xxx • Engineering</p>
        </div>
        
        {/* Clickable Stats Grid */}
        <div className="grid grid-cols-4 gap-2 w-full md:w-auto">
            {[
                { label: 'Open', val: stats.open, bg: 'bg-slate-100', text: 'text-slate-600', filter: 'pending' },
                { label: 'Working', val: stats.progress, bg: 'bg-blue-50', text: 'text-psu-blue', filter: 'in-progress' },
                { label: 'Waiting', val: stats.waiting, bg: 'bg-orange-50', text: 'text-orange-600', filter: 'waiting' },
                { label: 'Done', val: stats.completed, bg: 'bg-green-50', text: 'text-green-600', filter: 'completed' },
            ].map((s, idx) => (
                <button 
                    key={idx} 
                    onClick={() => onFilterNavigate(s.filter)}
                    className={`p-2 rounded-xl ${s.bg} text-center min-w-[70px] border border-transparent hover:border-slate-300 hover:scale-105 transition-all cursor-pointer`}
                >
                    <div className={`text-lg font-bold ${s.text} leading-none`}>{s.val}</div>
                    <div className="text-[9px] font-bold text-slate-400 uppercase mt-1">{s.label}</div>
                </button>
            ))}
        </div>
      </div>

      {/* 2. Primary Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         
         {/* Report Cards */}
         <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button 
               onClick={() => onNavigate(AppView.STUDENT_REPORT)}
               className="relative overflow-hidden bg-psu-blue text-white p-6 rounded-3xl shadow-lg shadow-blue-200/50 hover:shadow-xl hover:-translate-y-1 transition-all group text-left"
            >
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-full -mr-6 -mt-6 transition-transform group-hover:scale-110"></div>
               <div className="relative z-10 flex flex-col h-full justify-between">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mb-3 backdrop-blur-sm">
                     <PlusCircle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                     <h2 className="text-xl font-bold mb-0.5">Report Issue</h2>
                     <p className="text-blue-100 text-xs">Takes 1-2 mins • Photo supported</p>
                  </div>
               </div>
            </button>

            <button 
               onClick={() => onNavigate(AppView.ALL_ISSUES)}
               className="bg-white text-slate-700 p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md hover:border-psu-blue/30 hover:-translate-y-1 transition-all group text-left flex flex-col justify-between"
            >
               <div className="flex justify-between items-start w-full">
                   <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center mb-3 group-hover:bg-blue-50 transition-colors">
                      <List className="w-5 h-5 text-slate-400 group-hover:text-psu-blue" />
                   </div>
                   {activeTickets.length > 0 && (
                       <span className="bg-red-50 text-red-600 px-2 py-0.5 rounded-full text-[10px] font-bold border border-red-100">
                           {activeTickets.length} Active
                       </span>
                   )}
               </div>
               <div>
                  <h2 className="text-xl font-bold mb-0.5 text-slate-800">My Reports</h2>
                  <p className="text-slate-400 text-xs">Last updated: {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
               </div>
            </button>
         </div>

         {/* Tracking Box */}
         <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col justify-center">
            <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Track by Ticket ID</label>
            </div>
            <form onSubmit={handleTrackSearch} className="relative">
               <input 
                 type="text" 
                 value={trackId}
                 onChange={(e) => setTrackId(e.target.value)}
                 placeholder="TRK-2024-0001" 
                 disabled={isSearching}
                 className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-psu-blue focus:ring-2 focus:ring-psu-blue/10 transition-all outline-none font-mono text-sm uppercase disabled:opacity-50"
               />
               <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
               <button 
                  type="submit" 
                  disabled={isSearching}
                  className="absolute right-2 top-2 p-1.5 bg-white border border-slate-200 rounded-lg hover:border-psu-blue hover:text-psu-blue transition-colors shadow-sm disabled:opacity-50"
               >
                  {isSearching ? <Loader2 className="w-3 h-3 animate-spin" /> : <ArrowRight className="w-3 h-3" />}
               </button>
            </form>
            <div className="mt-3 text-[10px] text-slate-400 text-center">
                For guests? <a href="#" onClick={(e) => { e.preventDefault(); addToast?.('Please use the main landing page for email tracking', 'info'); }} className="text-psu-blue font-bold hover:underline">Track by Email / Phone</a>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* 4. Active Tickets (Left Col) */}
         <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
               <h3 className="font-bold text-slate-800 flex items-center gap-2">
                 <Clock className="w-5 h-5 text-psu-blue" /> Recent Activity
               </h3>
               {activeTickets.length > 0 && (
                   <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-bold">
                       3 Most Recent
                   </span>
               )}
            </div>

            <div className="space-y-3">
               {isLoadingTickets ? (
                   <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        <Loader2 className="w-8 h-8 text-slate-300 mx-auto mb-2 animate-spin" />
                        <p className="text-sm text-slate-400">Loading tickets...</p>
                   </div>
               ) : activeTickets.length > 0 ? (
                   activeTickets.map(ticket => (
                     <div key={ticket.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                        
                        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-4">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xs font-bold text-slate-400 font-mono bg-slate-50 px-1.5 rounded">{ticket.id}</span>
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${ticket.priority === 'critical' ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'}`}>
                                        {ticket.priority}
                                    </span>
                                </div>
                                <h4 className="font-bold text-slate-800 text-sm sm:text-base">{ticket.topic}</h4>
                                <div className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                                     <MapPin className="w-3 h-3" /> {ticket.location}
                                </div>
                            </div>
                            
                            <div className="flex items-start justify-end">
                                <div className="text-right">
                                    <div className="text-[10px] font-bold text-slate-400 uppercase">SLA Remaining</div>
                                    <div className={`text-xs font-bold px-2 py-1 rounded inline-block mt-0.5 border ${getSLAColorStyle(ticket.status)}`}>
                                        48h 20m
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Professional Stepper */}
                        <div className="relative flex items-center justify-between pt-2 px-4 pb-2">
                            <div className="absolute left-0 top-1/2 w-full h-0.5 bg-slate-100 -z-10 mt-[-6px]"></div>
                            
                            {[1, 2, 3].map(stepIndex => {
                                const labels = ['Reported', 'Processing', 'Resolved'];
                                const state = getProgressState(ticket.status, stepIndex);
                                
                                return (
                                    <div key={stepIndex} className="flex flex-col items-center gap-1.5 bg-white px-2">
                                        <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 transition-all duration-300
                                            ${state === 'completed' ? 'bg-green-500 border-green-500' : 
                                              state === 'current' ? 'bg-white border-psu-blue shadow-[0_0_0_4px_rgba(0,60,113,0.1)]' : 
                                              'bg-white border-slate-200'}`}>
                                            {state === 'completed' && <CheckCircle2 className="w-3 h-3 text-white" />}
                                            {state === 'current' && <div className="w-2 h-2 rounded-full bg-psu-blue animate-pulse"></div>}
                                        </div>
                                        <span className={`text-[10px] font-bold uppercase tracking-wide transition-colors
                                            ${state === 'completed' ? 'text-green-600' : 
                                              state === 'current' ? 'text-psu-blue' : 
                                              'text-slate-300'}`}>
                                            {labels[stepIndex - 1]}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>

                        <button 
                             onClick={(e) => { e.stopPropagation(); setViewingTicket(ticket); }}
                             className="absolute bottom-4 right-4 text-xs font-bold text-slate-400 hover:text-psu-blue flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                             Details <ChevronRight className="w-3 h-3" />
                        </button>
                     </div>
                   ))
               ) : (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                     <CheckCircle2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                     <p className="text-sm text-slate-400">No active tickets. Everything is good!</p>
                  </div>
               )}
            </div>
         </div>

         {/* 5. Sidebar: Quick Report, Announcements, Contacts (Right Col) */}
         <div className="space-y-6">
            
            {/* Quick Report Grid */}
            <div>
                <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
                   <Wifi className="w-5 h-5 text-psu-blue" /> Quick Report
                </h3>
                <div className="grid grid-cols-2 gap-3">
                   {[
                     { id: 'it', label: 'Wi-Fi / Net', icon: Wifi, color: 'text-blue-500', bg: 'bg-blue-50' },
                     { id: 'facilities', label: 'Air Con', icon: Wind, color: 'text-cyan-500', bg: 'bg-cyan-50' },
                     { id: 'facilities', label: 'Electricity', icon: Lightbulb, color: 'text-yellow-500', bg: 'bg-yellow-50' },
                     { id: 'cleaning', label: 'Cleaning', icon: Sparkles, color: 'text-purple-500', bg: 'bg-purple-50' },
                     { id: 'facilities', label: 'Plumbing', icon: Droplets, color: 'text-blue-400', bg: 'bg-blue-50' },
                     { id: 'safety', label: 'Safety', icon: ShieldCheck, color: 'text-red-500', bg: 'bg-red-50' },
                   ].map((item, idx) => (
                     <button 
                       key={idx}
                       onClick={() => openQuickReport(item.id, item.icon)}
                       className="flex flex-col items-center justify-center p-3 bg-white border border-slate-100 rounded-2xl hover:border-psu-blue/30 hover:shadow-md transition-all group active:scale-95"
                     >
                        <div className={`w-9 h-9 rounded-full ${item.bg} ${item.color} flex items-center justify-center mb-2 group-hover:scale-110 transition-transform`}>
                           <item.icon className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] sm:text-xs font-bold text-slate-600 group-hover:text-psu-blue text-center">{item.label}</span>
                     </button>
                   ))}
                </div>
            </div>

            {/* Announcements Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4 text-sm">
                    <Megaphone className="w-4 h-4 text-orange-500" /> Announcements
                </h3>
                <div className="space-y-4">
                    {announcements.map(ann => (
                        <div key={ann.id} className="flex gap-3 items-start group cursor-pointer">
                            <div className="w-10 h-10 bg-slate-50 rounded-lg flex flex-col items-center justify-center shrink-0 border border-slate-100 group-hover:border-psu-blue/30 transition-colors">
                                <span className="text-[9px] font-bold text-slate-400 uppercase">{ann.date.split(' ')[0]}</span>
                                <span className="text-sm font-bold text-slate-800">{ann.date.split(' ')[1]}</span>
                            </div>
                            <div>
                                <h4 className="text-xs font-bold text-slate-700 group-hover:text-psu-blue transition-colors leading-tight">{ann.title}</h4>
                                <span className="text-[10px] text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded mt-1 inline-block uppercase font-bold">{ann.type}</span>
                            </div>
                        </div>
                    ))}
                </div>
                <button className="w-full mt-4 text-[10px] font-bold text-slate-400 hover:text-psu-blue transition-colors">
                    View All Notices
                </button>
            </div>

            {/* Quick Contacts */}
            <div className="bg-gradient-to-br from-psu-blue to-[#002C5B] rounded-2xl p-5 text-white shadow-lg">
                <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                    <AlertOctagon className="w-4 h-4 text-red-400" /> Urgent Contact
                </h3>
                <div className="space-y-3">
                    <div className="flex justify-between items-center text-xs border-b border-white/10 pb-2">
                        <span className="opacity-80">Security (24h)</span>
                        <span className="font-bold text-red-300">074-28-2000</span>
                    </div>
                    <div className="flex justify-between items-center text-xs border-b border-white/10 pb-2">
                        <span className="opacity-80">Facilities</span>
                        <span className="font-bold text-yellow-300">074-28-2222</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                        <span className="opacity-80">IT Center</span>
                        <span className="font-bold text-blue-300">074-28-2111</span>
                    </div>
                </div>
            </div>

         </div>
      </div>
    </div>

      {/* Detail Modal for Tracking Result */}
      {viewingTicket && (
        <IssueDetailModal 
          issue={viewingTicket} 
          onClose={() => setViewingTicket(null)} 
        />
      )}

      {/* Quick Report Modal */}
      {quickReportModal.isOpen && (
         <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
             <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setQuickReportModal(prev => ({ ...prev, isOpen: false }))}></div>
             <div className="bg-white rounded-3xl p-6 w-full max-w-sm relative z-10 animate-fade-in-up shadow-2xl">
                 <div className="flex items-center gap-3 mb-4">
                     <div className="w-10 h-10 bg-blue-50 text-psu-blue rounded-full flex items-center justify-center">
                         {quickReportModal.icon && <quickReportModal.icon className="w-5 h-5" />}
                     </div>
                     <div>
                         <h3 className="text-lg font-bold text-slate-800">Quick Report</h3>
                         <p className="text-xs text-slate-500">Category: {quickReportModal.category}</p>
                     </div>
                     <button onClick={() => setQuickReportModal(prev => ({ ...prev, isOpen: false }))} className="ml-auto text-slate-400 hover:text-slate-600">
                         <X className="w-5 h-5" />
                     </button>
                 </div>
                 
                 <form onSubmit={submitQuickReport} className="space-y-4">
                     <div>
                         <label className="text-xs font-bold text-slate-500 uppercase">Location <span className="text-red-500">*</span></label>
                         <input 
                            autoFocus
                            type="text" 
                            placeholder="e.g. Building 5, Room 201"
                            value={quickForm.location}
                            onChange={e => setQuickForm({...quickForm, location: e.target.value})}
                            className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 outline-none focus:border-psu-blue text-sm mt-1"
                         />
                     </div>
                     <div>
                         <label className="text-xs font-bold text-slate-500 uppercase">Detail <span className="text-red-500">*</span></label>
                         <textarea 
                            rows={2}
                            placeholder="Describe the issue briefly..."
                            value={quickForm.description}
                            onChange={e => setQuickForm({...quickForm, description: e.target.value})}
                            className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 outline-none focus:border-psu-blue text-sm mt-1 resize-none"
                         />
                     </div>
                     <div className="p-3 border border-dashed border-slate-200 rounded-xl flex items-center justify-center gap-2 text-slate-500 text-xs cursor-pointer hover:bg-slate-50">
                         <Camera className="w-4 h-4" /> Add Photo (Optional)
                     </div>
                     <button 
                        type="submit" 
                        disabled={isSubmittingQuick}
                        className="w-full bg-psu-blue text-white py-3 rounded-xl font-bold hover:bg-[#002C5B] transition-colors disabled:opacity-70 flex items-center justify-center gap-2"
                     >
                        {isSubmittingQuick ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Report'}
                     </button>
                 </form>
             </div>
         </div>
      )}
    </>
  );
};
