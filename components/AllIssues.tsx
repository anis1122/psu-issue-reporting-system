
import React, { useState, useEffect } from 'react';
import { Search, Filter, Clock, AlertTriangle, CheckCircle2, Calendar, User, MapPin, Download, Building } from 'lucide-react';
import { Issue, Priority, UserRole } from '../types';
import { IssueDetailModal } from './IssueDetailModal';
import { apiService } from '../services/apiService';

interface AllIssuesProps {
  initialSearchTerm?: string;
  initialFilterStatus?: string;
  userRole?: UserRole;
}

export const AllIssues: React.FC<AllIssuesProps> = ({ initialSearchTerm = '', initialFilterStatus = 'all', userRole }) => {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [filterStatus, setFilterStatus] = useState(initialFilterStatus);
  const [filterBuilding, setFilterBuilding] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
  
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);

  useEffect(() => {
    const fetchIssues = async () => {
      setLoading(true);
      try {
        const data = await apiService.getIssues();
        // If student, mock filter to show only own issues (in real app, API handles this)
        // For demo, we just show all but conceptually this is "My Reports"
        setIssues(data);
      } catch (error) {
        console.error("Failed to load issues", error);
      } finally {
        setLoading(false);
      }
    };
    fetchIssues();
  }, []);

  const getPriorityColor = (p: Priority) => {
    switch (p) {
      case 'critical': return 'bg-rose-500 text-white';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-amber-400 text-white';
      case 'low': return 'bg-blue-400 text-white';
      default: return 'bg-gray-400';
    }
  };

  const filteredIssues = issues.filter(issue => {
    const matchesStatus = filterStatus === 'all' || issue.status === filterStatus;
    const matchesBuilding = filterBuilding === 'all' || issue.location.includes(filterBuilding);
    const matchesPriority = filterPriority === 'all' || issue.priority === filterPriority;
    const matchesSearch = issue.topic.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          issue.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          issue.location.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch && matchesBuilding && matchesPriority;
  });

  // Clear search handler
  const clearSearch = () => {
    setSearchTerm('');
    setFilterStatus('all');
    setFilterBuilding('all');
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
             {userRole === UserRole.STUDENT ? 'My Reports' : 'All Issues'}
             {searchTerm && <span className="text-psu-blue text-lg font-medium">/ "{searchTerm}"</span>}
          </h1>
          <p className="text-slate-500 text-sm">
             {userRole === UserRole.STUDENT ? 'Track status and history of your reported problems.' : 'Manage and track reported problems across campus.'}
          </p>
        </div>
        
        {userRole !== UserRole.STUDENT && (
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:border-psu-blue hover:text-psu-blue transition-colors shadow-sm">
                <Download className="w-4 h-4" /> Export CSV
            </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-center animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="relative group w-full md:w-auto flex-1">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 group-focus-within:text-psu-blue transition-colors" />
              <input 
                type="text" 
                placeholder="Search ID, Location..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-transparent focus:bg-white focus:border-psu-blue outline-none transition-colors w-full text-sm"
                autoFocus={!!initialSearchTerm}
              />
           </div>
           
           <div className="h-8 w-px bg-slate-100 hidden md:block"></div>

           <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
               <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-transparent hover:border-slate-200 min-w-fit">
                  <Filter className="w-3.5 h-3.5 text-slate-400" />
                  <select 
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="bg-transparent border-none text-xs font-bold text-slate-600 focus:ring-0 cursor-pointer outline-none capitalize"
                  >
                    <option value="all">Status: All</option>
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="waiting">Waiting</option>
                    <option value="completed">Completed</option>
                  </select>
               </div>

               <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-transparent hover:border-slate-200 min-w-fit">
                  <Building className="w-3.5 h-3.5 text-slate-400" />
                  <select 
                    value={filterBuilding}
                    onChange={(e) => setFilterBuilding(e.target.value)}
                    className="bg-transparent border-none text-xs font-bold text-slate-600 focus:ring-0 cursor-pointer outline-none"
                  >
                    <option value="all">Building: All</option>
                    <option value="Building 1">Building 1</option>
                    <option value="Building 5">Building 5</option>
                    <option value="Library">Library</option>
                  </select>
               </div>

               <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-transparent hover:border-slate-200 min-w-fit">
                  <AlertTriangle className="w-3.5 h-3.5 text-slate-400" />
                  <select 
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    className="bg-transparent border-none text-xs font-bold text-slate-600 focus:ring-0 cursor-pointer outline-none"
                  >
                    <option value="all">Priority: All</option>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
               </div>
           </div>
      </div>

      {/* Issues Grid/List */}
      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          // Skeleton Loading
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white border border-slate-100 p-6 rounded-2xl flex flex-col md:flex-row gap-4 animate-pulse">
               <div className="w-16 h-16 bg-slate-100 rounded-xl"></div>
               <div className="flex-1 space-y-3">
                  <div className="h-4 bg-slate-100 rounded w-1/4"></div>
                  <div className="h-6 bg-slate-100 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-100 rounded w-1/2"></div>
               </div>
            </div>
          ))
        ) : filteredIssues.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-100 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                  <Search className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-700">No issues found</h3>
              <p className="text-slate-400 text-sm">Try adjusting your search or filters.</p>
              {searchTerm && (
                  <button onClick={clearSearch} className="mt-4 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-sm font-bold transition-colors">
                      Clear Search
                  </button>
              )}
          </div>
        ) : (
          filteredIssues.map((issue, idx) => (
            <div 
              key={issue.id}
              onClick={() => setSelectedIssue(issue)}
              className="bg-white p-5 rounded-2xl group cursor-pointer hover:bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-0.5 relative overflow-hidden"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              {/* Left Stripe for Priority */}
              <div className={`absolute left-0 top-0 bottom-0 w-1 ${issue.priority === 'critical' ? 'bg-rose-500' : issue.priority === 'high' ? 'bg-orange-500' : 'bg-transparent'}`}></div>

              <div className="flex flex-col md:flex-row gap-4 md:items-center pl-2">
                
                {/* Status Icon */}
                <div className={`w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center ${
                   issue.status === 'completed' ? 'bg-green-50 text-green-500' : 
                   issue.status === 'in-progress' ? 'bg-blue-50 text-psu-blue' : 
                   issue.status === 'waiting' ? 'bg-orange-50 text-orange-500' :
                   'bg-yellow-50 text-yellow-500'
                }`}>
                   {issue.status === 'completed' ? <CheckCircle2 className="w-6 h-6" /> : 
                    issue.priority === 'critical' ? <AlertTriangle className="w-6 h-6" /> :
                    <Clock className="w-6 h-6" />}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                   <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-slate-400 font-bold bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">{issue.id}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${getPriorityColor(issue.priority)}`}>
                        {issue.priority}
                      </span>
                      {issue.status === 'pending' && <span className="bg-red-50 text-red-600 text-[10px] px-2 py-0.5 rounded-full font-bold">New</span>}
                   </div>
                   <h3 className="text-lg font-bold text-slate-800 truncate group-hover:text-psu-blue transition-colors">{issue.topic}</h3>
                   <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 mt-1">
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {issue.location}</span>
                      <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {issue.reportedBy}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {new Date(issue.reportedDate).toLocaleDateString()}</span>
                   </div>
                </div>

                {/* SLA & Assignee */}
                <div className="flex flex-row md:flex-col items-center md:items-end gap-3 md:gap-1 pl-4 md:border-l border-slate-50">
                   <div className="text-right">
                      <div className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">Assigned To</div>
                      <div className="text-sm font-medium text-slate-700">{issue.assignedTo || 'Unassigned'}</div>
                   </div>
                   
                   <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${issue.status === 'completed' ? 'bg-slate-50 text-slate-400 border-slate-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
                      <Clock className="w-3.5 h-3.5" />
                      {issue.status === 'completed' ? 'Closed' : 'SLA: 48h left'}
                   </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedIssue && (
        <IssueDetailModal 
          issue={selectedIssue} 
          onClose={() => setSelectedIssue(null)}
          userRole={userRole}
        />
      )}
    </div>
  );
};
