
import React from 'react';
import { Phone, Mail, HelpCircle, FileText, ChevronDown, ShieldCheck, Globe } from 'lucide-react';

export const HelpPage: React.FC = () => {
  return (
    <div className="space-y-8 animate-fade-in-up pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
           <HelpCircle className="w-6 h-6 text-psu-blue" /> Help Center & Contact
        </h1>
        <p className="text-slate-500 text-sm mt-1">
           คำถามที่พบบ่อยและช่องทางการติดต่อหน่วยงาน (FAQ & Emergency Contacts)
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
         {/* Left: Contact Info */}
         <div className="space-y-6">
            <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-2">
                📞 ช่องทางติดต่อ (Contact Us)
            </h2>

            {/* Emergency Card */}
            <div className="bg-red-50 border border-red-100 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
                <div className="absolute right-0 top-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Phone className="w-32 h-32" />
                </div>
                <h3 className="text-red-800 font-bold text-lg mb-1 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5" /> Emergency (24 Hrs.)
                </h3>
                <p className="text-red-600 text-sm mb-4">แจ้งเหตุด่วน เหตุร้าย อุบัติเหตุ หรือเหตุฉุกเฉินภายในมหาวิทยาลัย</p>
                <div className="space-y-3 relative z-10">
                    <a href="tel:074282000" className="flex items-center gap-3 bg-white/80 p-3 rounded-xl hover:bg-white transition-colors cursor-pointer">
                        <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center text-white shadow-md animate-pulse">
                            <Phone className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="text-xs font-bold text-red-400 uppercase">Security Center</div>
                            <div className="text-lg font-bold text-slate-800">074-28-2000</div>
                        </div>
                    </a>
                </div>
            </div>

            {/* General Contact */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <h3 className="text-slate-800 font-bold text-lg mb-4">General Inquiry</h3>
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-blue-50 text-psu-blue rounded-full flex items-center justify-center">
                            <Phone className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="text-xs font-bold text-slate-400 uppercase">Center for Facilities</div>
                            <div className="text-sm font-bold text-slate-700">074-28-2222</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-blue-50 text-psu-blue rounded-full flex items-center justify-center">
                            <Mail className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="text-xs font-bold text-slate-400 uppercase">Email Support</div>
                            <div className="text-sm font-bold text-slate-700">facilities@psu.ac.th</div>
                        </div>
                    </div>
                </div>
            </div>
         </div>

         {/* Right: FAQ */}
         <div className="space-y-6">
            <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-2">
                ❓ คำถามที่พบบ่อย (FAQ)
            </h2>
            
            <div className="space-y-3">
                {[
                    { q: "บุคคลภายนอกแจ้งปัญหาได้หรือไม่?", a: "ได้ครับ ระบบรองรับ Guest User ท่านสามารถแจ้งปัญหาโดยไม่ต้องล็อกอิน เพียงกรอกเบอร์โทรศัพท์เพื่อใช้ในการติดต่อกลับ" },
                    { q: "จะติดตามสถานะงานซ่อมได้อย่างไร?", a: "หลังจากแจ้งปัญหา ท่านจะได้รับ Ticket ID (เช่น TRK-2024-xxxx) ให้ใช้รหัสนี้ค้นหาในเมนู 'ติดตามสถานะงาน' (Track Status)" },
                    { q: "แจ้งเรื่องแล้วกี่วันถึงจะมาซ่อม?", a: "โดยปกติเจ้าหน้าที่จะเข้าตรวจสอบภายใน 24 ชม. หากเป็นกรณีเร่งด่วน (น้ำรั่วรุนแรง, ไฟไหม้) จะดำเนินการทันทีครับ" },
                    { q: "ลืมจด Ticket ID ต้องทำอย่างไร?", a: "หากท่านเป็นนักศึกษา/บุคลากร สามารถล็อกอินเพื่อดูประวัติได้ หากเป็น Guest กรุณาติดต่อเบอร์ 074-28-2222 เพื่อสอบถามจากเจ้าหน้าที่" }
                ].map((item, idx) => (
                    <div key={idx} className="bg-white border border-slate-200 rounded-xl p-4 hover:border-psu-blue/30 transition-all cursor-pointer group">
                        <div className="flex justify-between items-start">
                            <h4 className="font-bold text-slate-700 text-sm group-hover:text-psu-blue">{item.q}</h4>
                            <ChevronDown className="w-4 h-4 text-slate-300" />
                        </div>
                        <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                            {item.a}
                        </p>
                    </div>
                ))}
            </div>
         </div>
      </div>

      {/* Footer Links */}
      <div className="pt-8 mt-8 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
          <a 
            href="https://www.psu.ac.th" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-psu-blue transition-colors px-4 py-2 bg-white rounded-lg border border-slate-200 shadow-sm"
          >
              <Globe className="w-4 h-4" /> PSU Main Website
          </a>
          <div className="flex gap-4">
              <a href="#" className="text-xs font-bold text-slate-400 hover:text-psu-blue flex items-center gap-1">
                  <FileText className="w-3 h-3" /> Terms of Service
              </a>
              <a href="#" className="text-xs font-bold text-slate-400 hover:text-psu-blue flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Privacy Policy
              </a>
          </div>
      </div>
    </div>
  );
};
