
import React, { useState, useRef, useEffect } from 'react';
import { AlertCircle, UploadCloud, MapPin, Loader2, CheckCircle2, X, Phone, Copy, Camera, AlertTriangle, User, Mail, ShieldCheck, ChevronDown, CheckSquare, Type, Crosshair } from 'lucide-react';
import { ToastType } from './Toast';
import { UserRole } from '../types';
import { apiService } from '../services/apiService';

// Declare Leaflet global variable
declare const L: any;

// Mock Buildings Data
const BUILDINGS = [
  "Building 1 (Engineering)",
  "Building 2 (Science)",
  "Building 5 (Learning Center)",
  "Main Library",
  "Student Canteen (Rong Chang)",
  "Dormitory 1",
  "Dormitory 2",
  "Sports Complex"
];

// PSU Hat Yai Center
const PSU_CENTER = { lat: 7.0086, lng: 100.4983 };

interface StudentReportProps {
  addToast?: (message: string, type?: ToastType) => void;
  initialCategory?: string;
  userRole: UserRole;
  onOpenLogin: () => void;
}

export const StudentReport: React.FC<StudentReportProps> = ({ addToast, initialCategory = '', userRole, onOpenLogin }) => {
  // Form State
  const [formData, setFormData] = useState({
    topic: '',
    category: initialCategory,
    building: '',
    floor: '',
    room: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'critical',
    // Guest Fields
    reporterName: '',
    reporterContact: '', // Student ID or Email
    reporterPhone: '',
    consent: false,
    // Coords
    lat: PSU_CENTER.lat,
    lng: PSU_CENTER.lng
  });

  // Emergency Modal State
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);

  // Update category if prop changes
  useEffect(() => {
    if (initialCategory) {
      setFormData(prev => ({ ...prev, category: initialCategory }));
    }
  }, [initialCategory]);

  // Upload State
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // UI State
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [ticketId, setTicketId] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Refs for auto-scrolling to errors
  const fieldRefs = useRef<Record<string, HTMLElement | null>>({});
  
  // Helper to set refs dynamically
  const setRef = (key: string) => (el: HTMLElement | null) => {
    fieldRefs.current[key] = el;
  };

  // Map Refs
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  // --- Map Initialization ---
  useEffect(() => {
    if (mapContainerRef.current && !mapRef.current && typeof L !== 'undefined') {
        // Initialize Map
        const map = L.map(mapContainerRef.current).setView([formData.lat, formData.lng], 16);
        mapRef.current = map;

        // Use Google Maps Tiles (Hybrid/Satellite style or Roadmap)
        // This gives the Google Maps look users expect
        L.tileLayer('https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
            maxZoom: 20,
            subdomains: ['mt0', 'mt1', 'mt2', 'mt3']
        }).addTo(map);

        // Fix Marker Icon
        const icon = L.icon({
            iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
            iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
            shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
        });

        // Initialize Marker
        const marker = L.marker([formData.lat, formData.lng], { 
            icon: icon, 
            draggable: true 
        }).addTo(map);
        markerRef.current = marker;

        // Events
        map.on('click', (e: any) => {
            marker.setLatLng(e.latlng);
            updateCoords(e.latlng.lat, e.latlng.lng);
        });

        marker.on('dragend', (e: any) => {
            const pos = marker.getLatLng();
            updateCoords(pos.lat, pos.lng);
        });
    }
  }, []);

  const updateCoords = (lat: number, lng: number) => {
    setFormData(prev => ({ ...prev, lat, lng }));
  };

  const handleGetCurrentLocation = () => {
      if (navigator.geolocation) {
          addToast?.('Getting current location...', 'success');
          navigator.geolocation.getCurrentPosition(
              (position) => {
                  const { latitude, longitude } = position.coords;
                  if (mapRef.current && markerRef.current) {
                      mapRef.current.flyTo([latitude, longitude], 18);
                      markerRef.current.setLatLng([latitude, longitude]);
                      updateCoords(latitude, longitude);
                  }
              },
              (error) => {
                  console.error(error);
                  addToast?.('Unable to retrieve location.', 'error');
              }
          );
      } else {
          addToast?.('Geolocation is not supported by this browser.', 'error');
      }
  };

  // --- Handlers ---
  const handlePriorityChange = (priority: 'low' | 'medium' | 'high' | 'critical') => {
      if (priority === 'critical') {
          setShowEmergencyModal(true);
      }
      handleInputChange('priority', priority);
  };

  // Modified to return errors object for immediate use
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.topic.trim()) newErrors.topic = 'กรุณากรอกหัวข้อเรื่อง (Topic is required)';
    if (!formData.category) newErrors.category = 'กรุณาเลือกหมวดหมู่ (Category is required)';
    if (!formData.building) newErrors.building = 'กรุณาเลือกอาคาร (Building is required)';
    if (!formData.description.trim()) newErrors.description = 'กรุณากรอกรายละเอียด (Description is required)';

    if (userRole === UserRole.GUEST) {
        if (!formData.reporterContact.trim()) newErrors.reporterContact = 'กรุณากรอกข้อมูลติดต่อ (Contact is required)';
        if (!formData.consent) newErrors.consent = 'กรุณายอมรับเงื่อนไข (You must agree to the terms)';
    }
    return newErrors;
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error immediately when user types
    if (errors[field]) {
      setErrors(prev => {
        const newErr = { ...prev };
        delete newErr[field];
        return newErr;
      });
    }
  };

  // --- File Upload Logic ---
  const processFiles = (newFiles: FileList | null) => {
    if (!newFiles) return;
    const validFiles: File[] = [];
    const newPreviews: string[] = [];
    Array.from(newFiles).forEach(file => {
      if (file.type.startsWith('image/') && file.size <= 10 * 1024 * 1024) {
        validFiles.push(file);
        newPreviews.push(URL.createObjectURL(file));
      } else {
        addToast?.(`Skipped invalid file: ${file.name}`, 'error');
      }
    });
    setFiles(prev => [...prev, ...validFiles]);
    setPreviews(prev => [...prev, ...newPreviews]);
  };

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  };
  const handleRemoveFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  // --- Submission with FormData ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = validateForm();
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      
      // Auto-scroll to the first error
      const firstErrorKey = Object.keys(newErrors)[0];
      const element = fieldRefs.current[firstErrorKey];
      
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.focus();
      }

      addToast?.('กรุณากรอกข้อมูลให้ครบถ้วนตามช่องที่ระบุสีแดง', 'error');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Append coordinates to the location string for simplicity with backend
      const locationString = `${formData.building}${formData.room ? ', ' + formData.room : ''} [${formData.lat.toFixed(6)}, ${formData.lng.toFixed(6)}]`;
      
      const reporter = userRole === UserRole.GUEST 
        ? `${formData.reporterName || 'Guest'} (${formData.reporterContact})` 
        : 'Student User';

      // Create FormData
      const payload = new FormData();
      payload.append('topic', formData.topic);
      payload.append('category', formData.category || 'General');
      payload.append('description', formData.description);
      payload.append('location', locationString);
      payload.append('priority', formData.priority);
      payload.append('reportedBy', reporter);
      
      // Append files
      files.forEach(file => {
          payload.append('files', file);
      });

      const newTicket = await apiService.addIssueWithFiles(payload);

      setIsSuccess(true);
      setTicketId(newTicket.id);
      addToast?.('Report submitted successfully!', 'success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error(error);
      addToast?.('Failed to submit report. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyTicket = () => {
    navigator.clipboard.writeText(ticketId);
    addToast?.('Ticket ID copied to clipboard', 'success');
  };

  const resetForm = () => {
    setIsSuccess(false);
    setFormData({
      topic: '',
      category: '',
      building: '',
      floor: '',
      room: '',
      description: '',
      priority: 'medium',
      reporterName: '',
      reporterContact: '',
      reporterPhone: '',
      consent: false,
      lat: PSU_CENTER.lat,
      lng: PSU_CENTER.lng
    });
    setFiles([]);
    setPreviews([]);
    setErrors({});
    if (mapRef.current) {
        mapRef.current.setView([PSU_CENTER.lat, PSU_CENTER.lng], 16);
        markerRef.current?.setLatLng([PSU_CENTER.lat, PSU_CENTER.lng]);
    }
  };

  if (isSuccess) {
    return (
      <div className="bg-white rounded-3xl p-8 md:p-12 flex flex-col items-center justify-center text-center shadow-soft border border-slate-100 animate-fade-in-up max-w-2xl mx-auto mt-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 to-green-500"></div>
        
        <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center text-green-500 mb-6 border-8 border-green-50/50 shadow-sm animate-bounce">
           <CheckCircle2 className="w-12 h-12" />
        </div>
        
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Submitted Successfully!</h2>
        <p className="text-slate-500 mb-8 max-w-md">
           Please save your Ticket ID below.
        </p>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 w-full max-w-sm mb-8 relative group hover:border-psu-blue transition-colors">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Tracking Ticket ID</div>
          <div className="flex items-center justify-center gap-3">
             <span className="text-4xl font-mono font-bold text-psu-blue tracking-tight">{ticketId}</span>
          </div>
          <button 
             onClick={handleCopyTicket}
             className="mt-4 w-full py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-50 hover:text-psu-blue transition-all"
           >
             <Copy className="w-4 h-4" /> Copy ID
           </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <button 
             onClick={resetForm}
             className="bg-psu-blue text-white px-8 py-3.5 rounded-xl font-bold shadow-lg shadow-blue-200 hover:shadow-xl hover:bg-[#002C5B] transition-all flex items-center justify-center gap-2"
          >
            Submit Another
          </button>
        </div>
      </div>
    );
  }

  // --- Form View ---
  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto pb-12 relative">
      
      {/* Emergency Modal */}
      {showEmergencyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowEmergencyModal(false)}></div>
            <div className="bg-white rounded-3xl p-6 max-w-sm w-full relative z-10 animate-fade-in-up shadow-2xl">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-4 mx-auto">
                    <Phone className="w-6 h-6 animate-pulse" />
                </div>
                <h3 className="text-xl font-bold text-center text-slate-800 mb-2">Is this an Emergency?</h3>
                <p className="text-center text-slate-600 mb-6 text-sm">
                    If there is immediate danger (fire, severe injury, major leak), please call security directly.
                </p>
                <button 
                    type="button" 
                    onClick={() => setShowEmergencyModal(false)}
                    className="block w-full py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-center hover:bg-slate-200"
                >
                    Continue Reporting
                </button>
            </div>
        </div>
      )}

      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Report an Issue</h1>
        <p className="text-slate-500 mt-2">Fill in the details below. We'll get it fixed.</p>
      </div>

      {userRole === UserRole.GUEST && (
          <div className="mb-8 p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-between gap-4 animate-fade-in">
              <div className="flex items-center gap-3 text-blue-800 text-sm">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                      <User className="w-4 h-4" />
                  </div>
                  <div>
                      <span className="font-bold">Reporting as Guest</span>
                  </div>
              </div>
              <button 
                type="button"
                onClick={onOpenLogin}
                className="whitespace-nowrap px-4 py-2 bg-white border border-blue-200 text-blue-700 text-xs font-bold rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
              >
                  Login
              </button>
          </div>
      )}

      <div className="space-y-6">
        {userRole === UserRole.GUEST ? (
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-soft border border-slate-100 space-y-6">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-50 pb-4">
                    <User className="w-5 h-5 text-psu-blue" /> Reporter Info (Guest)
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Name (Optional)</label>
                        <input 
                            type="text" 
                            value={formData.reporterName}
                            onChange={(e) => handleInputChange('reporterName', e.target.value)}
                            className="w-full px-4 py-3.5 rounded-xl outline-none border border-slate-200 bg-slate-50 focus:bg-white focus:border-psu-blue transition-all"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Email/Contact <span className="text-red-500">*</span></label>
                        <input 
                            ref={setRef('reporterContact')}
                            type="text" 
                            value={formData.reporterContact}
                            onChange={(e) => handleInputChange('reporterContact', e.target.value)}
                            className={`w-full px-4 py-3.5 rounded-xl outline-none border transition-all ${errors.reporterContact ? 'border-red-300 bg-red-50 focus:border-red-500' : 'border-slate-200 bg-slate-50 focus:bg-white focus:border-psu-blue'}`}
                        />
                        {errors.reporterContact && <p className="text-xs text-red-500 font-bold mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3"/> {errors.reporterContact}</p>}
                    </div>
                </div>
            </div>
        ) : null}

        {/* Basic Info */}
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-soft border border-slate-100 space-y-6">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-50 pb-4">
             <Type className="w-5 h-5 text-psu-blue" /> Issue Details
          </h3>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Topic <span className="text-red-500">*</span></label>
            <input 
              ref={setRef('topic')}
              type="text" 
              value={formData.topic}
              onChange={(e) => handleInputChange('topic', e.target.value)}
              className={`w-full px-4 py-3.5 rounded-xl outline-none border transition-all ${errors.topic ? 'border-red-300 bg-red-50 focus:border-red-500' : 'border-slate-200 bg-slate-50 focus:bg-white focus:border-psu-blue'}`}
            />
            {errors.topic && <p className="text-xs text-red-500 font-bold mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3"/> {errors.topic}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Category <span className="text-red-500">*</span></label>
            <div className="relative">
               <select 
                 ref={setRef('category')}
                 value={formData.category}
                 onChange={(e) => handleInputChange('category', e.target.value)}
                 className={`w-full px-4 py-3.5 rounded-xl outline-none border transition-all appearance-none cursor-pointer ${errors.category ? 'border-red-300 bg-red-50 focus:border-red-500' : 'border-slate-200 bg-slate-50 focus:bg-white focus:border-psu-blue'}`}
               >
                 <option value="">Select a category...</option>
                 <option value="facilities">Facilities (AC, Lights, Furniture)</option>
                 <option value="it">IT & Network (Wi-Fi, Computer)</option>
                 <option value="cleaning">Cleaning</option>
                 <option value="safety">Safety</option>
                 <option value="landscape">Landscape</option>
               </select>
               <ChevronDown className="absolute right-4 top-4 w-5 h-5 text-slate-400 pointer-events-none" />
            </div>
            {errors.category && <p className="text-xs text-red-500 font-bold mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3"/> {errors.category}</p>}
          </div>
        </div>

        {/* Location with Real-time Map */}
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-soft border border-slate-100 space-y-6">
           <div className="flex justify-between items-center border-b border-slate-50 pb-4">
             <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-psu-blue" /> Location
             </h3>
             <button 
                type="button" 
                onClick={handleGetCurrentLocation}
                className="text-xs font-bold text-psu-blue hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 border border-blue-100"
             >
                <Crosshair className="w-4 h-4" /> Use My Location
             </button>
           </div>
           
           {/* Interactive Map */}
           <div className="w-full h-64 rounded-xl overflow-hidden border border-slate-200 relative z-0" ref={mapContainerRef}></div>
           <div className="text-[10px] text-slate-400 text-center -mt-3">
              Click on the map or drag the marker to pinpoint the issue location.
           </div>

           <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                 <label className="text-sm font-bold text-slate-700">Building <span className="text-red-500">*</span></label>
                 <select 
                    ref={setRef('building')}
                    value={formData.building}
                    onChange={(e) => handleInputChange('building', e.target.value)}
                    className={`w-full px-4 py-3.5 rounded-xl outline-none border transition-all ${errors.building ? 'border-red-300 bg-red-50 focus:border-red-500' : 'border-slate-200 bg-slate-50 focus:bg-white focus:border-psu-blue'}`}
                >
                    <option value="">Select Building...</option>
                    {BUILDINGS.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
                {errors.building && <p className="text-xs text-red-500 font-bold mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3"/> {errors.building}</p>}
              </div>
              <div className="space-y-2">
                 <label className="text-sm font-bold text-slate-700">Room / Area / Details</label>
                 <input 
                    type="text" 
                    value={formData.room}
                    onChange={(e) => handleInputChange('room', e.target.value)}
                    placeholder="e.g. 301, Front Lobby, Near Elevator"
                    className="w-full px-4 py-3.5 rounded-xl outline-none border border-slate-200 bg-slate-50 focus:bg-white focus:border-psu-blue"
                 />
              </div>
           </div>
        </div>

        {/* Priority & Description */}
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-soft border border-slate-100 space-y-6">
           <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-50 pb-4">
             <AlertTriangle className="w-5 h-5 text-psu-blue" /> Priority & Detail
           </h3>
           <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {['low', 'medium', 'high', 'critical'].map((p) => (
                 <button
                    key={p}
                    type="button"
                    onClick={() => handlePriorityChange(p as any)}
                    className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all capitalize ${formData.priority === p ? 'bg-blue-50 border-blue-200 text-psu-blue ring-2 ring-blue-500/20' : 'bg-white border-slate-200 text-slate-400'}`}
                 >
                    <span className="font-bold text-sm">{p}</span>
                 </button>
              ))}
           </div>
           <div className="space-y-2">
               <textarea 
                    ref={setRef('description')}
                    rows={4}
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Describe the issue..." 
                    className={`w-full px-4 py-3.5 rounded-xl outline-none border transition-all resize-none ${errors.description ? 'border-red-300 bg-red-50 focus:border-red-500' : 'border-slate-200 bg-slate-50 focus:bg-white focus:border-psu-blue'}`}
               ></textarea>
               {errors.description && <p className="text-xs text-red-500 font-bold mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3"/> {errors.description}</p>}
           </div>
        </div>

        {/* File Upload */}
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-soft border border-slate-100 space-y-4">
           <label className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Camera className="w-5 h-5 text-psu-blue" /> Photo Evidence
           </label>
           
           <input type="file" multiple accept="image/*" className="hidden" ref={fileInputRef} onChange={(e) => processFiles(e.target.files)} />

           <div 
             onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop} onClick={() => fileInputRef.current?.click()}
             className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer ${isDragging ? 'border-psu-blue bg-blue-50' : 'border-slate-200 bg-slate-50'}`}
           >
              <UploadCloud className="w-8 h-8 text-slate-400 mb-2" />
              <p className="text-sm font-bold text-slate-700">Click to upload photos</p>
           </div>

           {previews.length > 0 && (
             <div className="grid grid-cols-4 gap-4 mt-4">
                {previews.map((src, idx) => (
                  <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border">
                     <img src={src} alt="Preview" className="w-full h-full object-cover" />
                     <button type="button" onClick={() => handleRemoveFile(idx)} className="absolute top-1 right-1 bg-white rounded-full p-1"><X className="w-3 h-3"/></button>
                  </div>
                ))}
             </div>
           )}
        </div>

        {/* Guest Consent */}
        {userRole === UserRole.GUEST && (
            <div ref={setRef('consent')} className={`p-4 rounded-xl border transition-all ${errors.consent ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200'}`}>
                <label className="flex items-start gap-3 cursor-pointer">
                    <div className="relative flex items-center">
                        <input 
                            type="checkbox" 
                            checked={formData.consent}
                            onChange={(e) => handleInputChange('consent', e.target.checked)}
                            className="w-5 h-5 border-gray-300 rounded text-psu-blue focus:ring-psu-blue mt-0.5"
                        />
                    </div>
                    <div className="text-sm text-slate-600">
                        <span className="font-bold text-slate-700">Consent & Privacy Policy</span>
                        <p className="text-xs mt-1 text-slate-500">
                            I agree to the collection and processing of my personal data for the purpose of issue resolution in accordance with the university's PDPA policy.
                        </p>
                    </div>
                </label>
                {errors.consent && <p className="text-xs text-red-500 font-bold mt-2 ml-8 flex items-center gap-1"><AlertCircle className="w-3 h-3"/> {errors.consent}</p>}
            </div>
        )}

        {/* Submit */}
        <div className="pt-2 flex justify-end">
          <button 
            type="submit"
            disabled={isSubmitting}
            className="w-full md:w-auto bg-psu-blue text-white px-10 py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-[#002C5B] transition-all flex items-center justify-center gap-3 disabled:opacity-70"
          >
             {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Submit Report'}
          </button>
        </div>
      </div>
    </form>
  );
};
