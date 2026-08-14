import React, { useState } from 'react';
import { 
  X, 
  Save, 
  Calendar, 
  Users, 
  Phone, 
  Clock, 
  Activity, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  UserCheck,
  Stethoscope,
  Sparkles,
  HeartHandshake,
  ShieldCheck,
  Building
} from 'lucide-react';
import { Patient } from '../types';
import { getStoredUsers } from '../data/mockUsers';

interface EditTeamAndAppointmentModalProps {
  patient: Patient;
  onClose: () => void;
  onSave: (updatedFields: {
    assignedTo: {
      name: string;
      role: string;
      phone: string;
      doctorName?: string;
      doctorPhone?: string;
      vhvName?: string;
      vhvPhone?: string;
    };
    nextVisitDueDate: string;
    status: 'active' | 'discharged' | 'referred' | 'deceased';
    deviceDueDates?: {
      foleyDate?: string;
      ngTubeDate?: string;
      tracheostomyDate?: string;
    };
    notes?: string;
  }) => void;
}

export const EditTeamAndAppointmentModal: React.FC<EditTeamAndAppointmentModalProps> = ({
  patient,
  onClose,
  onSave,
}) => {
  // Available staff from registered users
  const staffUsers = getStoredUsers();

  // Primary Care Manager (หมอคนที่ 2: เจ้าหน้าที่สาธารณสุข/พยาบาล CM)
  const [assignedName, setAssignedName] = useState(patient.assignedTo?.name || '');
  const [assignedRole, setAssignedRole] = useState(patient.assignedTo?.role || 'พยาบาลวิชาชีพ (Care Manager)');
  const [assignedPhone, setAssignedPhone] = useState(patient.assignedTo?.phone || '');

  // Family Doctor (หมอคนที่ 3: แพทย์เวชศาสตร์ครอบครัว)
  const [doctorName, setDoctorName] = useState(patient.assignedTo?.doctorName || 'นพ. ชัยพร วงศ์สุวรรณ');
  const [doctorPhone, setDoctorPhone] = useState(patient.assignedTo?.doctorPhone || '042-711-234 ต่อ 102');

  // VHV (หมอคนที่ 1: อสม. ประจำตัวผู้ป่วย)
  const [vhvName, setVhvName] = useState(patient.assignedTo?.vhvName || 'นางสมศรี ใจดี (อสม. ประจำหมู่บ้าน)');
  const [vhvPhone, setVhvPhone] = useState(patient.assignedTo?.vhvPhone || patient.caregiverPhone || '');

  // Appointment & Status
  const [nextVisitDueDate, setNextVisitDueDate] = useState(patient.nextVisitDueDate || '');
  const [status, setStatus] = useState<'active' | 'discharged' | 'referred' | 'deceased'>(patient.status || 'active');
  const [notes, setNotes] = useState(patient.notes || '');

  // Medical Device Due Dates
  const [foleyDate, setFoleyDate] = useState(patient.deviceDueDates?.foleyDate || '');
  const [ngTubeDate, setNgTubeDate] = useState(patient.deviceDueDates?.ngTubeDate || '');
  const [tracheostomyDate, setTracheostomyDate] = useState(patient.deviceDueDates?.tracheostomyDate || '');

  // Helper to add days from today or from current date
  const addDaysToDate = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const dateStr = d.toISOString().split('T')[0];
    setNextVisitDueDate(dateStr);
  };

  // Helper to select staff member for Primary Care Manager
  const handleSelectStaff = (userName: string) => {
    const found = staffUsers.find((u) => u.name === userName);
    if (found) {
      setAssignedName(found.name);
      setAssignedRole(found.roleLabel || 'บุคลากรสาธารณสุข');
      setAssignedPhone(found.phone || '');
    } else {
      setAssignedName(userName);
    }
  };

  // Doctors list from staff
  const doctorsList = staffUsers.filter((u) => u.role === 'doctor' || u.role === 'director');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    onSave({
      assignedTo: {
        name: assignedName.trim() || 'พว. กิตติยา ไชยสุวรรณ',
        role: assignedRole.trim() || 'พยาบาลวิชาชีพ (Care Manager)',
        phone: assignedPhone.trim(),
        doctorName: doctorName.trim(),
        doctorPhone: doctorPhone.trim(),
        vhvName: vhvName.trim(),
        vhvPhone: vhvPhone.trim(),
      },
      nextVisitDueDate: nextVisitDueDate || patient.nextVisitDueDate,
      status,
      deviceDueDates: {
        foleyDate: foleyDate || undefined,
        ngTubeDate: ngTubeDate || undefined,
        tracheostomyDate: tracheostomyDate || undefined,
      },
      notes: notes.trim(),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/70 p-3 sm:p-4 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-3xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600/30 border border-indigo-500/50 rounded-xl">
              <Users className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-sans flex items-center gap-2">
                แก้ไขเจ้าหน้าที่ผู้รับผิดชอบ (Primary Care Team) & นัดหมาย
              </h2>
              <p className="text-xs text-slate-400">
                ผู้ป่วย: <span className="text-slate-200 font-semibold">{patient.name}</span> (HN: {patient.hn}) • ต.{patient.subdistrict} อ.โพนนาแก้ว
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
          
          {/* Section 1: Primary Care Team (สหวิชาชีพ 3 หมอ) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                <Users className="h-4 w-4 text-indigo-600" />
                ทีมผู้ให้การดูแลสุขภาพปฐมภูมิ (Primary Care Team 3 หมอ)
              </span>
              <span className="rounded-full bg-indigo-50 text-indigo-700 px-2.5 py-0.5 font-bold text-[10px] border border-indigo-200">
                CUP โพนนาแก้ว
              </span>
            </div>

            {/* 1. หมอคนที่ 2: พยาบาลผู้รับผิดชอบหลัก (Care Manager) */}
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-indigo-100 pb-1.5">
                <span className="font-bold text-indigo-950 text-xs flex items-center gap-1.5">
                  <UserCheck className="h-4 w-4 text-indigo-600" />
                  หมอคนที่ 2: เจ้าหน้าที่ผู้รับผิดชอบหลัก / พยาบาล Care Manager <span className="text-red-500">*</span>
                </span>
                <span className="text-[11px] text-indigo-700 font-medium">หัวหน้าทีมเยี่ยมบ้าน</span>
              </div>

              {/* Quick staff select from registered list */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  เลือกจากรายชื่อบุคลากรในระบบ:
                </label>
                <select
                  value={assignedName}
                  onChange={(e) => handleSelectStaff(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="">-- เลือกเจ้าหน้าที่ผู้รับผิดชอบหลัก --</option>
                  {staffUsers.map((u) => (
                    <option key={u.id} value={u.name}>
                      {u.name} ({u.roleLabel || u.role}) - {u.department}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    ชื่อ-สกุล เจ้าหน้าที่หลัก <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={assignedName}
                    onChange={(e) => setAssignedName(e.target.value)}
                    placeholder="เช่น พว. กิตติยา ไชยสุวรรณ"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-800 font-bold focus:border-indigo-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    ตำแหน่ง / บทบาทในทีม
                  </label>
                  <input
                    type="text"
                    value={assignedRole}
                    onChange={(e) => setAssignedRole(e.target.value)}
                    placeholder="เช่น พยาบาลวิชาชีพชำนาญการ (Care Manager)"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">
                    เบอร์โทรศัพท์ติดต่อพยาบาล/เจ้าหน้าที่หลัก
                  </label>
                  <div className="relative">
                    <Phone className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="tel"
                      value={assignedPhone}
                      onChange={(e) => setAssignedPhone(e.target.value)}
                      placeholder="เช่น 084-555-1234"
                      className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 2. หมอคนที่ 3 & หมอคนที่ 1 (แพทย์เวชศาสตร์ครอบครัว & อสม.) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Doctor */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-200 pb-1">
                  <span className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                    <Stethoscope className="h-4 w-4 text-emerald-700" />
                    หมอคนที่ 3: แพทย์ประจำทีม
                  </span>
                  <span className="text-[10px] text-slate-500">รพ.โพนนาแก้ว</span>
                </div>

                <div>
                  <label className="block font-medium text-slate-600 mb-0.5 text-[11px]">
                    ชื่อแพทย์เวชศาสตร์ครอบครัว
                  </label>
                  <input
                    type="text"
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    placeholder="เช่น นพ. ชัยพร วงศ์สุวรรณ"
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-600 mb-0.5 text-[11px]">
                    เบอร์ติดต่อแพทย์ / กลุ่มงาน
                  </label>
                  <input
                    type="text"
                    value={doctorPhone}
                    onChange={(e) => setDoctorPhone(e.target.value)}
                    placeholder="เช่น 042-711-234 ต่อ 102"
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                  />
                </div>
              </div>

              {/* VHV (อสม.) */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-200 pb-1">
                  <span className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                    <HeartHandshake className="h-4 w-4 text-amber-600" />
                    หมอคนที่ 1: อสม. ผู้ดูแลในชุมชน
                  </span>
                  <span className="text-[10px] text-slate-500">ต.{patient.subdistrict}</span>
                </div>

                <div>
                  <label className="block font-medium text-slate-600 mb-0.5 text-[11px]">
                    ชื่อ อสม. / ผู้ประสานงานในพื้นที่
                  </label>
                  <input
                    type="text"
                    value={vhvName}
                    onChange={(e) => setVhvName(e.target.value)}
                    placeholder="เช่น นางสมศรี ใจดี (อสม. ม.2)"
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-600 mb-0.5 text-[11px]">
                    เบอร์โทรศัพท์ อสม.
                  </label>
                  <input
                    type="tel"
                    value={vhvPhone}
                    onChange={(e) => setVhvPhone(e.target.value)}
                    placeholder="เช่น 089-123-4567"
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Appointment & Date presets */}
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
              <span className="font-bold text-indigo-900 text-xs flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-indigo-600" />
                กำหนดวันนัดเยี่ยมบ้านครั้งถัดไป (Next Visit Due Date)
              </span>
              <span className="text-[11px] text-indigo-700 font-semibold">
                นัดหมาย
              </span>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                วันที่นัดหมาย (YYYY-MM-DD)
              </label>
              <input
                type="date"
                value={nextVisitDueDate}
                onChange={(e) => setNextVisitDueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-800 font-bold focus:border-indigo-500 focus:outline-none"
                required
              />
            </div>

            {/* Quick date preset buttons */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                เลือกช่วงเวลาอัตโนมัติ (นับจากวันนี้):
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => addDaysToDate(7)}
                  className="px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 font-semibold text-[11px] transition-colors"
                >
                  +7 วัน (1 สัปดาห์)
                </button>
                <button
                  type="button"
                  onClick={() => addDaysToDate(14)}
                  className="px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 font-semibold text-[11px] transition-colors"
                >
                  +14 วัน (2 สัปดาห์)
                </button>
                <button
                  type="button"
                  onClick={() => addDaysToDate(30)}
                  className="px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 font-semibold text-[11px] transition-colors"
                >
                  +30 วัน (1 เดือน)
                </button>
                <button
                  type="button"
                  onClick={() => addDaysToDate(60)}
                  className="px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 font-semibold text-[11px] transition-colors"
                >
                  +60 วัน (2 เดือน)
                </button>
                <button
                  type="button"
                  onClick={() => addDaysToDate(90)}
                  className="px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 font-semibold text-[11px] transition-colors"
                >
                  +90 วัน (3 เดือน)
                </button>
              </div>
            </div>
          </div>

          {/* Section 3: Status & Medical Device Schedule */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Status */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
              <label className="block font-bold text-slate-800 mb-1">
                สถานะการติดตาม (Care Status)
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-none"
              >
                <option value="active">🟢 ติดตามต่อเนื่อง (Active)</option>
                <option value="discharged">⚪ จำหน่ายออกจากการเยี่ยมบ้าน (Discharged)</option>
                <option value="referred">🟡 ส่งต่อสถานพยาบาลอื่น (Referred)</option>
                <option value="deceased">⚫ ถึงแก่กรรม (Deceased)</option>
              </select>
            </div>

            {/* Foley / NG Tube Dates */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
              <label className="block font-bold text-slate-800 mb-1">
                กำหนดเปลี่ยนสาย Foley / NG Tube (ถ้ามี)
              </label>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-20 text-[11px] text-slate-600 shrink-0 font-medium">สาย Foley:</span>
                  <input
                    type="date"
                    value={foleyDate}
                    onChange={(e) => setFoleyDate(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] text-slate-800"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-20 text-[11px] text-slate-600 shrink-0 font-medium">สาย NG Tube:</span>
                  <input
                    type="date"
                    value={ngTubeDate}
                    onChange={(e) => setNgTubeDate(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] text-slate-800"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Notes / Instructions */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              หมายเหตุ / แผนการดูแลเฉพาะรายสำหรับทีม
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="เช่น นัดประเมินแผลกดทับ, แนะนำเรื่องอาหารและการใช้ยา, แจ้ง อสม. ช่วยติดตามความดันช่วงเช้า"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all active:scale-95"
            >
              <Save className="h-4 w-4" />
              <span>บันทึกทีมผู้รับผิดชอบ & นัดหมาย</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
