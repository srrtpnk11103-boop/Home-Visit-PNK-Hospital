import React, { useState } from 'react';
import { 
  X, 
  Download, 
  FileSpreadsheet, 
  Database, 
  Layers, 
  Server, 
  Check, 
  Copy, 
  ExternalLink,
  Code,
  Sparkles,
  Smartphone
} from 'lucide-react';
import { Patient } from '../types';

interface ExportModalProps {
  patients: Patient[];
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  patients,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'appsheet' | 'his'>('export');
  const [copiedCode, setCopiedCode] = useState(false);

  // 1. Export CSV formatted for Google Sheets & Excel
  const handleExportCSV = () => {
    const headers = [
      'HN',
      'CID',
      'Name',
      'Gender',
      'Age',
      'Triage',
      'ADL_Score',
      'ADL_Category',
      'Subdistrict',
      'Village',
      'Latitude',
      'Longitude',
      'Chronic_Diseases',
      'Medical_Devices',
      'Wounds_Count',
      'Assigned_Staff',
      'Last_Visited_Date',
      'Next_Visit_Due_Date',
      'Caregiver_Name',
      'Caregiver_Phone',
    ];

    const rows = patients.map((p) => [
      `"${p.hn}"`,
      `"${p.cid}"`,
      `"${p.name}"`,
      `"${p.gender}"`,
      p.age,
      `"${p.triage}"`,
      p.adlScore,
      `"${p.adlCategory}"`,
      `"${p.subdistrict}"`,
      `"${p.village}"`,
      p.lat,
      p.lng,
      `"${p.diseases.join(', ')}"`,
      `"${p.medicalDevices.join(', ')}"`,
      p.wounds.length,
      `"${p.assignedTo.name}"`,
      `"${p.lastVisitedDate}"`,
      `"${p.nextVisitDueDate}"`,
      `"${p.caregiverName}"`,
      `"${p.caregiverPhone}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `PhonNaKaeo_HomeVisit_Registry_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 2. Export JSON backup
  const handleExportJSON = () => {
    const jsonStr = JSON.stringify(patients, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `PhonNaKaeo_HomeVisit_FullBackup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div>
            <h2 className="text-base font-bold text-white font-sans">
              ส่งออกข้อมูล & คู่มือการนำไปปรับใช้จริง (Production Deployment)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              โรงพยาบาลโพนนาแก้ว • เชื่อมต่อ Google Sheets, AppSheet, Looker Studio และระบบ HIS
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('export')}
            className={`flex items-center gap-2 border-b-2 py-3 px-3 text-xs font-bold transition-all ${
              activeTab === 'export'
                ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Download className="h-4 w-4" />
            <span>ส่งออกข้อมูล (CSV / JSON)</span>
          </button>

          <button
            onClick={() => setActiveTab('appsheet')}
            className={`flex items-center gap-2 border-b-2 py-3 px-3 text-xs font-bold transition-all ${
              activeTab === 'appsheet'
                ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Smartphone className="h-4 w-4" />
            <span>แบบที่ 1: AppSheet & Google Workspace (งบน้อย/ไว)</span>
          </button>

          <button
            onClick={() => setActiveTab('his')}
            className={`flex items-center gap-2 border-b-2 py-3 px-3 text-xs font-bold transition-all ${
              activeTab === 'his'
                ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Server className="h-4 w-4" />
            <span>แบบที่ 2: เชื่อมต่อ HIS (HOSxP / JHCIS / 43 แฟ้ม)</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: EXPORT DATA */}
          {activeTab === 'export' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Export CSV */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
                      <FileSpreadsheet className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 font-['Prompt']">
                        ส่งออกเป็น CSV / Excel (Google Sheets Ready)
                      </h4>
                      <p className="text-xs text-slate-500">
                        สำหรับนำเข้า Google Sheets หรือ Looker Studio Dashboard
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600">
                    ประกอบด้วยข้อมูลทะเบียนผู้ป่วยทั้งหมด {patients.length} ราย พร้อมพิกัด GPS, ผลการคัดกรอง Triage, คะแนน ADL, และวันที่นัดหมาย
                  </p>

                  <button
                    onClick={handleExportCSV}
                    className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 py-2.5 text-xs font-bold text-white shadow-xs transition-all active:scale-95"
                  >
                    <Download className="h-4 w-4" />
                    <span>ดาวน์โหลดไฟล์ CSV (UTF-8 ภาษาไทย)</span>
                  </button>
                </div>

                {/* Export JSON */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-800">
                      <Database className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 font-['Prompt']">
                        สำรองข้อมูลทั้งระบบ (Full JSON Backup)
                      </h4>
                      <p className="text-xs text-slate-500">
                        รวมโครงสร้างประวัติเวชระเบียน SOAP และภาพแผลกดทับ
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600">
                    เหมาะสำหรับนักพัฒนาระบบนำไป Restore หรือเชื่อมโยงกับฐานข้อมูล PostgreSQL / Firestore
                  </p>

                  <button
                    onClick={handleExportJSON}
                    className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 py-2.5 text-xs font-bold text-white shadow-xs transition-all active:scale-95"
                  >
                    <Download className="h-4 w-4" />
                    <span>ดาวน์โหลด Full Backup JSON</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: APPSHEET & GOOGLE WORKSPACE ARCHITECTURE */}
          {activeTab === 'appsheet' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
                <h4 className="text-sm font-bold text-emerald-950 font-['Prompt'] flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-emerald-700" />
                  <span>สถาปัตยกรรมทางเลือกที่ 1: Google Sheets + AppSheet + Looker Studio (งบน้อย / เปิดใช้ได้ทันที)</span>
                </h4>
                <p className="text-xs text-emerald-900 leading-relaxed">
                  โรงพยาบาลสามารถนำโครงสร้างฐานข้อมูลในหน้านี้ไปสร้างเป็นแอปบนมือถือด้วย <strong>Google AppSheet</strong> โดยไม่ต้องเขียนโค้ด รองรับการปักหมุด GPS, อัปโหลดรูปแผล, และให้ทีม อสม./พยาบาล บันทึกจากมือถือขณะลงพื้นที่ได้ทันที
                </p>
              </div>

              {/* Steps */}
              <div className="space-y-3">
                <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-2">
                  <span className="text-xs font-bold text-slate-900 font-['Prompt']">
                    ขั้นตอนที่ 1: สร้าง Google Sheets (3 แผ่นงาน)
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                    <div className="bg-slate-50 p-2 rounded border">
                      <strong>1. Patients:</strong> HN, Name, LatLong (Type: LatLong), Triage, ADL_Score, SubDistrict
                    </div>
                    <div className="bg-slate-50 p-2 rounded border">
                      <strong>2. Visits:</strong> Visit_ID, HN, Visit_Date, SBP, DBP, DTX, SOAP_Note, Visitor
                    </div>
                    <div className="bg-slate-50 p-2 rounded border">
                      <strong>3. Wounds:</strong> Wound_ID, HN, Stage, Location, Photo (Type: Image), PUSH_Score
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-2">
                  <span className="text-xs font-bold text-slate-900 font-['Prompt']">
                    ขั้นตอนที่ 2: เชื่อม AppSheet และเปิด GPS Auto-Detect
                  </span>
                  <p className="text-xs text-slate-600">
                    ใน AppSheet กำหนด Initial Value ของฟิลด์ <code>LatLong</code> เป็นสูตร <code>HERE()</code> เพื่อดึงพิกัดบ้านอัตโนมัติขณะยืนอยู่หน้าบ้านผู้ป่วย
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-2">
                  <span className="text-xs font-bold text-slate-900 font-['Prompt']">
                    ขั้นตอนที่ 3: แสดงผล Executive Dashboard ผ่าน Looker Studio
                  </span>
                  <p className="text-xs text-slate-600">
                    เชื่อมต่อ Google Sheet เข้ากับ Looker Studio เพื่อสร้าง Heatmap แผนที่ผู้ป่วยติดเตียง และกราฟติดตามตัวชี้วัดความดัน/น้ำตาลระดับอำเภอโพนนาแก้ว
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: HIS & HOSPITAL INTEGRATION */}
          {activeTab === 'his' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-2">
                <h4 className="text-sm font-bold text-indigo-950 font-['Prompt'] flex items-center gap-2">
                  <Server className="h-4 w-4 text-indigo-700" />
                  <span>สถาปัตยกรรมทางเลือกที่ 2: ระบบระดับโรงพยาบาล (HIS / HOSxP / JHCIS / 43 แฟ้ม Integration)</span>
                </h4>
                <p className="text-xs text-indigo-900 leading-relaxed">
                  สำหรับเชื่อมต่อกับฐานข้อมูลหลักของ รพ.โพนนาแก้ว และ รพ.สต. ในเครือข่าย เพื่อดึงประวัติการรักษา อัปเดตแฟ้ม <code>HOME</code>, <code>SURVEIL</code>, และส่งออก e-Claim อัตโนมัติ
                </p>
              </div>

              <div className="space-y-3 text-xs">
                <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">ตัวอย่าง RESTful API Schema สำหรับส่งผลการเยี่ยมเข้า HIS</span>
                    <button
                      onClick={() =>
                        copyToClipboard(`POST /api/his/sync-visit
{
  "hospital_code": "11470",
  "hn": "6700123",
  "cid": "3470200123456",
  "visit_datetime": "2026-08-13T10:30:00+07:00",
  "location": { "lat": 17.0652, "lng": 104.3821 },
  "vitals": { "sbp": 130, "dbp": 80, "pulse": 76, "dtx": 115, "spo2": 98 },
  "barthel_adl": 4,
  "triage_color": "RED",
  "soap_note": { "s": "...", "o": "...", "a": "...", "p": "..." },
  "visitor_license_id": "ว.12345"
}`)
                      }
                      className="flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedCode ? 'คัดลอกแล้ว' : 'คัดลอก JSON'}</span>
                    </button>
                  </div>
                  <pre className="bg-slate-900 text-slate-200 p-3 rounded-md overflow-x-auto text-[11px] font-mono">
{`POST /api/his/sync-visit
{
  "hospital_code": "11470",
  "hn": "6700123",
  "cid": "3470200123456",
  "visit_datetime": "2026-08-13T10:30:00+07:00",
  "location": { "lat": 17.0652, "lng": 104.3821 },
  "vitals": { "sbp": 130, "dbp": 80, "pulse": 76, "dtx": 115, "spo2": 98 },
  "barthel_adl": 4,
  "triage_color": "RED",
  "soap_note": { "s": "...", "o": "...", "a": "...", "p": "..." },
  "visitor_license_id": "ว.12345"
}`}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
