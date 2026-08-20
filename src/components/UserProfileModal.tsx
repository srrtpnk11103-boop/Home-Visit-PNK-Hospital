import React, { useState } from 'react';
import { 
  User as UserIcon, 
  X, 
  KeyRound, 
  LogOut, 
  ShieldCheck, 
  Check, 
  AlertCircle,
  Building,
  Phone,
  Mail,
  UserCheck,
  Users,
  Shield
} from 'lucide-react';
import { User } from '../types';
import { getStoredUsers, saveStoredUsers, setStoredCurrentUser } from '../data/mockUsers';
import { saveUserToFirestore } from '../services/firebaseService';
import { HospitalLogo } from './HospitalLogo';

interface UserProfileModalProps {
  currentUser: User;
  onClose: () => void;
  onLogout: () => void;
  onUserUpdated: (user: User) => void;
  onOpenUserManagement?: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  currentUser,
  onClose,
  onLogout,
  onUserUpdated,
  onOpenUserManagement,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const isAdmin = currentUser.role === 'admin';

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (currentUser.password && oldPassword !== currentUser.password) {
      setErrorMsg('รหัสผ่านเดิมไม่ถูกต้อง');
      return;
    }

    if (newPassword.length < 4) {
      setErrorMsg('รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 4 ตัวอักษร');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('รหัสผ่านใหม่ไม่ตรงกัน');
      return;
    }

    const allUsers = getStoredUsers();
    const updatedUsers = allUsers.map((u) => {
      if (u.id === currentUser.id) {
        return {
          ...u,
          password: newPassword,
        };
      }
      return u;
    });

    const updatedCurrent = {
      ...currentUser,
      password: newPassword,
    };

    saveStoredUsers(updatedUsers);
    setStoredCurrentUser(updatedCurrent);
    onUserUpdated(updatedCurrent);

    try {
      await saveUserToFirestore(updatedCurrent);
    } catch (err) {
      console.warn('Could not sync password to Firestore:', err);
    }

    setSuccessMsg('เปลี่ยนรหัสผ่านสำเร็จเรียบร้อย');
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <HospitalLogo className="h-9 w-9 bg-white rounded-full p-0.5" />
            <div>
              <h2 className="text-base font-bold text-white font-sans">
                ข้อมูลบัญชีผู้ใช้งาน
              </h2>
              <p className="text-xs text-slate-400">
                รพ.โพนนาแก้ว จ.สกลนคร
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

        {/* Tab navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-2">
          <button
            onClick={() => {
              setActiveTab('profile');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-colors ${
              activeTab === 'profile'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            ข้อมูลเจ้าหน้าที่
          </button>
          <button
            onClick={() => {
              setActiveTab('password');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-colors ${
              activeTab === 'password'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            เปลี่ยนรหัสผ่าน
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === 'profile' ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3.5 p-3 rounded-xl bg-indigo-50/50 border border-indigo-100">
                <div className={`w-12 h-12 rounded-xl ${currentUser.avatarColor || 'bg-indigo-600'} text-white flex items-center justify-center font-bold text-lg shadow-xs`}>
                  {currentUser.name.slice(0, 2)}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-slate-900 truncate">
                    {currentUser.name}
                  </h3>
                  <p className="text-xs font-semibold text-indigo-700">
                    {currentUser.roleLabel}
                  </p>
                  <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                    Username: @{currentUser.username}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex items-start gap-2">
                  <Building className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-800">หน่วยงาน / สังกัด:</span>
                    <p className="text-slate-600">{currentUser.department}</p>
                    <p className="text-slate-500 text-[11px]">{currentUser.hospital}</p>
                  </div>
                </div>

                {currentUser.phone && (
                  <div className="flex items-center gap-2 pt-1 border-t border-slate-200">
                    <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                    <span><strong>เบอร์โทรศัพท์:</strong> {currentUser.phone}</span>
                  </div>
                )}

                {currentUser.email && (
                  <div className="flex items-center gap-2 pt-1 border-t border-slate-200">
                    <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                    <span><strong>อีเมล:</strong> {currentUser.email}</span>
                  </div>
                )}
              </div>

              {/* Admin Special Management Shortcut */}
              {isAdmin && onOpenUserManagement && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenUserManagement();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold transition-colors"
                >
                  <Users className="h-4 w-4 text-indigo-600" />
                  <span>จัดการบัญชีและรหัสผ่านผู้ใช้งาน (Admin Panel)</span>
                </button>
              )}

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span>ออกจากระบบ (Sign Out)</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleChangePassword} className="space-y-3.5">
              {errorMsg && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-2.5 flex items-center gap-2 text-xs text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 flex items-center gap-2 text-xs text-emerald-800">
                  <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{successMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  รหัสผ่านเดิม
                </label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="ป้อนรหัสผ่านเดิม"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  รหัสผ่านใหม่
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="อย่างน้อย 4 ตัวอักษร"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ยืนยันรหัสผ่านใหม่
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="ป้อนรหัสผ่านใหม่อีกครั้ง"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shadow-xs"
                >
                  <KeyRound className="h-4 w-4" />
                  <span>บันทึกรหัสผ่านใหม่</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
