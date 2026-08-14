import React, { useState } from 'react';
import { 
  X, 
  User, 
  Activity, 
  Stethoscope, 
  Trash2, 
  Clock, 
  Save, 
  Phone, 
  Home, 
  FileText,
  Calendar,
  Users
} from 'lucide-react';
import { Patient, TriageLevel, ADLCategory } from '../types';
import { GpsLocationPicker } from './GpsLocationPicker';
import { HospitalLogo } from './HospitalLogo';
import { getStoredUsers } from '../data/mockUsers';

interface EditPatientModalProps {
  patient: Patient;
  onClose: () => void;
  onSavePatient: (updatedPatient: Patient) => void;
  onDeletePatient?: (patient: Patient) => void;
}

export const EditPatientModal: React.FC<EditPatientModalProps> = ({
  patient,
  onClose,
  onSavePatient,
  onDeletePatient,
}) => {
  const staffUsers = getStoredUsers();

  // Personal Info
  const [hn, setHn] = useState(patient.hn);
  const [cid, setCid] = useState(patient.cid || '');
  const [name, setName] = useState(patient.name);
  const [gender, setGender] = useState<'ชาย' | 'หญิง'>(patient.gender);
  const [age, setAge] = useState<number>(patient.age);
  const [birthDate, setBirthDate] = useState(patient.birthDate || '');
  const [phone, setPhone] = useState(patient.phone || '');

  // Caregiver
  const [caregiverName, setCaregiverName] = useState(patient.caregiverName || '');
  const [caregiverRelation, setCaregiverRelation] = useState(patient.caregiverRelation || '');
  const [caregiverPhone, setCaregiverPhone] = useState(patient.caregiverPhone || '');

  // Address
  const [address, setAddress] = useState(patient.address || '');
  const [village, setVillage] = useState(patient.village || '');
  const [subdistrict, setSubdistrict] = useState<'นาแก้ว' | 'โพนงาม' | 'บ้านแป้น' | 'นาตงวัฒนา' | 'เชียงสือ'>(
    patient.subdistrict
  );

  // GPS
  const [lat, setLat] = useState<number>(patient.lat);
  const [lng, setLng] = useState<number>(patient.lng);

  // Clinical & Triage
  const [adlScore, setAdlScore] = useState<number>(patient.adlScore);
  const [triage, setTriage] = useState<TriageLevel>(patient.triage);
  const [status, setStatus] = useState<'active' | 'discharged' | 'referred' | 'deceased'>(patient.status || 'active');
  const [nextVisitDueDate, setNextVisitDueDate] = useState(patient.nextVisitDueDate || '');
  
  // Diseases tag list
  const [diseasesList, setDiseasesList] = useState<string[]>(patient.diseases || []);
  const [diseasesInput, setDiseasesInput] = useState('');

  // Medical devices tag list
  const [medicalDevicesList, setMedicalDevicesList] = useState<string[]>(patient.medicalDevices || []);
  const [deviceInput, setDeviceInput] = useState('');

  // Device due dates
  const [foleyDate, setFoleyDate] = useState(patient.deviceDueDates?.foleyDate || '');
  const [ngTubeDate, setNgTubeDate] = useState(patient.deviceDueDates?.ngTubeDate || '');
  const [tracheostomyDate, setTracheostomyDate] = useState(patient.deviceDueDates?.tracheostomyDate || '');

  // Assigned Staff & Primary Care Team
  const [assignedStaffName, setAssignedStaffName] = useState(patient.assignedTo?.name || 'พว. กิตติยา ไชยสุวรรณ');
  const [assignedStaffRole, setAssignedStaffRole] = useState(patient.assignedTo?.role || 'พยาบาลวิชาชีพ (Care Manager)');
  const [assignedStaffPhone, setAssignedStaffPhone] = useState(patient.assignedTo?.phone || '');
  const [doctorName, setDoctorName] = useState(patient.assignedTo?.doctorName || 'นพ. ชัยพร วงศ์สุวรรณ');
  const [doctorPhone, setDoctorPhone] = useState(patient.assignedTo?.doctorPhone || '042-711-234 ต่อ 102');
  const [vhvName, setVhvName] = useState(patient.assignedTo?.vhvName || 'นางสมศรี ใจดี (อสม. ประจำหมู่บ้าน)');
  const [vhvPhone, setVhvPhone] = useState(patient.assignedTo?.vhvPhone || '');
  const [notes, setNotes] = useState(patient.notes || '');

  // Helper to add days from today
  const addDaysToNextVisit = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    setNextVisitDueDate(d.toISOString().split('T')[0]);
  };

  const handleSelectStaff = (userName: string) => {
    const found = staffUsers.find((u) => u.name === userName);
    if (found) {
      setAssignedStaffName(found.name);
      setAssignedStaffRole(found.roleLabel || 'บุคลากรสาธารณสุข');
      setAssignedStaffPhone(found.phone || '');
    } else {
      setAssignedStaffName(userName);
    }
  };

  // Auto calculate category
  const derivedAdlCategory: ADLCategory =
    adlScore <= 4 ? 'ติดเตียง' : adlScore <= 11 ? 'ติดบ้าน' : 'ติดสังคม';

  const handleAddDisease = () => {
    if (diseasesInput.trim()) {
      setDiseasesList([...diseasesList, diseasesInput.trim()]);
      setDiseasesInput('');
    }
  };

  const handleRemoveDisease = (index: number) => {
    setDiseasesList(diseasesList.filter((_, i) => i !== index));
  };

  const handleAddDevice = () => {
    if (deviceInput.trim()) {
      setMedicalDevicesList([...medicalDevicesList, deviceInput.trim()]);
      setDeviceInput('');
    }
  };

  const handleRemoveDevice = (index: number) => {
    setMedicalDevicesList(medicalDevicesList.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !hn.trim()) {
      alert('กรุณากรอกชื่อ-สกุล และ HN ให้ครบถ้วน');
      return;
    }

    const updatedPatient: Patient = {
      ...patient,
      hn: hn.trim(),
      cid: cid.trim(),
      name: name.trim(),
      gender,
      age: Number(age),
      birthDate,
      phone: phone.trim(),
      caregiverName: caregiverName.trim(),
      caregiverRelation: caregiverRelation.trim(),
      caregiverPhone: caregiverPhone.trim(),
      address: address.trim(),
      village: village.trim(),
      subdistrict,
      district: 'โพนนาแก้ว',
      province: 'สกลนคร',
      lat: Number(lat),
      lng: Number(lng),
      triage,
      adlScore: Number(adlScore),
      adlCategory: derivedAdlCategory,
      diseases: diseasesList,
      medicalDevices: medicalDevicesList,
      deviceDueDates: {
        foleyDate: foleyDate || undefined,
        ngTubeDate: ngTubeDate || undefined,
        tracheostomyDate: tracheostomyDate || undefined,
      },
      assignedTo: {
        name: assignedStaffName.trim(),
        role: assignedStaffRole.trim(),
        phone: assignedStaffPhone.trim(),
        doctorName: doctorName.trim(),
        doctorPhone: doctorPhone.trim(),
        vhvName: vhvName.trim(),
        vhvPhone: vhvPhone.trim(),
      },
      nextVisitDueDate: nextVisitDueDate || patient.nextVisitDueDate,
      status,
      notes: notes.trim(),
    };

    onSavePatient(updatedPatient);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <HospitalLogo className="h-9 w-9 bg-white rounded-full p-0.5" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white font-sans">
                  แก้ไขข้อมูลเวชระเบียนผู้ป่วย (Edit Patient Record)
                </h2>
                <span className="rounded bg-indigo-500/30 text-indigo-200 px-2 py-0.5 text-xs font-semibold">
                  HN: {patient.hn}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                โรงพยาบาลโพนนาแก้ว • อัปเดตข้อมูลบุคคล ที่อยู่ และพิกัดบ้าน GPS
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
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Section 1: Demographics */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
              <User className="h-4 w-4" /> ข้อมูลทั่วไปและประชากรศาสตร์
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  หมายเลข HN <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={hn}
                  onChange={(e) => setHn(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  เลขบัตรประจำตัวประชาชน 13 หลัก
                </label>
                <input
                  type="text"
                  value={cid}
                  onChange={(e) => setCid(e.target.value)}
                  placeholder="1-4702-xxxxx-xx-x"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  ชื่อ - นามสกุล <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 font-semibold focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">เพศ</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as 'ชาย' | 'หญิง')}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="ชาย">ชาย</option>
                  <option value="หญิง">หญิง</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">อายุ (ปี)</label>
                <input
                  type="number"
                  min="0"
                  max="130"
                  value={age}
                  onChange={(e) => setAge(parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">เบอร์โทรศัพท์ติดต่อ</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="08x-xxx-xxxx"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Address & Caregiver */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
              <Home className="h-4 w-4" /> ที่อยู่และผู้ดูแลหลัก (Caregiver)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  บ้านเลขที่ / ซอย / ถนน
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">หมู่ที่ / ชื่อหมู่บ้าน</label>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  placeholder="หมู่ 2 บ้านโพนทอง"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">ตำบล (อ.โพนนาแก้ว)</label>
                <select
                  value={subdistrict}
                  onChange={(e) =>
                    setSubdistrict(
                      e.target.value as 'นาแก้ว' | 'โพนงาม' | 'บ้านแป้น' | 'นาตงวัฒนา' | 'เชียงสือ'
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="นาแก้ว">ต.นาแก้ว</option>
                  <option value="โพนงาม">ต.โพนงาม</option>
                  <option value="บ้านแป้น">ต.บ้านแป้น</option>
                  <option value="นาตงวัฒนา">ต.นาตงวัฒนา</option>
                  <option value="เชียงสือ">ต.เชียงสือ</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">ชื่อผู้ดูแลหลัก</label>
                <input
                  type="text"
                  value={caregiverName}
                  onChange={(e) => setCaregiverName(e.target.value)}
                  placeholder="เช่น นางสมศรี (บุตรสาว)"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">เบอร์โทรผู้ดูแล</label>
                <input
                  type="tel"
                  value={caregiverPhone}
                  onChange={(e) => setCaregiverPhone(e.target.value)}
                  placeholder="08x-xxx-xxxx"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: GPS Coordinates & Google Maps Pin */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
              <span className="text-base">📍</span> พิกัดแผนที่บ้านและระบบปักหมุด GPS (Google Maps)
            </h3>
            <GpsLocationPicker
              lat={lat}
              lng={lng}
              onChange={(newLat, newLng) => {
                setLat(newLat);
                setLng(newLng);
              }}
              subdistrict={subdistrict}
              patientName={name || patient.name}
            />
          </div>

          {/* Section 4: Clinical Triage & ADL Assessment */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
              <Activity className="h-4 w-4" /> ระดับความรุนแรงและคะแนนความสามารถในการทำกิจวัตร (ADL & Triage)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  ระดับความรุนแรง (Triage)
                </label>
                <select
                  value={triage}
                  onChange={(e) => setTriage(e.target.value as TriageLevel)}
                  className={`w-full rounded-lg border px-3 py-2 text-xs font-bold focus:outline-none ${
                    triage === 'red'
                      ? 'border-red-300 bg-red-50 text-red-700'
                      : triage === 'yellow'
                      ? 'border-amber-300 bg-amber-50 text-amber-800'
                      : 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  }`}
                >
                  <option value="red">🔴 สีแดง - ติดเตียง / วิกฤต / ต้องดูแลใกล้ชิด</option>
                  <option value="yellow">🟡 สีเหลือง - ติดบ้าน / เคลื่อนไหวได้จำกัด</option>
                  <option value="green">🟢 สีเขียว - ติดสังคม / สามารถดูแลตนเองได้</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  คะแนน ADL (Barthel Index 0-20): <span className="font-bold text-indigo-600">{adlScore}</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="20"
                  value={adlScore}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setAdlScore(val);
                    // auto triage suggestion
                    if (val <= 4) setTriage('red');
                    else if (val <= 11) setTriage('yellow');
                    else setTriage('green');
                  }}
                  className="w-full accent-indigo-600 cursor-pointer h-2 bg-slate-200 rounded-lg mt-2"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>0 (ติดเตียง)</span>
                  <span>10 (ติดบ้าน)</span>
                  <span>20 (ติดสังคม)</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">สถานะผู้ป่วย</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="active">🟢 กำลังดูแลต่อเนื่อง (Active)</option>
                  <option value="discharged">⚪ จำหน่าย / อาการดีขึ้นมาก (Discharged)</option>
                  <option value="referred">🔵 ส่งต่อ รพ.ศูนย์/รพ.ทั่วไป (Referred)</option>
                  <option value="deceased">⚫ เสียชีวิต (Deceased)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 5: Chronic Diseases & Medical Devices */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
              <Stethoscope className="h-4 w-4" /> โรคเรื้อรังและอุปกรณ์การแพทย์ที่ใช้
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Diseases */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 block">
                  โรคประจำตัว / การวินิจฉัยโรค
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="พิมพ์ชื่อโรค เช่น Stroke, CKD, DM"
                    value={diseasesInput}
                    onChange={(e) => setDiseasesInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddDisease();
                      }
                    }}
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddDisease}
                    className="rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1.5 text-xs font-semibold hover:bg-indigo-100"
                  >
                    + เพิ่มโรค
                  </button>
                </div>

                {/* Disease tag badges */}
                <div className="flex flex-wrap gap-1.5 min-h-[36px] p-2 bg-slate-50 border border-slate-200 rounded-lg">
                  {diseasesList.length === 0 ? (
                    <span className="text-[11px] text-slate-400">ยังไม่มีรายการโรค</span>
                  ) : (
                    diseasesList.map((d, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 rounded-md bg-white border border-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700 shadow-2xs"
                      >
                        <span>{d}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveDisease(idx)}
                          className="text-slate-400 hover:text-red-500 text-xs"
                        >
                          ✕
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* Medical Devices */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 block">
                  อุปกรณ์การแพทย์ / สายสวน / เครื่องผลิต O2
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="เช่น สายสวนปัสสาวะ (Foley), สายให้อาหาร (NG tube)"
                    value={deviceInput}
                    onChange={(e) => setDeviceInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddDevice();
                      }
                    }}
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddDevice}
                    className="rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1.5 text-xs font-semibold hover:bg-indigo-100"
                  >
                    + เพิ่มอุปกรณ์
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 min-h-[36px] p-2 bg-slate-50 border border-slate-200 rounded-lg">
                  {medicalDevicesList.length === 0 ? (
                    <span className="text-[11px] text-slate-400">ไม่มีอุปกรณ์การแพทย์พิเศษ</span>
                  ) : (
                    medicalDevicesList.map((dev, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 rounded-md bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-xs font-medium text-indigo-800 shadow-2xs"
                      >
                        <span>{dev}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveDevice(idx)}
                          className="text-indigo-400 hover:text-red-500 text-xs"
                        >
                          ✕
                        </button>
                      </span>
                    ))
                  )}
                </div>

                {/* Device due dates inputs */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                  <div>
                    <label className="text-[11px] text-slate-600 block mb-0.5">วันเปลี่ยนสาย Foley</label>
                    <input
                      type="date"
                      value={foleyDate}
                      onChange={(e) => setFoleyDate(e.target.value)}
                      className="w-full rounded-md border border-slate-200 px-2 py-1 text-[11px] text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-600 block mb-0.5">วันเปลี่ยนสาย NG Tube</label>
                    <input
                      type="date"
                      value={ngTubeDate}
                      onChange={(e) => setNgTubeDate(e.target.value)}
                      className="w-full rounded-md border border-slate-200 px-2 py-1 text-[11px] text-slate-800"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 6: Care Team & Notes */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
              <Users className="h-4 w-4" /> ทีมเจ้าหน้าที่ผู้รับผิดชอบ & กำหนดนัดเยี่ยมบ้าน
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  เลือกเจ้าหน้าที่หลัก / พยาบาล CM
                </label>
                <select
                  value={assignedStaffName}
                  onChange={(e) => handleSelectStaff(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none font-medium"
                >
                  <option value="">-- เลือกเจ้าหน้าที่ --</option>
                  {staffUsers.map((u) => (
                    <option key={u.id} value={u.name}>
                      {u.name} ({u.roleLabel || u.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  ตำแหน่ง / วิชาชีพ
                </label>
                <input
                  type="text"
                  value={assignedStaffRole}
                  onChange={(e) => setAssignedStaffRole(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  เบอร์โทรติดต่อเจ้าหน้าที่หลัก
                </label>
                <input
                  type="tel"
                  value={assignedStaffPhone}
                  onChange={(e) => setAssignedStaffPhone(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  แพทย์เวชศาสตร์ครอบครัวประจำทีม (หมอคนที่ 3)
                </label>
                <input
                  type="text"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  placeholder="นพ. ชัยพร วงศ์สุวรรณ"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  อสม. ประจำตัวผู้ป่วย (หมอคนที่ 1)
                </label>
                <input
                  type="text"
                  value={vhvName}
                  onChange={(e) => setVhvName(e.target.value)}
                  placeholder="นางสมศรี ใจดี"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  เบอร์โทรศัพท์ อสม.
                </label>
                <input
                  type="tel"
                  value={vhvPhone}
                  onChange={(e) => setVhvPhone(e.target.value)}
                  placeholder="08x-xxx-xxxx"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-3 bg-indigo-50/50 border border-indigo-100 rounded-xl p-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <label className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-indigo-600" />
                    กำหนดวันนัดเยี่ยมครั้งถัดไป
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => addDaysToNextVisit(7)}
                      className="px-2 py-1 rounded-md bg-white border border-indigo-200 text-indigo-700 font-semibold text-[11px] hover:bg-indigo-50"
                    >
                      +7 วัน
                    </button>
                    <button
                      type="button"
                      onClick={() => addDaysToNextVisit(14)}
                      className="px-2 py-1 rounded-md bg-white border border-indigo-200 text-indigo-700 font-semibold text-[11px] hover:bg-indigo-50"
                    >
                      +14 วัน
                    </button>
                    <button
                      type="button"
                      onClick={() => addDaysToNextVisit(30)}
                      className="px-2 py-1 rounded-md bg-white border border-indigo-200 text-indigo-700 font-semibold text-[11px] hover:bg-indigo-50"
                    >
                      +30 วัน (1 เดือน)
                    </button>
                    <button
                      type="button"
                      onClick={() => addDaysToNextVisit(60)}
                      className="px-2 py-1 rounded-md bg-white border border-indigo-200 text-indigo-700 font-semibold text-[11px] hover:bg-indigo-50"
                    >
                      +60 วัน (2 เดือน)
                    </button>
                    <button
                      type="button"
                      onClick={() => addDaysToNextVisit(90)}
                      className="px-2 py-1 rounded-md bg-white border border-indigo-200 text-indigo-700 font-semibold text-[11px] hover:bg-indigo-50"
                    >
                      +90 วัน (3 เดือน)
                    </button>
                  </div>
                </div>
                <input
                  type="date"
                  value={nextVisitDueDate}
                  onChange={(e) => setNextVisitDueDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  หมายเหตุทางคลินิก / ข้อควรระวังพิเศษ
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="เช่น ระวังความดันโลหิตสูงช่วงเช้า, ห้ามฉีดยาแขนซ้าย, นัดเปลี่ยนสาย Foley ทุก 30 วัน"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="border-t border-slate-200 pt-4 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
            {/* Delete Patient option */}
            {onDeletePatient ? (
              <button
                type="button"
                onClick={() => {
                  if (confirm(`คุณต้องการลบข้อมูลผู้ป่วย ${patient.name} (HN: ${patient.hn}) หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`)) {
                    onDeletePatient(patient);
                  }
                }}
                className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 px-4 py-2 text-xs font-semibold text-red-700 transition-colors"
              >
                <Trash2 className="h-4 w-4 text-red-600" />
                <span>ลบข้อมูลผู้ป่วยนี้</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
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
                <Save className="h-4 w-4 stroke-[2.5]" />
                <span>บันทึกการแก้ไขข้อมูล</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
