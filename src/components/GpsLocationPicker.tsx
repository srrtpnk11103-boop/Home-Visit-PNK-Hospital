import React, { useState, useEffect, useRef } from 'react';
import { 
  MapPin, 
  Crosshair, 
  ExternalLink, 
  Link as LinkIcon, 
  Check, 
  Search,
  Sparkles,
  Layers,
  HelpCircle,
  RotateCcw
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { districtInfo } from '../data/mockPatients';

interface GpsLocationPickerProps {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
  subdistrict?: string;
  patientName?: string;
}

export const GpsLocationPicker: React.FC<GpsLocationPickerProps> = ({
  lat,
  lng,
  onChange,
  subdistrict,
  patientName = 'บ้านผู้ป่วย',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  const [mapLayer, setMapLayer] = useState<'osm' | 'satellite'>('osm');
  const [urlInput, setUrlInput] = useState('');
  const [parseStatus, setParseStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({
    type: null,
    message: '',
  });
  const [isLocating, setIsLocating] = useState(false);

  // Subdistrict presets
  const presets = [
    { name: 'รพ.โพนนาแก้ว', lat: 17.2882, lng: 104.3842 },
    { name: 'ต.นาแก้ว', lat: 17.2910, lng: 104.3850 },
    { name: 'ต.โพนงาม', lat: 17.3150, lng: 104.4250 },
    { name: 'ต.บ้านแป้น', lat: 17.2600, lng: 104.3350 },
    { name: 'ต.นาตงวัฒนา', lat: 17.2400, lng: 104.4100 },
    { name: 'ต.เชียงสือ', lat: 17.3300, lng: 104.3500 },
  ];

  // Helper to create custom house pin icon
  const createPinIcon = () => {
    return L.divIcon({
      className: 'custom-gps-pin',
      html: `
        <div style="position: relative; display: flex; align-items: center; justify-content: center; cursor: grab;">
          <div style="width: 38px; height: 38px; background-color: #4f46e5; border: 3px solid #ffffff; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.35);">
            <div style="transform: rotate(45deg); color: white; font-size: 16px; font-weight: bold;">🏠</div>
          </div>
          <div style="position: absolute; bottom: -8px; width: 12px; height: 4px; background: rgba(0,0,0,0.3); border-radius: 50%;"></div>
        </div>
      `,
      iconSize: [38, 38],
      iconAnchor: [19, 38],
    });
  };

  // Initialize mini Leaflet map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const initialLat = lat && !isNaN(lat) ? lat : districtInfo.centerLat;
      const initialLng = lng && !isNaN(lng) ? lng : districtInfo.centerLng;

      const map = L.map(mapContainerRef.current, {
        center: [initialLat, initialLng],
        zoom: 14,
        zoomControl: true,
      });

      // Default OpenStreetMap Layer
      const initialTile = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
      }).addTo(map);
      tileLayerRef.current = initialTile;

      // Add Draggable Marker
      const marker = L.marker([initialLat, initialLng], {
        draggable: true,
        icon: createPinIcon(),
      }).addTo(map);

      marker.bindPopup(`<b>${patientName}</b><br/>ละติจูด: ${initialLat.toFixed(5)}<br/>ลองจิจูด: ${initialLng.toFixed(5)}<br/><span style="font-size:10px; color:#4f46e5;">(ลากหมุดเพื่อปรับตำแหน่งได้)</span>`);

      // Drag event
      marker.on('dragend', () => {
        const position = marker.getLatLng();
        onChange(Number(position.lat.toFixed(6)), Number(position.lng.toFixed(6)));
      });

      // Map Click event: place marker
      map.on('click', (e: L.LeafletMouseEvent) => {
        const clickedLat = Number(e.latlng.lat.toFixed(6));
        const clickedLng = Number(e.latlng.lng.toFixed(6));
        marker.setLatLng([clickedLat, clickedLng]);
        onChange(clickedLat, clickedLng);
      });

      markerRef.current = marker;
      mapInstanceRef.current = map;

      // Invalidate size after layout mounts
      setTimeout(() => {
        map.invalidateSize();
      }, 250);
    }

    return () => {
      // Clean up map on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update map layer
  const handleLayerChange = (layer: 'osm' | 'satellite') => {
    setMapLayer(layer);
    if (!mapInstanceRef.current || !tileLayerRef.current) return;

    mapInstanceRef.current.removeLayer(tileLayerRef.current);

    if (layer === 'satellite') {
      tileLayerRef.current = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: '&copy; Esri & Earthstar Geographics',
          maxZoom: 19,
        }
      ).addTo(mapInstanceRef.current);
    } else {
      tileLayerRef.current = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
      }).addTo(mapInstanceRef.current);
    }
  };

  // Sync external lat/lng changes to marker & map
  useEffect(() => {
    if (mapInstanceRef.current && markerRef.current && lat && lng && !isNaN(lat) && !isNaN(lng)) {
      const currentPos = markerRef.current.getLatLng();
      if (Math.abs(currentPos.lat - lat) > 0.00001 || Math.abs(currentPos.lng - lng) > 0.00001) {
        markerRef.current.setLatLng([lat, lng]);
        mapInstanceRef.current.panTo([lat, lng]);
      }
    }
  }, [lat, lng]);

  // Smart Parser for Google Maps URL or pasted coordinates
  const parseGoogleMapsLinkOrCoords = (input: string) => {
    const trimmed = input.trim();
    if (!trimmed) {
      setParseStatus({ type: null, message: '' });
      return;
    }

    try {
      let extractedLat: number | null = null;
      let extractedLng: number | null = null;

      // Case 1: Plain coordinates like "17.2882, 104.3842" or "17.2882 104.3842"
      const plainCoordsRegex = /([-+]?[0-9]*\.?[0-9]+)[\s,]+([-+]?[0-9]*\.?[0-9]+)/;
      
      // Case 2: URL with @lat,lng e.g. https://www.google.com/maps/@17.2882,104.3842,15z
      const atUrlRegex = /@([-+]?[0-9]*\.?[0-9]+),([-+]?[0-9]*\.?[0-9]+)/;

      // Case 3: URL query e.g. ?q=17.2882,104.3842 or &ll=17.2882,104.3842 or loc:17.2882,104.3842
      const queryRegex = /(?:q=|ll=|loc:|place\/|destination=)([-+]?[0-9]*\.?[0-9]+)[,+%20\s]+([-+]?[0-9]*\.?[0-9]+)/;

      // Case 4: Google Maps Plus / search format
      const searchCoordsRegex = /!3d([-+]?[0-9]*\.?[0-9]+)!4d([-+]?[0-9]*\.?[0-9]+)/;

      if (searchCoordsRegex.test(trimmed)) {
        const match = trimmed.match(searchCoordsRegex);
        if (match) {
          extractedLat = parseFloat(match[1]);
          extractedLng = parseFloat(match[2]);
        }
      } else if (atUrlRegex.test(trimmed)) {
        const match = trimmed.match(atUrlRegex);
        if (match) {
          extractedLat = parseFloat(match[1]);
          extractedLng = parseFloat(match[2]);
        }
      } else if (queryRegex.test(trimmed)) {
        const match = trimmed.match(queryRegex);
        if (match) {
          extractedLat = parseFloat(match[1]);
          extractedLng = parseFloat(match[2]);
        }
      } else if (plainCoordsRegex.test(trimmed)) {
        const match = trimmed.match(plainCoordsRegex);
        if (match) {
          const val1 = parseFloat(match[1]);
          const val2 = parseFloat(match[2]);
          // Thailand latitude is typically 5-21 and longitude 97-106
          if (val1 >= 5 && val1 <= 21 && val2 >= 95 && val2 <= 106) {
            extractedLat = val1;
            extractedLng = val2;
          } else if (val2 >= 5 && val2 <= 21 && val1 >= 95 && val1 <= 106) {
            extractedLat = val2;
            extractedLng = val1;
          } else {
            extractedLat = val1;
            extractedLng = val2;
          }
        }
      }

      if (extractedLat !== null && extractedLng !== null && !isNaN(extractedLat) && !isNaN(extractedLng)) {
        const roundedLat = Number(extractedLat.toFixed(6));
        const roundedLng = Number(extractedLng.toFixed(6));
        
        onChange(roundedLat, roundedLng);
        
        if (mapInstanceRef.current && markerRef.current) {
          markerRef.current.setLatLng([roundedLat, roundedLng]);
          mapInstanceRef.current.setView([roundedLat, roundedLng], 16);
          markerRef.current.openPopup();
        }

        setParseStatus({
          type: 'success',
          message: `ถอดรหัสพิกัดสำเร็จ: ละติจูด ${roundedLat}, ลองจิจูด ${roundedLng}`,
        });
      } else {
        setParseStatus({
          type: 'error',
          message: 'ไม่พบรูปแบบพิกัด (โปรดวางลิงก์ Google Maps หรือตัวเลข ละติจูด, ลองจิจูด)',
        });
      }
    } catch (e) {
      setParseStatus({
        type: 'error',
        message: 'รูปแบบลิงก์ไม่ถูกต้อง โปรดลองอีกครั้ง',
      });
    }
  };

  // Device Geolocation
  const handleGetLiveLocation = () => {
    if (!navigator.geolocation) {
      alert('อุปกรณ์ของคุณไม่รองรับการดึงพิกัด GPS');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const liveLat = Number(pos.coords.latitude.toFixed(6));
        const liveLng = Number(pos.coords.longitude.toFixed(6));
        onChange(liveLat, liveLng);

        if (mapInstanceRef.current && markerRef.current) {
          markerRef.current.setLatLng([liveLat, liveLng]);
          mapInstanceRef.current.setView([liveLat, liveLng], 17);
        }

        setIsLocating(false);
        setParseStatus({
          type: 'success',
          message: `ดึงพิกัดสดจาก GPS สำเร็จ (ความแม่นยำ ~${Math.round(pos.coords.accuracy)} ม.)`,
        });
      },
      (err) => {
        setIsLocating(false);
        setParseStatus({
          type: 'error',
          message: 'ไม่สามารถเข้าถึง GPS ได้ (โปรดอนุญาตสิทธิ์ Location ในเบราว์เซอร์)',
        });
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  };

  // Set preset
  const handleSelectPreset = (pLat: number, pLng: number) => {
    onChange(pLat, pLng);
    if (mapInstanceRef.current && markerRef.current) {
      markerRef.current.setLatLng([pLat, pLng]);
      mapInstanceRef.current.setView([pLat, pLng], 15);
    }
    setParseStatus({
      type: 'success',
      message: `ย้ายตำแหน่งไปยังจุดอ้างอิง: ${pLat}, ${pLng}`,
    });
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      {/* Header of GPS Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-100 text-indigo-700">
            <MapPin className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">
              พิกัด GPS บ้านผู้ป่วย (Google Maps & Mini Map)
            </h4>
            <p className="text-[11px] text-slate-500">
              วางลิงก์ Google Maps, คลิกบนแผนที่ หรือกดดึงพิกัดจากมือถือ
            </p>
          </div>
        </div>

        {/* Live GPS Button */}
        <button
          type="button"
          onClick={handleGetLiveLocation}
          disabled={isLocating}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-white border border-indigo-200 px-3 py-1.5 text-xs font-semibold text-indigo-700 shadow-2xs hover:bg-indigo-50 hover:border-indigo-300 transition-all active:scale-95 disabled:opacity-50"
        >
          <Crosshair className={`h-3.5 w-3.5 ${isLocating ? 'animate-spin text-indigo-600' : ''}`} />
          <span>{isLocating ? 'กำลังค้นหาดาวเทียม...' : '📍 ดึงพิกัด GPS ปัจจุบัน'}</span>
        </button>
      </div>

      {/* URL Link Input / Smart Paste Bar */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-semibold text-slate-700 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <LinkIcon className="h-3 w-3 text-indigo-600" />
            <span>วางลิงก์ Google Maps / พิกัดละติจูด,ลองจิจูด (Smart Link Parser):</span>
          </span>
          <span className="text-[10px] text-slate-400 font-normal">
            รองรับ maps.google.com, goo.gl, หรือ ละติจูด, ลองจิจูด
          </span>
        </label>
        
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="วางลิงก์ที่นี่ เช่น https://maps.app.goo.gl/... หรือ 17.2882, 104.3842"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                if (e.target.value) {
                  parseGoogleMapsLinkOrCoords(e.target.value);
                } else {
                  setParseStatus({ type: null, message: '' });
                }
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
            />
            {urlInput && (
              <button
                type="button"
                onClick={() => {
                  setUrlInput('');
                  setParseStatus({ type: null, message: '' });
                }}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => parseGoogleMapsLinkOrCoords(urlInput)}
            className="flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 text-xs font-semibold shadow-xs transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>ถอดรหัสพิกัด</span>
          </button>
        </div>

        {/* Feedback message */}
        {parseStatus.message && (
          <div
            className={`flex items-center gap-1.5 rounded-lg p-2 text-xs font-medium ${
              parseStatus.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-amber-50 text-amber-800 border border-amber-200'
            }`}
          >
            {parseStatus.type === 'success' ? (
              <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            ) : (
              <HelpCircle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
            )}
            <span>{parseStatus.message}</span>
          </div>
        )}
      </div>

      {/* Lat / Lng inputs display */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
            ละติจูด (Latitude - N)
          </label>
          <input
            type="number"
            step="0.000001"
            value={lat || ''}
            onChange={(e) => onChange(parseFloat(e.target.value) || 0, lng)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 font-mono font-medium focus:border-indigo-500 focus:outline-none"
            placeholder="17.288200"
          />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
            ลองจิจูด (Longitude - E)
          </label>
          <input
            type="number"
            step="0.000001"
            value={lng || ''}
            onChange={(e) => onChange(lat, parseFloat(e.target.value) || 0)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 font-mono font-medium focus:border-indigo-500 focus:outline-none"
            placeholder="104.384200"
          />
        </div>
      </div>

      {/* Quick Jump Area Presets */}
      <div className="flex items-center gap-1.5 flex-wrap pt-1">
        <span className="text-[10px] font-semibold text-slate-500 flex items-center gap-1">
          <Search className="h-3 w-3" /> ย้ายจุดอ้างอิง:
        </span>
        {presets.map((preset) => (
          <button
            key={preset.name}
            type="button"
            onClick={() => handleSelectPreset(preset.lat, preset.lng)}
            className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
          >
            {preset.name}
          </button>
        ))}
      </div>

      {/* Interactive Mini Map */}
      <div className="relative rounded-xl border border-slate-200 bg-slate-100 overflow-hidden shadow-inner">
        {/* Layer & Helper bar */}
        <div className="absolute top-2 right-2 z-[400] flex gap-1 bg-white/90 backdrop-blur-xs p-1 rounded-lg shadow-xs border border-slate-200">
          <button
            type="button"
            onClick={() => handleLayerChange('osm')}
            className={`px-2 py-0.5 text-[10px] font-bold rounded ${
              mapLayer === 'osm' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            แผนที่ถนน
          </button>
          <button
            type="button"
            onClick={() => handleLayerChange('satellite')}
            className={`px-2 py-0.5 text-[10px] font-bold rounded ${
              mapLayer === 'satellite' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            ภาพดาวเทียม
          </button>
        </div>

        {/* Floating Hint */}
        <div className="absolute bottom-2 left-2 z-[400] bg-slate-900/80 backdrop-blur-xs text-white text-[10px] px-2.5 py-1 rounded-md shadow-xs">
          💡 คลิกบนแผนที่หรือลากหมุด 🏠 ไปยังตำแหน่งหลังคาบ้านผู้ป่วย
        </div>

        {/* Map DOM Container */}
        <div ref={mapContainerRef} className="h-56 w-full z-0" />
      </div>

      {/* Test Link in Google Maps */}
      <div className="flex items-center justify-between pt-1 text-xs">
        <a
          href={`https://www.google.com/maps?q=${lat},${lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-semibold hover:underline"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>ทดสอบเปิดพิกัดใน Google Maps จริง</span>
        </a>
        <span className="text-[11px] text-slate-400">
          พิกัดปัจจุบัน: {lat.toFixed(5)}, {lng.toFixed(5)}
        </span>
      </div>
    </div>
  );
};
