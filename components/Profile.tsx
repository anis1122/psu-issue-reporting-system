import React from 'react';
import { User, Mail, Phone, Building, Camera, Bell, Shield, LogOut, Award, FileText, Lock } from 'lucide-react';
import { UserRole } from '../types';

interface ProfileProps {
  userRole: UserRole;
  onLogout: () => void;
}

export const Profile: React.FC<ProfileProps> = ({ userRole, onLogout }) => {
  return (
    <div className="space-y-6 animate-fade-in-up pb-12">
      {/* Header / Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">My Profile</h1>
        <p className="text-slate-500 text-sm">Manage your personal information and preferences.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Left Column: Profile Card */}
        <div className="w-full md:w-1/3 space-y-6">
          <div className="bg-white p-8 rounded-3xl shadow-soft border border-slate-100 flex flex-col items-center text-center relative overflow-hidden group hover:shadow-soft-hover transition-all duration-300">
             {/* Decorative Background */}
             <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-psu-blue to-[#00509d]"></div>
             
             <div className="relative mt-8 mb-4">
               <div className="w-32 h-32 rounded-full bg-white p-1.5 shadow-lg relative z-10">
                 <div className="w-full h-full rounded-full bg-slate-50 flex items-center justify-center text-slate-300 overflow-hidden border border-slate-100">
                    <User className="w-16 h-16" />
                 </div>
               </div>
               <button className="absolute bottom-1 right-1 bg-white p-2.5 rounded-full shadow-md border border-slate-100 text-slate-500 hover:text-psu-blue hover:scale-110 transition-all z-20">
                 <Camera className="w-4 h-4" />
               </button>
             </div>

             <h2 className="text-xl font-bold text-slate-800">Somchai Jaidee</h2>
             <p className="text-sm text-slate-500 font-medium mb-6 bg-slate-50 px-3 py-1 rounded-full border border-slate-100 inline-block">
               {userRole === UserRole.STUDENT ? 'Student ID: 6310110xxx' : 'Staff ID: ST-0099'}
             </p>
             
             <div className="w-full pt-4 border-t border-slate-50">
                <button className="w-full py-3 rounded-2xl bg-white border border-slate-200 text-slate-600 text-sm font-bold hover:border-psu-blue hover:text-psu-blue transition-all shadow-sm">
                   View Student Card
                </button>
             </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100">
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
               <Award className="w-4 h-4" /> Stats
             </h3>
             <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-50">
                   <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 text-psu-blue rounded-lg">
                        <FileText className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-bold text-slate-600">Total Reports</span>
                   </div>
                   <span className="text-lg font-bold text-slate-800">12</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-50">
                   <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 text-green-600 rounded-lg">
                        <Award className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-bold text-slate-600">Completed</span>
                   </div>
                   <span className="text-lg font-bold text-green-600">8</span>
                </div>
             </div>
          </div>
        </div>

        {/* Right Column: Details & Settings */}
        <div className="flex-1 space-y-6">
           
           {/* Section 1: Locked Info */}
           <div className="bg-white p-8 rounded-3xl shadow-soft border border-slate-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                  <Shield className="w-32 h-32" />
              </div>
              
              <div className="flex justify-between items-start mb-6 pb-4 border-b border-slate-50">
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <User className="w-5 h-5 text-psu-blue" /> PSU Passport Data
                  </h3>
                  <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-100 rounded text-[10px] font-bold text-slate-500 uppercase">
                      <Lock className="w-3 h-3" /> Read Only
                  </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6 opacity-80 pointer-events-none select-none">
                 <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Full Name (TH)</label>
                    <div className="p-3 bg-slate-50 rounded-xl text-slate-700 font-medium border border-slate-100">สมชาย ใจดี</div>
                 </div>
                 <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Full Name (EN)</label>
                    <div className="p-3 bg-slate-50 rounded-xl text-slate-700 font-medium border border-slate-100">Somchai Jaidee</div>
                 </div>
                 <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Faculty</label>
                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl text-slate-700 font-medium border border-slate-100">
                       <Building className="w-4 h-4 text-slate-400" />
                       Engineering
                    </div>
                 </div>
                 <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">PSU Email</label>
                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl text-slate-700 font-medium border border-slate-100">
                       <Mail className="w-4 h-4 text-slate-400" />
                       somchai.j@psu.ac.th
                    </div>
                 </div>
              </div>
              <p className="mt-4 text-[10px] text-slate-400 italic">
                 * Information synced from PSU Registration System. Contact Registrar Office to update.
              </p>
           </div>

           {/* Section 2: Editable Preferences */}
           <div className="bg-white p-8 rounded-3xl shadow-soft border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2 pb-4 border-b border-slate-50">
                <Shield className="w-5 h-5 text-psu-blue" /> Contact & Preferences
              </h3>
              
              <div className="space-y-4">
                 {/* Editable Phone */}
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Contact Phone Number</label>
                    <div className="flex items-center gap-3 p-1 bg-white rounded-xl border border-slate-200 focus-within:border-psu-blue focus-within:ring-2 focus-within:ring-psu-blue/10 transition-all">
                       <div className="pl-3">
                          <Phone className="w-4 h-4 text-slate-400" />
                       </div>
                       <input 
                         type="text" 
                         defaultValue="081-234-5678" 
                         className="flex-1 p-3 bg-transparent outline-none text-slate-700 font-medium"
                       />
                       <button className="mr-2 px-3 py-1 bg-slate-100 text-xs font-bold text-slate-500 rounded hover:bg-slate-200">
                          Verify
                       </button>
                    </div>
                 </div>

                 {/* Notification Toggle */}
                 <div className="flex items-center justify-between p-4 border border-slate-100 rounded-2xl hover:border-blue-200 hover:bg-blue-50/10 transition-all cursor-pointer group">
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-psu-blue">
                          <Bell className="w-5 h-5" />
                       </div>
                       <div>
                          <div className="font-bold text-slate-700">Email Notifications</div>
                          <div className="text-xs text-slate-400">Receive updates on ticket status</div>
                       </div>
                    </div>
                    <div className="w-11 h-6 bg-green-500 rounded-full relative cursor-pointer shadow-inner">
                        <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                    </div>
                 </div>
                 
                 {/* Save Button */}
                 <div className="pt-4 flex justify-end">
                    <button className="px-6 py-3 bg-psu-blue text-white rounded-xl font-bold text-sm hover:bg-[#002C5B] transition-colors shadow-lg shadow-blue-200">
                       Save Changes
                    </button>
                 </div>
              </div>
           </div>

           {/* Section 3: Danger Zone / Logout */}
           <div className="flex justify-end pt-4">
               <button 
                  onClick={onLogout}
                  className="px-6 py-2.5 bg-red-50 text-red-600 rounded-xl font-bold text-sm hover:bg-red-100 transition-colors flex items-center gap-2"
               >
                  <LogOut className="w-4 h-4" /> Sign Out
               </button>
           </div>
        </div>
      </div>
    </div>
  );
};