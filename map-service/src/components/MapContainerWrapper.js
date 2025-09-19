import React, { useState, useRef } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import AlarmListOverlay from './AlarmListOverlay';

import DrawControls from './DrawControls';
import TrackMarkers from './TrackMarkers';
import FocusManager from './FocusManager';
import TrackSearchBar from './TrackSearchBar';

const MemoizedDrawControls = React.memo(DrawControls);

export default function MapContainerWrapper() {
  const centerPosition = [39.0, 35.0];
  const zoomLevel = 6;
  const [alarms, setAlarms] = useState([]);

  const areaDeletedRef = useRef(); //  alarm temizleme referansı
  const areaUpdatedRef = useRef();

  return (
    <div style={{ position: 'relative' }}>
      <MapContainer center={centerPosition} zoom={zoomLevel} style={{ height: '100vh', width: '100%' }}>
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MemoizedDrawControls 
          onAreaDeletedRef={areaDeletedRef} onAreaUpdatedRef={areaUpdatedRef} /> 
        <TrackMarkers />
      </MapContainer>
      <TrackSearchBar alarms={alarms} />
      <AlarmListOverlay alarms={alarms} setAlarms={setAlarms} onAreaDeletedRef={areaDeletedRef}   onAreaUpdatedRef={areaUpdatedRef} /> 
      <FocusManager />
    </div>
  );
}
