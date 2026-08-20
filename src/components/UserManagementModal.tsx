import React, { useState, useEffect } from 'react';
import { 
  Users, 
  X, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  KeyRound, 
  Shield, 
  Check, 
  AlertCircle, 
  Phone, 
  Mail, 
  Building,
  UserCheck,
  Eye,
  EyeOff,
  RotateCcw,
  Sparkles,
  Lock
} from 'lucide-react';
import { User, UserRole } from '../types';
import { getStoredUsers, saveStoredUsers, setStoredCurrentUser, initialStaffUsers } from '../data/mockUsers';
import { subscribeToStaffUsers, saveUserToFirestore, deleteUserFromFirestore } from '../services/firebaseService';
import { HospitalLogo } from './HospitalLogo';

interface UserManagementModalProps {
  currentUser: User;
  onClose: () => void;
  onCurrentUserUpdated: (user: User) => void;
}

const roleConfig: Record<UserRole, { label: string; badgeClass: string; defaultDept: string }> = {
  nurse: {
    label: 'พว. เวชปฏิบัติครอบครัว (Care Manager)',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    defaultDept: 'กลุ่มงานบริการด้านปฐมภูมิและองค์รวม',
  },
  doctor: {
    label: 'แพทย์เวชศาสตร์ครอบครัว',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    defaultDept: 'กลุ่มงานการแพทย์และเวชปฏิบัติครอบครัว',
  },
  admin: {
    label: 'ผู้ดูแลระบบ (Admin HIS)',
    badgeClass: 'bg-slate-800 text-white border-slate-700',
    defaultDept: 'ศูนย์เทคโนโลยีสารสนเทศและเวชระเบียน',
  },
  vhv: {
    label: 'อสม. / ผู้ดูแลชุมชน',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    defaultDept: 'เครือข่ายบริการสุขภาพปฐมภูมิ (CUP โพนนาแก้ว)',
  },
  pt: {
    label: 'นักกายภาพบำบัด / สหวิชาชีพ',
    badgeClass: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    defaultDept: 'กลุ่มงานเวชศาสตร์ฟื้นฟูและกายภาพบำบัด',
  },
  director: {
    label: 'ผู้อำนวยการโรงพยาบาล',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
    defaultDept: 'ฝ่ายบริหารโรงพยาบาลโพนนาแก้ว',
  },
};

const avatarColors = [
  'bg-indigo-600',
  'bg-emerald-600',
  'bg-slate-800',
  'bg-amber-600',
  'bg-cyan-600',
  'bg-purple-700',
  'bg-rose-600',
  'bg-teal-600',
];

export const UserManagementModal: React.FC<UserManagementModalProps> = ({
  currentUser,
  onClose,
  onCurrentUserUpdated,
}) => {
  const [users, setUsers] = useState<User[]>(() => getStoredUsers());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | UserRole>('all');
  const [successToast, setSuccessToast] = useState('');
  const [errorToast, setErrorToast] = useState('');

  // Subscribe to real-time staff users in Firestore
  useEffect(() => {
    const unsub = subscribeToStaffUsers((liveUsers) => {
      if (liveUsers && liveUsers.length > 0) {
        setUsers(liveUsers);
        saveStoredUsers(liveUsers);
      }
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  // Modals inside user management
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [resetPasswordUser, setResetPasswordUser] = useState<User | null>(null);
  const [newPasswordValue, setNewPasswordValue] = useState('');
  const [showResetPasswordText, setShowResetPasswordText] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  // Form State for Add / Edit
  const [formData, setFormData] = useState<{
    username: string;
    password: string;
    name: string;
    role: UserRole;
    roleLabel: string;
    department: string;
    phone: string;
    email: string;
    avatarColor: string;
  }>({
    username: '',
    password: '',
    name: '',
    role: 'nurse',
    roleLabel: roleConfig.nurse.label,
    department: roleConfig.nurse.defaultDept,
    phone: '',
    email: '',
    avatarColor: 'bg-indigo-600',
  });

  const showNotification = (msg: string, isError = false) => {
    if (isError) {
      setErrorToast(msg);
      setTimeout(() => setErrorToast(''), 4000);
    } else {
      setSuccessToast(msg);
      setTimeout(() => setSuccessToast(''), 3000);
    }
  };

  const handleOpenAdd = () => {
    setFormData({
      username: '',
      password: '',
      name: '',
      role: 'nurse',
      roleLabel: roleConfig.nurse.label,
      department: roleConfig.nurse.defaultDept,
      phone: '',
      email: '',
      avatarColor: avatarColors[Math.floor(Math.random() * avatarColors.length)],
    });
    setIsAddUserOpen(true);
    setEditingUser(null);
  };

  const handleOpenEdit = (u: User) => {
    setFormData({
      username: u.username,
      password: u.password || '',
      name: u.name,
      role: u.role,
      roleLabel: u.roleLabel,
      department: u.department,
      phone: u.phone || '',
      email: u.email || '',
      avatarColor: u.avatarColor || 'bg-indigo-600',
    });
    setEditingUser(u);
    setIsAddUserOpen(false);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.username.trim() || !formData.name.trim()) {
      showNotification('กรุณาระบุชื่อผู้ใช้งาน (Username) และชื่อ-สกุล ให้ครบถ้วน', true);
      return;
    }

    const cleanUsername = formData.username.trim().toLowerCase();

    // Check duplicate username if adding or changing username
    const existing = users.find(
      (u) => u.username.toLowerCase() === cleanUsername && (!editingUser || u.id !== editingUser.id)
    );
    if (existing) {
      showNotification(`ชื่อผู้ใช้งาน "${cleanUsername}" มีอยู่ในระบบแล้ว กรุณาใช้ชื่ออื่น`, true);
      return;
    }

    if (!editingUser && (!formData.password || formData.password.length < 4)) {
      showNotification('กรุณาระบุรหัสผ่านเริ่มต้นอย่างน้อย 4 ตัวอักษร', true);
      return;
    }

    let updatedList: User[];

    if (editingUser) {
      // Update
      const updated: User = {
        ...editingUser,
        username: cleanUsername,
        name: formData.name.trim(),
        role: formData.role,
        roleLabel: formData.roleLabel || roleConfig[formData.role].label,
        department: formData.department.trim(),
        phone: formData.phone.trim() || undefined,
        email: formData.email.trim() || undefined,
        avatarColor: formData.avatarColor,
        hospital: 'โรงพยาบาลโพนนาแก้ว จ.สกลนคร',
      };

      updatedList = users.map((u) => (u.id === editingUser.id ? updated : u));
      setUsers(updatedList);
      saveStoredUsers(updatedList);

      try {
        await saveUserToFirestore(updated);
      } catch (err) {
        console.warn('Firestore save user warning:', err);
      }

      if (currentUser.id === editingUser.id) {
        setStoredCurrentUser(updated);
        onCurrentUserUpdated(updated);
      }

      setEditingUser(null);
      showNotification(`บันทึกการแก้ไขข้อมูลของ "${updated.name}" สำเร็จ`);
    } else {
      // Add new
      const newUser: User = {
        id: `usr-${Date.now()}`,
        username: cleanUsername,
        password: formData.password,
        name: formData.name.trim(),
        role: formData.role,
        roleLabel: formData.roleLabel || roleConfig[formData.role].label,
        department: formData.department.trim(),
        phone: formData.phone.trim() || undefined,
        email: formData.email.trim() || undefined,
        avatarColor: formData.avatarColor,
        hospital: 'โรงพยาบาลโพนนาแก้ว จ.สกลนคร',
      };

      updatedList = [newUser, ...users];
      setUsers(updatedList);
      saveStoredUsers(updatedList);

      try {
        await saveUserToFirestore(newUser);
      } catch (err) {
        console.warn('Firestore save new user warning:', err);
      }

      setIsAddUserOpen(false);
      showNotification(`เพิ่มผู้ใช้งานใหม่ "${newUser.name}" (@${newUser.username}) สำเร็จ`);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPasswordUser) return;

    if (!newPasswordValue || newPasswordValue.length < 4) {
      showNotification('รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 4 ตัวอักษร', true);
      return;
    }

    const updatedUser = {
      ...resetPasswordUser,
      password: newPasswordValue,
    };

    const updatedList = users.map((u) => {
      if (u.id === resetPasswordUser.id) {
        return updatedUser;
      }
      return u;
    });

    setUsers(updatedList);
    saveStoredUsers(updatedList);

    try {
      await saveUserToFirestore(updatedUser);
    } catch (err) {
      console.warn('Firestore update password warning:', err);
    }

    if (currentUser.id === resetPasswordUser.id) {
      const updatedCurrent = { ...currentUser, password: newPasswordValue };
      setStoredCurrentUser(updatedCurrent);
      onCurrentUserUpdated(updatedCurrent);
    }

    showNotification(`เปลี่ยนรหัสผ่านสำหรับ "${resetPasswordUser.name}" เรียบร้อยแล้ว`);
    setResetPasswordUser(null);
    setNewPasswordValue('');
  };

  const handleDeleteUserConfirm = async () => {
    if (!userToDelete) return;

    if (userToDelete.id === currentUser.id) {
      showNotification('ไม่สามารถลบบัญชีของตนเองที่กำลังเข้าสู่ระบบอยู่ได้', true);
      setUserToDelete(null);
      return;
    }

    const deleteTargetId = userToDelete.id;
    const deleteTargetName = userToDelete.name;

    const updatedList = users.filter((u) => u.id !== deleteTargetId);
    setUsers(updatedList);
    saveStoredUsers(updatedList);

    try {
      await deleteUserFromFirestore(deleteTargetId);
    } catch (err) {
      console.warn('Firestore delete user warning:', err);
    }

    showNotification(`ลบบัญชีผู้ใช้ "${deleteTargetName}" ออกจากระบบแล้ว`);
    setUserToDelete(null);
  };

  const handleRestoreDefaultUsers = () => {
    if (window.confirm('คุณต้องการรีเซ็ตรายชื่อผู้ใช้งานทั้งหมดกลับเป็นค่าเริ่มต้นของ รพ.โพนนาแก้ว ใช่หรือไม่?')) {
      setUsers(initialStaffUsers);
      saveStoredUsers(initialStaffUsers);
      showNotification('รีเซ็ตบัญชีผู้ใช้กลับเป็นค่าเริ่มต้นเรียบร้อยแล้ว');
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchQuery = 
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.department && u.department.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (u.phone && u.phone.includes(searchQuery));
    const matchRole = filterRole === 'all' || u.role === filterRole;
    return matchQuery && matchRole;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-3 sm:p-4 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl max-h-[90vh] rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600/30 border border-indigo-500/50 rounded-xl">
              <Shield className="h-6 w-6 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white font-sans">
                  ระบบจัดการผู้ใช้งานและรหัสผ่าน (User & Password Management)
                </h2>
                <span className="bg-indigo-950 text-indigo-300 border border-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  Admin Only
                </span>
              </div>
              <p className="text-xs text-slate-400">
                โรงพยาบาลโพนนาแก้ว จ.สกลนคร • จัดการสิทธิ์, เพิ่มผู้ใช้ และรีเซ็ตรหัสผ่านเจ้าหน้าที่
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Notifications Toast */}
        {successToast && (
          <div className="bg-emerald-500 text-white px-4 py-2 text-xs font-semibold flex items-center gap-2 shadow-xs shrink-0 animate-in slide-in-from-top duration-200">
            <Check className="h-4 w-4" />
            <span>{successToast}</span>
          </div>
        )}
        {errorToast && (
          <div className="bg-red-600 text-white px-4 py-2 text-xs font-semibold flex items-center gap-2 shadow-xs shrink-0 animate-in slide-in-from-top duration-200">
            <AlertCircle className="h-4 w-4" />
            <span>{errorToast}</span>
          </div>
        )}

        {/* Action Bar (Search & Add Button) */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
            {/* Search */}
            <div className="relative flex-1 min-w-[180px]">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาชื่อ, Username, หรือเบอร์โทร..."
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Role Filter */}
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value as any)}
              className="py-2 px-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">ทุกสิทธิ์การใช้งาน ({users.length})</option>
              <option value="nurse">พยาบาล / Care Manager</option>
              <option value="doctor">แพทย์เวชศาสตร์ครอบครัว</option>
              <option value="admin">ผู้ดูแลระบบ (Admin)</option>
              <option value="vhv">อสม. ชุมชน</option>
              <option value="pt">กายภาพบำบัด</option>
              <option value="director">ผู้อำนวยการ รพ.</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRestoreDefaultUsers}
              className="flex items-center gap-1.5 px-3 py-2 border border-slate-300 bg-white hover:bg-slate-100 rounded-xl text-xs font-semibold text-slate-600 transition-colors"
              title="รีเซ็ตบัญชีเริ่มต้น"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">คืนค่าเริ่มต้น</span>
            </button>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>เพิ่มผู้ใช้งานใหม่</span>
            </button>
          </div>
        </div>

        {/* User List Table / Cards */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-100/80 text-slate-700 font-semibold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">เจ้าหน้าที่ / ชื่อผู้ใช้</th>
                  <th className="py-3 px-3">สิทธิ์ / ตำแหน่ง</th>
                  <th className="py-3 px-3 hidden md:table-cell">หน่วยงาน / สังกัด</th>
                  <th className="py-3 px-3 hidden sm:table-cell">รหัสผ่าน</th>
                  <th className="py-3 px-4 text-right">การจัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      ไม่พบข้อมูลผู้ใช้งานที่ตรงกับเงื่อนไขการค้นหา
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const isSelf = u.id === currentUser.id;
                    const rMeta = roleConfig[u.role] || roleConfig.nurse;
                    return (
                      <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                        {/* User identity */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-xl ${u.avatarColor || 'bg-indigo-600'} text-white flex items-center justify-center font-bold text-xs shadow-2xs shrink-0`}>
                              {u.name.slice(0, 2)}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-slate-900 text-xs truncate">
                                  {u.name}
                                </span>
                                {isSelf && (
                                  <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-1.5 py-0.2 rounded-md">
                                    คุณ
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono mt-0.5">
                                <span>@{u.username}</span>
                                {u.phone && (
                                  <span className="text-slate-400 font-sans">• {u.phone}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Role */}
                        <td className="py-3 px-3">
                          <span className={`inline-block px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${rMeta.badgeClass}`}>
                            {u.roleLabel || rMeta.label}
                          </span>
                        </td>

                        {/* Department */}
                        <td className="py-3 px-3 hidden md:table-cell text-slate-600 max-w-[200px]">
                          <p className="truncate font-medium">{u.department}</p>
                          <p className="text-[10px] text-slate-400 truncate">{u.hospital}</p>
                        </td>

                        {/* Password indicator */}
                        <td className="py-3 px-3 hidden sm:table-cell">
                          <div className="flex items-center gap-1 font-mono text-[11px] text-slate-500">
                            <Lock className="h-3 w-3 text-slate-400" />
                            <span>•••••••</span>
                            <span className="text-[10px] text-slate-400">({u.password ? u.password.length : 0} ตัวอักษร)</span>
                          </div>
                        </td>

                        {/* Action buttons */}
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Reset Password */}
                            <button
                              type="button"
                              onClick={() => {
                                setResetPasswordUser(u);
                                setNewPasswordValue('');
                              }}
                              className="p-1.5 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 transition-colors"
                              title={`รีเซ็ตรหัสผ่านสำหรับ ${u.name}`}
                            >
                              <KeyRound className="h-3.5 w-3.5" />
                            </button>

                            {/* Edit */}
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(u)}
                              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors"
                              title="แก้ไขข้อมูลเจ้าหน้าที่"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>

                            {/* Delete */}
                            <button
                              type="button"
                              onClick={() => setUserToDelete(u)}
                              disabled={isSelf}
                              className={`p-1.5 rounded-lg border transition-colors ${
                                isSelf
                                  ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed opacity-50'
                                  : 'border-red-200 bg-red-50 hover:bg-red-100 text-red-700'
                              }`}
                              title={isSelf ? 'ไม่สามารถลบบัญชีตนเองได้' : 'ลบบัญชีผู้ใช้นี้'}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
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

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <div>
            จำนวนผู้ใช้งานในระบบ: <strong className="text-slate-800">{users.length}</strong> บัญชี
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-semibold transition-colors"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>

      {/* SUB-MODAL 1: ADD / EDIT USER */}
      {(isAddUserOpen || editingUser) && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-indigo-400" />
                <h3 className="font-bold text-sm sm:text-base">
                  {editingUser ? `แก้ไขข้อมูลผู้ใช้: ${editingUser.name}` : 'เพิ่มผู้ใช้งานใหม่ (Add New User)'}
                </h3>
              </div>
              <button
                onClick={() => {
                  setIsAddUserOpen(false);
                  setEditingUser(null);
                }}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Username */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ชื่อผู้ใช้งาน (Username) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    placeholder="เช่น nurse2, doc.somchai"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                    required
                  />
                </div>

                {/* Password (Only required when adding new) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {editingUser ? 'รหัสผ่าน (เว้นว่างหากไม่เปลี่ยน)' : 'รหัสผ่านเริ่มต้น (Password) *'}
                  </label>
                  <input
                    type="text"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder={editingUser ? 'คงรหัสเดิมไว้' : 'อย่างน้อย 4 ตัวอักษร'}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                    required={!editingUser}
                  />
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ชื่อ-นามสกุล พร้อมคำนำหน้า <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="เช่น พว. วิภาดา รักชาติ"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              {/* Role and Role Label */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    สิทธิ์การใช้งาน (Role) <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => {
                      const newRole = e.target.value as UserRole;
                      setFormData({
                        ...formData,
                        role: newRole,
                        roleLabel: roleConfig[newRole].label,
                        department: roleConfig[newRole].defaultDept,
                      });
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="nurse">พยาบาล / Care Manager</option>
                    <option value="doctor">แพทย์เวชาติครอบครัว</option>
                    <option value="admin">ผู้ดูแลระบบ (Admin)</option>
                    <option value="vhv">อสม. ชุมชน</option>
                    <option value="pt">นักกายภาพบำบัด</option>
                    <option value="director">ผู้อำนวยการ รพ.</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ชื่อตำแหน่งที่แสดง (Role Label)
                  </label>
                  <input
                    type="text"
                    value={formData.roleLabel}
                    onChange={(e) => setFormData({ ...formData, roleLabel: e.target.value })}
                    placeholder="เช่น พว. เวชปฏิบัติครอบครัว"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Department */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  หน่วยงาน / กลุ่มงาน / สังกัด
                </label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  placeholder="เช่น กลุ่มงานบริการด้านปฐมภูมิและองค์รวม"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {/* Phone & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    เบอร์โทรศัพท์
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="เช่น 081-234-5678"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    อีเมล (Email)
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="เช่น staff.pnk@moph.mail.go.th"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Color Avatar picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  สีประจำตัว (Avatar Theme)
                </label>
                <div className="flex items-center gap-2">
                  {avatarColors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData({ ...formData, avatarColor: color })}
                      className={`w-7 h-7 rounded-lg ${color} transition-transform ${
                        formData.avatarColor === color ? 'ring-2 ring-offset-2 ring-slate-800 scale-110' : 'opacity-70 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddUserOpen(false);
                    setEditingUser(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs"
                >
                  {editingUser ? 'บันทึกการแก้ไข' : 'ยืนยันเพิ่มผู้ใช้'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SUB-MODAL 2: RESET PASSWORD */}
      {resetPasswordUser && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-amber-400" />
                <h3 className="font-bold text-sm sm:text-base">
                  รีเซ็ตรหัสผ่าน (Reset Password)
                </h3>
              </div>
              <button
                onClick={() => setResetPasswordUser(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleResetPasswordSubmit} className="p-6 space-y-4">
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
                <div className={`w-10 h-10 rounded-lg ${resetPasswordUser.avatarColor || 'bg-indigo-600'} text-white flex items-center justify-center font-bold text-sm shrink-0`}>
                  {resetPasswordUser.name.slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-xs text-amber-950 truncate">
                    {resetPasswordUser.name}
                  </p>
                  <p className="text-[11px] text-amber-800 font-mono">
                    Username: @{resetPasswordUser.username}
                  </p>
                  <p className="text-[10px] text-amber-700">
                    {resetPasswordUser.roleLabel}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  กำหนดรหัสผ่านใหม่ (New Password) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showResetPasswordText ? 'text' : 'password'}
                    value={newPasswordValue}
                    onChange={(e) => setNewPasswordValue(e.target.value)}
                    placeholder="อย่างน้อย 4 ตัวอักษร เช่น nurse2026"
                    className="w-full rounded-xl border border-slate-300 bg-white pl-3.5 pr-10 py-2.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                    required
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPasswordText(!showResetPasswordText)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showResetPasswordText ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  เมื่อบันทึกแล้ว เจ้าหน้าที่จะสามารถใช้รหัสผ่านใหม่นี้เข้าสู่ระบบได้ทันที
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setResetPasswordUser(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>บันทึกรหัสผ่านใหม่</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SUB-MODAL 3: DELETE CONFIRMATION */}
      {userToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-sm rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150 p-6 text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
              <Trash2 className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">
                ยืนยันการลบบัญชีผู้ใช้งาน
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                คุณต้องการลบบัญชีของ <strong>"{userToDelete.name}"</strong> (@{userToDelete.username}) ใช่หรือไม่? บัญชีนี้จะไม่สามารถเข้าสู่ระบบได้อีก
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex-1"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleDeleteUserConfirm}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex-1"
              >
                ยืนยันการลบ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
