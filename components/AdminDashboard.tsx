
import React, { useState, useMemo, useEffect } from 'react';
import { 
  ClipboardList, Trophy, AlertTriangle, Clock, MapPin, 
  Filter, RefreshCw, ChevronDown, MoreHorizontal, 
  UserPlus, Search, AlertOctagon, MessageSquare,
  Zap, Bell, Users, FileInput, Copy, ArrowRightLeft,
  CalendarDays, PenSquare, CheckCircle2, XCircle, LayoutGrid
} from 'lucide-react';
import { ToastType } from './Toast';
import { IssueDetailModal } from './IssueDetailModal';
import { Issue, ActivityLog, IssueStatus, UserRole } from '../types';
import { apiService } from '../services/apiService';

interface AdminDashboardProps {
  addToast?: (message: string, type?: ToastType) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ addToast }) => {
  // State
  const [tasks, setTasks] = useState<Issue[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Filters State
  const [filterBuilding, setFilterBuilding] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatusTab, setFilterStatusTab] = useState<'all' | 'critical' | 'overdue' | 'my_tasks'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal State
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedTaskForModal, setSelectedTaskForModal] = useState<Issue | null>(null);

  // --- Data Fetching ---
  const fetchData = async () => {
    setLoading(true);
    try {
        const [issuesData, activitiesData] = await Promise.all([
            apiService.getIssues(),
            apiService.getRecentActivities()
        ]);
        setTasks(issuesData);
        setActivities(activitiesData);
    } catch (e) {
        console.error(e);
        addToast?.('Failed to load data', 'error');
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
      fetchData();
  }, []);

  useEffect(() => {
      let interval: ReturnType<typeof setInterval>;
      if (autoRefresh) {
          interval = setInterval(() => {
              fetchData(); // Silent refresh
          }, 10000);
      }
      return () => clearInterval(interval);
  }, [autoRefresh]);

  // --- Handlers ---

  const handleRefresh = () => {
    fetchData();
    addToast?.('Dashboard updated', 'success');
  };

  const toggleSelectAll = () => {
    if (selectedTasks.length === filteredTasks.length) {
      setSelectedTasks([]);
    } else {
      setSelectedTasks(filteredTasks.map(t => t.id));
    }
  };

  const toggleSelectTask = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedTasks.includes(id)) {
      setSelectedTasks(selectedTasks.filter(t => t !== id));
    } else {
      setSelectedTasks([...selectedTasks, id]);
    }
  };

  // Row Action: Take Case
  const handleTakeCase = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
        await apiService.updateIssue(id, { assignedTo: 'Me', status: 'in-progress' }, 'Admin');
        addToast?.(`Ticket ${id} assigned to you`, 'success');
        fetchData();
    } catch (e) { addToast?.('Error assigning ticket', 'error'); }
  };

  // Bulk Actions
  const handleBulkAssign = async () => {
    if (selectedTasks.length === 0) return;
    const team = prompt("Assign selected to (Team Name):", "Maintenance Team A");
    if (!team) return;

    try {
        await apiService.bulkUpdate(selectedTasks, { assignedTo: team, status: 'in-progress' });
        addToast?.(`Assigned ${selectedTasks.length} tasks to ${team}`, 'success');
        setSelectedTasks([]);
        fetchData();
    } catch (e) { addToast?.('Bulk update failed', 'error'); }
  };

  const handleBulkClose = async () => {
    if (selectedTasks.length === 0) return;
    if (!confirm(`Are you sure you want to close ${selectedTasks.length} tickets?`)) return;
    
    try {
        await apiService.bulkUpdate(selectedTasks, { status: 'completed' });
        addToast?.(`Closed ${selectedTasks.length} tasks`, 'success');
        setSelectedTasks([]);
        fetchData();
    } catch (e) { addToast?.('Bulk update failed', 'error'); }
  };

  const handleBulkStatusChange = async () => {
     const status = prompt("Set status (pending, in-progress, waiting, completed):");
     if (!status) return;
     // Simple validation
     if (!['pending', 'in-progress', 'waiting', 'completed'].includes(status)) {
         addToast?.('Invalid status', 'error');
         return;
     }
     
     try {
        await apiService.bulkUpdate(selectedTasks, { status: status as IssueStatus });
        addToast?.(`Updated status for ${selectedTasks.length} tasks`, 'success');
        setSelectedTasks([]);
        fetchData();
    } catch (e) { addToast?.('Bulk update failed', 'error'); }
  };

  // Navigation
  const handleRowClick = (task: Issue) => {
    setSelectedTaskForModal(task);
    setDetailModalOpen(true);
  };

  // Close modal and refresh
  const handleModalClose = () => {
      setDetailModalOpen(false);
      setSelectedTaskForModal(null);
      fetchData(); // Refresh to show updates
  };

  // KPI Click Handlers
  const handleKPIClick = (type: 'todo' | 'overdue' | 'waiting' | 'completed') => {
      // Reset other filters to make effect visible
      setFilterBuilding('All');
      setFilterCategory('All');
      setSearchTerm('');
      
      switch(type) {
          case 'todo':
              setFilterStatusTab('all'); // Logic handled in useMemo
              setSearchTerm('pending'); // Pseudo-filter
              addToast?.('Filtering: Tasks To Do', 'success');
              break;
          case 'overdue':
              setFilterStatusTab('overdue');
              addToast?.('Filtering: Overdue Tasks', 'success');
              break;
          case 'waiting':
              setSearchTerm('waiting'); 
              addToast?.('Filtering: Waiting Tasks', 'success');
              break;
          case 'completed':
              setSearchTerm('completed');
              addToast?.('Showing Completed Tasks', 'success');
              break;
      }
  };

  // Helper for SLA calculation
  const getSLAStatus = (dueDate: string, status: IssueStatus) => {
      if (status === 'completed' || status === 'cancelled') return 'closed';
      const now = new Date();
      const due = new Date(dueDate);
      if (now > due) return 'Overdue';
      const hoursLeft = (due.getTime() - now.getTime()) / (1000 * 60 * 60);
      return `${Math.ceil(hoursLeft)}h left`;
  };

  // --- Filtering Logic ---
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
        // 1. Building Filter
        if (filterBuilding !== 'All' && !task.location.includes(filterBuilding)) return false;
        
        // 2. Category Filter
        if (filterCategory !== 'All' && task.category !== filterCategory) return false;

        // 3. Status/Tab Filter
        const sla = getSLAStatus(task.dueDate, task.status);
        if (filterStatusTab === 'critical' && task.priority !== 'critical') return false;
        if (filterStatusTab === 'overdue' && sla !== 'Overdue') return false;
        if (filterStatusTab === 'my_tasks' && task.assignedTo !== 'Me') return false;

        // 4. Search (Deep search)
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            return (
                task.id.toLowerCase().includes(lowerTerm) ||
                task.topic.toLowerCase().includes(lowerTerm) ||
                task.location.toLowerCase().includes(lowerTerm) ||
                task.status.includes(lowerTerm) ||
                (task.assignedTo && task.assignedTo.toLowerCase().includes(lowerTerm))
            );
        }

        return true;
    });
  }, [tasks, filterBuilding, filterCategory, filterStatusTab, searchTerm]);

  // Derived Metrics
  const todoCount = tasks.filter(t => t.status === 'pending' || t.status === 'in-progress').length;
  const overdueCount = tasks.filter(t => getSLAStatus(t.dueDate, t.status) === 'Overdue').length;
  const waitingCount = tasks.filter(t => t.status === 'waiting').length;
  const completedCount = tasks.filter(t => t.status === 'completed').length;

  const getSLAStyle = (sla: string) => {
    if (sla === 'closed') return 'bg-slate-50 text-slate-400 border-slate-100';
    if (sla === 'Overdue') return 'bg-red-100 text-red-700 border-red-200';
    if (sla.includes('left') && parseInt(sla) < 4) return 'bg-amber-100 text-amber-700 border-amber-200';
    return 'bg-green-50 text-green-700 border-green-200';
  };

  return (
    <div className="space-y-4 h-full flex flex-col">
      
      {/* 1. Header & Operation Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 animate-fade-in-up">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            Operation Center
            <span className="relative flex h-2 w-2">
              <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${loading ? 'bg-blue-400' : 'bg-green-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${loading ? 'bg-blue-500' : 'bg-green-500'}`}></span>
            </span>
          </h1>
          <div className="flex items-center gap-3 mt-1">
             <p className="text-slate-500 text-xs flex items-center gap-1">
                <CalendarDays className="w-3 h-3" /> {new Date().toLocaleDateString()} • Shift A (08:00 - 16:00)
             </p>
             <button onClick={() => addToast?.('Handover note opened', 'success')} className="text-[10px] font-bold text-psu-blue hover:underline flex items-center gap-1">
                <PenSquare className="w-3 h-3" /> Handover Note
             </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg p-1 pr-3 shadow-sm">
             <button 
               onClick={() => { setAutoRefresh(!autoRefresh); addToast?.(`Auto-refresh ${!autoRefresh ? 'ON' : 'OFF'}`, 'success'); }}
               className={`p-1.5 rounded-md transition-colors ${autoRefresh ? 'bg-green-50 text-green-600' : 'text-slate-400'}`}
             >
                <RefreshCw className={`w-3.5 h-3.5 ${autoRefresh ? 'animate-spin-slow' : ''}`} />
             </button>
             <span className="text-xs font-medium text-slate-600">Auto-refresh</span>
          </div>
          <button 
             onClick={handleRefresh}
             className="p-2 bg-white border border-slate-200 rounded-lg hover:border-psu-blue text-slate-500 hover:text-psu-blue transition-colors"
             title="Force Refresh"
          >
             <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 2. KPI Cards (Interactive) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
         <div onClick={() => handleKPIClick('todo')} className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex items-start justify-between hover:border-blue-200 hover:bg-blue-50/10 transition-all cursor-pointer group active:scale-[0.98]">
            <div>
               <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Tasks To Do</div>
               <div className="text-2xl font-bold text-slate-800 group-hover:text-psu-blue">{todoCount}</div>
            </div>
            <div className="p-1.5 bg-blue-50 text-psu-blue rounded-lg group-hover:bg-psu-blue group-hover:text-white transition-colors">
               <ClipboardList className="w-4 h-4" />
            </div>
         </div>

         <div onClick={() => handleKPIClick('overdue')} className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex items-start justify-between hover:border-red-200 hover:bg-red-50/10 transition-all cursor-pointer group active:scale-[0.98]">
            <div>
               <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Overdue</div>
               <div className="text-2xl font-bold text-red-600">{overdueCount}</div>
            </div>
            <div className="p-1.5 bg-red-50 text-red-600 rounded-lg group-hover:bg-red-600 group-hover:text-white transition-colors">
               <AlertOctagon className="w-4 h-4" />
            </div>
         </div>

         <div onClick={() => handleKPIClick('waiting')} className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex items-start justify-between hover:border-orange-200 hover:bg-orange-50/10 transition-all cursor-pointer group active:scale-[0.98]">
            <div>
               <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Waiting</div>
               <div className="text-2xl font-bold text-orange-500">{waitingCount}</div>
            </div>
            <div className="p-1.5 bg-orange-50 text-orange-500 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors">
               <Clock className="w-4 h-4" />
            </div>
         </div>

         <div onClick={() => handleKPIClick('completed')} className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex items-start justify-between hover:border-green-200 hover:bg-green-50/10 transition-all cursor-pointer group active:scale-[0.98]">
            <div>
               <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Completed</div>
               <div className="text-2xl font-bold text-green-600">{completedCount}</div>
            </div>
            <div className="p-1.5 bg-green-50 text-green-600 rounded-lg group-hover:bg-green-600 group-hover:text-white transition-colors">
               <Trophy className="w-4 h-4" />
            </div>
         </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 flex-1 min-h-0">
        
        {/* 3. Main Task List Section */}
        <div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col overflow-hidden animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
           
           {/* Toolbar / Bulk Actions */}
           <div className="p-2 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2 min-h-[50px]">
              {selectedTasks.length > 0 ? (
                 <div className="flex items-center gap-2 bg-psu-blue text-white px-2 py-1.5 rounded-lg animate-fade-in shadow-md w-full sm:w-auto overflow-x-auto">
                    <span className="text-xs font-bold whitespace-nowrap px-1">{selectedTasks.length} Selected</span>
                    <div className="h-4 w-px bg-white/20"></div>
                    <button onClick={handleBulkAssign} className="flex items-center gap-1 text-xs font-medium hover:bg-white/10 px-2 py-1 rounded transition-colors whitespace-nowrap">
                       <Users className="w-3 h-3" /> Assign Team
                    </button>
                    <button onClick={handleBulkStatusChange} className="flex items-center gap-1 text-xs font-medium hover:bg-white/10 px-2 py-1 rounded transition-colors whitespace-nowrap">
                       <ArrowRightLeft className="w-3 h-3" /> Change Status
                    </button>
                    <div className="h-4 w-px bg-white/20"></div>
                    <button onClick={handleBulkClose} className="text-xs font-medium bg-white/10 hover:bg-red-500 px-2 py-1 rounded transition-colors whitespace-nowrap">
                       Close
                    </button>
                 </div>
              ) : (
                 <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    {/* Building Filter */}
                    <div className="relative">
                       <select 
                         value={filterBuilding}
                         onChange={(e) => setFilterBuilding(e.target.value)}
                         className="appearance-none pl-2.5 pr-7 py-1.5 rounded-lg text-xs font-bold text-slate-600 bg-white border border-slate-200 hover:border-psu-blue outline-none cursor-pointer focus:ring-1 focus:ring-psu-blue"
                        >
                          <option value="All">All Buildings</option>
                          <option value="Building 1">Building 1</option>
                          <option value="Building 5">Building 5</option>
                          <option value="Library">Library</option>
                          <option value="Dorm">Dormitory</option>
                       </select>
                       <ChevronDown className="absolute right-2 top-2 w-3 h-3 text-slate-400 pointer-events-none" />
                    </div>

                    {/* Category Filter */}
                    <div className="relative">
                       <select 
                         value={filterCategory}
                         onChange={(e) => setFilterCategory(e.target.value)}
                         className="appearance-none pl-2.5 pr-7 py-1.5 rounded-lg text-xs font-bold text-slate-600 bg-white border border-slate-200 hover:border-psu-blue outline-none cursor-pointer focus:ring-1 focus:ring-psu-blue"
                       >
                          <option value="All">All Categories</option>
                          <option value="Facilities">Facilities</option>
                          <option value="IT & Network">IT & Network</option>
                          <option value="Safety">Safety</option>
                       </select>
                       <ChevronDown className="absolute right-2 top-2 w-3 h-3 text-slate-400 pointer-events-none" />
                    </div>

                    {/* Status Tabs */}
                    <div className="flex bg-slate-100 rounded-lg p-0.5">
                       <button 
                         onClick={() => setFilterStatusTab('all')}
                         className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${filterStatusTab === 'all' ? 'bg-white text-psu-blue shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                       >
                         All
                       </button>
                       <button 
                         onClick={() => setFilterStatusTab('critical')}
                         className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${filterStatusTab === 'critical' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                       >
                         Critical
                       </button>
                       <button 
                         onClick={() => setFilterStatusTab('overdue')}
                         className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${filterStatusTab === 'overdue' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                       >
                         Overdue
                       </button>
                       <button 
                         onClick={() => setFilterStatusTab('my_tasks')}
                         className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${filterStatusTab === 'my_tasks' ? 'bg-white text-green-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                       >
                         My Tasks
                       </button>
                    </div>
                 </div>
              )}

              {/* Search */}
              <div className="relative w-full sm:w-auto flex-1 sm:flex-none">
                 <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-400" />
                 <input 
                   type="text" 
                   value={searchTerm}
                   onChange={(e) => setSearchTerm(e.target.value)}
                   placeholder="Search ID, Tag..." 
                   className="pl-8 pr-3 py-1.5 rounded-lg text-xs bg-white border border-slate-200 focus:border-psu-blue outline-none w-full sm:w-48"
                 />
              </div>
           </div>

           {/* Task List Table Header */}
           <div className="grid grid-cols-12 gap-2 px-3 py-2 bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider hidden md:grid">
              <div className="col-span-1 text-center">
                 <input 
                   type="checkbox" 
                   onChange={toggleSelectAll} 
                   checked={filteredTasks.length > 0 && selectedTasks.length === filteredTasks.length} 
                   className="rounded border-slate-300 text-psu-blue focus:ring-0" 
                 />
              </div>
              <div className="col-span-5 pl-2">Issue / Location</div>
              <div className="col-span-2">SLA / Status</div>
              <div className="col-span-2">Assignee</div>
              <div className="col-span-2 text-right">Quick Actions</div>
           </div>

           {/* Task List Items */}
           <div className="overflow-y-auto flex-1 bg-[#F8FAFC]">
              {filteredTasks.length === 0 ? (
                 <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                    <CheckCircle2 className="w-10 h-10 mb-2 opacity-50" />
                    <p className="text-sm font-medium">No tasks found matching filters.</p>
                 </div>
              ) : (
                filteredTasks.map((task, idx) => (
                 <div 
                    key={task.id}
                    onClick={() => handleRowClick(task)}
                    className={`group border-b last:border-b-0 transition-all hover:bg-blue-50/30 cursor-pointer relative ${selectedTasks.includes(task.id) ? 'bg-blue-50/20 border-blue-100' : 'bg-white border-slate-100'}`}
                 >
                    {/* Critical Stripe */}
                    {task.priority === 'critical' && <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500"></div>}
                    
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2 p-3 items-center">
                       {/* Checkbox (Desktop) */}
                       <div className="hidden md:flex col-span-1 justify-center">
                          <input 
                            type="checkbox" 
                            checked={selectedTasks.includes(task.id)}
                            onClick={(e) => toggleSelectTask(task.id, e)}
                            className="rounded border-slate-300 text-psu-blue focus:ring-offset-0 cursor-pointer" 
                          />
                       </div>

                       {/* Main Content */}
                       <div className="col-span-12 md:col-span-5 pl-2">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                             <span className="font-mono text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 rounded">{task.id}</span>
                             
                             {task.priority === 'critical' && 
                                <span className="text-[9px] font-bold bg-red-100 text-red-700 px-1.5 rounded flex items-center gap-1">
                                   <Zap className="w-2.5 h-2.5 fill-red-700" /> CRITICAL
                                </span>
                             }
                             
                             {task.isDuplicate && 
                                <span className="text-[9px] font-bold bg-amber-100 text-amber-700 px-1.5 rounded flex items-center gap-1 border border-amber-200">
                                   <Copy className="w-2.5 h-2.5" /> Duplicate?
                                </span>
                             }

                             {task.tags && task.tags.map(tag => (
                                <span key={tag} className="text-[9px] font-bold text-slate-400">#{tag}</span>
                             ))}
                          </div>
                          <div className="font-bold text-sm text-slate-800 truncate pr-2 group-hover:text-psu-blue transition-colors">
                            {task.topic}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                             <MapPin className="w-3 h-3" /> {task.location}
                          </div>
                       </div>

                       {/* SLA / Status */}
                       <div className="col-span-6 md:col-span-2">
                          <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-bold border ${getSLAStyle(getSLAStatus(task.dueDate, task.status))} mb-1`}>
                             <Clock className="w-3 h-3" /> {getSLAStatus(task.dueDate, task.status)}
                          </div>
                          <div className="flex items-center gap-1.5">
                             <span className={`w-1.5 h-1.5 rounded-full ${task.status === 'in-progress' ? 'bg-blue-500 animate-pulse' : task.status === 'waiting' ? 'bg-orange-400' : task.status === 'completed' ? 'bg-green-500' : 'bg-slate-300'}`}></span>
                             <span className="text-xs font-medium capitalize text-slate-700">{task.status.replace('-', ' ')}</span>
                          </div>
                       </div>

                       {/* Assignee */}
                       <div className="col-span-6 md:col-span-2">
                          {task.assignedTo ? (
                             <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-blue-100 text-psu-blue flex items-center justify-center text-[10px] font-bold">
                                   {task.assignedTo.charAt(0)}
                                </div>
                                <span className="text-xs font-medium text-slate-700 truncate">{task.assignedTo}</span>
                             </div>
                          ) : (
                             <span className="text-xs text-slate-400 italic">Unassigned</span>
                          )}
                       </div>

                       {/* Quick Actions (Interactive) */}
                       <div className="col-span-12 md:col-span-2 flex items-center justify-end gap-2 border-t md:border-t-0 border-slate-50 pt-2 md:pt-0">
                          {task.status !== 'completed' && (
                              task.assignedTo ? (
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); handleRowClick(task); }}
                                    className="px-3 py-1.5 bg-white border border-slate-200 hover:border-psu-blue text-xs font-bold text-slate-600 hover:text-psu-blue rounded-lg transition-all shadow-sm"
                                  >
                                    Manage
                                  </button>
                              ) : (
                                  <button 
                                    onClick={(e) => handleTakeCase(task.id, e)}
                                    className="px-3 py-1.5 bg-psu-blue text-white text-xs font-bold rounded-lg hover:bg-[#002C5B] transition-all shadow-sm flex items-center gap-1"
                                  >
                                    Take Case
                                  </button>
                              )
                          )}
                          
                          <div className="relative group/menu">
                            <button onClick={(e) => e.stopPropagation()} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-psu-blue transition-colors">
                                <MoreHorizontal className="w-4 h-4" />
                            </button>
                            {/* Dropdown (Hover) - Improved with bridge and delay */}
                            <div className="absolute right-0 top-full z-20 w-32 pt-2 opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible transition-all duration-200 delay-300 group-hover/menu:delay-0 transform origin-top-right">
                               <div className="bg-white rounded-lg shadow-xl border border-slate-100 overflow-hidden">
                                   <div className="py-1">
                                      <button 
                                        onClick={(e) => { 
                                            e.stopPropagation(); 
                                            window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(task.location + ' Prince of Songkla University')}`, '_blank');
                                        }} 
                                        className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 text-slate-700"
                                      >
                                        View Map
                                      </button>
                                      <button onClick={(e) => { e.stopPropagation(); handleRowClick(task); }} className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 text-slate-700">Add Note</button>
                                      <div className="h-px bg-slate-100 my-1"></div>
                                      <button onClick={(e) => { e.stopPropagation(); addToast?.('Escalated', 'error'); }} className="w-full text-left px-3 py-2 text-xs hover:bg-red-50 text-red-600">Escalate</button>
                                   </div>
                               </div>
                            </div>
                          </div>
                       </div>
                    </div>
                 </div>
                ))
              )}
           </div>
        </div>

        {/* 4. Mini Timeline (Hidden on mobile) */}
        <div className="w-full lg:w-64 flex flex-col gap-3 hidden lg:flex">
           {/* Recent Activity */}
           <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-3 flex-1 overflow-hidden flex flex-col">
              <h3 className="font-bold text-slate-700 text-xs mb-3 flex items-center justify-between shrink-0">
                 Activity Log
                 <span className="text-[10px] font-normal text-slate-400">Live</span>
              </h3>
              <div className="space-y-4 relative pl-1.5 overflow-y-auto flex-1 pr-1">
                 {/* Timeline Line */}
                 <div className="absolute left-[9px] top-2 bottom-2 w-px bg-slate-100"></div>

                 {activities.map((act) => (
                    <div key={act.id} className="relative pl-5 group cursor-pointer" onClick={() => act.issueId && addToast?.(`Jump to ${act.issueId}`, 'success')}>
                       <div className={`absolute left-[5px] top-1.5 w-2 h-2 rounded-full bg-white border-2 group-hover:border-psu-blue transition-colors ${
                           act.type === 'system' ? 'border-slate-300' :
                           act.type === 'status' ? 'border-green-400' :
                           act.type === 'assignment' ? 'border-blue-400' : 'border-orange-400'
                       }`}></div>
                       <div className="text-[9px] font-bold text-slate-400 mb-0.5">{new Date(act.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</div>
                       <div className="text-[10px] text-slate-600 leading-snug">
                          <span className="font-bold text-slate-800">{act.user}</span> {act.action}
                       </div>
                    </div>
                 ))}
              </div>
           </div>

           {/* Team Availability */}
           <div className="bg-gradient-to-br from-psu-blue to-[#002C5B] rounded-xl p-3 text-white shadow-md shrink-0">
              <h3 className="font-bold text-xs mb-2">Team Status</h3>
              <div className="space-y-1.5">
                 <div className="flex justify-between items-center text-[10px] cursor-pointer hover:bg-white/10 p-1 rounded transition-colors" onClick={() => { setFilterCategory('IT & Network'); addToast?.('Filtered by IT Team', 'success'); }}>
                    <span className="opacity-80">Network</span>
                    <span className="font-bold bg-white/20 px-1.5 py-0.5 rounded text-green-300">Avail</span>
                 </div>
                 <div className="flex justify-between items-center text-[10px] cursor-pointer hover:bg-white/10 p-1 rounded transition-colors" onClick={() => { setFilterCategory('Facilities'); addToast?.('Filtered by Facilities', 'success'); }}>
                    <span className="opacity-80">Facilities</span>
                    <span className="font-bold bg-white/20 px-1.5 py-0.5 rounded text-yellow-300">Busy (2)</span>
                 </div>
              </div>
           </div>
        </div>
      </div>

      {detailModalOpen && selectedTaskForModal && (
        <IssueDetailModal 
          issue={selectedTaskForModal} 
          onClose={handleModalClose} 
          onUpdate={handleModalClose}
          userRole={UserRole.STAFF} // Explicitly set for Admin Dashboard
        />
      )}

    </div>
  );
};
