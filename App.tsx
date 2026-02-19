
import React, { useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { DashboardLayout } from './components/DashboardLayout';
import { StudentReport } from './components/StudentReport';
import { StudentHome } from './components/StudentHome';
import { AdminDashboard } from './components/AdminDashboard';
import { AllIssues } from './components/AllIssues';
import { Profile } from './components/Profile';
import { LoginModal } from './components/LoginModal';
import { CheckStatusModal } from './components/CheckStatusModal';
import { HelpPage } from './components/HelpPage';
import { ToastContainer, ToastMessage, ToastType } from './components/Toast';
import { UserRole, AppView } from './types';
import { LanguageProvider } from './components/LanguageContext';

const AppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.LANDING);
  const [userRole, setUserRole] = useState<UserRole>(UserRole.GUEST);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [reportCategory, setReportCategory] = useState<string>(''); // For Quick Report
  const [ticketSearchTerm, setTicketSearchTerm] = useState<string>(''); // For Tracking
  const [initialFilterStatus, setInitialFilterStatus] = useState<string>('all'); // For Dashboard Stats Navigation
  
  // Modal states
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [loginInitialTab, setLoginInitialTab] = useState<'student' | 'staff'>('student');
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [statusTicketId, setStatusTicketId] = useState('');

  const addToast = (message: string, type: ToastType = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleOpenLogin = (tab: 'student' | 'staff' = 'student') => {
    setLoginInitialTab(tab);
    setIsLoginOpen(true);
  };

  const handleOpenStatus = (ticketId?: string) => {
    if (ticketId) {
      setStatusTicketId(ticketId);
    } else {
      setStatusTicketId('');
    }
    setIsStatusOpen(true);
  };

  const handleLogin = (role: UserRole) => {
    setUserRole(role);
    setIsLoginOpen(false);
    
    // Show success toast
    const roleName = role === UserRole.STUDENT ? 'Student' : 'Staff';
    addToast(`Welcome back, ${roleName}!`);

    if (role === UserRole.STUDENT) {
      setCurrentView(AppView.STUDENT_HOME); // Go to new Student Home
    } else if (role === UserRole.STAFF) {
      setCurrentView(AppView.ADMIN_DASHBOARD);
    }
  };

  const handleLogout = () => {
    setUserRole(UserRole.GUEST);
    setCurrentView(AppView.LANDING);
    addToast('Logged out successfully', 'success');
  };

  // Nav wrapper to clear search on standard navigation and handle permissions
  const handleNavigate = (view: AppView) => {
    // Permission Check: Guests cannot access restricted views
    if (userRole === UserRole.GUEST) {
       const restrictedViews = [AppView.ALL_ISSUES, AppView.PROFILE, AppView.ADMIN_DASHBOARD, AppView.STUDENT_HOME];
       if (restrictedViews.includes(view)) {
           addToast('ฟีเจอร์นี้สำหรับเจ้าหน้าที่/นักศึกษา กรุณาเข้าสู่ระบบ', 'error');
           setIsLoginOpen(true);
           return;
       }
    }

    // Reset filters when navigating normally
    if (view !== AppView.ALL_ISSUES) {
        setTicketSearchTerm(''); 
        setInitialFilterStatus('all');
    }
    setCurrentView(view);
  };

  const handleQuickReport = (category: string) => {
    setReportCategory(category);
    setCurrentView(AppView.STUDENT_REPORT); 
  };

  const handleTrackTicket = (id: string) => {
    setTicketSearchTerm(id);
    setCurrentView(AppView.ALL_ISSUES);
  };

  // New handler for clicking dashboard stats
  const handleFilterNavigation = (status: string) => {
    setInitialFilterStatus(status);
    setCurrentView(AppView.ALL_ISSUES);
  };

  const renderContent = () => {
    switch (currentView) {
      case AppView.STUDENT_HOME:
        return <StudentHome 
          onNavigate={handleNavigate} 
          onQuickReport={handleQuickReport} 
          onTrackTicket={handleTrackTicket}
          onFilterNavigate={handleFilterNavigation}
          addToast={addToast}
        />;
      case AppView.STUDENT_REPORT:
        return <StudentReport 
          addToast={addToast} 
          initialCategory={reportCategory} 
          userRole={userRole}
          onOpenLogin={() => handleOpenLogin('student')}
        />;
      case AppView.ADMIN_DASHBOARD:
        return <AdminDashboard addToast={addToast} />;
      case AppView.ALL_ISSUES:
        return <AllIssues 
            key={`${ticketSearchTerm}-${initialFilterStatus}`} 
            initialSearchTerm={ticketSearchTerm} 
            initialFilterStatus={initialFilterStatus}
            userRole={userRole} 
        />;
      case AppView.PROFILE:
        return <Profile userRole={userRole} onLogout={handleLogout} />;
      case AppView.HELP:
        return <HelpPage />;
      default:
        return <LandingPage 
          onOpenLogin={handleOpenLogin} 
          onOpenStatus={handleOpenStatus} 
          onQuickReport={handleQuickReport}
        />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-slate-800 font-sans selection:bg-psu-blue/20 selection:text-psu-blue">
      {currentView === AppView.LANDING ? (
        <LandingPage 
          onOpenLogin={handleOpenLogin} 
          onOpenStatus={handleOpenStatus} 
          onQuickReport={handleQuickReport}
        />
      ) : (
        <DashboardLayout 
          userRole={userRole} 
          currentView={currentView} 
          onNavigate={handleNavigate}
          onLogout={handleLogout}
          onOpenStatus={() => handleOpenStatus()}
        >
          {renderContent()}
        </DashboardLayout>
      )}

      {isLoginOpen && (
        <LoginModal 
          onClose={() => setIsLoginOpen(false)} 
          onLogin={handleLogin} 
          initialTab={loginInitialTab}
        />
      )}
      
      {isStatusOpen && (
        <CheckStatusModal 
          onClose={() => setIsStatusOpen(false)} 
          initialTicketId={statusTicketId}
        />
      )}

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
};

export default App;
