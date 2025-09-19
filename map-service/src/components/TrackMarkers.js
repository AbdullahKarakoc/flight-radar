import React, { useState, useCallback, useMemo, useContext } from 'react';
import { Marker, Popup, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import useWebSocket from '../hooks/useWebSocket';
import { FocusContext } from './FocusManager';

const sanitize = (str) => str?.toLowerCase().replace(/\s+/g, '_');
const createIcon = (env, fo) => {
  const key = `${sanitize(env)}_${sanitize(fo)}`;
  const iconUrl = `img/${key}.png`;
  return L.icon({
    iconUrl,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    className: 'custom-icon',
  });
};

export default function TrackMarkers() {
  const [tracks, setTracks] = useState([]);
  const { trackLayerMapRef } = useContext(FocusContext); // FocusManager'dan referansı al

  const handleMessage = useCallback((data) => {
    try {
      const track = JSON.parse(data);
      setTracks(prev => {
        const i = prev.findIndex(t => t.id === track.id);
        if (i === -1) return [...prev, track];
        const updated = [...prev];
        updated[i] = track;
        return updated;
      });
    } catch (err) {
      console.error('WebSocket JSON parse error:', err);
    }
  }, []);

  useWebSocket('http://localhost:8082/ws', handleMessage);

  return useMemo(() => tracks.map(track => (
    <Marker
      key={track.id}
      position={[track.latitude, track.longitude]}
      icon={createIcon(track.environment, track.friendOrFoe)}
      rotationAngle={track.direction}
      rotationOrigin="center"
      ref={(layer) => {
        if (layer && trackLayerMapRef) {
          trackLayerMapRef.current.set(track.id, layer); // Marker'ı referansa kaydet
        }
      }}
    >
      <Popup>
        <div>
          <b>ID:</b> {track.id}<br />
          <b>Latitude:</b> {track.latitude?.toFixed(5)}<br />
          <b>Longitude:</b> {track.longitude?.toFixed(5)}<br />
          <b>Altitude:</b> {track.altitude ?? 'N/A'} m<br />
          <b>Speed:</b> {track.speed ?? 'N/A'} km/h<br />
          <b>Direction:</b> {track.direction ?? 'N/A'}°<br />
          <b>Environment:</b> {track.environment}<br />
          <b>Friend or Foe:</b> {track.friendOrFoe}<br />
          <b>Country:</b> {track.country ?? 'N/A'}<br />
          <b>Callsign:</b> {track.callsign ?? 'N/A'}
        </div>
      </Popup>
      <Tooltip>{track.callsign || track.id}</Tooltip>
    </Marker>
  )), [tracks, trackLayerMapRef]);
}
