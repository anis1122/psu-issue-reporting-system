
import React, { useState, useEffect } from 'react';
import { X, Search, Package, Clock, CheckCircle2, AlertCircle, MapPin, User, ArrowRight, Loader2, Calendar } from 'lucide-react';
import { apiService } from '../services/apiService';
import { Issue, IssueStatus } from '../types';

interface CheckStatusModalProps {
  onClose: () => void;
  initialTicketId?: string;
}

export const CheckStatusModal: React.FC<CheckStatusModalProps> = ({ onClose, initialTicketId }) => {
  const [searchId, setSearchId] = useState(initialTicketId || '');
  const [ticket, setTicket] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  // Helper to trigger search
  const performSearch = async (id: string) => {
    if (!id.trim()) return;
    setLoading(true);
    setError('');
    setTicket(null);
    setHasSearched(true);
    
    try {
        // Simulate network delay slightly longer for effect
        await new Promise(r => setTimeout(r, 600));
        const found = await apiService.getIssueById(id);
        
        if (found) {
            setTicket(found);
        } else {
            setError('ไม่พบข้อมูลการแจ้งปัญหาตามหมายเลขที่ระบุ กรุณาตรวจสอบความถูกต้อง');
        }
    } catch (e) {
        setError('เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง');
    } finally {
        setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      performSearch(searchId);
  };

  // Auto-search on mount if ID provided
  useEffect(() => {
      if (initialTicketId) {
          performSearch(initialTicketId);
      }
  }, [initialTicketId]);

  const getStatusColor = (s: IssueStatus) => {
    switch(s) {
        case 'completed': return 'bg-green-100 text-green-700 border-green-200';
        case 'in-progress': return 'bg-blue-100 text-blue-700 border-blue-200';
        case 'waiting': return 'bg-orange-100 text-orange-700 border-orange-200';
        case 'cancelled': return 'bg-slate-100 text-slate-500 border-slate-200';
        default: return 'bg-yellow-50 text-yellow-700 border-yellow-200';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-900/40 animate-fade-in backdrop-blur-sm"
        onClick={onClose}
      ></div>
      
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden animate-fade-in-up flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
           <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-psu-blue shadow-inner border border-blue-100">
                <Package className="w-5 h-5" />
             </div>
             <div>
                <h2 className="text-lg font-bold text-psu-blue leading-tight">ติดตามสถานะ</h2>
                <p className="text-slate-500 text-xs">Guest Tracking System</p>
             </div>
           </div>
           <button 
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 transition-colors bg-white hover:bg-slate-100 rounded-full p-2 border border-slate-100 shadow-sm"
            >
              <X className="w-5 h-5" />
           </button>
        </div>

        {/* Content Area - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* Search Bar */}
          <form onSubmit={handleSubmit} className="flex gap-2 relative mb-6">
            <div className="relative flex-1">
                <input 
                   type="text" 
                   value={searchId}
                   onChange={(e) => setSearchId(e.target.value)}
                   placeholder="กรอกเลขใบงาน (เช่น TRK-2024...)" 
                   className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-psu-blue outline-none transition-all font-mono text-sm uppercase"
                />
                <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
            </div>
            <button 
               type="submit"
               disabled={loading || !searchId}
               className="bg-psu-blue hover:bg-[#002C5B] text-white px-5 rounded-xl font-bold text-sm shadow-md transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center"
            >
               {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Check'}
            </button>
          </form>

          {/* Logic Display */}
          {loading ? (
             <div className="py-12 flex flex-col items-center justify-center text-slate-400 animate-fade-in">
                 <Loader2 className="w-8 h-8 animate-spin mb-3 text-psu-blue" />
                 <p className="text-sm font-medium">กำลังค้นหาข้อมูล...</p>
             </div>
          ) : ticket ? (
             <div className="animate-fade-in-up">
                 {/* Status Card */}
                 <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 mb-6 relative overflow-hidden">
                     <div className={`absolute top-0 left-0 w-1 h-full ${ticket.status === 'completed' ? 'bg-green-500' : ticket.status === 'in-progress' ? 'bg-blue-500' : 'bg-yellow-500'}`}></div>
                     
                     <div className="flex justify-between items-start mb-3">
                         <span className="font-mono text-xs font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{ticket.id}</span>
                         <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(ticket.status)}`}>
                             {ticket.status}
                         </span>
                     </div>
                     
                     <h3 className="text-lg font-bold text-slate-800 mb-2 leading-snug">{ticket.topic}</h3>
                     
                     <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                         <div className="flex items-center gap-1.5">
                             <MapPin className="w-3.5 h-3.5 text-psu-blue" />
                             {ticket.location}
                         </div>
                         <div className="flex items-center gap-1.5">
                             <Calendar className="w-3.5 h-3.5 text-psu-blue" />
                             {new Date(ticket.reportedDate).toLocaleDateString()}
                         </div>
                     </div>
                 </div>

                 {/* Timeline */}
                 <div className="relative pl-4 space-y-6">
                     <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-slate-100"></div>
                     
                     {/* 1. Created */}
                     <div className="relative pl-6">
                         <div className="absolute left-0 top-1.5 w-4 h-4 rounded-full bg-white border-4 border-slate-300 z-10"></div>
                         <div className="text-xs font-bold text-slate-500 mb-0.5">Reported</div>
                         <div className="text-[11px] text-slate-400 mb-1">{new Date(ticket.reportedDate).toLocaleString()}</div>
                         <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                             Issue reported via Guest Form.
                         </p>
                     </div>

                     {/* 2. Assigned (Mock logic based on data) */}
                     {ticket.assignedTo && (
                        <div className="relative pl-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
                            <div className="absolute left-0 top-1.5 w-4 h-4 rounded-full bg-white border-4 border-blue-400 z-10"></div>
                            <div className="text-xs font-bold text-blue-600 mb-0.5">Assigned</div>
                            <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                                <p className="text-sm font-bold text-blue-800 mb-1">Assigned to {ticket.assignedTo}</p>
                                <p className="text-xs text-blue-600">Staff is investigating the issue.</p>
                            </div>
                        </div>
                     )}

                     {/* 3. Completed (Mock) */}
                     {ticket.status === 'completed' && (
                        <div className="relative pl-6 animate-fade-in" style={{ animationDelay: '0.2s' }}>
                            <div className="absolute left-0 top-1.5 w-4 h-4 rounded-full bg-white border-4 border-green-500 z-10"></div>
                            <div className="text-xs font-bold text-green-600 mb-0.5">Resolved</div>
                            <div className="p-3 bg-green-50 rounded-xl border border-green-100 flex items-start gap-3">
                                <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                                <div>
                                    <p className="text-sm font-bold text-green-800">Maintenance Completed</p>
                                    <p className="text-xs text-green-600 mt-0.5">The issue has been resolved. Thank you for reporting.</p>
                                </div>
                            </div>
                        </div>
                     )}

                     {/* Latest Comment (Public only) */}
                     {ticket.comments.filter(c => !c.isInternal).length > 0 && (
                        <div className="relative pl-6 animate-fade-in">
                            <div className="absolute left-0 top-1.5 w-4 h-4 rounded-full bg-white border-4 border-orange-300 z-10"></div>
                            <div className="text-xs font-bold text-slate-500 mb-0.5">Latest Update</div>
                            {ticket.comments.filter(c => !c.isInternal).slice(-1).map(c => (
                                <div key={c.id} className="p-3 bg-white border border-slate-200 rounded-xl shadow-sm">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs font-bold text-slate-700">{c.user}</span>
                                        <span className="text-[10px] text-slate-400">{new Date(c.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                                    </div>
                                    <p className="text-sm text-slate-600">{c.message}</p>
                                </div>
                            ))}
                        </div>
                     )}
                 </div>
             </div>
          ) : hasSearched ? (
             <div className="py-10 flex flex-col items-center justify-center text-center animate-fade-in">
                 <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
                    <AlertCircle className="w-8 h-8 text-red-400" />
                 </div>
                 <h3 className="text-slate-800 font-bold mb-1">ไม่พบข้อมูล</h3>
                 <p className="text-slate-500 text-sm max-w-xs">{error}</p>
             </div>
          ) : (
             <div className="py-12 flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200">
                <div className="w-16 h-16 rounded-full bg-white border border-slate-100 flex items-center justify-center mb-3 shadow-sm">
                   <Package className="w-8 h-8 opacity-20" />
                </div>
                <p className="text-sm font-medium">กรอกรหัสเพื่อเริ่มค้นหา</p>
                <p className="text-xs mt-1">เช่น TRK-9922 หรือ TRK-9921</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};
