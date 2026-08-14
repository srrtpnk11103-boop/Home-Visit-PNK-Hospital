import React from 'react';
import { AlertTriangle, Trash2, X, User } from 'lucide-react';
import { Patient } from '../types';
import { HospitalLogo } from './HospitalLogo';

interface DeletePatientConfirmModalProps {
  patient: Patient;
  onClose: () => void;
  onConfirmDelete: (patient: Patient) => void;
}

export const DeletePatientConfirmModal: React.FC<DeletePatientConfirmModalProps> = ({
  patient,
  onClose,
  onConfirmDelete,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto p-6 space-y-5">
        {/* Header Icon */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600">
              <AlertTriangle className="h-6 w-6 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                ยืนยันการลบข้อมูลผู้ป่วย
              </h3>
              <p className="text-xs text-slate-500">
                โรงพยาบาลโพนนาแก้ว • ทะเบียนเยี่ยมบ้าน
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Patient Details Card */}
        <div className="rounded-xl border border-red-100 bg-red-50/50 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">{patient.name}</span>
            <span className="rounded bg-red-200/80 px-2 py-0.5 text-[11px] font-bold text-red-800">
              HN: {patient.hn}
            </span>
          </div>
          <div className="text-xs text-slate-600 space-y-1">
            <p>• อายุ: <strong>{patient.age} ปี</strong> • เพศ: <strong>{patient.gender}</strong></p>
            <p>• ที่อยู่: {patient.village} ต.{patient.subdistrict} อ.โพนนาแก้ว</p>
            <p>• ระดับความรุนแรง: <strong className={patient.triage === 'red' ? 'text-red-600' : patient.triage === 'yellow' ? 'text-amber-600' : 'text-emerald-600'}>{patient.adlCategory} (ADL: {patient.adlScore})</strong></p>
            <p>• ประวัติการเยี่ยม: {patient.history.length} ครั้ง</p>
          </div>
        </div>

        {/* Warning text */}
        <p className="text-xs text-slate-600 leading-relaxed">
          คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลผู้ป่วยรายนี้ออกจากระบบ? ข้อมูลประวัติการเยี่ยมบ้าน ค่าสัญญาณชีพ แผลกดทับ และพิกัดแผนที่จะถูกลบออกถาวร
        </p>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={() => onConfirmDelete(patient)}
            className="rounded-lg bg-red-600 hover:bg-red-700 px-5 py-2 text-xs font-bold text-white shadow-xs transition-all active:scale-95 flex items-center gap-1.5"
          >
            <Trash2 className="h-4 w-4" />
            <span>ยืนยันลบข้อมูล</span>
          </button>
        </div>
      </div>
    </div>
  );
};
