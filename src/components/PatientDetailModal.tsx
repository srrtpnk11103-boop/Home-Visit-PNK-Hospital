import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Phone, 
  Calendar, 
  Activity, 
  Heart, 
  TrendingUp, 
  ShieldAlert, 
  FileText, 
  Sparkles, 
  PlusCircle, 
  Printer, 
  UserCheck, 
  CheckCircle, 
  AlertTriangle,
  Clock,
  Layers,
  ChevronRight,
  Stethoscope,
  Maximize2,
  Edit3,
  Trash2,
  ExternalLink,
  Copy,
  Navigation,
  Users
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  ReferenceLine,
  AreaChart,
  Area
} from 'recharts';
import { Patient, VisitRecord } from '../types';
import { HospitalLogo } from './HospitalLogo';
import { EditTeamAndAppointmentModal } from './EditTeamAndAppointmentModal';

interface PatientDetailModalProps {
  patient: Patient | null;
  onClose: () => void;
  onLogVisit: (patient: Patient) => void;
  onPrintSheet: (patient: Patient) => void;
  onEditPatient?: (patient: Patient) => void;
  onDeletePatient?: (patient: Patient) => void;
  onUpdatePatient?: (patient: Patient) => void;
}

export const PatientDetailModal: React.FC<PatientDetailModalProps> = ({
  patient,
  onClose,
  onLogVisit,
  onPrintSheet,
  onEditPatient,
  onDeletePatient,
  onUpdatePatient,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'trends' | 'wounds' | 'history' | 'ai'>('overview');
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<{ before: number; after: number }>({ before: 0, after: 1 });
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [showEditTeamModal, setShowEditTeamModal] = useState(false);

  if (!patient) return null;

  const isRed = patient.triage === 'red';
  const isYellow = patient.triage === 'yellow';

  // Prepare chart data from visit history
  const chartData = [...patient.history]
    .sort((a, b) => new Date(a.visitDate).getTime() - new Date(b.visitDate).getTime())
    .map((v) => ({
      date: v.visitDate.slice(5), // MM-DD
      fullDate: v.visitDate,
      sbp: v.vitals.sbp,
      dbp: v.vitals.dbp,
      dtx: v.vitals.dtx || 100,
      pulse: v.vitals.pulse,
      spo2: v.vitals.spo2,
      adl: v.adlScore,
      visitor: v.visitorName,
    }));

  const recentVisit = patient.history[patient.history.length - 1];

  // AI Care Plan Generator
  const handleGenerateAICarePlan = async () => {
    setIsGeneratingAI(true);
    setAiError(null);

    try {
      const response = await fetch('/api/ai/care-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient,
          recentVisit,
        }),
      });

      const data = await response.json();
      if (data.success && data.analysis) {
        setAiAnalysis(data.analysis);
      } else {
        setAiError('ไม่สามารถประมวลผลแผนการดูแล AI ได้');
      }
    } catch (err: any) {
      setAiError(err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ AI Server');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-5xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <span
              className={`h-4 w-4 rounded-full ${
                isRed ? 'bg-red-500 ring-4 ring-red-500/30 animate-pulse' : isYellow ? 'bg-amber-500 ring-4 ring-amber-500/30' : 'bg-emerald-500'
              }`}
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold text-white font-['Prompt']">{patient.name}</h2>
                <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md border border-slate-700">
                  HN: {patient.hn}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    isRed
                      ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                      : isYellow
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  }`}
                >
                  กลุ่มสี{isRed ? 'แดง (ติดเตียง/วิกฤต)' : isYellow ? 'เหลือง (ติดบ้าน)' : 'เขียว (ติดสังคม)'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                อายุ {patient.age} ปี ({patient.gender}) • CID: {patient.cid} • ต.{patient.subdistrict} อ.โพนนาแก้ว จ.สกลนคร
              </p>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            {onEditPatient && (
              <button
                onClick={() => onEditPatient(patient)}
                className="flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 border border-slate-700 transition-colors shadow-2xs"
                title="แก้ไขข้อมูลผู้ป่วยและพิกัด GPS"
              >
                <Edit3 className="h-3.5 w-3.5 text-indigo-400" />
                <span>แก้ไขข้อมูล</span>
              </button>
            )}

            {onDeletePatient && (
              <button
                onClick={() => onDeletePatient(patient)}
                className="flex items-center gap-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/60 px-3 py-1.5 text-xs font-semibold transition-colors shadow-2xs"
                title="ลบข้อมูลผู้ป่วยรายนี้"
              >
                <Trash2 className="h-3.5 w-3.5 text-red-400" />
                <span className="hidden sm:inline">ลบข้อมูล</span>
              </button>
            )}

            <button
              onClick={() => onPrintSheet(patient)}
              className="flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 border border-slate-700 transition-colors shadow-2xs"
              title="พิมพ์แบบบันทึกการเยี่ยมบ้าน"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">พิมพ์ใบบันทึก</span>
            </button>

            <button
              onClick={() => onLogVisit(patient)}
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-all shadow-xs"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>+ บันทึกเยี่ยมบ้าน</span>
            </button>

            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 gap-2 overflow-x-auto shrink-0 no-scrollbar">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 border-b-2 py-3 px-3 text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>ภาพรวม & 2INHOMES</span>
          </button>

          <button
            onClick={() => setActiveTab('trends')}
            className={`flex items-center gap-2 border-b-2 py-3 px-3 text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'trends'
                ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <TrendingUp className="h-4 w-4" />
            <span>กราฟแนวโน้มสุขภาพ ({chartData.length} ครั้ง)</span>
          </button>

          <button
            onClick={() => setActiveTab('wounds')}
            className={`flex items-center gap-2 border-b-2 py-3 px-3 text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'wounds'
                ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldAlert className="h-4 w-4" />
            <span>ติดตามแผลกดทับ ({patient.wounds.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 border-b-2 py-3 px-3 text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'history'
                ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>ประวัติการเยี่ยม ({patient.history.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('ai');
              if (!aiAnalysis) handleGenerateAICarePlan();
            }}
            className={`flex items-center gap-2 border-b-2 py-3 px-3 text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'ai'
                ? 'border-indigo-600 text-indigo-800 bg-white rounded-t-lg shadow-2xs'
                : 'border-transparent text-indigo-700 hover:text-indigo-900 bg-indigo-50/60 rounded-t-md'
            }`}
          >
            <Sparkles className="h-4 w-4 text-indigo-600 animate-spin-slow" />
            <span>AI วางแผนการพยาบาล (Gemini)</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: OVERVIEW & 2INHOMES */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Top Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Patient Profile & Caregiver Card */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-xs font-bold text-slate-800">ข้อมูลผู้ป่วยและผู้ดูแล</span>
                    <UserCheck className="h-4 w-4 text-emerald-700" />
                  </div>
                  <div className="space-y-2 text-xs text-slate-700">
                    <p><strong>เบอร์โทรผู้ป่วย:</strong> {patient.phone || '-'}</p>
                    <p><strong>ผู้ดูแลหลัก:</strong> {patient.caregiverName} ({patient.caregiverRelation})</p>
                    <p className="flex items-center gap-1">
                      <strong>เบอร์ผู้ดูแล:</strong>
                      <a href={`tel:${patient.caregiverPhone}`} className="text-emerald-700 font-semibold hover:underline flex items-center gap-0.5">
                        <Phone className="h-3 w-3" /> {patient.caregiverPhone}
                      </a>
                    </p>
                    <p><strong>ที่อยู่:</strong> {patient.address || `${patient.village} ต.${patient.subdistrict} อ.โพนนาแก้ว`}</p>
                    <div className="pt-2 border-t border-slate-200 space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono bg-white p-1.5 rounded border border-slate-200">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-indigo-600" />
                          {patient.lat.toFixed(5)}, {patient.lng.toFixed(5)}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText(`${patient.lat},${patient.lng}`);
                          }}
                          className="text-indigo-600 hover:text-indigo-800 font-sans text-[10px] font-bold"
                          title="คัดลอกพิกัด Lat,Lng"
                        >
                          คัดลอก
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${patient.lat},${patient.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 flex items-center justify-center gap-1 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 py-1.5 px-2 rounded-lg transition-colors shadow-xs"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          <span>นำทางด้วย Google Maps</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        {onEditPatient && (
                          <button
                            type="button"
                            onClick={() => onEditPatient(patient)}
                            className="text-[11px] font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 py-1.5 px-2 rounded-lg transition-colors"
                            title="แก้ไขพิกัด GPS"
                          >
                            แก้ไขพิกัด
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Medical Conditions & Devices */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-xs font-bold text-slate-800">โรคประจำตัวและอุปกรณ์</span>
                    <Stethoscope className="h-4 w-4 text-emerald-700" />
                  </div>
                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="font-semibold text-slate-600">โรคประจำตัว (Diagnosis):</span>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {patient.diseases.map((d, i) => (
                          <span key={i} className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-800 shadow-2xs">
                            {d}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-600">อุปกรณ์ทางการแพทย์:</span>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {patient.medicalDevices.length > 0 ? (
                          patient.medicalDevices.map((dev, i) => (
                            <span key={i} className="rounded-md bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[11px] font-semibold text-indigo-800">
                              ⚡ {dev}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400">ไม่มีอุปกรณ์คาติดตัว</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Status & Next Due Date Card */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3 relative group">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-indigo-600" />
                      <span>ทีมผู้รับผิดชอบหลัก (Primary Care Team)</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowEditTeamModal(true)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] border border-indigo-200 transition-all shadow-2xs active:scale-95"
                      title="แก้ไขเจ้าหน้าที่ผู้รับผิดชอบและวันนัดหมาย"
                    >
                      <Edit3 className="h-3 w-3" />
                      <span>แก้ไขทีมผู้รับผิดชอบ</span>
                    </button>
                  </div>
                  <div className="space-y-2.5 text-xs text-slate-700">
                    {/* Primary Care Manager (หมอคนที่ 2) */}
                    <div className="rounded-lg bg-indigo-50/60 p-2.5 border border-indigo-100 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-indigo-900 uppercase">
                          หมอคนที่ 2: เจ้าหน้าที่หลัก / พยาบาล CM
                        </span>
                        {patient.assignedTo?.phone && (
                          <a 
                            href={`tel:${patient.assignedTo.phone}`} 
                            className="text-indigo-600 font-semibold hover:underline flex items-center gap-0.5 text-[11px]"
                          >
                            <Phone className="h-3 w-3" /> {patient.assignedTo.phone}
                          </a>
                        )}
                      </div>
                      <p className="font-bold text-slate-900 text-xs">{patient.assignedTo?.name || '-'}</p>
                      <p className="text-[11px] text-slate-600">{patient.assignedTo?.role || 'พยาบาลวิชาชีพ'}</p>
                    </div>

                    {/* Family Doctor (หมอคนที่ 3) & VHV (หมอคนที่ 1) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                      <div className="rounded-lg bg-white p-2 border border-slate-200 shadow-2xs">
                        <span className="text-[10px] font-bold text-slate-600 block">หมอคนที่ 3: แพทย์ประจำทีม</span>
                        <p className="font-semibold text-slate-800 truncate">{patient.assignedTo?.doctorName || 'นพ. ชัยพร วงศ์สุวรรณ'}</p>
                        {patient.assignedTo?.doctorPhone && (
                          <span className="text-[10px] text-slate-500">{patient.assignedTo.doctorPhone}</span>
                        )}
                      </div>

                      <div className="rounded-lg bg-white p-2 border border-slate-200 shadow-2xs">
                        <span className="text-[10px] font-bold text-slate-600 block">หมอคนที่ 1: อสม. ประจำตัว</span>
                        <p className="font-semibold text-slate-800 truncate">{patient.assignedTo?.vhvName || 'อสม. ประจำหมู่บ้าน'}</p>
                        {patient.assignedTo?.vhvPhone && (
                          <a href={`tel:${patient.assignedTo.vhvPhone}`} className="text-[10px] text-indigo-600 font-medium hover:underline flex items-center gap-0.5">
                            <Phone className="h-2.5 w-2.5" /> {patient.assignedTo.vhvPhone}
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Medical Device Dates if present */}
                    {(patient.deviceDueDates?.foleyDate || patient.deviceDueDates?.ngTubeDate) && (
                      <div className="pt-1.5 pb-1 border-t border-slate-200 text-[11px] space-y-1 text-slate-600">
                        {patient.deviceDueDates.foleyDate && (
                          <div className="flex justify-between">
                            <span>กำหนดเปลี่ยน Foley:</span>
                            <span className="font-semibold text-amber-700">{patient.deviceDueDates.foleyDate}</span>
                          </div>
                        )}
                        {patient.deviceDueDates.ngTubeDate && (
                          <div className="flex justify-between">
                            <span>กำหนดเปลี่ยน NG Tube:</span>
                            <span className="font-semibold text-amber-700">{patient.deviceDueDates.ngTubeDate}</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                      <div>
                        <p className="text-slate-500 text-[11px]">กำหนดเยี่ยมถัดไป</p>
                        <p className="font-bold text-indigo-700 text-sm flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-indigo-600" />
                          {patient.nextVisitDueDate || '-'}
                        </p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        patient.status === 'discharged' 
                          ? 'bg-slate-200 text-slate-700'
                          : patient.status === 'referred'
                          ? 'bg-amber-100 text-amber-800'
                          : patient.status === 'deceased'
                          ? 'bg-stone-200 text-stone-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        สถานะ: {
                          patient.status === 'discharged' ? 'จำหน่ายแล้ว' :
                          patient.status === 'referred' ? 'ส่งต่อสถานพยาบาลอื่น' :
                          patient.status === 'deceased' ? 'ถึงแก่กรรม' :
                          'ติดตามต่อเนื่อง'
                        }
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2INHOMES Assessment Grid */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                  <h3 className="text-sm font-bold text-slate-900 font-['Prompt'] flex items-center gap-2">
                    <Activity className="h-4 w-4 text-emerald-600" />
                    <span>การประเมินผู้ป่วยเยี่ยมบ้านแบบองค์รวม (2INHOMES Framework)</span>
                  </h3>
                  <span className="text-xs text-slate-400">
                    ประเมินล่าสุด: {recentVisit?.visitDate || patient.lastVisitedDate}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 space-y-1">
                    <span className="text-xs font-bold text-emerald-900">I - Immobility (การเคลื่อนไหว)</span>
                    <p className="text-xs text-slate-700">{recentVisit?.twoInHomes.immobility || 'ไม่มีข้อมูล'}</p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 space-y-1">
                    <span className="text-xs font-bold text-emerald-900">N - Nutrition (โภชนาการ/การกลืน)</span>
                    <p className="text-xs text-slate-700">{recentVisit?.twoInHomes.nutrition || 'ไม่มีข้อมูล'}</p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 space-y-1">
                    <span className="text-xs font-bold text-emerald-900">H - Housing (สิ่งแวดล้อมในบ้าน)</span>
                    <p className="text-xs text-slate-700">{recentVisit?.twoInHomes.housing || 'ไม่มีข้อมูล'}</p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 space-y-1">
                    <span className="text-xs font-bold text-emerald-900">O - Others (สังคม/เศรษฐกิจ)</span>
                    <p className="text-xs text-slate-700">{recentVisit?.twoInHomes.other || 'ไม่มีข้อมูล'}</p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 space-y-1">
                    <span className="text-xs font-bold text-emerald-900">M - Medication (การใช้ยา)</span>
                    <p className="text-xs text-slate-700">{recentVisit?.twoInHomes.medication || 'ไม่มีข้อมูล'}</p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 space-y-1">
                    <span className="text-xs font-bold text-emerald-900">E & S - Examination & Spiritual</span>
                    <p className="text-xs text-slate-700">
                      <strong>ตรวจ:</strong> {recentVisit?.twoInHomes.examination || '-'} <br />
                      <strong>จิตใจ:</strong> {recentVisit?.twoInHomes.spiritual || '-'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LONGITUDINAL HEALTH TRENDS */}
          {activeTab === 'trends' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Blood Pressure Trend */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 font-['Prompt']">แนวโน้มความดันโลหิต (Blood Pressure Trend)</h4>
                      <p className="text-[11px] text-slate-500">Systolic & Diastolic (mmHg) เป้าหมาย &lt; 140/90</p>
                    </div>
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200">
                      ล่าสุด: {recentVisit?.vitals.sbp}/{recentVisit?.vitals.dbp} mmHg
                    </span>
                  </div>

                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis domain={[50, 200]} tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                        <ReferenceLine y={140} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: 'Target SBP (140)', position: 'insideTopRight', fill: '#f59e0b', fontSize: 10 }} />
                        <ReferenceLine y={90} stroke="#3b82f6" strokeDasharray="3 3" label={{ value: 'Target DBP (90)', position: 'insideBottomRight', fill: '#3b82f6', fontSize: 10 }} />
                        <Line type="monotone" dataKey="sbp" name="Systolic (SBP)" stroke="#ef4444" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                        <Line type="monotone" dataKey="dbp" name="Diastolic (DBP)" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Blood Sugar / DTX Trend */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 font-['Prompt']">ระดับน้ำตาลปลายนิ้ว (DTX Blood Sugar Trend)</h4>
                      <p className="text-[11px] text-slate-500">ระดับน้ำตาล (mg/dL) เป้าหมาย 80 - 130 mg/dL</p>
                    </div>
                    <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800 border border-amber-200">
                      ล่าสุด: {recentVisit?.vitals.dtx || '-'} mg/dL
                    </span>
                  </div>

                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                        <defs>
                          <linearGradient id="dtxGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis domain={[50, 300]} tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                        <ReferenceLine y={130} stroke="#10b981" strokeDasharray="3 3" label={{ value: 'Upper Normal (130)', fill: '#10b981', fontSize: 10 }} />
                        <Area type="monotone" dataKey="dtx" name="DTX (mg/dL)" stroke="#f59e0b" fillOpacity={1} fill="url(#dtxGradient)" strokeWidth={2.5} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* ADL Score Evolution */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 font-['Prompt']">คะแนน Barthel ADL Score (ความสามารถในการทำกิจวัตร)</h4>
                      <p className="text-[11px] text-slate-500">คะแนนเต็ม 20 (0-4 ติดเตียง | 5-11 ติดบ้าน | 12-20 ติดสังคม)</p>
                    </div>
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800 border border-emerald-200">
                      คะแนนปัจจุบัน: {patient.adlScore}/20
                    </span>
                  </div>

                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis domain={[0, 20]} tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                        <ReferenceLine y={5} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'ติดเตียง (<5)', fill: '#ef4444', fontSize: 10 }} />
                        <ReferenceLine y={12} stroke="#10b981" strokeDasharray="3 3" label={{ value: 'ติดสังคม (>=12)', fill: '#10b981', fontSize: 10 }} />
                        <Line type="stepAfter" dataKey="adl" name="ADL Barthel Index" stroke="#10b981" strokeWidth={3} dot={{ r: 5 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Pulse & SpO2 */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 font-['Prompt']">ชีพจรและระดับออกซิเจนในเลือด (Pulse & SpO2)</h4>
                      <p className="text-[11px] text-slate-500">Pulse (bpm) และ SpO2 (%)</p>
                    </div>
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-800 border border-indigo-200">
                      SpO2 ล่าสุด: {recentVisit?.vitals.spo2}%
                    </span>
                  </div>

                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis domain={[60, 110]} tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                        <ReferenceLine y={95} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'SpO2 Warning (<95%)', fill: '#ef4444', fontSize: 10 }} />
                        <Line type="monotone" dataKey="pulse" name="Pulse (bpm)" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} />
                        <Line type="monotone" dataKey="spo2" name="SpO2 (%)" stroke="#06b6d4" strokeWidth={2} dot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: WOUND TRACKING & BEFORE-AFTER */}
          {activeTab === 'wounds' && (
            <div className="space-y-6">
              {patient.wounds.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-12 text-center text-slate-400">
                  <CheckCircle className="mx-auto h-10 w-10 text-emerald-500 mb-2" />
                  <p className="text-sm font-semibold text-slate-700">ไม่พบประวัติแผลกดทับในผู้ป่วยรายนี้</p>
                  <p className="text-xs text-slate-400 mt-1">ผู้ป่วยได้รับการประเมินสภาพผิวหนังและให้คำแนะนำป้องกันแผลกดทับแล้ว</p>
                </div>
              ) : (
                patient.wounds.map((wound) => (
                  <div key={wound.id} className="space-y-4">
                    {/* Wound Header & Metrics */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-rose-600 px-2 py-0.5 text-xs font-bold text-white shadow-xs">
                            {wound.stage}
                          </span>
                          <h4 className="text-sm font-bold text-slate-900 font-['Prompt']">
                            ตำแหน่ง: {wound.location}
                          </h4>
                        </div>
                        <span className="text-xs text-slate-500">
                          วัสดุปิดแผล: <strong className="text-slate-800">{wound.dressingMaterial}</strong>
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        <div className="rounded-lg bg-white p-2.5 border border-slate-200">
                          <span className="text-slate-500 block text-[11px]">ขนาด (กว้าง x ยาว x ลึก)</span>
                          <span className="font-bold text-slate-800 text-sm">{wound.lengthCm} x {wound.widthCm} x {wound.depthCm} ซม.</span>
                        </div>

                        <div className="rounded-lg bg-white p-2.5 border border-slate-200">
                          <span className="text-slate-500 block text-[11px]">คะแนน PUSH Score</span>
                          <span className="font-bold text-rose-700 text-sm">{wound.pushScore} / 17</span>
                        </div>

                        <div className="rounded-lg bg-white p-2.5 border border-slate-200">
                          <span className="text-slate-500 block text-[11px]">ปริมาณสิ่งคัดหลั่ง (Exudate)</span>
                          <span className="font-bold text-slate-800">{wound.exudate}</span>
                        </div>

                        <div className="rounded-lg bg-white p-2.5 border border-slate-200">
                          <span className="text-slate-500 block text-[11px]">ลักษณะเนื้อเยื่อ (Tissue Type)</span>
                          <span className="font-bold text-amber-700">{wound.tissueType}</span>
                        </div>
                      </div>
                    </div>

                    {/* Before-After Photo Comparison Gallery */}
                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <h4 className="text-xs font-bold text-slate-900 font-['Prompt']">
                          ภาพถ่ายติดตามพัฒนาการของแผล (Longitudinal Wound Photography)
                        </h4>
                        <span className="text-[11px] text-emerald-700 font-semibold">
                          เปรียบเทียบ Before vs After
                        </span>
                      </div>

                      {wound.photos.length >= 2 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Before Photo */}
                          <div className="space-y-2 rounded-lg border border-slate-200 p-3 bg-slate-50">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-700">📸 ภาพแรกรับ (Before)</span>
                              <span className="text-[11px] text-slate-500">{wound.photos[0].date}</span>
                            </div>
                            <div className="relative aspect-4/3 overflow-hidden rounded-lg bg-slate-200 border border-slate-300">
                              <img
                                src={wound.photos[0].url}
                                alt="Wound Before"
                                className="h-full w-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                              <span className="absolute bottom-2 left-2 rounded-md bg-slate-900/80 backdrop-blur-xs px-2 py-0.5 text-[10px] font-semibold text-white">
                                {wound.photos[0].dimensions}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 italic">{wound.photos[0].note}</p>
                          </div>

                          {/* After Photo (Latest) */}
                          <div className="space-y-2 rounded-lg border border-emerald-200 p-3 bg-emerald-50/40">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-emerald-900">📸 ภาพล่าสุด (After / ปัจจุบัน)</span>
                              <span className="text-[11px] text-emerald-700 font-semibold">{wound.photos[wound.photos.length - 1].date}</span>
                            </div>
                            <div className="relative aspect-4/3 overflow-hidden rounded-lg bg-slate-200 border border-emerald-300">
                              <img
                                src={wound.photos[wound.photos.length - 1].url}
                                alt="Wound After"
                                className="h-full w-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                              <span className="absolute bottom-2 left-2 rounded-md bg-emerald-900/80 backdrop-blur-xs px-2 py-0.5 text-[10px] font-semibold text-white">
                                {wound.photos[wound.photos.length - 1].dimensions}
                              </span>
                            </div>
                            <p className="text-xs text-emerald-900 font-medium">{wound.photos[wound.photos.length - 1].note}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {wound.photos.map((p) => (
                            <div key={p.id} className="rounded-lg border border-slate-200 p-2.5 bg-slate-50 space-y-1.5">
                              <div className="aspect-4/3 overflow-hidden rounded-md bg-slate-200">
                                <img src={p.url} alt={p.note} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                              </div>
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-semibold text-slate-800">{p.date}</span>
                                <span className="text-slate-500">{p.dimensions}</span>
                              </div>
                              <p className="text-xs text-slate-600">{p.note}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 4: VISIT HISTORY & SOAP NOTES */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h4 className="text-xs font-bold text-slate-900 font-['Prompt']">
                  ประวัติและบันทึกเวชระเบียนการเยี่ยมบ้าน (Timeline of Home Healthcare Visits)
                </h4>
                <button
                  onClick={() => onLogVisit(patient)}
                  className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
                >
                  <PlusCircle className="h-3.5 w-3.5" /> เพิ่มบันทึกเยี่ยมใหม่
                </button>
              </div>

              <div className="space-y-4">
                {patient.history.map((visit, index) => (
                  <div key={visit.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
                    {/* Visit Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800">
                          {patient.history.length - index}
                        </span>
                        <div>
                          <span className="text-xs font-bold text-slate-900">{visit.visitDate}</span>
                          <span className="text-xs text-slate-500 ml-2">โดย {visit.visitorName} ({visit.visitorRole})</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <span>BP: {visit.vitals.sbp}/{visit.vitals.dbp} mmHg</span>
                        <span>• DTX: {visit.vitals.dtx || '-'}</span>
                        <span>• SpO2: {visit.vitals.spo2}%</span>
                        <span>• ADL: {visit.adlScore}/20</span>
                      </div>
                    </div>

                    {/* SOAP Note Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                        <strong className="text-emerald-900 block mb-0.5">S (Subjective - ข้อมูลบอกเล่า):</strong>
                        <p className="text-slate-700">{visit.soapNote.s}</p>
                      </div>

                      <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                        <strong className="text-emerald-900 block mb-0.5">O (Objective - ข้อมูลตรวจพบ):</strong>
                        <p className="text-slate-700">{visit.soapNote.o}</p>
                      </div>

                      <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                        <strong className="text-emerald-900 block mb-0.5">A (Assessment - การประเมินปัญหา):</strong>
                        <p className="text-slate-700">{visit.soapNote.a}</p>
                      </div>

                      <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                        <strong className="text-emerald-900 block mb-0.5">P (Plan - แผนการดูแล/นัดหมาย):</strong>
                        <p className="text-slate-700">{visit.soapNote.p}</p>
                      </div>
                    </div>

                    {/* Interventions & Doctor orders */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                      <div>
                        <strong>กิจกรรมการพยาบาล:</strong> {visit.nursingInterventions.join(', ')}
                      </div>
                      {visit.doctorOrders && (
                        <div className="text-indigo-800 font-medium">
                          <strong>คำสั่งแพทย์:</strong> {visit.doctorOrders}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: AI CARE PLAN & CLINICAL ADVISOR */}
          {activeTab === 'ai' && (
            <div className="space-y-6">
              {/* Header Box */}
              <div className="rounded-xl bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 p-5 text-white flex flex-wrap items-center justify-between gap-4 shadow-md">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-amber-300 animate-bounce" />
                    <h3 className="text-base font-bold font-['Prompt'] text-white">
                      ผู้ช่วยแพทย์และพยาบาลปฐมภูมิอัจฉริยะ (AI Clinical Care Plan Advisor)
                    </h3>
                  </div>
                  <p className="text-xs text-indigo-200">
                    วิเคราะห์แนวโน้มสุขภาพ สัญญาณชีพ คะแนน ADL และแผลกดทับ เพื่อสร้างข้อเสนอแนะทางการพยาบาลแบบเฉพาะบุคคล
                  </p>
                </div>

                <button
                  onClick={handleGenerateAICarePlan}
                  disabled={isGeneratingAI}
                  className="flex items-center gap-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-lg transition-all active:scale-95 disabled:opacity-50"
                >
                  <Sparkles className={`h-4 w-4 ${isGeneratingAI ? 'animate-spin' : ''}`} />
                  <span>{isGeneratingAI ? 'กำลังวิเคราะห์ด้วย Gemini 3.7...' : 'วิเคราะห์และสร้างแผนใหม่'}</span>
                </button>
              </div>

              {/* AI Content View */}
              {isGeneratingAI ? (
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-12 text-center space-y-3">
                  <Sparkles className="mx-auto h-8 w-8 text-indigo-600 animate-spin" />
                  <p className="text-sm font-bold text-indigo-950">กำลังประมวลผลข้อมูลผู้ป่วยด้วย AI Engine...</p>
                  <p className="text-xs text-indigo-700">กำลังตรวจสอบเกณฑ์ความปลอดภัย การใช้ยา และแนวทางการดูแลแผล</p>
                </div>
              ) : aiAnalysis ? (
                <div className="space-y-4">
                  {/* Risk Summary */}
                  <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 space-y-2">
                    <div className="flex items-center gap-2 text-rose-900 font-bold text-xs">
                      <AlertTriangle className="h-4 w-4 text-rose-600" />
                      <span>สรุปความเสี่ยงและจุดที่ต้องเฝ้าระวังด่วน (Clinical Risk Assessment)</span>
                    </div>
                    <p className="text-xs text-slate-800 font-medium leading-relaxed">
                      {aiAnalysis.clinicalRiskSummary}
                    </p>
                  </div>

                  {/* 2-Column Interventions & Caregiver */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Nursing Actions */}
                    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-xs">
                      <h4 className="text-xs font-bold text-slate-900 font-['Prompt'] flex items-center gap-1.5">
                        <CheckCircle className="h-4 w-4 text-emerald-600" />
                        <span>กิจกรรมการพยาบาลที่แนะนำ (Nursing Interventions)</span>
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-700">
                        {aiAnalysis.nursingInterventions?.map((item: string, idx: number) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-emerald-600 font-bold">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Caregiver Education */}
                    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-xs">
                      <h4 className="text-xs font-bold text-slate-900 font-['Prompt'] flex items-center gap-1.5">
                        <Heart className="h-4 w-4 text-rose-600" />
                        <span>คำแนะนำสอนญาติ/ผู้ดูแล และ อสม. ในพื้นที่</span>
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-700">
                        {aiAnalysis.caregiverEducation?.map((item: string, idx: number) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-rose-600 font-bold">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Medication & Wound Advice */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2 shadow-xs">
                      <span className="text-xs font-bold text-slate-900">💊 การจัดการยาและความปลอดภัย (Medication Reconciliation)</span>
                      <p className="text-xs text-slate-700 leading-relaxed">{aiAnalysis.medicationReview}</p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2 shadow-xs">
                      <span className="text-xs font-bold text-slate-900">🩹 การดูแลแผลและลดแรงกดทับ (Wound & Offloading Advice)</span>
                      <p className="text-xs text-slate-700 leading-relaxed">{aiAnalysis.woundCareAdvice}</p>
                    </div>
                  </div>

                  {/* Red Flags Alert */}
                  <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-2">
                    <span className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                      <ShieldAlert className="h-4 w-4 text-amber-700" />
                      <span>สัญญาณอันตรายที่ต้องรีบนำส่ง รพ.โพนนาแก้ว ทันที (Emergency Red Flags)</span>
                    </span>
                    <div className="flex flex-wrap gap-2 text-xs">
                      {aiAnalysis.emergencyRedFlags?.map((flag: string, idx: number) => (
                        <span key={idx} className="rounded-md bg-white border border-amber-300 px-2.5 py-1 text-amber-950 font-semibold shadow-2xs">
                          ⚠️ {flag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-slate-400">
                  กดปุ่ม "วิเคราะห์และสร้างแผนใหม่" เพื่อให้ AI ช่วยประเมินแผนการดูแลผู้ป่วย
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Edit Team & Appointment Modal */}
      {showEditTeamModal && (
        <EditTeamAndAppointmentModal
          patient={patient}
          onClose={() => setShowEditTeamModal(false)}
          onSave={(updatedFields) => {
            if (onUpdatePatient) {
              const updated: Patient = {
                ...patient,
                assignedTo: updatedFields.assignedTo,
                nextVisitDueDate: updatedFields.nextVisitDueDate,
                status: updatedFields.status,
                deviceDueDates: updatedFields.deviceDueDates,
                notes: updatedFields.notes !== undefined ? updatedFields.notes : patient.notes,
              };
              onUpdatePatient(updated);
            }
          }}
        />
      )}
    </div>
  );
};
