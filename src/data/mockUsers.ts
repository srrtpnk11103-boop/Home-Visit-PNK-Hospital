import { User } from '../types';

export const initialStaffUsers: User[] = [
  {
    id: 'usr-1',
    username: 'nurse',
    password: 'nurse123',
    name: 'พว. นภัสสร แก้วมณี',
    role: 'nurse',
    roleLabel: 'พว. เวชปฏิบัติครอบครัว (Care Manager)',
    department: 'กลุ่มงานบริการด้านปฐมภูมิและองค์รวม',
    phone: '081-234-5678',
    email: 'caremanager.pnk@moph.mail.go.th',
    avatarColor: 'bg-emerald-600',
    hospital: 'โรงพยาบาลโพนนาแก้ว จ.สกลนคร',
  },
  {
    id: 'usr-2',
    username: 'doctor',
    password: 'doctor123',
    name: 'นพ. ภัทรดนัย วงศ์สุวรรณ',
    role: 'doctor',
    roleLabel: 'แพทย์เวชศาสตร์ครอบครัว',
    department: 'กลุ่มงานการแพทย์และเวชปฏิบัติครอบครัว',
    phone: '089-876-5432',
    email: 'patradanai.pnk@moph.mail.go.th',
    avatarColor: 'bg-indigo-600',
    hospital: 'โรงพยาบาลโพนนาแก้ว จ.สกลนคร',
  },
  {
    id: 'usr-3',
    username: 'admin',
    password: 'pnk11103',
    name: 'ผู้ดูแลระบบ รพ.โพนนาแก้ว',
    role: 'admin',
    roleLabel: 'ผู้ดูแลระบบเทคโนโลยีสารสนเทศ (Admin HIS)',
    department: 'ศูนย์เทคโนโลยีสารสนเทศและเวชระเบียน',
    phone: '042-719-000',
    email: 'srrtpnk11103@gmail.com',
    avatarColor: 'bg-slate-800',
    hospital: 'โรงพยาบาลโพนนาแก้ว จ.สกลนคร',
  },
  {
    id: 'usr-4',
    username: 'vhv',
    password: 'vhv123',
    name: 'นางสมศรี ใจดี (อสม. ต.นาแก้ว)',
    role: 'vhv',
    roleLabel: 'อสม. / ผู้ดูแลชุมชน',
    department: 'เครือข่ายบริการสุขภาพปฐมภูมิ (CUP โพนนาแก้ว)',
    phone: '085-555-1234',
    avatarColor: 'bg-amber-600',
    hospital: 'รพ.สต.นาแก้ว / รพ.โพนนาแก้ว',
  },
  {
    id: 'usr-5',
    username: 'pt',
    password: 'pt123',
    name: 'กภ. วรภพ สุขเกษม',
    role: 'pt',
    roleLabel: 'นักกายภาพบำบัด / สหวิชาชีพ',
    department: 'กลุ่มงานเวชศาสตร์ฟื้นฟูและกายภาพบำบัด',
    phone: '084-111-2233',
    avatarColor: 'bg-cyan-600',
    hospital: 'โรงพยาบาลโพนนาแก้ว จ.สกลนคร',
  },
  {
    id: 'usr-6',
    username: 'director',
    password: 'director123',
    name: 'นพ. ผู้อำนวยการโรงพยาบาลโพนนาแก้ว',
    role: 'director',
    roleLabel: 'ผู้อำนวยการโรงพยาบาล',
    department: 'ฝ่ายบริหารโรงพยาบาลโพนนาแก้ว',
    phone: '042-719-000 ต่อ 101',
    avatarColor: 'bg-purple-700',
    hospital: 'โรงพยาบาลโพนนาแก้ว จ.สกลนคร',
  },
];

const USERS_STORAGE_KEY = 'pnk_staff_users';
const CURRENT_USER_KEY = 'pnk_current_user';

export function getStoredUsers(): User[] {
  try {
    const data = localStorage.getItem(USERS_STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error loading users from storage', e);
  }
  // Initialize with defaults
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(initialStaffUsers));
  return initialStaffUsers;
}

export function saveStoredUsers(users: User[]): void {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (e) {
    console.error('Error saving users to storage', e);
  }
}

export function getStoredCurrentUser(): User | null {
  try {
    const data = localStorage.getItem(CURRENT_USER_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error loading current user from storage', e);
  }
  return null;
}

export function setStoredCurrentUser(user: User | null): void {
  try {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  } catch (e) {
    console.error('Error setting current user in storage', e);
  }
}
