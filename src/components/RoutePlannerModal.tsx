import React, { useState } from 'react';
import { 
  X, 
  Route, 
  MapPin, 
  Navigation, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  ExternalLink,
  ChevronUp,
  ChevronDown,
  Plus,
  Trash2
} from 'lucide-react';
import { Patient } from '../types';
import { districtInfo } from '../data/mockPatients';

interface RoutePlannerModalProps {
  patients: Patient[];
  onClose: () => void;
  onSelectPatient: (patient: Patient) => void;
}

// Distance calculation using Haversine formula (km)
function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export const RoutePlannerModal: React.FC<RoutePlannerModalProps> = ({
  patients,
  onClose,
  onSelectPatient,
}) => {
  // Start with red/yellow patients default queued for today
  const [queuedPatients, setQueuedPatients] = useState<Patient[]>(() => {
    return patients
      .filter((p) => p.triage === 'red' || p.triage === 'yellow')
      .slice(0, 5);
  });

  const [completedVisits, setCompletedVisits] = useState<Record<string, boolean>>({});

  // Hospital starting position
  const hospitalPos = {
    name: districtInfo.hospitalName,
    lat: districtInfo.hospitalLat,
    lng: districtInfo.hospitalLng,
  };

  // Move up/down in queue
  const moveItem = (index: number, direction: 'up' | 'down') => {
    const newQueue = [...queuedPatients];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < newQueue.length) {
      const temp = newQueue[index];
      newQueue[index] = newQueue[targetIndex];
      newQueue[targetIndex] = temp;
      setQueuedPatients(newQueue);
    }
  };

  // Remove from queue
  const removePatient = (id: string) => {
    setQueuedPatients(queuedPatients.filter((p) => p.id !== id));
  };

  // Add remaining patient
  const addPatient = (patient: Patient) => {
    if (!queuedPatients.find((p) => p.id === patient.id)) {
      setQueuedPatients([...queuedPatients, patient]);
    }
  };

  // Optimize route using Nearest Neighbor heuristic
  const handleOptimizeRoute = () => {
    if (queuedPatients.length <= 1) return;

    let unvisited = [...queuedPatients];
    let currentLat = hospitalPos.lat;
    let currentLng = hospitalPos.lng;
    const optimized: Patient[] = [];

    while (unvisited.length > 0) {
      let nearestIdx = 0;
      let minDistance = Infinity;

      for (let i = 0; i < unvisited.length; i++) {
        const d = getDistanceKm(currentLat, currentLng, unvisited[i].lat, unvisited[i].lng);
        if (d < minDistance) {
          minDistance = d;
          nearestIdx = i;
        }
      }

      const nextPatient = unvisited[nearestIdx];
      optimized.push(nextPatient);
      currentLat = nextPatient.lat;
      currentLng = nextPatient.lng;
      unvisited.splice(nearestIdx, 1);
    }

    setQueuedPatients(optimized);
  };

  // Calculate cumulative distance & estimated time (assuming avg speed 40 km/h on rural roads + 30 mins visit time per house)
  let totalDistance = 0;
  let prevLat = hospitalPos.lat;
  let prevLng = hospitalPos.lng;

  const itinerary = queuedPatients.map((p, idx) => {
    const dist = getDistanceKm(prevLat, prevLng, p.lat, p.lng);
    totalDistance += dist;
    prevLat = p.lat;
    prevLng = p.lng;

    return {
      order: idx + 1,
      patient: p,
      distFromPrevKm: dist,
      estTravelMin: Math.round((dist / 35) * 60) || 5, // ~35 km/h on community roads
    };
  });

  // Return to hospital distance
  const returnDist = queuedPatients.length > 0
    ? getDistanceKm(prevLat, prevLng, hospitalPos.lat, hospitalPos.lng)
    : 0;
  const grandTotalDistance = totalDistance + returnDist;
  const totalTravelTimeMin = Math.round((grandTotalDistance / 35) * 60);
  const totalVisitTimeMin = queuedPatients.length * 30; // 30 min per patient

  // Generate Google Maps Multi-stop URL
  const googleMapsUrl = (() => {
    if (queuedPatients.length === 0) return '#';
    const origin = `${hospitalPos.lat},${hospitalPos.lng}`;
    const destination = `${hospitalPos.lat},${hospitalPos.lng}`;
    const waypoints = queuedPatients.map((p) => `${p.lat},${p.lng}`).join('|');
    return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&waypoints=${encodeURIComponent(
      waypoints
    )}`;
  })();

  const unqueuedPatients = patients.filter((p) => !queuedPatients.find((q) => q.id === p.id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-400">
              <Route className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-sans">
                ระบบจัดเส้นทางเยี่ยมบ้านอัจฉริยะ (Smart Route Planner)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                จุดเริ่มต้น: <strong className="text-slate-200">{hospitalPos.name}</strong> • วางแผนและคำนวณระยะทางที่สั้นที่สุด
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

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Trip Summary Dashboard Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-500 block">จำนวนเคสในคิววันนี้</span>
              <span className="text-2xl font-bold text-indigo-600 font-sans">
                {queuedPatients.length} <span className="text-xs font-normal text-slate-500">ราย</span>
              </span>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-500 block">ระยะทางรวมทั้งสิ้น (ไป-กลับ)</span>
              <span className="text-2xl font-bold text-slate-900 font-sans">
                {grandTotalDistance.toFixed(1)} <span className="text-xs font-normal text-slate-500">กม.</span>
              </span>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-500 block">เวลาเดินทางโดยประมาณ</span>
              <span className="text-2xl font-bold text-slate-900 font-sans">
                ~{totalTravelTimeMin} <span className="text-xs font-normal text-slate-500">นาที</span>
              </span>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-500 block">เวลาปฏิบัติการรวม</span>
              <span className="text-2xl font-bold text-slate-900 font-sans">
                ~{Math.round((totalTravelTimeMin + totalVisitTimeMin) / 60)}{' '}
                <span className="text-xs font-normal text-slate-500">ชม.</span>
              </span>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleOptimizeRoute}
                className="flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-all active:scale-95"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>คำนวณลำดับเส้นทางสั้นที่สุด (Optimize Route)</span>
              </button>
            </div>

            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-all active:scale-95"
            >
              <Navigation className="h-3.5 w-3.5" />
              <span>เปิดนำทาง Multi-Stop ใน Google Maps</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {/* Step-by-Step Waypoint Itinerary */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-900 font-['Prompt'] flex items-center justify-between">
              <span>ลำดับการแวะเยี่ยมบ้านตามเส้นทาง (Visiting Sequence)</span>
              <span className="text-[11px] font-normal text-slate-500">
                สามารถกดลูกศรเพื่อสลับคิว หรือติ๊กเมื่อเยี่ยมสำเร็จ
              </span>
            </h3>

            {/* Start point: Hospital */}
            <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-100/70 p-3 text-xs">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-white font-bold text-xs shrink-0">
                🏥
              </div>
              <div className="flex-1">
                <span className="font-bold text-slate-900">จุดเริ่มต้น: {hospitalPos.name}</span>
                <span className="text-[11px] text-slate-500 block">ออกเดินทางจากศูนย์สุขภาพชุมชนและปฐมภูมิ</span>
              </div>
              <span className="text-[11px] font-semibold text-slate-500">0.0 กม.</span>
            </div>

            {/* Patient Waypoints */}
            <div className="space-y-2.5">
              {itinerary.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400 border border-dashed rounded-xl">
                  ยังไม่มีผู้ป่วยในคิวเยี่ยมวันนี้ กรุณาเพิ่มผู้ป่วยจากรายการด้านล่าง
                </div>
              ) : (
                itinerary.map((item, index) => {
                  const p = item.patient;
                  const isRed = p.triage === 'red';
                  const isYellow = p.triage === 'yellow';
                  const isDone = !!completedVisits[p.id];

                  return (
                    <div
                      key={p.id}
                      className={`flex flex-wrap sm:flex-nowrap items-center gap-3 rounded-xl border p-3 transition-all ${
                        isDone
                          ? 'border-emerald-200 bg-emerald-50/50 opacity-75'
                          : 'border-slate-200 bg-white hover:border-slate-300 shadow-xs'
                      }`}
                    >
                      {/* Order indicator */}
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                            isDone ? 'bg-emerald-600 text-white' : 'bg-teal-700 text-white'
                          }`}
                        >
                          {item.order}
                        </span>

                        <input
                          type="checkbox"
                          checked={isDone}
                          onChange={(e) =>
                            setCompletedVisits({
                              ...completedVisits,
                              [p.id]: e.target.checked,
                            })
                          }
                          className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                          title="ทำเครื่องหมายว่าเยี่ยมสำเร็จแล้ว"
                        />
                      </div>

                      {/* Patient info */}
                      <div className="flex-1 min-w-[200px]">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            onClick={() => onSelectPatient(p)}
                            className="font-bold text-slate-900 hover:text-emerald-700 text-xs text-left"
                          >
                            {p.name}
                          </button>
                          <span
                            className={`rounded-full px-2 py-0.2 text-[10px] font-bold ${
                              isRed
                                ? 'bg-red-100 text-red-800'
                                : isYellow
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {isRed ? '🔴 ติดเตียง' : isYellow ? '🟡 ติดบ้าน' : '🟢 ติดสังคม'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          {p.village} ต.{p.subdistrict} ({p.diseases.slice(0, 2).join(', ')})
                        </p>
                      </div>

                      {/* Distance & Travel time */}
                      <div className="text-right text-[11px] text-slate-600 shrink-0">
                        <span className="font-bold text-slate-800">+{item.distFromPrevKm.toFixed(1)} กม.</span>
                        <span className="text-slate-400 block">~{item.estTravelMin} นาที</span>
                      </div>

                      {/* Action buttons & reordering */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => moveItem(index, 'up')}
                          disabled={index === 0}
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                          title="เลื่อนขึ้น"
                        >
                          <ChevronUp className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => moveItem(index, 'down')}
                          disabled={index === itinerary.length - 1}
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                          title="เลื่อนลง"
                        >
                          <ChevronDown className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => removePatient(p.id)}
                          className="p-1 text-slate-400 hover:text-rose-600"
                          title="ลบออกจากคิว"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1 text-teal-700 hover:text-teal-900 bg-teal-50 rounded"
                          title="นำทางเดี่ยวจุดนี้"
                        >
                          <Navigation className="h-4 w-4" />
                        </a>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* End point: Return to hospital */}
            {queuedPatients.length > 0 && (
              <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-100/70 p-3 text-xs">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-white font-bold text-xs shrink-0">
                  🏁
                </div>
                <div className="flex-1">
                  <span className="font-bold text-slate-900">จุดสิ้นสุด: เดินทางกลับ {hospitalPos.name}</span>
                  <span className="text-[11px] text-slate-500 block">สรุปเวชระเบียนและจัดเก็บอุปกรณ์</span>
                </div>
                <span className="text-[11px] font-semibold text-slate-500">+{returnDist.toFixed(1)} กม.</span>
              </div>
            )}
          </div>

          {/* Add Remaining Patients to Queue */}
          {unqueuedPatients.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <h4 className="text-xs font-bold text-slate-800">
                เพิ่มผู้ป่วยรายอื่นในพื้นที่เข้าคิววันนี้ ({unqueuedPatients.length} รายที่ยังไม่ได้เลือก)
              </h4>
              <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-1">
                {unqueuedPatients.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => addPatient(p)}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1 text-xs text-slate-700 shadow-2xs transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5 text-emerald-600" />
                    <span>{p.name}</span>
                    <span className="text-[10px] text-slate-400">({p.subdistrict})</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
