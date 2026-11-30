import { useEffect, useMemo, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  Circle,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Navigation,
  Clock,
  Truck,
  LocateFixed,
  Phone,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { BENGALURU_WARDS } from '../data/seedData';

export interface MapMarkerPoint {
  id: string;
  label: string;
  sublabel?: string;
  lat: number;
  lng: number;
  status?: 'active' | 'idle' | 'issue';
}

interface BengaluruMapProps {
  wardNumber?: string;
  center?: [number, number];
  zoom?: number;
  markers?: MapMarkerPoint[];
  driverGpsActive?: boolean;
  driverIsStationary?: boolean;
  driverName?: string;
  driverEmail?: string;
  driverLat?: number;
  driverLng?: number;
  driverAccuracy?: number;
  residentHomeLat?: number;
  residentHomeLng?: number;
  driverUpdatedAt?: string;
  vehicleNumber?: string;
  address?: string;
  allowMyGps?: boolean;
  heightClass?: string;
}

const truckIcon = L.divIcon({
  className: 'zomato-truck-pin',
  html: '<span>🚛</span>',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const homeIcon = L.divIcon({
  className: 'zomato-home-pin',
  html: '<span>📍</span>',
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

function FollowVehicle({ position }: { position: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.panTo(position, { animate: true, duration: 0.8 });
  }, [position, map]);
  return null;
}

function haversineKm(a: [number, number], b: [number, number]): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function BengaluruMap({
  wardNumber = '151',
  center,
  zoom = 14,
  driverGpsActive = false,
  driverIsStationary = false,
  driverName,
  driverLat,
  driverLng,
  driverAccuracy,
  residentHomeLat,
  residentHomeLng,
  driverUpdatedAt,
  vehicleNumber,
  address,
  allowMyGps = true,
  heightClass = 'h-80',
}: BengaluruMapProps) {
  const [selectedWard, setSelectedWard] = useState(wardNumber);
  useEffect(() => {
    setSelectedWard(wardNumber);
  }, [wardNumber]);

  const wardInfo = BENGALURU_WARDS[selectedWard];
  const fallbackCenter: [number, number] = useMemo(
    () => center || (wardInfo ? [wardInfo.lat, wardInfo.lng] : [12.9716, 77.5946]),
    [center, wardInfo]
  );

  const [trackingMyGps, setTrackingMyGps] = useState(false);
  const [myCoords, setMyCoords] = useState<[number, number] | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);

  useEffect(() => {
    if (!allowMyGps || !trackingMyGps) return;
    if (!('geolocation' in navigator)) {
      setGpsError('Geolocation is not supported by your browser.');
      setTrackingMyGps(false);
      return;
    }

    setGpsError(null);
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setMyCoords([pos.coords.latitude, pos.coords.longitude]);
        setGpsError(null);
      },
      (err) => {
        setGpsError(err.message || 'Unable to access your GPS location.');
        setTrackingMyGps(false);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [allowMyGps, trackingMyGps]);

  const hasDriverCoords =
    driverGpsActive && typeof driverLat === 'number' && typeof driverLng === 'number';
  const driverPos: [number, number] | null = hasDriverCoords
    ? [driverLat as number, driverLng as number]
    : null;

  const visibleMyCoords = allowMyGps ? myCoords : null;
  const residentHomePos: [number, number] | null =
    typeof residentHomeLat === 'number' && typeof residentHomeLng === 'number'
      ? [residentHomeLat, residentHomeLng]
      : null;
  const userTargetPos: [number, number] | null = visibleMyCoords || residentHomePos;
  const activeMapCenter: [number, number] = driverPos || userTargetPos || fallbackCenter;

  const distanceKm =
    driverPos && userTargetPos
      ? Number(haversineKm(driverPos, userTargetPos).toFixed(2))
      : null;
  const etaMinutes =
    distanceKm !== null && !driverIsStationary
      ? Math.max(1, Math.round((distanceKm / 20) * 60))
      : null;

  const isAnyGpsLive = Boolean(hasDriverCoords || (allowMyGps && trackingMyGps));
  const areaLabel = wardInfo ? `${wardInfo.name} (Ward ${selectedWard})` : `Ward ${selectedWard}`;

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-md">
      {/* Live Status Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #064e3b 0%, #059669 100%)',
          color: '#ffffff',
          padding: '1rem 1.25rem',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span
                style={{
                  backgroundColor: 'rgba(255,255,255,0.18)',
                  padding: '0.2rem 0.6rem',
                  borderRadius: '999px',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                }}
              >
                {hasDriverCoords
                  ? driverIsStationary
                    ? '● STATIONARY DEMO GPS'
                    : '● DRIVER LIVE GPS'
                  : allowMyGps && trackingMyGps
                    ? '● YOUR LIVE GPS'
                    : driverGpsActive
                      ? '● WAITING FOR GPS SIGNAL'
                      : 'GPS OFFLINE'}
              </span>
              <span className="text-xs text-emerald-200">{areaLabel}</span>
              <select
                aria-label="Select BBMP Ward"
                value={selectedWard}
                onChange={(e) => setSelectedWard(e.target.value)}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.16)',
                  color: '#ffffff',
                  border: '1px solid rgba(255,255,255,0.3)',
                  borderRadius: '0.45rem',
                  padding: '0.15rem 0.45rem',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  width: 'auto',
                }}
              >
                {Object.entries(BENGALURU_WARDS).map(([num, info]) => (
                  <option key={num} value={num} style={{ color: '#0f172a' }}>
                    Ward {num} — {info.name}
                  </option>
                ))}
              </select>
            </div>
            <h3 className="text-lg font-bold mt-1">
              {hasDriverCoords
                ? driverIsStationary
                  ? distanceKm !== null
                    ? `Stationary demo truck is ${distanceKm} km from home`
                    : `Stationary demo truck at ${driverPos![0].toFixed(5)}, ${driverPos![1].toFixed(5)}`
                  : distanceKm !== null
                    ? distanceKm <= 0.1
                      ? 'Waste collection vehicle has arrived nearby!'
                      : `Vehicle is ${distanceKm} km away from your GPS`
                    : `Driver live at ${driverPos![0].toFixed(5)}, ${driverPos![1].toFixed(5)}`
                : allowMyGps && trackingMyGps && myCoords
                  ? `Tracking your live GPS (${myCoords[0].toFixed(5)}, ${myCoords[1].toFixed(5)})`
                  : driverGpsActive
                    ? 'Driver GPS is enabled — waiting for coordinates'
                    : allowMyGps
                      ? 'No live GPS stream active — turn on Driver GPS or Your Live GPS'
                      : 'No driver GPS stream active — turn on Driver GPS'}
            </h3>
          </div>

          <div
            style={{
              backgroundColor: '#ffffff',
              color: '#064e3b',
              borderRadius: '0.85rem',
              padding: '0.5rem 0.9rem',
              textAlign: 'center',
              minWidth: '105px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            }}
          >
            <div className="text-xl font-extrabold leading-none">
              {etaMinutes !== null
                ? `${etaMinutes} min`
                : hasDriverCoords && driverIsStationary
                  ? 'STATIC'
                  : isAnyGpsLive
                    ? 'LIVE'
                    : 'OFF'}
            </div>
            <div className="text-[11px] font-semibold text-slate-500 mt-1">
              {distanceKm !== null
                ? `${distanceKm} km away`
                : allowMyGps && trackingMyGps
                  ? 'Device GPS'
                  : 'Offline'}
            </div>
          </div>
        </div>
      </div>

      {allowMyGps && gpsError && (
        <div
          style={{
            backgroundColor: '#fef2f2',
            color: '#991b1b',
            padding: '0.6rem 1rem',
            fontSize: '0.82rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            borderBottom: '1px solid #fecaca',
          }}
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{gpsError}</span>
        </div>
      )}

      {/* Live Map Viewport */}
      <div className={`relative w-full ${heightClass}`}>
        <MapContainer
          key={`blr-map-${selectedWard}`}
          center={activeMapCenter}
          zoom={selectedWard === '198' ? 13 : zoom}
          scrollWheelZoom={false}
          className="h-full w-full z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FollowVehicle position={activeMapCenter} />

          {driverPos && userTargetPos && (
            <Polyline
              positions={[driverPos, userTargetPos]}
              pathOptions={{
                color: '#059669',
                weight: 5,
                opacity: 0.9,
                dashArray: '10, 8',
              }}
            />
          )}

          {visibleMyCoords && (
            <>
              <Circle
                center={visibleMyCoords}
                radius={60}
                pathOptions={{
                  color: '#059669',
                  fillColor: '#10b981',
                  fillOpacity: 0.15,
                }}
              />
              <Marker position={visibleMyCoords} icon={homeIcon}>
                <Popup>
                  <div className="text-xs">
                    <p className="font-bold">Your Live GPS Location</p>
                    <p className="text-slate-600">
                      {visibleMyCoords[0].toFixed(5)}, {visibleMyCoords[1].toFixed(5)}
                    </p>
                    {address && <p className="text-slate-500 mt-0.5">{address}</p>}
                  </div>
                </Popup>
              </Marker>
            </>
          )}

          {residentHomePos && (
            <Marker position={residentHomePos} icon={homeIcon}>
              <Popup>
                <div className="text-xs">
                  <p className="font-bold">Resident Home</p>
                  <p className="text-slate-600">
                    {residentHomePos[0].toFixed(5)}, {residentHomePos[1].toFixed(5)}
                  </p>
                  {address && <p className="text-slate-500 mt-0.5">{address}</p>}
                </div>
              </Popup>
            </Marker>
          )}

          {driverPos && (
            <>
              <Circle
                center={driverPos}
                radius={Math.min(Math.max(driverAccuracy || 40, 25), 250)}
                pathOptions={{
                  color: '#047857',
                  fillColor: '#34d399',
                  fillOpacity: 0.18,
                }}
              />
              <Marker position={driverPos} icon={truckIcon}>
                <Popup>
                  <div className="text-xs">
                    <p className="font-bold">
                      {driverName || 'Assigned Driver'}
                      {vehicleNumber ? ` • ${vehicleNumber}` : ''}
                    </p>
                    <p className="text-slate-600">
                      {driverPos[0].toFixed(5)}, {driverPos[1].toFixed(5)}
                    </p>
                    {typeof driverAccuracy === 'number' && (
                      <p className="text-slate-500">Accuracy: ±{Math.round(driverAccuracy)} m</p>
                    )}
                    {driverUpdatedAt && (
                      <p className="text-slate-500 mt-0.5">Updated: {driverUpdatedAt}</p>
                    )}
                  </div>
                </Popup>
              </Marker>
            </>
          )}
        </MapContainer>

        {/* Floating Live GPS Controls */}
        {allowMyGps && (
          <div
            style={{
              position: 'absolute',
              bottom: '12px',
              left: '12px',
              right: '12px',
              zIndex: 400,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                backgroundColor: 'rgba(15, 23, 42, 0.88)',
                color: '#ffffff',
                padding: '0.4rem 0.75rem',
                borderRadius: '999px',
                fontSize: '0.75rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                backdropFilter: 'blur(6px)',
              }}
            >
              <Navigation className="w-3.5 h-3.5 text-emerald-300" />
              <span>
                {myCoords
                  ? `My GPS: ${myCoords[0].toFixed(4)}, ${myCoords[1].toFixed(4)}`
                  : 'Enable My Live GPS to track your current coordinates'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setTrackingMyGps((prev) => !prev)}
              style={{
                pointerEvents: 'auto',
                backgroundColor: trackingMyGps ? '#dc2626' : '#ffffff',
                color: trackingMyGps ? '#ffffff' : '#0f172a',
                padding: '0.4rem 0.75rem',
                borderRadius: '999px',
                fontSize: '0.75rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                boxShadow: '0 4px 12px rgba(0,0,0,0.18)',
              }}
            >
              <LocateFixed className="w-3.5 h-3.5" />
              {trackingMyGps ? 'Stop My GPS' : 'Use My Live GPS'}
            </button>
          </div>
        )}
      </div>

      {/* Bottom Driver & Vehicle Info Strip */}
      <div className="p-4 flex flex-wrap items-center justify-between gap-3 bg-white border-t border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-slate-900">
                {driverName || 'No Driver Assigned'}
              </span>
              {driverName && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 inline-flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Assigned Driver
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
              <span>
                Vehicle: <strong>{vehicleNumber || 'Not specified'}</strong>
              </span>
              {driverUpdatedAt && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Last ping: {driverUpdatedAt}
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        <a
          href="tel:+918022660000"
          className="btn btn-outline"
          style={{ textDecoration: 'none', fontSize: '0.8rem', padding: '0.45rem 0.85rem' }}
        >
          <Phone className="w-3.5 h-3.5 text-emerald-600" />
          <span>Ward Helpline</span>
        </a>
      </div>
    </div>
  );
}
