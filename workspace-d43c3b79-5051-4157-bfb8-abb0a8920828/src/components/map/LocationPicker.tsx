'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// إصلاح أيقونات Marker
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// أيقونة مخصصة للموقع المحدد
const customIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// مكون لتحديد الموقع عند النقر على الخريطة
function LocationMarker({ 
  position, 
  onPositionChange 
}: { 
  position: [number, number] | null; 
  onPositionChange: (pos: [number, number]) => void;
}) {
  useMapEvents({
    click(e) {
      onPositionChange([e.latlng.lat, e.latlng.lng]);
    },
  });

  return position ? <Marker position={position} icon={customIcon} /> : null;
}

// مكون للتكبير/التصغير والتحديث
function MapController({ 
  position, 
  onPositionChange 
}: { 
  position: [number, number] | null;
  onPositionChange: (pos: [number, number]) => void;
}) {
  const map = useMap();

  // تحديث عرض الخريطة عند تغيير الموقع
  useEffect(() => {
    if (position) {
      map.setView(position, 15);
    }
  }, [map, position]);

  // معالجة موقع المستخدم
  const handleLocate = useCallback(() => {
    map.locate({ setView: true, enableHighAccuracy: true });
  }, [map]);

  // الاستماع لحدث العثور على الموقع
  useEffect(() => {
    const handleLocationFound = (e: L.LocationEvent) => {
      onPositionChange([e.latlng.lat, e.latlng.lng]);
    };
    map.on('locationfound', handleLocationFound);
    return () => {
      map.off('locationfound', handleLocationFound);
    };
  }, [map, onPositionChange]);

  return (
    <button
      type="button"
      onClick={handleLocate}
      className="absolute bottom-4 left-4 z-[1000] bg-white px-3 py-2 rounded-lg shadow-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"/>
        <path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>
      </svg>
      موقعي الحالي
    </button>
  );
}

interface LocationPickerProps {
  latitude?: number;
  longitude?: number;
  onLocationChange: (lat: number, lng: number) => void;
}

// الموقع الافتراضي (الرياض - السعودية)
const defaultCenter: [number, number] = [24.7136, 46.6753];

export default function LocationPicker({ 
  latitude, 
  longitude, 
  onLocationChange 
}: LocationPickerProps) {
  const [isMounted, setIsMounted] = useState(false);
  
  // حالة محلية لتتبع الموقع المحدد - تُهيأ مرة واحدة فقط
  const [localPosition, setLocalPosition] = useState<[number, number] | null>(null);

  // الموقع الفعلي المستخدم (من props أو من الحالة المحلية)
  const selectedPosition = useMemo(() => {
    if (localPosition) return localPosition;
    if (latitude && longitude) return [latitude, longitude] as [number, number];
    return null;
  }, [localPosition, latitude, longitude]);

  // تأخير التحميل لتجنب مشاكل SSR
  useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // معالجة تغيير الموقع
  const handlePositionChange = useCallback((pos: [number, number]) => {
    setLocalPosition(pos);
    onLocationChange(pos[0], pos[1]);
  }, [onLocationChange]);

  if (!isMounted) {
    return (
      <div className="w-full h-[300px] rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">جاري تحميل الخريطة...</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="w-full h-[300px] rounded-lg overflow-hidden border border-gray-200">
        <MapContainer
          center={selectedPosition || defaultCenter}
          zoom={selectedPosition ? 15 : 6}
          style={{ height: '100%', width: '100%' }}
          className="z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker position={selectedPosition} onPositionChange={handlePositionChange} />
          <MapController position={selectedPosition} onPositionChange={handlePositionChange} />
        </MapContainer>
      </div>
      <p className="text-xs text-gray-500 mt-2 text-center">
        انقر على الخريطة لتحديد الموقع أو استخدم زر &quot;موقعي الحالي&quot;
      </p>
      {selectedPosition && (
        <p className="text-xs text-green-600 mt-1 text-center">
          ✓ تم تحديد الموقع: {selectedPosition[0].toFixed(6)}, {selectedPosition[1].toFixed(6)}
        </p>
      )}
    </div>
  );
}
