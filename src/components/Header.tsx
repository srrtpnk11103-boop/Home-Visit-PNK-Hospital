import React from 'react';
import { 
  MapPin, 
  Plus, 
  Route, 
  FileSpreadsheet, 
  Sparkles,
  PhoneCall,
  Activity,
  Trash2,
  LogOut,
  User as UserIcon,
  Users,
  ShieldAlert
} from 'lucide-react';
import { HospitalLogo } from './HospitalLogo';
import { User } from '../types';

interface HeaderProps {
  activeTab: 'map' | 'dashboard' | 'patients';
  onTabChange?: (tab: 'map' | 'dashboard' | 'patients') => void;
  setActiveTab?: (tab: 'map' | 'dashboard' | 'patients') => void;
  onOpenNewPatient: () => void;
  onOpenRoutePlanner: () => void;
  onOpenExport?: () => void;
  onOpenExportModal?: () => void;
  onOpenClearAllData?: () => void;
  currentUser?: User | null;
  onOpenProfile?: () => void;
  onOpenUserManagement?: () => void;
  onLogout?: () => void;
  alertCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  setActiveTab,
  onOpenNewPatient,
  onOpenRoutePlanner,
  onOpenExport,
  onOpenExportModal,
  onOpenClearAllData,
  currentUser,
  onOpenProfile,
  onOpenUserManagement,
  onLogout,
  alertCount = 0,
}) => {
  const changeTab = (tab: 'map' | 'dashboard' | 'patients') => {
    if (onTabChange) onTabChange(tab);
    if (setActiveTab) setActiveTab(tab);
  };

  const handleExport = () => {
    if (onOpenExport) onOpenExport();
    if (onOpenExportModal) onOpenExportModal();
  };

  const isAdmin = currentUser?.role === 'admin';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* Top emergency / Hospital info banner */}
      <div className="bg-slate-900 text-slate-300 px-4 sm:px-6 py-1.5 text-xs border-b border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium tracking-wide">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-slate-200">
              ระบบติดตามเยี่ยมบ้านผู้ป่วยกลุ่มงานบริการด้านปฐมภูมิและองค์รวม • โรงพยาบาลโพนนาแก้ว จ.สกลนคร
            </span>
          </div>
          <div className="flex items-center gap-4 text-slate-300">
            <div className="flex items-center gap-1.5">
              <PhoneCall className="h-3.5 w-3.5 text-indigo-400" />
              <span>สายด่วนฉุกเฉิน EMS 1669 / รพ.โพนนาแก้ว: 042-707-003 ต่อ 145 หรือ 146 </span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 rounded-md bg-slate-800 px-2.5 py-0.5 text-[11px] text-indigo-200 border border-slate-700">
              <Sparkles className="h-3 w-3 text-indigo-400" />
              <span>AI Clinical Assistant Ready</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6">
        {/* Official Hospital Seal Logo and Name */}
        <div className="flex items-center gap-3">
          <div className="relative group cursor-pointer" title="โรงพยาบาลโพนนาแก้ว กระทรวงสาธารณสุข">
            <HospitalLogo className="w-11 h-11 transition-transform group-hover:scale-105" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold leading-tight text-slate-900 font-sans">
                ระบบเยี่ยมบ้านผู้ป่วย (Home Visit Tracking)
              </h1>
              <span className="hidden sm:inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 border border-emerald-200">
                รพ.โพนนาแก้ว
              </span>
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <MapPin className="h-3 w-3 text-slate-400" />
              กลุ่มงานบริการด้านปฐมภูมิและองค์รวม (Primary Care Unit (PCU))
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium h-full">
          <button
            onClick={() => changeTab('dashboard')}
            className={`h-full flex items-center gap-2 border-b-2 font-semibold transition-colors ${
              activeTab === 'dashboard'
                ? 'text-indigo-600 border-indigo-600'
                : 'text-slate-500 border-transparent hover:text-indigo-600 hover:border-slate-300'
            }`}
          >
            <Activity className="h-4 w-4" />
            <span>Dashboard</span>
            {alertCount > 0 && (
              <span className="rounded-full bg-red-500 px-1.5 py-0.2 text-[10px] font-bold text-white">
                {alertCount}
              </span>
            )}
          </button>

          <button
            onClick={() => changeTab('map')}
            className={`h-full flex items-center gap-2 border-b-2 font-semibold transition-colors ${
              activeTab === 'map'
                ? 'text-indigo-600 border-indigo-600'
                : 'text-slate-500 border-transparent hover:text-indigo-600 hover:border-slate-300'
            }`}
          >
            <MapPin className="h-4 w-4" />
            <span>Map View</span>
          </button>
        </nav>

        {/* Action Controls & User Account */}
        <div className="flex items-center gap-2.5">
          {/* Admin User Management Button */}
          {isAdmin && onOpenUserManagement && (
            <button
              onClick={onOpenUserManagement}
              className="flex items-center gap-1.5 rounded-lg border border-indigo-300 bg-indigo-50/80 hover:bg-indigo-100 px-3 py-2 text-xs font-bold text-indigo-900 transition-colors shadow-2xs cursor-pointer"
              title="จัดการบัญชีผู้ใช้งานและรหัสผ่านเจ้าหน้าที่ (Admin Only)"
            >
              <Users className="h-4 w-4 text-indigo-600" />
              <span>จัดการผู้ใช้งาน</span>
            </button>
          )}

          {/* Route planner button */}
          <button
            onClick={onOpenRoutePlanner}
            className="hidden sm:flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-2xs"
            title="วางแผนเส้นทางเยี่ยมบ้านอัจฉริยะ"
          >
            <Route className="h-4 w-4 text-indigo-600" />
            <span>วางเส้นทาง</span>
          </button>

          {/* Export button */}
          <button
            onClick={handleExport}
            className="hidden md:flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-2xs"
            title="ส่งออก Google Sheets / AppSheet & HIS"
          >
            <FileSpreadsheet className="h-4 w-4 text-slate-600" />
            <span>ส่งออก</span>
          </button>

          {/* Clear all data button */}
          {onOpenClearAllData && (
            <button
              onClick={onOpenClearAllData}
              className="hidden lg:flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/50 hover:bg-red-100/80 px-2.5 py-2 text-xs font-semibold text-red-700 hover:text-red-800 transition-colors shadow-2xs"
              title="ลบข้อมูลทะเบียนผู้ป่วยออกทั้งหมด เพื่อเริ่มต้นบันทึกใหม่"
            >
              <Trash2 className="h-3.5 w-3.5 text-red-600" />
              <span>ล้างข้อมูล</span>
            </button>
          )}

          {/* Add patient button */}
          <button
            onClick={onOpenNewPatient}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 active:scale-95 transition-all"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>เพิ่มผู้ป่วย</span>
          </button>

          {/* User Account / Profile & Logout */}
          {currentUser && (
            <div className="flex items-center gap-1.5 pl-2.5 border-l border-slate-200">
              <button
                type="button"
                onClick={onOpenProfile}
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors text-left group"
                title="ดูข้อมูลเจ้าหน้าที่ / เปลี่ยนรหัสผ่าน"
              >
                <div className={`w-8 h-8 rounded-full ${currentUser.avatarColor || 'bg-indigo-600'} text-white flex items-center justify-center font-bold text-xs shadow-xs`}>
                  {currentUser.name.slice(0, 2)}
                </div>
                <div className="hidden xl:block text-left">
                  <p className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 truncate max-w-[130px]">
                    {currentUser.name}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate max-w-[130px]">
                    {currentUser.roleLabel}
                  </p>
                </div>
              </button>

              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="ออกจากระบบ (Sign Out)"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile sub-tabs */}
      <div className="flex md:hidden border-t border-slate-200 bg-slate-50 px-2 py-1.5 justify-around items-center">
        <button
          onClick={() => changeTab('dashboard')}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md ${
            activeTab === 'dashboard' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-600'
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
          <span>แดชบอร์ด</span>
          {alertCount > 0 && (
            <span className="ml-1 rounded-full bg-red-500 px-1 text-[10px] text-white">
              {alertCount}
            </span>
          )}
        </button>
        <button
          onClick={() => changeTab('map')}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md ${
            activeTab === 'map' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-600'
          }`}
        >
          <MapPin className="h-3.5 w-3.5" />
          <span>แผนที่ GPS</span>
        </button>
        {isAdmin && onOpenUserManagement && (
          <button
            onClick={onOpenUserManagement}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 rounded-md"
            title="จัดการผู้ใช้งาน"
          >
            <Users className="h-3.5 w-3.5" />
            <span>จัดการผู้ใช้</span>
          </button>
        )}
        {onOpenProfile && currentUser && (
          <button
            onClick={onOpenProfile}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-600 rounded-md hover:bg-slate-200"
          >
            <UserIcon className="h-3.5 w-3.5" />
            <span>บัญชี</span>
          </button>
        )}
        {onLogout && (
          <button
            onClick={onLogout}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-red-600 rounded-md hover:bg-red-50"
            title="ออกจากระบบ"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </header>
  );
};
