import React from 'react';
import { X, Printer, Download, Stethoscope, CheckCircle } from 'lucide-react';
import { Patient } from '../types';

interface PrintVisitSheetModalProps {
  patient: Patient | null;
  onClose: () => void;
}

export const PrintVisitSheetModal: React.FC<PrintVisitSheetModalProps> = ({
  patient,
  onClose,
}) => {
  if (!patient) return null;

  const recentVisit = patient.history[patient.history.length - 1];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Modal Toolbar (hidden in print) */}
        <div className="bg-slate-900 px-6 py-3 text-white flex items-center justify-between border-b border-slate-800 shrink-0 print:hidden">
          <div className="flex items-center gap-2">
            <Printer className="h-4 w-4 text-indigo-400" />
            <span className="text-xs font-bold font-sans">
              พิมพ์แบบบันทึกการเยี่ยมบ้าน (Home Healthcare Record)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-1.5 text-xs font-bold text-white transition-all shadow-xs"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>พิมพ์เอกสาร / บันทึกเป็น PDF</span>
            </button>

            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="flex-1 overflow-y-auto p-8 text-slate-900 font-['Sarabun'] text-xs leading-relaxed space-y-4 print:p-0 print:text-black">
          {/* Document Header */}
          <div className="text-center border-b-2 border-slate-800 pb-3">
            <div className="flex items-center justify-center gap-2 mb-1">
              <span className="text-xl font-bold font-['Prompt'] text-slate-900">
                แบบบันทึกการเยี่ยมบ้านและการดูแลผู้ป่วยต่อเนื่อง (Home Health Care)
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-700">
              กลุ่มงานบริการด้านปฐมภูมิและองค์รวม โรงพยาบาลโพนนาแก้ว อำเภอโพนนาแก้ว จังหวัดสกลนคร
            </p>
            <p className="text-[11px] text-slate-500">
              โทรศัพท์ 042-719-123 • เครือข่ายบริการสุขภาพปฐมภูมิ (Primary Care Cluster)
            </p>
          </div>

          {/* Patient Identification Card */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 border border-slate-300 p-3 rounded-md bg-slate-50/50 print:bg-transparent">
            <div><strong>ชื่อ-สกุล:</strong> {patient.name}</div>
            <div><strong>HN:</strong> {patient.hn}</div>
            <div><strong>เลขประจำตัว ปชช:</strong> {patient.cid}</div>
            <div><strong>เพศ/อายุ:</strong> {patient.gender} / {patient.age} ปี</div>
            <div className="sm:col-span-2"><strong>ที่อยู่:</strong> {patient.address} ต.{patient.subdistrict}</div>
            <div><strong>เบอร์โทร:</strong> {patient.phone || '-'}</div>
            <div><strong>ผู้ดูแล:</strong> {patient.caregiverName} ({patient.caregiverPhone})</div>
          </div>

          {/* Clinical Classification */}
          <div className="border border-slate-300 p-3 rounded-md space-y-1.5">
            <div className="flex justify-between items-center">
              <div>
                <strong>การวินิจฉัยโรค (Diagnosis):</strong> {patient.diseases.join(', ')}
              </div>
              <div>
                <strong>ระดับความรุนแรง (Triage):</strong>{' '}
                <span className="font-bold underline">
                  {patient.triage === 'red'
                    ? 'สีแดง (ติดเตียง/วิกฤต)'
                    : patient.triage === 'yellow'
                    ? 'สีเหลือง (ติดบ้าน)'
                    : 'สีเขียว (ติดสังคม)'}
                </span>{' '}
                (ADL {patient.adlScore}/20)
              </div>
            </div>
            <div>
              <strong>อุปกรณ์ทางการแพทย์:</strong> {patient.medicalDevices.join(', ') || '-'}
            </div>
          </div>

          {/* 2INHOMES Holistic Evaluation */}
          <div className="border border-slate-300 p-3 rounded-md space-y-2">
            <div className="font-bold text-slate-900 border-b border-slate-200 pb-1">
              การประเมินผู้ป่วยและครอบครัวแบบองค์รวม (2INHOMES Assessment)
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div><strong>I - Immobility (การเคลื่อนไหว):</strong> {recentVisit?.twoInHomes.immobility}</div>
              <div><strong>N - Nutrition (โภชนาการ):</strong> {recentVisit?.twoInHomes.nutrition}</div>
              <div><strong>H - Housing (สิ่งแวดล้อม):</strong> {recentVisit?.twoInHomes.housing}</div>
              <div><strong>O - Others (เศรษฐกิจ/สังคม):</strong> {recentVisit?.twoInHomes.other}</div>
              <div><strong>M - Medication (การใช้ยา):</strong> {recentVisit?.twoInHomes.medication}</div>
              <div><strong>E - Examination (ตรวจร่างกาย):</strong> {recentVisit?.twoInHomes.examination}</div>
            </div>
          </div>

          {/* Vitals & SOAP Note */}
          <div className="border border-slate-300 p-3 rounded-md space-y-2">
            <div className="flex justify-between items-center border-b border-slate-200 pb-1">
              <span className="font-bold">บันทึกเวชระเบียนการเยี่ยมบ้าน (SOAP Note)</span>
              <span className="text-[11px]">วันที่เยี่ยม: {recentVisit?.visitDate || patient.lastVisitedDate}</span>
            </div>

            <div className="text-[11px] space-y-1">
              <div className="bg-slate-100 p-1.5 rounded">
                <strong>สัญญาณชีพ:</strong> BP: {recentVisit?.vitals.sbp}/{recentVisit?.vitals.dbp} mmHg, Pulse: {recentVisit?.vitals.pulse} bpm, SpO2: {recentVisit?.vitals.spo2}%, DTX: {recentVisit?.vitals.dtx || '-'} mg/dL
              </div>
              <p><strong>S (Subjective):</strong> {recentVisit?.soapNote.s}</p>
              <p><strong>O (Objective):</strong> {recentVisit?.soapNote.o}</p>
              <p><strong>A (Assessment):</strong> {recentVisit?.soapNote.a}</p>
              <p><strong>P (Plan):</strong> {recentVisit?.soapNote.p}</p>
            </div>
          </div>

          {/* Signature fields */}
          <div className="grid grid-cols-2 gap-8 pt-6 border-t border-slate-300 text-center text-xs">
            <div className="space-y-4">
              <p>ลงชื่อ............................................................พยาบาลผู้เยี่ยม</p>
              <p>({recentVisit?.visitorName || patient.assignedTo.name})</p>
              <p>ตำแหน่ง: {recentVisit?.visitorRole || patient.assignedTo.role}</p>
            </div>

            <div className="space-y-4">
              <p>ลงชื่อ............................................................แพทย์ผู้ควบคุม</p>
              <p>(นายแพทย์ / แพทย์เวชปฏิบัติครอบครัว)</p>
              <p>โรงพยาบาลโพนนาแก้ว</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
