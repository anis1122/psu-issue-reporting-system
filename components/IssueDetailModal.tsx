
import React, { useState } from 'react';
import { X, Send, MapPin, Clock, User, AlertTriangle, Briefcase, Check, ChevronDown, Lock, ExternalLink, Building2, CheckCircle } from 'lucide-react';
import { Issue, IssueStatus, Priority, UserRole } from '../types';
import { apiService } from '../services/apiService';

interface IssueDetailModalProps {
  issue: Issue;
  onClose: () => void;
  userRole?: UserRole; // To determine permissions
  onUpdate?: () => void; // Trigger refresh on parent
}

export const IssueDetailModal: React.FC<IssueDetailModalProps> = ({ issue, onClose, userRole = UserRole.STAFF, onUpdate }) => {
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentIssue, setCurrentIssue] = useState<Issue>(issue);
  const [isInternalComment, setIsInternalComment] = useState(false);

  // Determine Responsible Unit based on category (Mock Logic)
  const getResponsibleUnit = (cat: string) => {
      const c = cat.toLowerCase();
      if (c.includes('it') || c.includes('wifi')) return 'Center for Digital Tech (IT)';
      if (c.includes('safety')) return 'Security Division';
      if (c.includes('clean')) return 'Housekeeping Unit';
      return 'Facilities Management Division';
  };

  // Status Colors
  const getStatusColor = (s: IssueStatus) => {
      switch(s) {
          case 'completed': return 'bg-green-100 text-green-700 border-green-200';
          case 'in-progress': return 'bg-blue-100 text-blue-700 border-blue-200';
          case 'waiting': return 'bg-orange-100 text-orange-700 border-orange-200';
          case 'cancelled': return 'bg-slate-100 text-slate-500 border-slate-200';
          default: return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      }
  };

  const handleSendComment = async () => {
      if(!comment.trim()) return;
      setIsSubmitting(true);
      try {
          const updated = await apiService.addComment(
              currentIssue.id, 
              comment, 
              userRole === UserRole.STAFF ? 'Admin' : 'Student', 
              userRole,
              isInternalComment
          );
          setCurrentIssue(updated);
          setComment('');
          onUpdate?.();
      } catch (e) {
          console.error(e);
      } finally {
          setIsSubmitting(false);
      }
  };

  const handleStatusChange = async (newStatus: IssueStatus) => {
      if (newStatus === currentIssue.status) return;
      try {
          const updated = await apiService.updateIssue(currentIssue.id, { status: newStatus }, 'Admin');
          setCurrentIssue(updated);
          onUpdate?.();
      } catch(e) { console.error(e); }
  };

  const handleAssign = async () => {
      const assignee = prompt("Assign to (Team or Person):", currentIssue.assignedTo || '');
      if (assignee !== null && assignee !== currentIssue.assignedTo) {
         try {
             const updated = await apiService.updateIssue(currentIssue.id, { assignedTo: assignee, status: 'in-progress' }, 'Admin');
             setCurrentIssue(updated);
             onUpdate?.();
         } catch(e) { console.error(e); }
      }
  };

  const openGoogleMaps = () => {
      const query = encodeURIComponent(`${currentIssue.location} Prince of Songkla University`);
      window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-6">
      <div className="absolute inset-0 bg-slate-900/50 animate-fade-in backdrop-blur-md" onClick={onClose}></div>
      
      <div className="relative w-full max-w-5xl h-[90vh] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row animate-fade-in-up">
        
        {/* Left Column: Details */}
        <div className="flex-1 p-6 md:p-8 overflow-y-auto border-b md:border-b-0 md:border-r border-slate-100 bg-white relative">
           {/* Header Actions */}
           <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold text-slate-500 bg-slate-50 px-3 py-1 rounded-lg border border-slate-100 select-all">{currentIssue.id}</span>
                  {userRole === UserRole.STAFF ? (
                      <div className="relative group">
                          <button className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border flex items-center gap-1 ${getStatusColor(currentIssue.status)}`}>
                             {currentIssue.status} <ChevronDown className="w-3 h-3" />
                          </button>
                          {/* Status Dropdown */}
                          <div className="absolute top-full left-0 z-50 w-40 pt-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 delay-1000 group-hover:delay-0 transform origin-top-left -mt-1">
                              <div className="bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden ring-1 ring-slate-900/5">
                                  {['pending', 'in-progress', 'waiting', 'completed', 'cancelled'].map((s) => (
                                      <button 
                                        key={s}
                                        onClick={() => handleStatusChange(s as IssueStatus)}
                                        className={`w-full text-left px-4 py-2.5 text-xs font-bold hover:bg-slate-50 capitalize flex items-center justify-between group/item ${s === currentIssue.status ? 'bg-blue-50/50 text-psu-blue' : 'text-slate-700'}`}
                                      >
                                          {s}
                                          {s === currentIssue.status && <Check className="w-3 h-3" />}
                                      </button>
                                  ))}
                              </div>
                          </div>
                      </div>
                  ) : (
                    <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${getStatusColor(currentIssue.status)}`}>
                        {currentIssue.status}
                    </div>
                  )}
              </div>
              
              {/* Due Date Badge */}
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
                  <Clock className="w-3.5 h-3.5" />
                  <span>SLA Due: {new Date(currentIssue.dueDate).toLocaleDateString()}</span>
                  <a href="#" className="ml-1 text-psu-blue hover:underline text-[10px] font-bold">Policy</a>
              </div>
           </div>

           <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-4 leading-tight">{currentIssue.topic}</h2>

           <div className="flex flex-wrap gap-3 mb-8">
              <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white shadow-sm ${
                  currentIssue.priority === 'critical' ? 'bg-red-500' : currentIssue.priority === 'high' ? 'bg-orange-500' : 'bg-blue-400'
              }`}>
                 <AlertTriangle className="w-3.5 h-3.5" /> {currentIssue.priority.toUpperCase()} Priority
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-50 text-slate-600 border border-slate-100">
                 <Briefcase className="w-3.5 h-3.5" /> {currentIssue.category}
              </span>
              {/* Responsible Unit Badge */}
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-800 border border-blue-100">
                 <Building2 className="w-3.5 h-3.5" /> {getResponsibleUnit(currentIssue.category)}
              </span>
           </div>

           <div className="bg-slate-50/50 p-6 rounded-2xl mb-8 border border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider">Description</h3>
              <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{currentIssue.description}</p>
           </div>

           {/* Resolution Summary (Show only if completed) */}
           {currentIssue.status === 'completed' && (
              <div className="bg-green-50 p-6 rounded-2xl mb-8 border border-green-100 animate-fade-in">
                  <h3 className="text-sm font-bold text-green-800 mb-2 uppercase tracking-wider flex items-center gap-2">
                     <CheckCircle className="w-4 h-4" /> Resolution Summary
                  </h3>
                  <p className="text-green-700 text-sm leading-relaxed">
                      The maintenance team has resolved the issue. Equipment has been repaired/replaced and tested. Thank you for your report.
                  </p>
                  <div className="mt-3 text-[10px] font-bold text-green-600 uppercase">Resolved by: Maintenance Team A • {new Date().toLocaleDateString()}</div>
              </div>
           )}

           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-soft group hover:border-psu-blue/30 transition-colors">
                 <div className="flex justify-between items-center mb-2">
                    <div className="text-xs text-slate-400 uppercase font-bold">Location</div>
                    <button 
                        onClick={openGoogleMaps}
                        className="text-[10px] font-bold text-psu-blue hover:underline flex items-center gap-1 bg-blue-50 px-2 py-0.5 rounded-full"
                    >
                        Open in Maps <ExternalLink className="w-3 h-3" />
                    </button>
                 </div>
                 <div className="flex items-center gap-2 text-slate-700 font-medium">
                    <MapPin className="w-5 h-5 text-psu-blue" /> {currentIssue.location}
                 </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-soft">
                 <div className="text-xs text-slate-400 uppercase font-bold mb-2">Reported By</div>
                 <div className="flex items-center gap-2 text-slate-700 font-medium">
                    <User className="w-5 h-5 text-psu-blue" /> {currentIssue.reportedBy}
                 </div>
                 <div className="text-xs text-slate-400 mt-1">{new Date(currentIssue.reportedDate).toLocaleString()}</div>
              </div>
           </div>

           <div className="mt-8 pt-8 border-t border-slate-50">
              <h3 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider">Assignment</h3>
              <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-soft">
                 <div className="w-12 h-12 rounded-full bg-blue-50 text-psu-blue flex items-center justify-center font-bold text-lg">
                    {currentIssue.assignedTo ? currentIssue.assignedTo.charAt(0) : '?'}
                 </div>
                 <div className="flex-1">
                    <div className="text-sm font-bold text-slate-700">{currentIssue.assignedTo || 'Unassigned'}</div>
                    <div className="text-xs text-slate-400">Main Responsible</div>
                 </div>
                 {userRole === UserRole.STAFF && (
                     <button 
                        onClick={handleAssign}
                        className="px-4 py-2 bg-white border border-slate-200 text-slate-600 text-sm font-bold rounded-lg hover:border-psu-blue hover:text-psu-blue transition-all"
                     >
                        {currentIssue.assignedTo ? 'Re-assign' : 'Assign'}
                     </button>
                 )}
              </div>
           </div>
        </div>

        {/* Right Column: Timeline & Chat */}
        <div className="w-full md:w-[400px] bg-slate-50 flex flex-col h-full border-l border-slate-100">
           <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-white">
              <h3 className="font-bold text-slate-700 flex items-center gap-2">
                 <Clock className="w-5 h-5 text-slate-400" /> Activity Timeline
              </h3>
              <button onClick={onClose} className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors">
                 <X className="w-5 h-5" />
              </button>
           </div>

           <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="relative pl-6 border-l-2 border-slate-200 space-y-8">
                 {/* Creation Log */}
                 <div className="relative">
                    <div className="absolute -left-[29px] top-1 w-3 h-3 rounded-full bg-white border-4 border-slate-300"></div>
                    <div className="text-xs text-slate-400 mb-1 font-medium">{new Date(currentIssue.reportedDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                    <div className="text-xs text-slate-600 bg-white p-3 rounded-lg shadow-sm border border-slate-100">
                        <span className="font-bold text-slate-800">Issue Reported</span> via {userRole === UserRole.GUEST ? 'Guest Form' : 'Portal'}
                    </div>
                 </div>

                 {/* Comments Mapping */}
                 {currentIssue.comments.map(c => (
                    <div key={c.id} className={`relative ${c.isInternal && userRole !== UserRole.STAFF ? 'hidden' : ''}`}>
                       <div className={`absolute -left-[29px] top-1 w-3 h-3 rounded-full bg-white border-4 ${c.role === UserRole.STAFF ? 'border-psu-blue' : 'border-green-400'}`}></div>
                       <div className="text-xs text-slate-400 mb-1 font-medium">{new Date(c.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                       <div className={`p-3 rounded-2xl rounded-tl-none shadow-sm border text-sm ${c.isInternal ? 'bg-amber-50 border-amber-100' : 'bg-white border-slate-100'}`}>
                          <div className="flex justify-between items-center mb-1">
                              <span className="font-bold text-slate-800 text-xs">{c.user}</span>
                              {c.isInternal && <span className="text-[9px] font-bold bg-amber-200 text-amber-800 px-1 rounded flex items-center gap-0.5"><Lock className="w-2 h-2" /> Note</span>}
                          </div>
                          <div className="text-slate-600">{c.message}</div>
                       </div>
                    </div>
                 ))}
              </div>
           </div>

           {/* Input Area */}
           <div className="p-4 bg-white border-t border-slate-200">
              {userRole === UserRole.STAFF && (
                  <div className="flex items-center gap-2 mb-2 px-1">
                      <label className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={isInternalComment} 
                            onChange={(e) => setIsInternalComment(e.target.checked)}
                            className="rounded border-slate-300 text-amber-500 focus:ring-amber-500" 
                          />
                          <span className="text-xs font-bold text-slate-500">Internal Note (Hidden from Student)</span>
                      </label>
                  </div>
              )}
              <div className="relative">
                 <input 
                   type="text" 
                   value={comment}
                   onChange={(e) => setComment(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && handleSendComment()}
                   placeholder={isInternalComment ? "Add an internal note..." : "Type a comment or update..."}
                   className={`w-full pl-5 pr-14 py-3.5 rounded-2xl border outline-none transition-all text-sm ${isInternalComment ? 'bg-amber-50 border-amber-200 focus:border-amber-400' : 'bg-slate-50 border-slate-200 focus:bg-white focus:border-psu-blue'}`}
                   disabled={isSubmitting}
                 />
                 <button 
                    onClick={handleSendComment}
                    disabled={isSubmitting || !comment.trim()}
                    className="absolute right-2 top-2 p-1.5 bg-psu-blue text-white rounded-xl hover:bg-[#002C5B] transition-colors shadow-md disabled:opacity-50"
                 >
                    <Send className="w-4 h-4" />
                 </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
