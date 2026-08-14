import React, { useState } from 'react';
import { 
  Users, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Activity, 
  HeartHandshake, 
  ShieldAlert, 
  MapPin, 
  ArrowUpRight, 
  Search, 
  Filter, 
  Calendar, 
  ChevronRight, 
  PlusCircle, 
  FileText, 
  Route, 
  Stethoscope, 
  TrendingUp, 
  UserCheck,
  Edit3,
  Trash2,
  Navigation,
  RefreshCw
} from 'lucide-react';
import { Patient, SubdistrictFilter, TriageFilter } from '../types';

interface DashboardOverviewProps {
  patients: Patient[];
  onSelectPatient: (patient: Patient) => void;
  onLogVisit: (patient: Patient) => void;
  onOpenNewPatient: () => void;
  onOpenRoutePlanner: () => void;
  onSelectPatientOnMap?: (patient: Patient) => void;
  onEditPatient?: (patient: Patient) => void;
  onEditTeam?: (patient: Patient) => void;
  onDeletePatient?: (patient: Patient) => void;
  onOpenClearAllData?: () => void;
  onResetToSample?: () => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  patients,
  onSelectPatient,
  onLogVisit,
  onOpenNewPatient,
  onOpenRoutePlanner,
  onSelectPatientOnMap,
  onEditPatient,
  onEditTeam,
  onDeletePatient,
  onOpenClearAllData,
  onResetToSample,
}) => {
  const [subdistrictFilter, setSubdistrictFilter] = useState<SubdistrictFilter>('all');
  const [triageFilter, setTriageFilter] = useState<TriageFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [staffFilter, setStaffFilter] = useState<string>('all');

  // KPI calculations
  const totalPatients = patients.length;
  const redCount = patients.filter((p) => p.triage === 'red').length;
  const yellowCount = patients.filter((p) => p.triage === 'yellow').length;
  const greenCount = patients.filter((p) => p.triage === 'green').length;

  const bedriddenCount = patients.filter((p) => p.adlCategory === 'ติดเตียง').length;
  const woundPatientCount = patients.filter((p) => p.wounds.length > 0).length;

  // Overdue visits check
  const today = new Date('2026-08-13');
  const overduePatients = patients.filter((p) => {
    if (!p.nextVisitDueDate) return false;
    const dueDate = new Date(p.nextVisitDueDate);
    return dueDate < today;
  });

  // Critical alerts detection
  const criticalAlerts: Array<{
    patient: Patient;
    type: 'bp' | 'dtx' | 'device' | 'wound' | 'overdue';
    title: string;
    description: string;
    severity: 'high' | 'medium';
  }> = [];

  patients.forEach((p) => {
    const recentVisit = p.history[p.history.length - 1];
    if (recentVisit) {
      if (recentVisit.vitals.sbp >= 160 || recentVisit.vitals.dbp >= 100) {
        criticalAlerts.push({
          patient: p,
          type: 'bp',
          title: `ความดันโลหิตสูงวิกฤต: ${recentVisit.vitals.sbp}/${recentVisit.vitals.dbp} mmHg`,
          description: `${p.name} (HN: ${p.hn}) ต.${p.subdistrict}`,
          severity: 'high',
        });
      }
      if (recentVisit.vitals.dtx && (recentVisit.vitals.dtx > 220 || recentVisit.vitals.dtx < 70)) {
        criticalAlerts.push({
          patient: p,
          type: 'dtx',
          title: `ระดับน้ำตาลผิดปกติ (DTX: ${recentVisit.vitals.dtx} mg/dL)`,
          description: `${p.name} เสี่ยงต่อภาวะน้ำตาลในเลือดวิกฤต`,
          severity: 'high',
        });
      }
    }

    // Check device due dates
    if (p.deviceDueDates?.foleyDate) {
      const foleyDate = new Date(p.deviceDueDates.foleyDate);
      const diffDays = Math.round((foleyDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
      if (diffDays <= 5) {
        criticalAlerts.push({
          patient: p,
          type: 'device',
          title: `กำหนดเปลี่ยนสายสวนปัสสาวะ (Foley Catheter)`,
          description: `${p.name} ต้องเปลี่ยนสายภายใน ${diffDays <= 0 ? 'วันนี้ / เลยกำหนด' : `${diffDays} วัน`}`,
          severity: diffDays <= 2 ? 'high' : 'medium',
        });
      }
    }

    // Check severe wounds
    const stage34Wound = p.wounds.find((w) => w.stage === 'Stage 3' || w.stage === 'Stage 4');
    if (stage34Wound) {
      criticalAlerts.push({
        patient: p,
        type: 'wound',
        title: `แผลกดทับรุนแรง ${stage34Wound.stage} (${stage34Wound.location})`,
        description: `${p.name} ขนาด ${stage34Wound.lengthCm}x${stage34Wound.widthCm} ซม. ต้องทำแผลพิเศษ`,
        severity: 'high',
      });
    }
  });

  // Extract unique staff list
  const staffList = Array.from(new Set(patients.map((p) => p.assignedTo.name)));

  // Filtered patient list
  const filteredPatients = patients.filter((p) => {
    const matchSubdistrict = subdistrictFilter === 'all' || p.subdistrict === subdistrictFilter;
    const matchTriage = triageFilter === 'all' || p.triage === triageFilter;
    const matchStaff = staffFilter === 'all' || p.assignedTo.name === staffFilter;
    const matchSearch =
      searchQuery === '' ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.hn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.village.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.diseases.some((d) => d.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchSubdistrict && matchTriage && matchStaff && matchSearch;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Top Stat Cards - Sleek Interface */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Total Patients */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">ผู้ป่วยในการดูแลทั้งหมด</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl font-bold tracking-tight text-indigo-600 font-sans">
              {totalPatients} <span className="text-sm font-normal text-slate-500">ราย</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 border border-slate-200">
              5 ตำบลในพื้นที่
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 pt-2">
            <span>🔴 ติดเตียง {bedriddenCount} ราย</span>
            <span>🩹 มีแผลกดทับ {woundPatientCount} ราย</span>
          </div>
        </div>

        {/* Card 2: Triage Distribution */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">ภาพรวมเขตรับผิดชอบ (Triage)</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 text-slate-700 border border-slate-100">
              <Activity className="h-5 w-5 text-indigo-600" />
            </div>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <div className="p-2 bg-red-50 rounded-lg border border-red-100 text-center">
              <p className="text-[10px] text-red-600 font-semibold">ติดเตียง</p>
              <p className="text-base font-bold text-red-700">{redCount}</p>
            </div>
            <div className="p-2 bg-amber-50 rounded-lg border border-amber-100 text-center">
              <p className="text-[10px] text-amber-600 font-semibold">ติดบ้าน</p>
              <p className="text-base font-bold text-amber-700">{yellowCount}</p>
            </div>
            <div className="p-2 bg-emerald-50 rounded-lg border border-emerald-100 text-center">
              <p className="text-[10px] text-emerald-600 font-semibold">ติดสังคม</p>
              <p className="text-base font-bold text-emerald-700">{greenCount}</p>
            </div>
          </div>
          {/* Progress bar */}
          <div className="mt-2.5 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div style={{ width: `${(redCount / totalPatients) * 100}%` }} className="bg-red-500" />
            <div style={{ width: `${(yellowCount / totalPatients) * 100}%` }} className="bg-amber-500" />
            <div style={{ width: `${(greenCount / totalPatients) * 100}%` }} className="bg-emerald-500" />
          </div>
        </div>

        {/* Card 3: Overdue Visits */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">นัดเยี่ยมสัปดาห์นี้ / เลยกำหนด</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl font-bold tracking-tight text-slate-900 font-sans">
              {overduePatients.length} <span className="text-sm font-normal text-slate-500">เคสค้าง</span>
            </span>
            <button
              onClick={onOpenRoutePlanner}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline flex items-center gap-0.5"
            >
              จัดคิวเยี่ยม <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 border-t border-slate-100 pt-2 truncate">
            {overduePatients.length > 0
              ? `เคสเลยกำหนด: ${overduePatients.map((p) => p.name.split(' ')[0]).join(', ')}`
              : 'เยี่ยมครบตามกำหนดทุกเคสในรอบสัปดาห์'}
          </div>
        </div>

        {/* Card 4: Critical Alerts */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">แจ้งเตือนเคสวิกฤต (Alerts)</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl font-bold tracking-tight text-red-600 font-sans">
              {criticalAlerts.length} <span className="text-sm font-normal text-slate-500">การแจ้งเตือน</span>
            </span>
            <span className="inline-flex items-center rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-600 border border-red-100">
              ต้องดูแลด่วน
            </span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 border-t border-slate-100 pt-2 truncate font-medium">
            ความดันสูง, น้ำตาลสวิง, กำหนดเปลี่ยนสาย Foley
          </div>
        </div>
      </div>

      {/* Critical Alert Center Banner */}
      {criticalAlerts.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-red-500" />
              <h3 className="text-sm font-bold text-slate-800 font-sans">
                รายการแจ้งเตือนด่วนและสัญญาณชีพผิดปกติ (Clinical Alerts)
              </h3>
            </div>
            <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-full font-bold">
              {criticalAlerts.length} New
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {criticalAlerts.slice(0, 6).map((alert, idx) => (
              <div
                key={idx}
                onClick={() => onSelectPatient(alert.patient)}
                className="p-3 border-l-4 border-red-500 bg-red-50/50 rounded-r-lg hover:bg-red-100/60 transition-all cursor-pointer flex items-start justify-between gap-2 group border border-slate-200/50 border-l-red-500"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-800">{alert.title}</span>
                  </div>
                  <p className="text-[11px] text-red-600 font-medium">{alert.description}</p>
                  <p className="text-[10px] text-slate-400">
                    ผู้รับผิดชอบ: {alert.patient.assignedTo.name}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-red-600 transition-colors shrink-0 mt-1" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Patient Directory and Workforce View */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {/* Table Header & Filter Toolbar */}
        <div className="p-4 border-b border-slate-200 bg-slate-50/70 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 font-sans">
                ทะเบียนผู้ป่วยเยี่ยมบ้านและสถานะการดูแล
              </h2>
              <p className="text-xs text-slate-500">
                กลุ่มงานบริการด้านปฐมภูมิและองค์รวม โรงพยาบาลโพนนาแก้ว (แสดง {filteredPatients.length} จาก {totalPatients} ราย)
              </p>
            </div>

            <div className="flex items-center gap-2">
              {totalPatients > 0 && onOpenClearAllData && (
                <button
                  onClick={onOpenClearAllData}
                  className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/70 hover:bg-red-100 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:text-red-800 transition-colors shadow-2xs"
                  title="ลบข้อมูลทะเบียนผู้ป่วยออกทั้งหมดเพื่อเริ่มต้นบันทึกใหม่"
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-600" />
                  <span>ล้างข้อมูลทั้งหมด</span>
                </button>
              )}

              <button
                onClick={onOpenRoutePlanner}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-2xs"
              >
                <Route className="h-4 w-4 text-indigo-600" />
                <span>จัดเส้นทางวันนี้</span>
              </button>

              <button
                onClick={onOpenNewPatient}
                className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition-all shadow-xs"
              >
                <PlusCircle className="h-4 w-4" />
                <span>เพิ่มผู้ป่วย</span>
              </button>
            </div>
          </div>

          {/* Search & Multi Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 pt-1">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="ค้นหาชื่อ, HN, หมู่บ้าน, โรค..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            {/* Triage Filter */}
            <select
              value={triageFilter}
              onChange={(e) => setTriageFilter(e.target.value as TriageFilter)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">ระดับความรุนแรงทั้งหมด (Triage)</option>
              <option value="red">🔴 กลุ่มสีแดง (ติดเตียง/วิกฤต)</option>
              <option value="yellow">🟡 กลุ่มสีเหลือง (ติดบ้าน)</option>
              <option value="green">🟢 กลุ่มสีเขียว (ติดสังคม)</option>
            </select>

            {/* Subdistrict Filter */}
            <select
              value={subdistrictFilter}
              onChange={(e) => setSubdistrictFilter(e.target.value as SubdistrictFilter)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">ทุกตำบลใน อ.โพนนาแก้ว</option>
              <option value="นาแก้ว">ต.นาแก้ว</option>
              <option value="โพนงาม">ต.โพนงาม</option>
              <option value="บ้านแป้น">ต.บ้านแป้น</option>
              <option value="นาตงวัฒนา">ต.นาตงวัฒนา</option>
              <option value="เชียงสือ">ต.เชียงสือ</option>
            </select>

            {/* Staff Filter */}
            <select
              value={staffFilter}
              onChange={(e) => setStaffFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">เจ้าหน้าที่ผู้รับผิดชอบทั้งหมด</option>
              {staffList.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Patient Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">ผู้ป่วย / HN</th>
                <th className="px-3 py-3">ระดับ (Triage) / ADL</th>
                <th className="px-3 py-3">ที่อยู่ / ตำบล</th>
                <th className="px-3 py-3">การวินิจฉัย / อุปกรณ์</th>
                <th className="px-3 py-3">แผลกดทับ</th>
                <th className="px-3 py-3">ผู้รับผิดชอบ</th>
                <th className="px-3 py-3">เยี่ยมล่าสุด</th>
                <th className="px-4 py-3 text-right">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center">
                    <div className="max-w-md mx-auto space-y-3">
                      <div className="w-12 h-12 rounded-full bg-slate-100 mx-auto flex items-center justify-center text-slate-400">
                        <UserCheck className="h-6 w-6" />
                      </div>
                      {totalPatients === 0 ? (
                        <>
                          <h3 className="text-sm font-bold text-slate-800">
                            ยังไม่มีข้อมูลผู้ป่วยในระบบ (พร้อมสำหรับการลงทะเบียนใหม่)
                          </h3>
                          <p className="text-xs text-slate-500 leading-relaxed">
                            ท่านสามารถเริ่มต้นลงทะเบียนผู้ป่วยเยี่ยมบ้านรายใหม่ด้วยพิกัด GPS จริง หรือกดโหลดข้อมูลตัวอย่างเพื่อทดสอบระบบ
                          </p>
                          <div className="pt-2 flex items-center justify-center gap-3">
                            <button
                              type="button"
                              onClick={onOpenNewPatient}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 transition-all active:scale-95"
                            >
                              <PlusCircle className="h-4 w-4" />
                              <span>ลงทะเบียนผู้ป่วยรายใหม่</span>
                            </button>
                            {onResetToSample && (
                              <button
                                type="button"
                                onClick={onResetToSample}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                              >
                                <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
                                <span>โหลดข้อมูลตัวอย่าง</span>
                              </button>
                            )}
                          </div>
                        </>
                      ) : (
                        <>
                          <h3 className="text-sm font-bold text-slate-800">
                            ไม่พบข้อมูลผู้ป่วยตามเงื่อนไขการค้นหา
                          </h3>
                          <p className="text-xs text-slate-500">
                            ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองตำบล / ระดับ Triage
                          </p>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredPatients.map((patient) => {
                  const isRed = patient.triage === 'red';
                  const isYellow = patient.triage === 'yellow';

                  return (
                    <tr
                      key={patient.id}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                      onClick={() => onSelectPatient(patient)}
                    >
                      {/* Name & HN */}
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {patient.name}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          HN: {patient.hn} | อายุ {patient.age} ปี ({patient.gender})
                        </div>
                      </td>

                      {/* Triage & ADL */}
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                              isRed
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : isYellow
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            }`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${isRed ? 'bg-red-600 animate-pulse' : isYellow ? 'bg-amber-600' : 'bg-emerald-600'}`} />
                            {isRed ? 'แดง (ติดเตียง)' : isYellow ? 'เหลือง (ติดบ้าน)' : 'เขียว (ติดสังคม)'}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          ADL: <span className="font-semibold text-slate-800">{patient.adlScore}/20</span>
                        </div>
                      </td>

                      {/* Address */}
                      <td className="px-3 py-3">
                        <div className="font-medium text-slate-800 truncate max-w-[150px]">
                          {patient.village}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          ต.{patient.subdistrict} อ.โพนนาแก้ว
                        </div>
                      </td>

                      {/* Diagnosis & Devices */}
                      <td className="px-3 py-3">
                        <div className="text-slate-800 font-medium truncate max-w-[180px]">
                          {patient.diseases.slice(0, 2).join(', ')}
                        </div>
                        {patient.medicalDevices.length > 0 && (
                          <div className="mt-0.5 flex items-center gap-1">
                            <span className="text-[10px] font-semibold bg-indigo-50 text-indigo-700 px-1.5 py-0.2 rounded border border-indigo-100 truncate max-w-[160px]">
                              ⚡ {patient.medicalDevices[0].split(' ')[0]}
                            </span>
                          </div>
                        )}
                      </td>

                      {/* Wound Status */}
                      <td className="px-3 py-3">
                        {patient.wounds.length > 0 ? (
                          <div>
                            <span className="inline-block rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-700 border border-red-200">
                              {patient.wounds[0].stage}
                            </span>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              {patient.wounds[0].location} ({patient.wounds[0].lengthCm}x{patient.wounds[0].widthCm} ซม.)
                            </div>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">- ไม่มีแผล -</span>
                        )}
                      </td>

                      {/* Responsible Staff */}
                      <td className="px-3 py-3">
                        <div className="flex items-center justify-between gap-1 group/staff">
                          <div>
                            <div className="text-slate-800 font-medium">{patient.assignedTo.name}</div>
                            <div className="text-[10px] text-slate-400">{patient.assignedTo.role.split(' ')[0]}</div>
                          </div>
                          {onEditTeam && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditTeam(patient);
                              }}
                              className="opacity-60 group-hover/staff:opacity-100 p-1 text-indigo-600 hover:bg-indigo-50 rounded transition-all"
                              title="แก้ไขเจ้าหน้าที่ผู้รับผิดชอบ (Primary Care Team) & นัดหมาย"
                            >
                              <Edit3 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </td>

                      {/* Last Visited */}
                      <td className="px-3 py-3">
                        <div className="font-medium text-slate-800">{patient.lastVisitedDate || '-'}</div>
                        <div className="text-[10px] text-slate-400">
                          นัดถัดไป: {patient.nextVisitDueDate || '-'}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onLogVisit(patient)}
                            className="rounded-lg bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors border border-indigo-200"
                            title="บันทึกการเยี่ยมบ้านวันนี้"
                          >
                            + บันทึก
                          </button>
                          {onEditTeam && (
                            <button
                              onClick={() => onEditTeam(patient)}
                              className="rounded-lg bg-slate-100 p-1 text-indigo-700 hover:bg-indigo-50 hover:text-indigo-800 transition-colors border border-slate-200"
                              title="แก้ไขทีมผู้รับผิดชอบ (3 หมอ) & นัดหมาย"
                            >
                              <Users className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {onEditPatient && (
                            <button
                              onClick={() => onEditPatient(patient)}
                              className="rounded-lg bg-slate-100 p-1 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors border border-slate-200"
                              title="แก้ไขข้อมูลผู้ป่วย / พิกัด GPS"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => onSelectPatient(patient)}
                            className="rounded-lg bg-slate-100 p-1 text-slate-600 hover:bg-slate-200 transition-colors border border-slate-200"
                            title="เปิดดูเวชระเบียนแบบเต็ม"
                          >
                            <FileText className="h-3.5 w-3.5" />
                          </button>
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${patient.lat},${patient.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg bg-slate-100 p-1 text-teal-700 hover:bg-teal-50 transition-colors border border-slate-200"
                            title="กดเปิดนำทาง GPS ปักพิกัดบ้านใน Google Maps"
                          >
                            <Navigation className="h-3.5 w-3.5" />
                          </a>
                          {onDeletePatient && (
                            <button
                              onClick={() => onDeletePatient(patient)}
                              className="rounded-lg bg-slate-100 p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors border border-slate-200"
                              title="ลบข้อมูลผู้ป่วย"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
