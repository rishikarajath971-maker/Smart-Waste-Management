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
  CheckCircle2,
  Phone,
  Play,
  Pause,
  ShieldCheck,
} from 'lucide-react';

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
  driverName?: string;
  vehicleNumber?: string;
  heightClass?: string;
}

const WARD_ROUTES: Record<
  string,
  {
    home: [number, number];
    waypoints: [number, number][];
    areaName: string;
  }
> = {
  '151': {
    areaName: 'Koramangala 4th Block',
    home: [12.9352, 77.6245],
    waypoints: [
      [12.9418, 77.6178],
      [12.9404, 77.6194],
      [12.9391, 77.6209],
      [12.9378, 77.6221],
      [12.9366, 77.6233],
      [12.9357, 77.6241],
      [12.9352, 77.6245],
    ],
  },
  '150': {
    areaName: 'Bellandur Main Road',
    home: [12.9279, 77.6271],
    waypoints: [
      [12.9335, 77.6215],
      [12.9318, 77.6232],
      [12.9301, 77.6251],
      [12.9288, 77.6263],
      [12.9279, 77.6271],
    ],
  },
  '174': {
    areaName: 'HSR Layout Sector 2',
    home: [12.9141, 77.6412],
    waypoints: [
      [12.9195, 77.6355],
      [12.9178, 77.6374],
      [12.9162, 77.6391],
      [12.9149, 77.6403],
      [12.9141, 77.6412],
    ],
  },
};

const truckIcon = L.divIcon({
  className: 'zomato-truck-pin',
  html: '<span>🚛</span>',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const homeIcon = L.divIcon({
  className: 'zomato-home-pin',
  html: '<span>🏠</span>',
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

export function BengaluruMap({
  wardNumber = '151',
  center,
  zoom = 15,
  driverGpsActive = true,
  driverName = 'Ramesh Kumar',
  vehicleNumber = 'KA-01-MG-4412',
  heightClass = 'h-80',
}: BengaluruMapProps) {
  const routeData = useMemo(() => {
    if (WARD_ROUTES[wardNumber]) return WARD_ROUTES[wardNumber];
    const base: [number, number] = center || [12.9352, 77.6245];
    return {
      areaName: `BBMP Ward ${wardNumber}`,
      home: base,
      waypoints: [
        [base[0] + 0.006, base[1] - 0.006],
        [base[0] + 0.0045, base[1] - 0.0042],
        [base[0] + 0.003, base[1] - 0.0028],
        [base[0] + 0.0015, base[1] - 0.0014],
        base,
      ] as [number, number][],
    };
  }, [wardNumber, center]);

  const [stepIndex, setStepIndex] = useState(1);
  const [isSimulating, setIsSimulating] = useState(true);

  useEffect(() => {
    if (!driverGpsActive || !isSimulating) return;
    const timer = setInterval(() => {
      setStepIndex((prev) =>
        prev >= routeData.waypoints.length - 1 ? 0 : prev + 1
      );
    }, 2800);
    return () => clearInterval(timer);
  }, [driverGpsActive, isSimulating, routeData.waypoints.length]);

  const totalSteps = routeData.waypoints.length - 1;
  const currentTruckPos = routeData.waypoints[stepIndex] || routeData.waypoints[0];
  const remainingWaypoints = routeData.waypoints.slice(stepIndex);
  const completedWaypoints = routeData.waypoints.slice(0, stepIndex + 1);

  const progressRatio = stepIndex / Math.max(totalSteps, 1);
  const etaMinutes = Math.max(1, Math.round((1 - progressRatio) * 12));
  const distanceKm = Math.max(0.1, Number(((1 - progressRatio) * 1.8).toFixed(1)));
  const isArrived = stepIndex === totalSteps;

  const stages = [
    { label: 'Shift Started', done: true },
    { label: 'Collecting in Ward', done: stepIndex >= 1 },
    { label: 'Approaching Street', done: stepIndex >= Math.floor(totalSteps * 0.6) },
    { label: 'At Your Doorstep', done: isArrived },
  ];

  const mapInstanceKey = `zomato-blr-map-${wardNumber}`;

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-md">
      {/* Top Zomato-Style Live Status Header */}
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
                {driverGpsActive ? '● LIVE GPS TRACKING' : 'GPS OFFLINE'}
              </span>
              <span className="text-xs text-emerald-200">
                Ward {wardNumber} • {routeData.areaName}
              </span>
            </div>
            <h3 className="text-lg font-bold mt-1">
              {isArrived
                ? 'BBMP Auto-Tipper has arrived at your doorstep!'
                : `Auto-Tipper arriving in ${etaMinutes} mins`}
            </h3>
          </div>

          {/* ETA & Distance Pill */}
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
              {isArrived ? 'NOW' : `${etaMinutes} min`}
            </div>
            <div className="text-[11px] font-semibold text-slate-500 mt-1">
              {isArrived ? 'At Gate' : `${distanceKm} km away`}
            </div>
          </div>
        </div>

        {/* 4-Stage Zomato Progress Bar */}
        <div className="mt-4">
          <div
            style={{
              height: '6px',
              backgroundColor: 'rgba(255,255,255,0.22)',
              borderRadius: '999px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${Math.max(15, Math.round(progressRatio * 100))}%`,
                height: '100%',
                backgroundColor: '#fbbf24',
                borderRadius: '999px',
                transition: 'width 0.6s ease',
              }}
            />
          </div>
          <div className="grid grid-cols-4 gap-2 mt-2">
            {stages.map((st, idx) => (
              <div
                key={idx}
                className="text-[11px] flex items-center gap-1"
                style={{ opacity: st.done ? 1 : 0.6 }}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span className="truncate font-medium">{st.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Map Viewport */}
      <div className={`relative w-full ${heightClass}`}>
        <MapContainer
          key={mapInstanceKey}
          center={currentTruckPos}
          zoom={zoom}
          scrollWheelZoom={false}
          className="h-full w-full z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FollowVehicle position={currentTruckPos} />

          {/* Covered Route (Muted Grey) */}
          <Polyline
            positions={completedWaypoints}
            pathOptions={{ color: '#94a3b8', weight: 5, opacity: 0.7 }}
          />

          {/* Remaining Route to Home (Zomato-style Vivid Emerald) */}
          <Polyline
            positions={remainingWaypoints}
            pathOptions={{
              color: '#059669',
              weight: 6,
              opacity: 0.95,
              dashArray: '10, 8',
            }}
          />

          {/* Doorstep Geofence Pulse */}
          <Circle
            center={routeData.home}
            radius={90}
            pathOptions={{
              color: '#059669',
              fillColor: '#10b981',
              fillOpacity: 0.15,
            }}
          />

          {/* Resident Home Pin */}
          <Marker position={routeData.home} icon={homeIcon}>
            <Popup>
              <div className="text-xs">
                <p className="font-bold">Your Pickup Point</p>
                <p className="text-slate-600">{routeData.areaName}</p>
              </div>
            </Popup>
          </Marker>

          {/* Moving BBMP Auto-Tipper Pin */}
          <Marker position={currentTruckPos} icon={truckIcon}>
            <Popup>
              <div className="text-xs">
                <p className="font-bold">BBMP Tipper • {vehicleNumber}</p>
                <p className="text-slate-600">
                  Driver: {driverName} • ETA {etaMinutes} min
                </p>
              </div>
            </Popup>
          </Marker>
        </MapContainer>

        {/* Floating Live Telemetry Pill on Map */}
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
            <span>Keep Wet (Green) &amp; Dry (Blue) bins ready at gate</span>
          </div>

          <button
            type="button"
            onClick={() => setIsSimulating((prev) => !prev)}
            style={{
              pointerEvents: 'auto',
              backgroundColor: '#ffffff',
              color: '#0f172a',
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
            {isSimulating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isSimulating ? 'Pause Live Demo' : 'Resume Live Demo'}
          </button>
        </div>
      </div>

      {/* Bottom Zomato-Style Driver & Vehicle Info Strip */}
      <div className="p-4 flex flex-wrap items-center justify-between gap-3 bg-white border-t border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-slate-900">{driverName}</span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 inline-flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> BBMP Verified
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
              <span>Vehicle: <strong>{vehicleNumber}</strong></span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" /> Morning Slot (7:00 – 9:30 AM)
              </span>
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