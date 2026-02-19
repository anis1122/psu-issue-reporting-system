import React, { createContext, useState, useContext, ReactNode } from 'react';

type Language = 'th' | 'en';

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  th: {
    // Navbar
    'nav.system_name': 'Student Issue\nReporting System', 
    'nav.system_name_th': 'ระบบรับแจ้งปัญหา\nของนักศึกษา', 
    'nav.login_short': 'เข้าสู่ระบบ',

    // Announcement
    'announcement.title': 'ประกาศระบบ:',
    'announcement.msg': 'แจ้งปิดปรับปรุงระบบเครือข่ายอาคาร 5 (22:00 - 24:00 น.)',
    'announcement.action': 'ดูรายละเอียด',

    // Landing Hero
    'landing.status': 'ระบบออนไลน์พร้อมใช้งาน',
    'landing.subtitle': 'Student Service Portal',
    'landing.title': 'แจ้งปัญหาออนไลน์',
    'landing.description': 'พบปัญหาในมหาวิทยาลัย? แจ้งเราได้ทันที ระบบจะส่งเรื่องถึงหน่วยงานที่รับผิดชอบและแจ้งผลการดำเนินการกลับหาคุณ',
    
    // CTAs
    'landing.cta.report': 'แจ้งปัญหาทันที',
    'landing.cta.micro': 'ใช้เวลา 1-2 นาที • แนบรูปได้',
    'landing.cta.login_secondary': 'เข้าสู่ระบบ (PSU Passport)',
    'landing.link.staff': 'สำหรับเจ้าหน้าที่ / ผู้ดูแลระบบ',
    
    // Quick Categories
    'cat.wifi': 'Wi-Fi / เน็ต',
    'cat.ac': 'แอร์ / ความเย็น',
    'cat.elec': 'ไฟ / อุปกรณ์',
    'cat.clean': 'ความสะอาด',
    'cat.water': 'น้ำ / ประปา',
    'cat.safety': 'ความปลอดภัย',

    // Tracking Card
    'track.title': 'ติดตามสถานะงานแจ้ง',
    'track.placeholder': 'กรอกเลขใบงาน (เช่น TRK-...)',
    'track.btn': 'ตรวจสอบ',
    'track.example': 'ตัวอย่าง:',
    'track.micro': 'ไม่ต้องเข้าสู่ระบบ',
    'track.hint': 'ดูเลขเคสได้จากอีเมลยืนยันการแจ้ง',

    // How it works
    'step.title': 'ขั้นตอนการใช้งาน',
    'step.1': 'แจ้งปัญหา',
    'step.1.desc': 'ถ่ายรูป + ระบุพิกัด',
    'step.2': 'ระบบประมวลผล',
    'step.2.desc': 'ส่งงานอัตโนมัติ',
    'step.3': 'รอรับการแก้ไข',
    'step.3.desc': 'ติดตามผลทันที',

    // Contact
    'contact.help': 'ศูนย์ช่วยเหลือการใช้งาน',
    'contact.emergency': 'แจ้งเหตุด่วนฉุกเฉิน (24 ชม.)',

    // Landing - Live Feed
    'landing.live.title': 'การแก้ไขล่าสุด',
    'landing.live.filter.all': 'ทั้งหมด',
    'landing.live.filter.building': 'อาคารเรียนรวม',
    'landing.live.filter.today': 'วันนี้',
    'landing.live.new': 'NEW',
    'landing.live.fixed': 'เสร็จแล้ว',
    'landing.live.progress': 'กำลังซ่อม',
    'landing.live.just_now': 'เมื่อสักครู่',
    'landing.live.mins_ago': 'นาทีที่แล้ว',
    'landing.live.hr_ago': 'ชม. ที่แล้ว',
    'landing.live.view_all': 'ดูรายการทั้งหมด',

    // Login Modal
    'login.title_login': 'เข้าสู่ระบบ',
    'login.title_register': 'ลงทะเบียนใช้งาน',
    'login.subtitle_login': 'กรุณากรอกข้อมูล PSU Passport ของคุณ',
    'login.subtitle_register': 'กรอกข้อมูลเพื่อสร้างบัญชีผู้ใช้ใหม่',
    'login.tab.student': 'นักศึกษา',
    'login.tab.staff': 'บุคลากร',
    'login.label.fullname': 'ชื่อ-นามสกุล',
    'login.label.student_id': 'รหัสนักศึกษา',
    'login.label.username': 'ชื่อผู้ใช้งาน',
    'login.label.email': 'อีเมล',
    'login.label.password': 'รหัสผ่าน',
    'login.label.confirm_password': 'ยืนยันรหัสผ่าน',
    'login.btn.login': 'เข้าสู่ระบบ',
    'login.btn.register': 'ลงทะเบียน',
    'login.footer.have_account': 'มีบัญชีอยู่แล้ว?',
    'login.footer.no_account': 'ยังไม่มีบัญชี?',
    'login.footer.action_login': 'เข้าสู่ระบบ',
    'login.footer.action_register': 'สมัครสมาชิกใหม่',
  },
  en: {
    // Navbar
    'nav.system_name': 'Student Issue\nReporting System',
    'nav.system_name_th': 'Student Issue\nReporting System',
    'nav.login_short': 'Login',

    // Announcement
    'announcement.title': 'System Notice:',
    'announcement.msg': 'Network maintenance at Building 5 (22:00 - 24:00)',
    'announcement.action': 'Details',

    // Landing Hero
    'landing.status': 'System Online',
    'landing.subtitle': 'Student Service Portal',
    'landing.title': 'Report an Issue',
    'landing.description': 'Found something broken? Report it instantly. We connect you directly to the maintenance team with real-time tracking.',
    
    // CTAs
    'landing.cta.report': 'Report Issue Now',
    'landing.cta.micro': 'Takes 1-2 mins • Photo supported',
    'landing.cta.login_secondary': 'Login (PSU Passport)',
    'landing.link.staff': 'For Staff / Admin Portal',

    // Quick Categories
    'cat.wifi': 'Wi-Fi / Net',
    'cat.ac': 'Air Con',
    'cat.elec': 'Electric',
    'cat.clean': 'Cleaning',
    'cat.water': 'Plumbing',
    'cat.safety': 'Safety',

    // Tracking Card
    'track.title': 'Track Issue Status',
    'track.placeholder': 'Ticket ID (e.g. TRK-...)',
    'track.btn': 'Check',
    'track.example': 'Try:',
    'track.micro': 'No login required',
    'track.hint': 'Check your email for Ticket ID',

    // How it works
    'step.title': 'How it works',
    'step.1': 'Report',
    'step.1.desc': 'Photo + Location',
    'step.2': 'Processing',
    'step.2.desc': 'Auto-assign',
    'step.3': 'Solved',
    'step.3.desc': 'Track Real-time',

    // Contact
    'contact.help': 'Help Center',
    'contact.emergency': 'Emergency Hotline (24h)',

    // Landing - Live Feed
    'landing.live.title': 'Recent Activities',
    'landing.live.filter.all': 'All',
    'landing.live.filter.building': 'My Building',
    'landing.live.filter.today': 'Today',
    'landing.live.new': 'NEW',
    'landing.live.fixed': 'Fixed',
    'landing.live.progress': 'Working',
    'landing.live.just_now': 'Just now',
    'landing.live.mins_ago': 'mins ago',
    'landing.live.hr_ago': 'hr ago',
    'landing.live.view_all': 'View All Issues',

    // Login Modal
    'login.title_login': 'Login',
    'login.title_register': 'Register',
    'login.subtitle_login': 'Please enter your PSU Passport credentials',
    'login.subtitle_register': 'Fill in information to create a new account',
    'login.tab.student': 'Student',
    'login.tab.staff': 'Staff',
    'login.label.fullname': 'Full Name',
    'login.label.student_id': 'Student ID',
    'login.label.username': 'Username',
    'login.label.email': 'Email',
    'login.label.password': 'Password',
    'login.label.confirm_password': 'Confirm Password',
    'login.btn.login': 'Login',
    'login.btn.register': 'Register',
    'login.footer.have_account': 'Already have an account?',
    'login.footer.no_account': 'No account?',
    'login.footer.action_login': 'Login',
    'login.footer.action_register': 'Create new account',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('th');

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'th' ? 'en' : 'th');
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};