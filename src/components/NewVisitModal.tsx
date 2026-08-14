import React, { useState } from 'react';
import { 
  X, 
  Check, 
  Activity, 
  Sparkles, 
  Camera, 
  AlertTriangle, 
  Calendar, 
  UserCheck, 
  Mic,
  Calculator,
  ShieldAlert,
  Stethoscope,
  Plus
} from 'lucide-react';
import { Patient, VisitRecord } from '../types';

interface NewVisitModalProps {
  patient: Patient;
  onClose: () => void;
  onSaveVisit: (visit: VisitRecord, updatedPatientFields?: Partial<Patient>) => void;
}

export const NewVisitModal: React.FC<NewVisitModalProps> = ({
  patient,
  onClose,
  onSaveVisit,
}) => {
  // Form State
  const [visitDate, setVisitDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [visitorName, setVisitorName] = useState<string>(patient.assignedTo.name);
  const [visitorRole, setVisitorRole] = useState<string>(patient.assignedTo.role);

  // Vitals State
  const [sbp, setSbp] = useState<number>(130);
  const [dbp, setDbp] = useState<number>(80);
  const [pulse, setPulse] = useState<number>(76);
  const [rr, setRr] = useState<number>(18);
  const [temp, setTemp] = useState<number>(36.7);
  const [spo2, setSpo2] = useState<number>(98);
  const [dtx, setDtx] = useState<number | undefined>(115);
  const [painScore, setPainScore] = useState<number>(1);

  // Barthel Index ADL items
  const [adlFeeding, setAdlFeeding] = useState<number>(patient.adlScore <= 4 ? 0 : 5);
  const [adlGrooming, setAdlGrooming] = useState<number>(patient.adlScore <= 4 ? 0 : 0);
  const [adlTransfer, setAdlTransfer] = useState<number>(patient.adlScore <= 4 ? 0 : 5);
  const [adlToilet, setAdlToilet] = useState<number>(patient.adlScore <= 4 ? 0 : 5);
  const [adlMobility, setAdlMobility] = useState<number>(patient.adlScore <= 4 ? 0 : 5);
  const [adlStairs, setAdlStairs] = useState<number>(0);
  const [adlDressing, setAdlDressing] = useState<number>(patient.adlScore <= 4 ? 0 : 5);
  const [adlBowels, setAdlBowels] = useState<number>(patient.adlScore <= 4 ? 5 : 5);
  const [adlBladder, setAdlBladder] = useState<number>(patient.adlScore <= 4 ? 0 : 5);
  const [adlBathing, setAdlBathing] = useState<number>(0);

  // Calculate total ADL score
  const totalAdlScore =
    adlFeeding +
    adlGrooming +
    adlTransfer +
    adlToilet +
    adlMobility +
    adlStairs +
    adlDressing +
    adlBowels +
    adlBladder +
    adlBathing;

  const derivedAdlCategory =
    totalAdlScore <= 4 ? 'ติดเตียง' : totalAdlScore <= 11 ? 'ติดบ้าน' : 'ติดสังคม';
  const derivedTriage = totalAdlScore <= 4 ? 'red' : totalAdlScore <= 11 ? 'yellow' : 'green';

  // 2INHOMES
  const [immobility, setImmobility] = useState(
    derivedAdlCategory === 'ติดเตียง'
      ? 'พลิกตัวเปลี่ยนท่านอนทุก 2 ชั่วโมง นอนบนที่นอนลม'
      : 'เดินในบ้านได้โดยมีผู้ช่วยเหลือ'
  );
  const [nutrition, setNutrition] = useState('รับประทานอาหารได้ปกติ ดื่มน้ำเพียงพอ');
  const [housing, setHousing] = useState('บ้านสะอาด อากาศถ่ายเทดี ไม่มีจุดเสี่ยงสะดุดล้ม');
  const [other, setOther] = useState('ญาติดูแลใกล้ชิด มี อสม. ประจำคุ้มบ้านช่วยดูแล');
  const [medication, setMedication] = useState('รับประทานยาถูกต้องตามแพทย์สั่ง จัดยาใส่ตลับยาเรียบร้อย');
  const [examination, setExamination] = useState('สัญญาณชีพคงที่ ปอดเสียงปกติ ไม่มีบวม');
  const [spiritual, setSpiritual] = useState('ผู้ป่วยและครอบครัวมีกำลังใจดี');

  // SOAP
  const [subjective, setSubjective] = useState('');
  const [objective, setObjective] = useState('');
  const [assessment, setAssessment] = useState('');
  const [plan, setPlan] = useState('');

  // AI Voice / Transcript to SOAP
  const [rawVoiceTranscript, setRawVoiceTranscript] = useState('');
  const [isConvertingAI, setIsConvertingAI] = useState(false);

  // Procedures / Device maintenance
  const [changedFoley, setChangedFoley] = useState(false);
  const [changedNgTube, setChangedNgTube] = useState(false);
  const [nextAppointmentDate, setNextAppointmentDate] = useState<string>(
    new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)
  );

  // Quick vital alert flags
  const isHighBp = sbp >= 160 || dbp >= 100;
  const isLowDtx = dtx !== undefined && dtx < 70;
  const isHighDtx = dtx !== undefined && dtx > 220;
  const isLowSpo2 = spo2 < 95;

  // Handle AI SOAP generation
  const handleGenerateSoapFromAI = async () => {
    if (!rawVoiceTranscript.trim()) return;
    setIsConvertingAI(true);

    try {
      const res = await fetch('/api/ai/voice-to-soap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: rawVoiceTranscript,
          patientName: patient.name,
          triage: derivedTriage,
        }),
      });

      const data = await res.json();
      if (data.success && data.soap) {
        setSubjective(data.soap.s || '');
        setObjective(data.soap.o || '');
        setAssessment(data.soap.a || '');
        setPlan(data.soap.p || '');

        if (data.soap.twoInHomes) {
          if (data.soap.twoInHomes.immobility) setImmobility(data.soap.twoInHomes.immobility);
          if (data.soap.twoInHomes.nutrition) setNutrition(data.soap.twoInHomes.nutrition);
          if (data.soap.twoInHomes.housing) setHousing(data.soap.twoInHomes.housing);
          if (data.soap.twoInHomes.medication) setMedication(data.soap.twoInHomes.medication);
        }
      }
    } catch (err) {
      console.error('Error generating SOAP:', err);
    } finally {
      setIsConvertingAI(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const newRecord: VisitRecord = {
      id: `v-${Date.now()}`,
      patientId: patient.id,
      visitDate,
      visitorName,
      visitorRole,
      vitals: {
        sbp,
        dbp,
        pulse,
        rr,
        temp,
        spo2,
        dtx,
        painScore,
      },
      adlScore: totalAdlScore,
      twoInHomes: {
        immobility,
        nutrition,
        housing,
        other,
        medication,
        examination,
        spiritual,
      },
      soapNote: {
        s: subjective || 'ผู้ป่วยอาการทั่วไปคงที่ ไม่มีไข้',
        o: objective || `BP ${sbp}/${dbp} mmHg, Pulse ${pulse} bpm, DTX ${dtx || '-'} mg/dL, SpO2 ${spo2}%`,
        a: assessment || `${patient.diseases[0] || 'เคสเยี่ยมบ้าน'} (${derivedAdlCategory})`,
        p: plan || `ติดตามเยี่ยมต่อเนื่อง นัดครั้งต่อไปวันที่ ${nextAppointmentDate}`,
      },
      nursingInterventions: [
        'วัดสัญญาณชีพและประเมินอาการ',
        'ประเมินความถูกต้องของการใช้ยา',
        changedFoley ? 'เปลี่ยนสายสวนปัสสาวะ (Foley catheter)' : 'ประเมินสายสวนปัสสาวะ',
        changedNgTube ? 'เปลี่ยนสายให้อาหาร (NG tube)' : 'ประเมินสายให้อาหาร',
      ].filter(Boolean),
      doctorOrders: 'คงการรักษาเดิมตามแพทย์สั่ง',
      nextAppointmentDate,
      syncStatus: 'synced',
    };

    // Calculate updated device due dates if changed today
    const updatedFields: Partial<Patient> = {
      adlScore: totalAdlScore,
      adlCategory: derivedAdlCategory,
      triage: derivedTriage,
      lastVisitedDate: visitDate,
      nextVisitDueDate: nextAppointmentDate,
    };

    if (changedFoley && patient.deviceDueDates) {
      const nextFoley = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
      updatedFields.deviceDueDates = {
        ...patient.deviceDueDates,
        foleyDate: nextFoley,
      };
    }

    if (changedNgTube && patient.deviceDueDates) {
      const nextNg = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
      updatedFields.deviceDueDates = {
        ...(updatedFields.deviceDueDates || patient.deviceDueDates),
        ngTubeDate: nextNg,
      };
    }

    onSaveVisit(newRecord, updatedFields);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-400">
                <Activity className="h-5 w-5" />
              </div>
              <h2 className="text-base font-bold text-white font-sans">
                บันทึกการเยี่ยมบ้านผู้ป่วย (Home Visit Record)
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              ผู้ป่วย: <strong className="text-slate-200">{patient.name}</strong> (HN: {patient.hn}) • ต.{patient.subdistrict} อ.โพนนาแก้ว
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Top metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">วันที่ลงพื้นที่เยี่ยม</label>
              <input
                type="date"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">ผู้บันทึก / พยาบาลเยี่ยม</label>
              <input
                type="text"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">ตำแหน่ง / หน่วยงาน</label>
              <input
                type="text"
                value={visitorRole}
                onChange={(e) => setVisitorRole(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Section 1: Vital Signs with Auto Threshold Alert */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="text-xs font-bold text-slate-900 font-['Prompt'] flex items-center gap-1.5">
                <Stethoscope className="h-4 w-4 text-emerald-700" />
                <span>1. สัญญาณชีพและผลตรวจขณะเยี่ยม (Vital Signs & Monitoring)</span>
              </h3>
              {(isHighBp || isLowDtx || isHighDtx || isLowSpo2) && (
                <span className="flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full animate-pulse border border-rose-300">
                  <AlertTriangle className="h-3 w-3" /> พบสัญญาณชีพผิดปกติ!
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2.5">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">SBP (mmHg)</label>
                <input
                  type="number"
                  value={sbp}
                  onChange={(e) => setSbp(Number(e.target.value))}
                  className={`w-full rounded-md border px-2.5 py-1.5 text-xs font-bold text-slate-800 ${
                    sbp >= 160 ? 'border-rose-500 bg-rose-50 text-rose-800' : 'border-slate-200 bg-white'
                  }`}
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">DBP (mmHg)</label>
                <input
                  type="number"
                  value={dbp}
                  onChange={(e) => setDbp(Number(e.target.value))}
                  className={`w-full rounded-md border px-2.5 py-1.5 text-xs font-bold text-slate-800 ${
                    dbp >= 100 ? 'border-rose-500 bg-rose-50 text-rose-800' : 'border-slate-200 bg-white'
                  }`}
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Pulse (bpm)</label>
                <input
                  type="number"
                  value={pulse}
                  onChange={(e) => setPulse(Number(e.target.value))}
                  className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">RR (/min)</label>
                <input
                  type="number"
                  value={rr}
                  onChange={(e) => setRr(Number(e.target.value))}
                  className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Temp (°C)</label>
                <input
                  type="number"
                  step="0.1"
                  value={temp}
                  onChange={(e) => setTemp(Number(e.target.value))}
                  className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">SpO2 (%)</label>
                <input
                  type="number"
                  value={spo2}
                  onChange={(e) => setSpo2(Number(e.target.value))}
                  className={`w-full rounded-md border px-2.5 py-1.5 text-xs font-bold ${
                    spo2 < 95 ? 'border-rose-500 bg-rose-50 text-rose-800' : 'border-slate-200 bg-white'
                  }`}
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">DTX (mg/dL)</label>
                <input
                  type="number"
                  value={dtx || ''}
                  onChange={(e) => setDtx(e.target.value ? Number(e.target.value) : undefined)}
                  className={`w-full rounded-md border px-2.5 py-1.5 text-xs font-bold ${
                    isLowDtx || isHighDtx ? 'border-amber-500 bg-amber-50 text-amber-900' : 'border-slate-200 bg-white'
                  }`}
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Pain (0-10)</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  value={painScore}
                  onChange={(e) => setPainScore(Number(e.target.value))}
                  className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Interactive Barthel ADL Calculator */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-emerald-700" />
                <h3 className="text-xs font-bold text-slate-900 font-['Prompt']">
                  2. ประเมินความสามารถในการทำกิจวัตร (Barthel Index ADL 10 ข้อ)
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-800">
                  รวม: <span className="text-emerald-700 text-sm">{totalAdlScore} / 20</span>
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    derivedTriage === 'red'
                      ? 'bg-red-100 text-red-800 border border-red-200'
                      : derivedTriage === 'yellow'
                      ? 'bg-amber-100 text-amber-800 border border-amber-200'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  กลุ่มสี{derivedTriage === 'red' ? 'แดง (ติดเตียง)' : derivedTriage === 'yellow' ? 'เหลือง (ติดบ้าน)' : 'เขียว (ติดสังคม)'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {/* Feeding */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">1. การรับประทานอาหาร</label>
                <select
                  value={adlFeeding}
                  onChange={(e) => setAdlFeeding(Number(e.target.value))}
                  className="w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs"
                >
                  <option value={0}>0 = ต้องป้อน หรือให้อาหารทางสายยาง</option>
                  <option value={5}>5 = ทานเองได้แต่ต้องช่วยเตรียม</option>
                  <option value={10}>10 = ทานเองได้เรียบร้อย</option>
                </select>
              </div>

              {/* Grooming */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">2. การล้างหน้า/แปรงฟัน/แต่งตัว</label>
                <select
                  value={adlGrooming}
                  onChange={(e) => setAdlGrooming(Number(e.target.value))}
                  className="w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs"
                >
                  <option value={0}>0 = ต้องการความช่วยเหลือ</option>
                  <option value={5}>5 = ทำได้เองทั้งหมด</option>
                </select>
              </div>

              {/* Transfer */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">3. การลุกนั่ง/ย้ายตัวจากเตียง</label>
                <select
                  value={adlTransfer}
                  onChange={(e) => setAdlTransfer(Number(e.target.value))}
                  className="w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs"
                >
                  <option value={0}>0 = ลุกนั่งไม่ได้ / นอนตลอด</option>
                  <option value={5}>5 = ช่วยเหลือมาก (2 คนช่วย)</option>
                  <option value={10}>10 = ช่วยเหลือเล็กน้อย (1 คนช่วย)</option>
                  <option value={15}>15 = ทำได้เองปลอดภัย</option>
                </select>
              </div>

              {/* Toilet */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">4. การใช้ห้องน้ำ</label>
                <select
                  value={adlToilet}
                  onChange={(e) => setAdlToilet(Number(e.target.value))}
                  className="w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs"
                >
                  <option value={0}>0 = ต้องพึ่งผู้อื่นทั้งหมด</option>
                  <option value={5}>5 = ช่วยเหลือบางส่วน</option>
                  <option value={10}>10 = ทำได้เองทั้งหมด</option>
                </select>
              </div>

              {/* Mobility */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">5. การเคลื่อนที่ในบ้าน</label>
                <select
                  value={adlMobility}
                  onChange={(e) => setAdlMobility(Number(e.target.value))}
                  className="w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs"
                >
                  <option value={0}>0 = เคลื่อนที่ไม่ได้</option>
                  <option value={5}>5 = ใช้รถเข็นขับเคลื่อนเองได้</option>
                  <option value={10}>10 = เดินได้โดยมีคนพยุง/ใช้ walker</option>
                  <option value={15}>15 = เดินได้เอง</option>
                </select>
              </div>

              {/* Bladder */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">6. การกลั้นปัสสาวะ</label>
                <select
                  value={adlBladder}
                  onChange={(e) => setAdlBladder(Number(e.target.value))}
                  className="w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs"
                >
                  <option value={0}>0 = กลั้นไม่ได้ / คาสายสวนปัสสาวะ</option>
                  <option value={5}>5 = กลั้นไม่ได้เป็นครั้งคราว</option>
                  <option value={10}>10 = กลั้นได้ปกติ</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: AI Voice / Note to SOAP Converter */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-indigo-600 animate-spin-slow" />
                <h3 className="text-xs font-bold text-indigo-950 font-['Prompt']">
                  3. ถอดความเสียงหรือข้อความพิมพ์ด่วนเป็น SOAP Note ด้วย AI
                </h3>
              </div>
              <span className="text-[11px] text-indigo-700 font-semibold">Gemini 3.7 Engine</span>
            </div>

            <div className="space-y-2">
              <textarea
                value={rawVoiceTranscript}
                onChange={(e) => setRawVoiceTranscript(e.target.value)}
                placeholder="ตัวอย่างพิมพ์หรืออ่านเสียง: ญาติแจ้งว่าผู้ป่วยทานข้าวได้ดีขึ้น ไม่มีอาการสำลัก พลิกตัวทุกสองชั่วโมง แผลก้นกบแห้งดีขึ้น ไม่มีไข้ ความดัน 130/80 น้ำตาล 115 ให้ยาพ่นสม่ำเสมอ แนะนำลดอาหารเค็ม..."
                rows={2}
                className="w-full rounded-lg border border-indigo-200 bg-white p-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleGenerateSoapFromAI}
                  disabled={isConvertingAI || !rawVoiceTranscript.trim()}
                  className="flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-all active:scale-95 disabled:opacity-50"
                >
                  <Sparkles className={`h-3.5 w-3.5 ${isConvertingAI ? 'animate-spin' : ''}`} />
                  <span>{isConvertingAI ? 'กำลังแปลงเป็น SOAP...' : 'แปลงเป็น SOAP & 2INHOMES'}</span>
                </button>
              </div>
            </div>

            {/* SOAP Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">S (Subjective - อาการบอกเล่า)</label>
                <textarea
                  value={subjective}
                  onChange={(e) => setSubjective(e.target.value)}
                  rows={2}
                  className="w-full rounded-md border border-slate-200 bg-white p-2 text-xs text-slate-800"
                  placeholder="อาการที่ผู้ป่วยหรือญาติบอกเล่า..."
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">O (Objective - สิ่งที่ตรวจพบ)</label>
                <textarea
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  rows={2}
                  className="w-full rounded-md border border-slate-200 bg-white p-2 text-xs text-slate-800"
                  placeholder="ผลตรวจร่างกาย สัญญาณชีพ แผล..."
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">A (Assessment - การประเมิน)</label>
                <textarea
                  value={assessment}
                  onChange={(e) => setAssessment(e.target.value)}
                  rows={2}
                  className="w-full rounded-md border border-slate-200 bg-white p-2 text-xs text-slate-800"
                  placeholder="การวิเคราะห์และสรุปปัญหา..."
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">P (Plan - แผนการดูแล)</label>
                <textarea
                  value={plan}
                  onChange={(e) => setPlan(e.target.value)}
                  rows={2}
                  className="w-full rounded-md border border-slate-200 bg-white p-2 text-xs text-slate-800"
                  placeholder="กิจกรรมการพยาบาล แผนการรักษา นัดครั้งถัดไป..."
                />
              </div>
            </div>
          </div>

          {/* Section 4: Procedures & Next Appointment */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
            <h3 className="text-xs font-bold text-slate-900 font-['Prompt']">
              4. หัตถการที่ทำในครั้งนี้และกำหนดการนัดหมายครั้งต่อไป
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-800 cursor-pointer hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={changedFoley}
                  onChange={(e) => setChangedFoley(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="font-semibold">เปลี่ยนสายสวนปัสสาวะ (Foley)</span>
              </label>

              <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-800 cursor-pointer hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={changedNgTube}
                  onChange={(e) => setChangedNgTube(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="font-semibold">เปลี่ยนสายให้อาหาร (NG tube)</span>
              </label>

              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">กำหนดเยี่ยมครั้งต่อไป</label>
                <input
                  type="date"
                  value={nextAppointmentDate}
                  onChange={(e) => setNextAppointmentDate(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-emerald-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              ยกเลิก
            </button>

            <button
              type="submit"
              className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-6 py-2 text-xs font-bold text-white shadow-xs transition-all active:scale-95 flex items-center gap-1.5"
            >
              <Check className="h-4 w-4 stroke-[2.5]" />
              <span>บันทึกการเยี่ยมบ้าน</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
