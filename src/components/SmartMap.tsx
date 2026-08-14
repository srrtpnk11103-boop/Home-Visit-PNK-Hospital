import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { 
  Navigation, 
  MapPin, 
  Layers, 
  Crosshair, 
  Eye, 
  PlusCircle, 
  Route, 
  AlertCircle,
  Clock,
  Sparkles,
  Search
} from 'lucide-react';
import { Patient, SubdistrictFilter, TriageFilter } from '../types';
import { districtInfo } from '../data/mockPatients';

interface SmartMapProps {
  patients: Patient[];
  onSelectPatient: (patient: Patient) => void;
  onLogVisit: (patient: Patient) => void;
  routePatientIds?: string[];
  onToggleRoutePatient?: (id: string) => void;
  focusedPatient?: Patient | null;
}

export const SmartMap: React.FC<SmartMapProps> = ({
  patients,
  onSelectPatient,
  onLogVisit,
  routePatientIds = [],
  onToggleRoutePatient,
  focusedPatient,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);

  const [subdistrictFilter, setSubdistrictFilter] = useState<SubdistrictFilter>('all');
  const [triageFilter, setTriageFilter] = useState<TriageFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [mapLayerType, setMapLayerType] = useState<'osm' | 'satellite'>('osm');

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [districtInfo.centerLat, districtInfo.centerLng],
      zoom: 12,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Default OpenStreetMap tile layer
    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors | รพ.โพนนาแก้ว',
    }).addTo(map);

    const markersGroup = L.layerGroup().addTo(map);
    markersLayerRef.current = markersGroup;
    mapInstanceRef.current = map;

    // Fix map sizing on render
    setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Handle Tile Layer switch (Standard vs Satellite)
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    // Remove existing tile layers
    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    if (mapLayerType === 'satellite') {
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 18,
        attribution: 'Tiles &copy; Esri &mdash; รพ.โพนนาแก้ว',
      }).addTo(map);
    } else {
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors | รพ.โพนนาแก้ว',
      }).addTo(map);
    }
  }, [mapLayerType]);

  // Center on focused patient if selected from dashboard or search
  useEffect(() => {
    if (focusedPatient && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([focusedPatient.lat, focusedPatient.lng], 16, {
        animate: true,
        duration: 1.2,
      });
    }
  }, [focusedPatient]);

  // Filter patients
  const filteredPatients = patients.filter((p) => {
    const matchSubdistrict = subdistrictFilter === 'all' || p.subdistrict === subdistrictFilter;
    const matchTriage = triageFilter === 'all' || p.triage === triageFilter;
    const matchSearch =
      searchQuery === '' ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.hn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.village.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.diseases.some((d) => d.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchSubdistrict && matchTriage && matchSearch;
  });

  // Render markers and route lines
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;
    const markersGroup = markersLayerRef.current;
    markersGroup.clearLayers();

    // Custom helper for HTML marker icon
    const createCustomIcon = (patient: Patient, routeIndex: number = -1) => {
      const isRed = patient.triage === 'red';
      const isYellow = patient.triage === 'yellow';
      const isGreen = patient.triage === 'green';

      const colorBg = isRed ? '#ef4444' : isYellow ? '#eab308' : '#10b981';
      const colorBorder = isRed ? '#991b1b' : isYellow ? '#854d0e' : '#065f46';
      const label = isRed ? 'แดง' : isYellow ? 'เหลือง' : 'เขียว';

      const isQueued = routeIndex >= 0;

      const html = `
        <div class="relative flex items-center justify-center cursor-pointer group">
          ${isRed ? `<div class="absolute -inset-2 rounded-full bg-red-400 opacity-60 animate-ping"></div>` : ''}
          ${isQueued ? `
            <div class="absolute -top-3 -right-2 bg-indigo-700 text-white rounded-full w-5 h-5 text-[11px] font-bold flex items-center justify-center border-2 border-white shadow-md z-20">
              ${routeIndex + 1}
            </div>
          ` : ''}
          <div style="background-color: ${colorBg}; border: 2.5px solid white;" 
               class="relative flex items-center justify-center w-8 h-8 rounded-full shadow-lg text-white font-bold text-xs transition-transform transform group-hover:scale-110">
            ${isRed ? '!' : isYellow ? '●' : '✓'}
          </div>
          <div class="absolute bottom-0 translate-y-full mt-1 bg-slate-900/90 text-white text-[10px] px-1.5 py-0.5 rounded shadow whitespace-nowrap font-medium pointer-events-none hidden group-hover:block z-30">
            ${patient.name.split(' ')[0]} (${patient.subdistrict})
          </div>
        </div>
      `;

      return L.divIcon({
        className: 'custom-marker-pin',
        html,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -18],
      });
    };

    filteredPatients.forEach((patient) => {
      const routeIndex = routePatientIds.indexOf(patient.id);
      const icon = createCustomIcon(patient, routeIndex);
      const marker = L.marker([patient.lat, patient.lng], { icon });

      // Custom popup HTML
      const popupHtml = `
        <div class="p-1 font-['Sarabun'] min-w-[240px]">
          <div class="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 mb-2">
            <span class="text-xs font-bold text-slate-800">${patient.name}</span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${
              patient.triage === 'red' ? 'bg-red-100 text-red-800 border border-red-200' :
              patient.triage === 'yellow' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
              'bg-emerald-100 text-emerald-800 border border-emerald-200'
            }">
              กลุ่มสี${patient.triage === 'red' ? 'แดง (ติดเตียง)' : patient.triage === 'yellow' ? 'เหลือง (ติดบ้าน)' : 'เขียว (ติดสังคม)'}
            </span>
          </div>
          <div class="space-y-1 text-xs text-slate-600 mb-3">
            <p><strong>HN:</strong> ${patient.hn} | อายุ ${patient.age} ปี</p>
            <p><strong>ที่อยู่:</strong> ${patient.village} ต.${patient.subdistrict}</p>
            <p><strong>โรค:</strong> ${patient.diseases.slice(0, 2).join(', ')}</p>
            <p><strong>ADL Score:</strong> <span class="font-semibold text-slate-800">${patient.adlScore}/20</span> (${patient.adlCategory})</p>
            ${patient.wounds.length > 0 ? `<p class="text-rose-600 font-semibold">⚠️ แผลกดทับ: ${patient.wounds[0].stage} (${patient.wounds[0].location})</p>` : ''}
            <p class="text-[11px] text-slate-400">เยี่ยมล่าสุด: ${patient.lastVisitedDate || '-'}</p>
          </div>
          <div class="grid grid-cols-2 gap-1.5 pt-1 border-t border-slate-100">
            <a href="https://www.google.com/maps/dir/?api=1&destination=${patient.lat},${patient.lng}" target="_blank" rel="noopener noreferrer" 
               class="flex items-center justify-center gap-1 bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-medium py-1.5 px-2 rounded-lg border border-slate-200 transition-colors">
              🧭 นำทาง GPS
            </a>
            <button id="btn-view-profile-${patient.id}" class="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold py-1.5 px-2 rounded-lg shadow-xs transition-colors">
              🔍 ดูเวชระเบียน
            </button>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, { maxWidth: 300 });

      marker.on('popupopen', () => {
        const btnView = document.getElementById(`btn-view-profile-${patient.id}`);
        if (btnView) {
          btnView.onclick = () => {
            onSelectPatient(patient);
          };
        }
      });

      markersGroup.addLayer(marker);
    });

    // Draw route polyline if routes are selected
    if (routeLayerRef.current) {
      mapInstanceRef.current.removeLayer(routeLayerRef.current);
      routeLayerRef.current = null;
    }

    if (routePatientIds.length > 1) {
      const routePoints: [number, number][] = [];
      routePatientIds.forEach((id) => {
        const p = patients.find((pt) => pt.id === id);
        if (p) {
          routePoints.push([p.lat, p.lng]);
        }
      });

      if (routePoints.length > 1) {
        const polyline = L.polyline(routePoints, {
          color: '#4f46e5',
          weight: 4,
          opacity: 0.85,
          dashArray: '8, 8',
          lineCap: 'round',
        }).addTo(mapInstanceRef.current);

        routeLayerRef.current = polyline;
      }
    }
  }, [filteredPatients, routePatientIds, onSelectPatient]);

  // Handle GPS Auto-Pin Location
  const handleGetLiveLocation = () => {
    if (!navigator.geolocation) {
      alert('อุปกรณ์ของคุณไม่รองรับระบบระบุตำแหน่ง GPS');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        setIsLocating(false);

        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo([latitude, longitude], 15);

          if (userMarkerRef.current) {
            mapInstanceRef.current.removeLayer(userMarkerRef.current);
          }

          const userIcon = L.divIcon({
            className: 'user-live-pin',
            html: `
              <div class="relative flex items-center justify-center">
                <div class="absolute -inset-3 rounded-full bg-blue-400 opacity-75 animate-ping"></div>
                <div class="w-6 h-6 rounded-full bg-blue-600 border-2 border-white shadow-xl flex items-center justify-center text-white">
                  <div class="w-2 h-2 rounded-full bg-white"></div>
                </div>
              </div>
            `,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });

          const marker = L.marker([latitude, longitude], { icon: userIcon })
            .addTo(mapInstanceRef.current)
            .bindPopup('<strong>พิกัดปัจจุบันของคุณ (ทีมเยี่ยมบ้าน รพ.โพนนาแก้ว)</strong>')
            .openPopup();

          userMarkerRef.current = marker;
        }
      },
      (err) => {
        setIsLocating(false);
        // If user denied or in container, center on Phon Na Kaeo Hospital
        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo([districtInfo.centerLat, districtInfo.centerLng], 13);
        }
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Quick count stats
  const redCount = patients.filter((p) => p.triage === 'red').length;
  const yellowCount = patients.filter((p) => p.triage === 'yellow').length;
  const greenCount = patients.filter((p) => p.triage === 'green').length;

  return (
    <div className="relative h-[calc(100vh-125px)] w-full overflow-hidden rounded-xl border border-slate-200 shadow-sm bg-slate-100 flex flex-col md:flex-row">
      {/* Sidebar Controls & Patient Quick List on Map */}
      <div className="w-full md:w-84 lg:w-96 bg-white border-r border-slate-200 flex flex-col z-20 shadow-md">
        {/* Search & Filter Header */}
        <div className="p-3 border-b border-slate-200 space-y-2.5 bg-slate-50/70">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="ค้นหาชื่อ, HN, หมู่บ้าน, โรค..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 text-xs text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            )}
          </div>

          {/* Triage Pills */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">ระดับ:</span>
            <div className="flex flex-1 gap-1">
              <button
                onClick={() => setTriageFilter('all')}
                className={`flex-1 rounded-md py-1 text-[11px] font-semibold transition-colors ${
                  triageFilter === 'all' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                ทั้งหมด ({patients.length})
              </button>
              <button
                onClick={() => setTriageFilter('red')}
                className={`flex-1 rounded-md py-1 text-[11px] font-semibold transition-colors ${
                  triageFilter === 'red' ? 'bg-red-600 text-white shadow-xs' : 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                }`}
              >
                🔴 แดง ({redCount})
              </button>
              <button
                onClick={() => setTriageFilter('yellow')}
                className={`flex-1 rounded-md py-1 text-[11px] font-semibold transition-colors ${
                  triageFilter === 'yellow' ? 'bg-amber-500 text-white shadow-xs' : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                }`}
              >
                🟡 เหลือง ({yellowCount})
              </button>
              <button
                onClick={() => setTriageFilter('green')}
                className={`flex-1 rounded-md py-1 text-[11px] font-semibold transition-colors ${
                  triageFilter === 'green' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                🟢 เขียว ({greenCount})
              </button>
            </div>
          </div>

          {/* Subdistrict Pills */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[11px] no-scrollbar">
            <span className="text-slate-500 font-medium shrink-0">ต.:</span>
            {(['all', 'นาแก้ว', 'โพนงาม', 'บ้านแป้น', 'นาตงวัฒนา', 'เชียงสือ'] as SubdistrictFilter[]).map((sd) => (
              <button
                key={sd}
                onClick={() => setSubdistrictFilter(sd)}
                className={`rounded-full px-2.5 py-0.5 whitespace-nowrap transition-colors ${
                  subdistrictFilter === sd
                    ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {sd === 'all' ? 'ทุกตำบล' : `ต.${sd}`}
              </button>
            ))}
          </div>
        </div>

        {/* Patients List Sidebar */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {filteredPatients.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              ไม่พบผู้ป่วยที่ตรงกับเงื่อนไขการค้นหา
            </div>
          ) : (
            filteredPatients.map((patient) => {
              const isQueued = routePatientIds.includes(patient.id);
              const isRed = patient.triage === 'red';
              const isYellow = patient.triage === 'yellow';

              return (
                <div
                  key={patient.id}
                  className="p-3 hover:bg-slate-50 transition-colors flex items-start justify-between gap-2 group cursor-pointer"
                  onClick={() => {
                    if (mapInstanceRef.current) {
                      mapInstanceRef.current.flyTo([patient.lat, patient.lng], 15);
                    }
                  }}
                >
                  <div className="flex items-start gap-2.5 flex-1 min-w-0">
                    <span
                      className={`mt-1 h-3 w-3 shrink-0 rounded-full ${
                        isRed ? 'bg-red-500 ring-4 ring-red-100' : isYellow ? 'bg-amber-500 ring-4 ring-amber-100' : 'bg-emerald-500'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-slate-800 truncate">{patient.name}</span>
                        <span className="text-[10px] text-slate-400">HN {patient.hn}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{patient.village} ต.{patient.subdistrict}</p>
                      <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded">
                          ADL: {patient.adlScore}/20
                        </span>
                        {patient.wounds.length > 0 && (
                          <span className="text-[10px] font-semibold bg-red-50 text-red-700 border border-red-200 px-1.5 py-0.2 rounded">
                            แผล {patient.wounds[0].stage}
                          </span>
                        )}
                        {patient.medicalDevices.length > 0 && (
                          <span className="text-[10px] text-slate-600 bg-slate-100 px-1 py-0.2 rounded truncate max-w-[120px]">
                            {patient.medicalDevices[0].split(' ')[0]}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPatient(patient);
                      }}
                      className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                      title="ดูเวชระเบียน"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    {onToggleRoutePatient && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleRoutePatient(patient.id);
                        }}
                        className={`text-[10px] px-2 py-0.5 rounded-md font-semibold transition-colors ${
                          isQueued
                            ? 'bg-indigo-600 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600'
                        }`}
                        title="เพิ่ม/ลบ จากคิวเส้นทางเยี่ยมบ้าน"
                      >
                        {isQueued ? '✓ ในคิว' : '+ คิว'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Route footer summary if active */}
        {routePatientIds.length > 0 && (
          <div className="p-2.5 bg-indigo-50 border-t border-indigo-100 flex items-center justify-between text-xs text-indigo-900 font-medium">
            <div className="flex items-center gap-1.5">
              <Route className="h-4 w-4 text-indigo-600" />
              <span>เลือกไว้ในคิว {routePatientIds.length} ราย</span>
            </div>
            <span className="text-[11px] bg-indigo-600 text-white font-bold px-2 py-0.5 rounded-md shadow-xs">
              พร้อมจัดเส้นทาง
            </span>
          </div>
        )}
      </div>

      {/* Main Leaflet Map View */}
      <div className="relative flex-1 h-full w-full">
        {/* Map Container */}
        <div ref={mapContainerRef} className="h-full w-full z-10" />

        {/* Floating Top Controls over Map */}
        <div className="absolute top-3 right-3 z-20 flex flex-col gap-2">
          {/* Layer switcher */}
          <div className="flex rounded-lg bg-white/95 backdrop-blur-md p-1 shadow-md border border-slate-200">
            <button
              onClick={() => setMapLayerType('osm')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                mapLayerType === 'osm' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              แผนที่ถนน
            </button>
            <button
              onClick={() => setMapLayerType('satellite')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                mapLayerType === 'satellite' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ดาวเทียม
            </button>
          </div>

          {/* Auto-Pin GPS Button */}
          <button
            onClick={handleGetLiveLocation}
            disabled={isLocating}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-white/95 backdrop-blur-md px-3 py-2 text-xs font-bold text-slate-800 shadow-md border border-slate-200 hover:bg-indigo-50 hover:text-indigo-700 transition-all active:scale-95"
            title="ระบุตำแหน่งพิกัด GPS อัตโนมัติขณะลงพื้นที่"
          >
            <Crosshair className={`h-4 w-4 text-indigo-600 ${isLocating ? 'animate-spin' : ''}`} />
            <span>{isLocating ? 'กำลังดึงพิกัด GPS...' : 'ปักหมุดตำแหน่งฉัน (GPS)'}</span>
          </button>
        </div>

        {/* Legend Box Bottom Left */}
        <div className="absolute bottom-4 left-4 z-20 rounded-xl bg-white/95 backdrop-blur-md p-3 shadow-lg border border-slate-200 text-xs space-y-1.5 max-w-xs pointer-events-auto">
          <div className="font-bold text-slate-800 flex items-center justify-between border-b border-slate-100 pb-1">
            <span>คำอธิบายสัญลักษณ์ (Triage)</span>
            <span className="text-[10px] text-slate-400">อ.โพนนาแก้ว</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full bg-red-500 ring-2 ring-red-200 animate-pulse" />
            <span className="text-slate-700"><strong>สีแดง:</strong> ติดเตียง / วิกฤต (ADL 0-4)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full bg-amber-500" />
            <span className="text-slate-700"><strong>สีเหลือง:</strong> ติดบ้าน (ADL 5-11)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full bg-emerald-500" />
            <span className="text-slate-700"><strong>สีเขียว:</strong> ติดสังคม / ฟื้นฟู (ADL 12-20)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
