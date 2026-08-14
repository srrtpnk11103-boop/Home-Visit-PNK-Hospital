export type TriageLevel = 'red' | 'yellow' | 'green';

export type ADLCategory = 'ติดเตียง' | 'ติดบ้าน' | 'ติดสังคม';

export interface WoundPhoto {
  id: string;
  date: string;
  url: string;
  stage: string;
  dimensions: string;
  note: string;
}

export interface WoundItem {
  id: string;
  location: string; // e.g. ก้นกบ (Sacrum), ส้นเท้าซ้าย (Left Heel), ปุ่มกระดูกสะโพก (Trochanter)
  stage: 'Stage 1' | 'Stage 2' | 'Stage 3' | 'Stage 4' | 'Unstageable' | 'DTI';
  lengthCm: number;
  widthCm: number;
  depthCm: number;
  pushScore: number; // Pressure Ulcer Scale for Healing (0-17)
  exudate: 'ไม่มี (None)' | 'น้อย (Light)' | 'ปานกลาง (Moderate)' | 'มาก (Heavy)';
  tissueType: 'Epithelialization' | 'Granulation (เนื้อแดง)' | 'Slough (เนื้อตายเหลือง)' | 'Necrotic (เนื้อตายดำ)';
  dressingMaterial: string;
  photos: WoundPhoto[];
}

export interface VitalsRecord {
  sbp: number;
  dbp: number;
  pulse: number;
  rr: number;
  temp: number;
  spo2: number;
  dtx?: number;
  painScore?: number;
}

export interface TwoInHomesAssessment {
  immobility: string; // I - การเคลื่อนไหว / กิจวัตร
  nutrition: string; // N - โภชนาการและการกลืน
  housing: string; // H - สภาพแวดล้อมและความปลอดภัยในบ้าน
  other: string; // O - ปัญหาทางสังคม/เศรษฐกิจ
  medication: string; // M - การจัดการยา/ความถูกต้อง
  examination: string; // E - การตรวจร่างกายสำคัญ
  spiritual: string; // S - จิตใจและจิตวิญญาณ
}

export interface SoapNote {
  s: string;
  o: string;
  a: string;
  p: string;
}

export interface VisitRecord {
  id: string;
  patientId: string;
  visitDate: string;
  visitorName: string;
  visitorRole: string; // e.g. พยาบาลวิชาชีพ, แพทย์เวชศาสตร์ครอบครัว, อสม., นักกายภาพบำบัด
  vitals: VitalsRecord;
  adlScore: number;
  twoInHomes: TwoInHomesAssessment;
  soapNote: SoapNote;
  woundProgress?: string;
  nursingInterventions: string[];
  doctorOrders?: string;
  nextAppointmentDate: string;
  photos?: string[];
  syncStatus: 'synced' | 'pending';
}

export interface Patient {
  id: string;
  hn: string;
  cid: string; // 13-digit ID masked
  name: string;
  gender: 'ชาย' | 'หญิง';
  age: number;
  birthDate: string;
  phone: string;
  caregiverName: string;
  caregiverRelation: string;
  caregiverPhone: string;
  address: string;
  village: string; // หมู่ที่ / ชื่อหมู่บ้าน
  subdistrict: 'นาแก้ว' | 'โพนงาม' | 'บ้านแป้น' | 'นาตงวัฒนา' | 'เชียงสือ';
  district: string; // โพนนาแก้ว
  province: string; // สกลนคร
  lat: number;
  lng: number;
  triage: TriageLevel;
  adlScore: number; // 0-20
  adlCategory: ADLCategory;
  diseases: string[]; // e.g. HT, DM type 2, Stroke, Bedridden, CKD, Pressure Sore
  medicalDevices: string[]; // e.g. Foley Catheter, NG tube, Tracheostomy, O2 Concentrator
  deviceDueDates?: {
    foleyDate?: string;
    ngTubeDate?: string;
    tracheostomyDate?: string;
  };
  wounds: WoundItem[];
  assignedTo: {
    name: string;
    role: string;
    phone: string;
    doctorName?: string;
    doctorPhone?: string;
    vhvName?: string;
    vhvPhone?: string;
  };
  lastVisitedDate: string;
  nextVisitDueDate: string;
  status: 'active' | 'discharged' | 'referred' | 'deceased';
  notes: string;
  history: VisitRecord[];
}

export type SubdistrictFilter = 'all' | 'นาแก้ว' | 'โพนงาม' | 'บ้านแป้น' | 'นาตงวัฒนา' | 'เชียงสือ';

export type TriageFilter = 'all' | TriageLevel;

export type UserRole = 'nurse' | 'doctor' | 'director' | 'vhv' | 'pt' | 'admin';

export interface User {
  id: string;
  username: string;
  password?: string;
  name: string;
  role: UserRole;
  roleLabel: string;
  department: string;
  phone?: string;
  email?: string;
  avatarColor?: string;
  hospital: string;
  lastLogin?: string;
}
