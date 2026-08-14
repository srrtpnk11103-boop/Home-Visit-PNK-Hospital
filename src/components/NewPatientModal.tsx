import React, { useState } from 'react';
import { 
  X, 
  Check, 
  MapPin, 
  Crosshair, 
  Plus, 
  Trash2, 
  AlertCircle,
  User,
  Activity,
  Heart
} from 'lucide-react';
import { Patient, TriageLevel, ADLCategory } from '../types';
import { districtInfo } from '../data/mockPatients';
import { GpsLocationPicker } from './GpsLocationPicker';
import { HospitalLogo } from './HospitalLogo';

interface NewPatientModalProps {
  onClose: () => void;
  onSavePatient: (newPatient: Patient) => void;
}

export const NewPatientModal: React.FC<NewPatientModalProps> = ({
  onClose,
  onSavePatient,
}) => {
  // Form State
  const [hn, setHn] = useState('');
  const [cid, setCid] = useState('');
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'ชาย' | 'หญิง'>('ชาย');
  const [age, setAge] = useState<number>(70);
  const [birthDate, setBirthDate] = useState('1956-01-01');
  const [phone, setPhone] = useState('');
  const [caregiverName, setCaregiverName] = useState('');
  const [caregiverRelation, setCaregiverRelation] = useState('บุตร');
  const [caregiverPhone, setCaregiverPhone] = useState('');
  const [address, setAddress] = useState('');
  const [village, setVillage] = useState('หมู่ 1');
  const [subdistrict, setSubdistrict] = useState<'นาแก้ว' | 'โพนงาม' | 'บ้านแป้น' | 'นาตงวัฒนา' | 'เชียงสือ'>('นาแก้ว');

  // GPS Coordinates
  const [lat, setLat] = useState<number>(districtInfo.centerLat);
  const [lng, setLng] = useState<number>(districtInfo.centerLng);
  const [isLocating, setIsLocating] = useState(false);

  // Clinical & Triage
  const [adlScore, setAdlScore] = useState<number>(4);
  const [diseasesInput, setDiseasesInput] = useState('');
  const [diseasesList, setDiseasesList] = useState<string[]>([
    'Hypertension (HT)',
    'Type 2 Diabetes (DM)',
  ]);
  const [medicalDevicesList, setMedicalDevicesList] = useState<string[]>([]);
  const [deviceInput, setDeviceInput] = useState('');
  const [assignedStaff, setAssignedStaff] = useState('พว. กิตติยา ไชยสุวรรณ');
  const [notes, setNotes] = useState('');

  // Auto derive category & triage from ADL
  const derivedAdlCategory: ADLCategory =
    adlScore <= 4 ? 'ติดเตียง' : adlScore <= 11 ? 'ติดบ้าน' : 'ติดสังคม';
  const derivedTriage: TriageLevel =
    adlScore <= 4 ? 'red' : adlScore <= 11 ? 'yellow' : 'green';

  // Geolocation Auto-Pin
  const handleAutoPinGPS = () => {
    if (!navigator.geolocation) {
      alert('อุปกรณ์ของคุณไม่รองรับการดึงพิกัด GPS');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        alert('ไม่สามารถดึงตำแหน่ง GPS ได้ โปรดระบุละติจูด/ลองจิจูดด้วยตนเอง');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Add disease tag
  const handleAddDisease = () => {
    if (diseasesInput.trim()) {
      setDiseasesList([...diseasesList, diseasesInput.trim()]);
      setDiseasesInput('');
    }
  };

  // Add device tag
  const handleAddDevice = () => {
    if (deviceInput.trim()) {
      setMedicalDevicesList([...medicalDevicesList, deviceInput.trim()]);
      setDeviceInput('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !hn) {
      alert('กรุณากรอกชื่อ-สกุล และ HN ให้ครบถ้วน');
      return;
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const nextDueStr = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);

    const newPatient: Patient = {
      id: `pt-${Date.now()}`,
      hn,
      cid: cid || '1-4702-xxxxx-xx-x',
      name,
      gender,
      age: Number(age),
      birthDate,
      phone,
      caregiverName: caregiverName || 'ญาติผู้ดูแล',
      caregiverRelation,
      caregiverPhone,
      address: address || `บ้านเลขที่ 1 หมู่ 1 ต.${subdistrict}`,
      village,
      subdistrict,
      district: 'โพนนาแก้ว',
      province: 'สกลนคร',
      lat,
      lng,
      triage: derivedTriage,
      adlScore: Number(adlScore),
      adlCategory: derivedAdlCategory,
      diseases: diseasesList,
      medicalDevices: medicalDevicesList,
      wounds: [],
      assignedTo: {
        name: assignedStaff,
        role: 'พยาบาลวิชาชีพ / ผู้รับผิดชอบพื้นที่',
        phone: '084-555-1234',
      },
      lastVisitedDate: todayStr,
      nextVisitDueDate: nextDueStr,
      status: 'active',
      notes,
      history: [
        {
          id: `v-${Date.now()}`,
          patientId: `pt-${Date.now()}`,
          visitDate: todayStr,
          visitorName: assignedStaff,
          visitorRole: 'พยาบาลวิชาชีพ',
          vitals: { sbp: 128, dbp: 80, pulse: 74, rr: 18, temp: 36.6, spo2: 98, dtx: 110, painScore: 0 },
          adlScore: Number(adlScore),
          twoInHomes: {
            immobility: derivedAdlCategory === 'ติดเตียง' ? 'นอนติดเตียง' : 'เดินได้ในบ้าน',
            nutrition: 'รับประทานอาหารได้ตามปกติ',
            housing: 'สิ่งแวดล้อมปลอดภัย',
            other: 'ครอบครัวดูแลใกล้ชิด',
            medication: 'รับประทานยาตามแพทย์สั่ง',
            examination: 'ร่างกายทั่วไปปกติ',
            spiritual: 'จิตใจดี',
          },
          soapNote: {
            s: 'แรกรับเข้าสู่ระบบเยี่ยมบ้าน รพ.โพนนาแก้ว',
            o: `BP 128/80 mmHg, ADL ${adlScore}/20 (${derivedAdlCategory})`,
            a: `New registered patient: ${diseasesList.join(', ')}`,
            p: `วางแผนเยี่ยมบ้านต่อเนื่องทุก 14 วัน`,
          },
          nursingInterventions: ['รับลงทะเบียนผู้ป่วยเยี่ยมบ้าน', 'ประเมิน 2INHOMES แรกรับ'],
          doctorOrders: 'ติดตามการรักษาต่อเนื่อง',
          nextAppointmentDate: nextDueStr,
          syncStatus: 'synced',
        },
      ],
    };

    onSavePatient(newPatient);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-3xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <HospitalLogo className="h-9 w-9 bg-white rounded-full p-0.5" />
            <div>
              <h2 className="text-base font-bold text-white font-sans">
                ลงทะเบียนผู้ป่วยเยี่ยมบ้านรายใหม่
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                กลุ่มงานบริการด้านปฐมภูมิและองค์รวม โรงพยาบาลโพนนาแก้ว จ.สกลนคร
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Section 1: Demographics */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-900 font-['Prompt'] flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
              <User className="h-4 w-4 text-emerald-700" />
              <span>1. ข้อมูลส่วนบุคคลและเวชระเบียน</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">เลข HN *</label>
                <input
                  type="text"
                  placeholder="เช่น 6700999"
                  value={hn}
                  onChange={(e) => setHn(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">ชื่อ-สกุล ผู้ป่วย *</label>
                <input
                  type="text"
                  placeholder="เช่น นายคำมี บุญส่ง"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">เพศ</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as 'ชาย' | 'หญิง')}
                  className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800"
                >
                  <option value="ชาย">ชาย</option>
                  <option value="หญิง">หญิง</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">อายุ (ปี)</label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">เบอร์โทรผู้ป่วย</label>
                <input
                  type="text"
                  placeholder="08x-xxx-xxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">เลขบัตร ปชช. (13 หลัก)</label>
                <input
                  type="text"
                  placeholder="1-4702-xxxxx-xx-x"
                  value={cid}
                  onChange={(e) => setCid(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">ชื่อผู้ดูแลหลัก</label>
                <input
                  type="text"
                  placeholder="เช่น นางสมคิด (ภรรยา)"
                  value={caregiverName}
                  onChange={(e) => setCaregiverName(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">ความสัมพันธ์</label>
                <input
                  type="text"
                  placeholder="เช่น ลูกสาว / ภรรยา"
                  value={caregiverRelation}
                  onChange={(e) => setCaregiverRelation(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">เบอร์โทรผู้ดูแล</label>
                <input
                  type="text"
                  placeholder="08x-xxx-xxxx"
                  value={caregiverPhone}
                  onChange={(e) => setCaregiverPhone(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Address & GPS Auto-Pin */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
              <MapPin className="h-4 w-4 text-indigo-600" />
              <span>2. ที่อยู่และข้อมูลตำแหน่งที่พักอาศัย</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">ตำบล (อ.โพนนาแก้ว) *</label>
                <select
                  value={subdistrict}
                  onChange={(e) => setSubdistrict(e.target.value as any)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="นาแก้ว">ต.นาแก้ว</option>
                  <option value="โพนงาม">ต.โพนงาม</option>
                  <option value="บ้านแป้น">ต.บ้านแป้น</option>
                  <option value="นาตงวัฒนา">ต.นาตงวัฒนา</option>
                  <option value="เชียงสือ">ต.เชียงสือ</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">หมู่บ้าน / ชุมชน</label>
                <input
                  type="text"
                  placeholder="เช่น หมู่ 2 บ้านโพนงาม"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">บ้านเลขที่ / รายละเอียด</label>
                <input
                  type="text"
                  placeholder="เช่น บ้านเลขที่ 45/2"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Smart GPS Coordinate Picker & Link Parser */}
            <GpsLocationPicker
              lat={lat}
              lng={lng}
              onChange={(newLat, newLng) => {
                setLat(newLat);
                setLng(newLng);
              }}
              subdistrict={subdistrict}
              patientName={name || 'บ้านผู้ป่วยใหม่'}
            />
          </div>

          {/* Section 3: ADL Score & Triage */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="text-xs font-bold text-slate-900 font-['Prompt'] flex items-center gap-1.5">
                <Activity className="h-4 w-4 text-emerald-700" />
                <span>3. การประเมิน ADL และระดับความรุนแรง (Triage)</span>
              </h3>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-800">
                  หมวดหมู่: <strong className="text-emerald-800">{derivedAdlCategory}</strong>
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
                  กลุ่มสี{derivedTriage === 'red' ? 'แดง' : derivedTriage === 'yellow' ? 'เหลือง' : 'เขียว'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                  คะแนน Barthel ADL Score (0 - 20)
                </label>
                <input
                  type="range"
                  min="0"
                  max="20"
                  value={adlScore}
                  onChange={(e) => setAdlScore(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                  <span>0 (ติดเตียง)</span>
                  <span className="font-bold text-slate-800 text-xs">คะแนน: {adlScore}</span>
                  <span>20 (ติดสังคม)</span>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">พยาบาล/เจ้าหน้าที่ผู้รับผิดชอบ</label>
                <select
                  value={assignedStaff}
                  onChange={(e) => setAssignedStaff(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800"
                >
                  <option value="พว. กิตติยา ไชยสุวรรณ">พว. กิตติยา ไชยสุวรรณ (รพ.โพนนาแก้ว)</option>
                  <option value="พว. อารีย์ พูลสวัสดิ์">พว. อารีย์ พูลสวัสดิ์ (พยาบาลไตเทียม/ปฐมภูมิ)</option>
                  <option value="พว. สมชาย แก้วคำแสน">พว. สมชาย แก้วคำแสน (พยาบาลเวชปฏิบัติ)</option>
                  <option value="นวก. ธวัชชัย โพธิสาร">นวก. ธวัชชัย โพธิสาร (นวก.สาธารณสุข)</option>
                </select>
              </div>
            </div>

            {/* Disease tags */}
            <div className="pt-2 border-t border-slate-200 space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-700 block">โรคประจำตัว (Diagnosis)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="พิมพ์โรคประจำตัว เช่น Stroke, CKD-5, DM"
                  value={diseasesInput}
                  onChange={(e) => setDiseasesInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddDisease();
                    }
                  }}
                  className="flex-1 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs text-slate-800"
                />
                <button
                  type="button"
                  onClick={handleAddDisease}
                  className="rounded-md bg-slate-800 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-700"
                >
                  + เพิ่มโรค
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {diseasesList.map((d, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded-md bg-white border border-slate-200 px-2 py-0.5 text-xs text-slate-800 shadow-2xs"
                  >
                    <span>{d}</span>
                    <button
                      type="button"
                      onClick={() => setDiseasesList(diseasesList.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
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
              <span>บันทึกข้อมูลผู้ป่วย</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
