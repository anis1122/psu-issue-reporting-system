
import React, { useState, useEffect } from 'react';
import { X, ArrowRight, Mail, Lock, Eye, EyeOff, Hash } from 'lucide-react';
import { UserRole } from '../types';
import { apiService } from '../services/apiService'; // Changed import
import { useLanguage } from './LanguageContext';

interface LoginModalProps {
  onClose: () => void;
  onLogin: (role: UserRole) => void;
  initialTab?: 'student' | 'staff';
}

export const LoginModal: React.FC<LoginModalProps> = ({ onClose, onLogin, initialTab = 'student' }) => {
  const { t } = useLanguage();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return;

    setIsLoading(true);
    setError('');

    try {
        const user = await apiService.login(username, password);
        // Map backend role to frontend enum
        const role = user.role as UserRole;
        onLogin(role);
        // You would typically store the token here
    } catch (err: any) {
        setError(err.message || 'Invalid username or password');
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-[420px] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        <button onClick={onClose} className="absolute right-4 top-4 text-slate-400 p-2"><X className="w-5 h-5" /></button>
        <div className="p-8 pt-10">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800">เข้าสู่ระบบ</h2>
                <p className="text-slate-500 text-xs mt-1">PSU Passport Authentication</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1.5 ml-1">Username / ID</label>
                    <div className="relative">
                        <input 
                            type="text" 
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full pl-4 pr-5 py-3.5 rounded-xl bg-slate-50 outline-none focus:bg-white focus:border focus:border-psu-blue"
                            placeholder="admin, staff1, student1"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1.5 ml-1">Password</label>
                    <div className="relative">
                        <input 
                            type={showPassword ? "text" : "password"} 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full pl-4 pr-12 py-3.5 rounded-xl bg-slate-50 outline-none focus:bg-white focus:border focus:border-psu-blue"
                            placeholder="psu@2024"
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3.5 text-slate-400">
                           {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>
                </div>

                {error && <p className="text-xs text-red-500 font-bold text-center">{error}</p>}

                <button 
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-psu-blue text-white py-3.5 rounded-xl font-bold shadow-lg hover:bg-[#002C5B] transition-all flex items-center justify-center gap-2"
                >
                    {isLoading ? 'Checking...' : 'Login'}
                </button>
            </form>
            <div className="mt-6 text-center text-xs text-slate-400">
                <p className="font-bold mb-1">Demo Accounts:</p>
                <div className="space-y-1 font-mono text-[11px] bg-slate-50 p-2 rounded-lg border border-slate-100">
                    <p>User: admin | Pass: psu@2024</p>
                    <p>User: staff1 | Pass: psu@2024</p>
                    <p>User: student1 | Pass: psu@2024</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
