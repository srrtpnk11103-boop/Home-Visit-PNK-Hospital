import React, { useState } from 'react';
import { Trash2, AlertTriangle, X, RefreshCw } from 'lucide-react';
import { HospitalLogo } from './HospitalLogo';

interface ClearAllDataModalProps {
  patientCount: number;
  onClose: () => void;
  onConfirmClear: () => void;
  onResetToSample?: () => void;
}

export const ClearAllDataModal: React.FC<ClearAllDataModalProps> = ({
  patientCount,
  onClose,
  onConfirmClear,
  onResetToSample,
}) => {
  const [confirmText, setConfirmText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const canConfirm = confirmText.trim().toLowerCase() === 'delete' || confirmText.trim() === 'ลบข้อมูลทั้งหมด';

  const handleClear = () => {
    if (!canConfirm) return;
    setIsProcessing(true);
    setTimeout(() => {
      onConfirmClear();
      setIsProcessing(false);
      onClose();
    }, 200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl border border-red-200 overflow-hidden">
        {/* Header */}
        <div className="bg-red-700 px-6 py-4 text-white flex items-center justify-between border-b border-red-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-xl">
              <AlertTriangle className="h-6 w-6 text-white animate-pulse" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-sans">
                ล้างข้อมูลทะเบียนผู้ป่วยทั้งหมด
              </h2>
              <p className="text-xs text-red-100">
                กลุ่มงานบริการด้านปฐมภูมิและองค์รวม รพ.โพนนาแก้ว
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/20 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          <div className="rounded-xl bg-red-50 border border-red-200 p-4 space-y-2">
            <p className="text-sm font-bold text-red-900 flex items-center gap-1.5">
              <Trash2 className="h-4 w-4 text-red-700" />
              <span>คำเตือน: ข้อมูลจะถูกล้างออกจากระบบทั้งหมด</span>
            </p>
            <p className="text-xs text-red-700 leading-relaxed">
              การกระทำนี้จะลบรายชื่อผู้ป่วยทั้งหมดจำนวน <span className="font-bold underline text-red-950">{patientCount} ราย</span> รวมถึงประวัติการเยี่ยมบ้าน, พิกัด GPS, บันทึกแผลกดทับ และข้อมูลที่บันทึกไว้ในเบราว์เซอร์ เพื่อให้ท่านสามารถ <strong className="text-red-900">เริ่มต้นลงทะเบียนผู้ป่วยใหม่ทั้งหมด</strong>
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 block">
              พิมพ์คำว่า <span className="font-bold text-red-700 bg-red-50 px-1.5 py-0.5 rounded border border-red-200 font-mono">DELETE</span> หรือ <span className="font-bold text-red-700 bg-red-50 px-1.5 py-0.5 rounded border border-red-200">ลบข้อมูลทั้งหมด</span> เพื่อยืนยัน:
            </label>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="พิมพ์คำว่า DELETE เพื่อยืนยัน"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 focus:outline-none"
              autoFocus
            />
          </div>

          {/* Quick options */}
          {onResetToSample && (
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>ต้องการข้อมูลตัวอย่างสำหรับทดสอบ?</span>
              <button
                type="button"
                onClick={() => {
                  onResetToSample();
                  onClose();
                }}
                className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-semibold hover:underline"
              >
                <RefreshCw className="h-3 w-3" />
                <span>โหลดข้อมูลตัวอย่าง</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={!canConfirm || isProcessing}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-all ${
              canConfirm && !isProcessing
                ? 'bg-red-600 hover:bg-red-700 active:scale-95 cursor-pointer'
                : 'bg-slate-300 cursor-not-allowed opacity-60'
            }`}
          >
            <Trash2 className="h-4 w-4" />
            <span>{isProcessing ? 'กำลังล้างข้อมูล...' : 'ยืนยันล้างข้อมูลทั้งหมด'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
