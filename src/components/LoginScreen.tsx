import React, { useState, useEffect } from 'react';
import { 
  Lock, 
  User as UserIcon, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  PhoneCall, 
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import { HospitalLogo } from './HospitalLogo';
import { User } from '../types';
import { getStoredUsers, saveStoredUsers, setStoredCurrentUser } from '../data/mockUsers';
import { subscribeToStaffUsers, saveUserToFirestore } from '../services/firebaseService';

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const unsub = subscribeToStaffUsers((liveUsers) => {
      if (liveUsers && liveUsers.length > 0) {
        saveStoredUsers(liveUsers);
      }
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username.trim()) {
      setErrorMsg('กรุณาระบุชื่อผู้ใช้งาน (Username)');
      return;
    }
    if (!password) {
      setErrorMsg('กรุณาระบุรหัสผ่าน (Password)');
      return;
    }

    setIsLoading(true);

    setTimeout(async () => {
      const users = getStoredUsers();
      const user = users.find(
        (u) => u.username.toLowerCase() === username.trim().toLowerCase()
      );

      if (!user) {
        setIsLoading(false);
        setErrorMsg('ไม่พบบัญชีผู้ใช้นี้ในระบบโรงพยาบาลโพนนาแก้ว');
        return;
      }

      if (user.password && user.password !== password) {
        setIsLoading(false);
        setErrorMsg('รหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
        return;
      }

      const updatedUser: User = {
        ...user,
        lastLogin: new Date().toISOString(),
      };

      try {
        await saveUserToFirestore(updatedUser);
      } catch (e) {
        // silent fail
      }

      if (rememberMe) {
        setStoredCurrentUser(updatedUser);
      } else {
        sessionStorage.setItem('pnk_current_user_temp', JSON.stringify(updatedUser));
      }

      setIsLoading(false);
      onLoginSuccess(updatedUser);
    }, 250);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans selection:bg-indigo-500 selection:text-white">
      {/* Background Decorative Gradients */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-1/3 -right-40 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-slate-700/20 rounded-full blur-3xl pointer-events-none"></div>

      {/* Top Banner */}
      <div className="relative z-10 w-full border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md px-4 sm:px-8 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-slate-300 font-medium">ระบบสารสนเทศบริการปฐมภูมิและเวชปฏิบัติครอบครัว (Primary Care HIS)</span>
          </div>
          <div className="flex items-center gap-4 hidden sm:flex">
            <span className="flex items-center gap-1.5 text-slate-400">
              <PhoneCall className="h-3.5 w-3.5 text-indigo-400" />
              ติดต่อ กลุ่มงานบริการด้านปฐมภูมิและองค์รวม รพ.โพนนาแก้ว: 042-707-003 ต่อ 145 , 146
            </span>
          </div>
        </div>
      </div>

      {/* Center Login Box */}
      <div className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 my-auto">
        <div className="w-full max-w-md">
          {/* Main Card */}
          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-xl overflow-hidden">
            {/* Header with Hospital Seal */}
            <div className="p-6 sm:p-8 text-center border-b border-slate-800/80 bg-slate-900/50 relative">
              <div className="inline-flex p-2.5 bg-slate-800/90 rounded-2xl border border-slate-700/80 shadow-lg mb-3">
                <HospitalLogo className="w-14 h-14" />
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                โรงพยาบาลโพนนาแก้ว จ.สกลนคร
              </h1>
              <p className="text-xs sm:text-sm text-indigo-300 font-medium mt-1">
                ระบบติดตามเยี่ยมบ้านผู้ป่วยปฐมภูมิและองค์รวม (Home Visit Tracking)
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                กลุ่มงานบริการด้านปฐมภูมิและองค์รวม • กระทรวงสาธารณสุข
              </p>
            </div>

            {/* Form Section */}
            <div className="p-6 sm:p-8 space-y-5">
              {errorMsg && (
                <div className="rounded-xl bg-red-950/50 border border-red-800/80 p-3 flex items-start gap-2.5 text-red-200 text-xs animate-shake">
                  <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                {/* Username */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    ชื่อผู้ใช้งาน (Username)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <UserIcon className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder="ป้อนชื่อผู้ใช้งาน (Username)"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                      required
                      autoFocus
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      รหัสผ่าน (Password)
                    </label>
                    <span className="text-[11px] text-slate-400">
                      ระบบความปลอดภัย MOPH
                    </span>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="h-4 w-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder="ป้อนรหัสผ่าน (Password)"
                      className="w-full pl-10 pr-10 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember & Privacy */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-slate-900"
                    />
                    <span className="text-xs text-slate-300">จดจำการเข้าสู่ระบบในอุปกรณ์นี้</span>
                  </label>
                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    <span>SSL Encrypted</span>
                  </div>
                </div>

                {/* Quick Staff Login Options */}
                <div className="pt-2 border-t border-slate-800">
                  <p className="text-[11px] font-semibold text-slate-400 mb-2">
                    เลือกเข้าสู่ระบบด่วน (สำหรับบุคลากรประจำทีม):
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setUsername('admin');
                        setPassword('password123');
                      }}
                      className="text-left p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 text-xs transition-colors flex items-center gap-2"
                    >
                      <div className="w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                        ผอ
                      </div>
                      <div className="truncate">
                        <div className="text-white font-medium truncate text-[11px]">นพ.อนันต์ (Admin)</div>
                        <div className="text-[10px] text-slate-400">username: admin</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setUsername('nurse_somjai');
                        setPassword('123456');
                      }}
                      className="text-left p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 text-xs transition-colors flex items-center gap-2"
                    >
                      <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                        สม
                      </div>
                      <div className="truncate">
                        <div className="text-white font-medium truncate text-[11px]">พว.สมใจ (พยาบาล)</div>
                        <div className="text-[10px] text-slate-400">username: nurse_somjai</div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>กำลังตรวจสอบข้อมูล...</span>
                    </div>
                  ) : (
                    <>
                      <span>เข้าสู่ระบบ (Sign In)</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Card Footer */}
            <div className="px-6 py-3 bg-slate-950/60 border-t border-slate-800/80 text-center text-[11px] text-slate-500">
              สำหรับบุคลากรทางการแพทย์และสาธารณสุข CUP โพนนาแก้ว เท่านั้น
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <footer className="relative z-10 w-full py-3 px-4 text-center text-xs text-slate-500 border-t border-slate-900 bg-slate-950/80">
        <p>© 2026 โรงพยาบาลโพนนาแก้ว สำนักงานสาธารณสุขจังหวัดสกลนคร • เขตสุขภาพที่ 8</p>
      </footer>
    </div>
  );
};
