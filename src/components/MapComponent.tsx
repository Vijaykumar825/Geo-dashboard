// src/components/MapComponent.tsx
'use client';

import { MapContainer, TileLayer, Polygon, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { LatLngExpression, LatLng, LeafletMouseEvent } from 'leaflet';
import { useDashboardStore } from '@/store/useDashboardStore';
import { useState, useEffect } from 'react';

// Define the types for the props of the MapEvents component
interface MapEventsProps {
  isDrawing: boolean;
  setIsDrawing: React.Dispatch<React.SetStateAction<boolean>>;
  tempPoints: LatLng[];
  setTempPoints: React.Dispatch<React.SetStateAction<LatLng[]>>;
}

// Function to calculate the centroid of a polygon
const getCentroid = (latlngs: LatLngExpression[]): { lat: number, lng: number } => {
    let latSum = 0;
    let lngSum = 0;
    const points = latlngs as LatLng[];
    points.forEach(point => {
        latSum += point.lat;
        lngSum += point.lng;
    });
    return { lat: latSum / points.length, lng: lngSum / points.length };
};

// A helper component to handle map events like clicks for drawing
function MapEvents({ isDrawing, setIsDrawing, tempPoints, setTempPoints }: MapEventsProps) {
  const { addPolygon } = useDashboardStore();

  useMapEvents({
    click(e: LeafletMouseEvent) { // Add type to the event object
      if (!isDrawing || tempPoints.length >= 12) return;
      setTempPoints([...tempPoints, e.latlng]);
    },
  });

  // Use useEffect to handle side-effects like auto-finishing the polygon
  useEffect(() => {
    // Automatically finish drawing when the max number of points is reached
    if (isDrawing && tempPoints.length === 12) {
      const centroid = getCentroid(tempPoints);
      addPolygon({ latlngs: tempPoints, centroid });
      setTempPoints([]);
      setIsDrawing(false);
    }
  }, [tempPoints, isDrawing, addPolygon, setIsDrawing, setTempPoints]);


  return null;
}

const MapComponent = () => {
  const polygons = useDashboardStore((state) => state.polygons);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tempPoints, setTempPoints] = useState<LatLng[]>([]);
  const { addPolygon } = useDashboardStore();

  const handleFinishDrawing = () => {
    if (tempPoints.length < 3) {
      alert("You need at least 3 points to create a polygon.");
      return;
    }
    const centroid = getCentroid(tempPoints);
    addPolygon({ latlngs: tempPoints, centroid });
    setTempPoints([]);
    setIsDrawing(false);
  };
  
  return (
    <div style={{ position: 'relative', height: '100%', width: '100%' }}>
      <div style={{ position: 'absolute', top: 10, left: 50, zIndex: 1000 }}>
        {!isDrawing ? (
           <button onClick={() => setIsDrawing(true)} className="p-2 bg-blue-500 text-white rounded">
             Start Drawing
           </button>
        ) : (
           <button onClick={handleFinishDrawing} className="p-2 bg-green-500 text-white rounded">
             Finish Drawing
           </button>
        )}
      </div>
      <MapContainer
        center={[17.6868, 83.2185]} // Visakhapatnam
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        zoomControl={false} // Zoom is locked as per requirement
        scrollWheelZoom={false}
        doubleClickZoom={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <MapEvents isDrawing={isDrawing} setIsDrawing={setIsDrawing} tempPoints={tempPoints} setTempPoints={setTempPoints} />

        {/* Render committed polygons */}
        {polygons.map((p) => (
          <Polygon key={p.id} positions={p.latlngs} pathOptions={{ color: p.color }} />
        ))}
        
        {/* Render the polygon being drawn */}
        {isDrawing && tempPoints.length > 0 && (
          <Polygon positions={tempPoints} pathOptions={{ color: 'grey', dashArray: '5, 5' }} />
        )}
      </MapContainer>
    </div>
  );
};

export default MapComponent;