import React, { useState, useCallback, useRef, useContext } from 'react';
import useAlarmsWebSocket from '../hooks/useAlarmsWebSocket';
import { FocusContext } from './FocusManager';

export default function AlarmListOverlay({ setAlarms, onAreaDeletedRef, onAreaUpdatedRef }) {
  const [visibleAlarms, setVisibleAlarms] = useState([]);
  const bufferRef = useRef([]);
  const { focusOnTrack } = useContext(FocusContext);

const handleAlarmMessage = useCallback((data) => {
  try {
    const parsed = JSON.parse(data);

    // Gelen veri array mi değil mi kontrol et
    const incomingList = Array.isArray(parsed) ? parsed : [parsed];

    // buffer'ı tamamen güncelle
    bufferRef.current = incomingList;
    setAlarms([...bufferRef.current]);
    setVisibleAlarms([...bufferRef.current]);

    console.log(`[ALARMS] Güncel alarm listesi alındı. Toplam: ${incomingList.length}`);
  } catch (err) {
    console.error('[ALARMS-WS] JSON parse error:', err);
  }
}, [setAlarms]);



  // dışarıdan gelen silme fonksiyonunu tanımla
  if (onAreaDeletedRef) {
    onAreaDeletedRef.current = (deletedId) => {
      bufferRef.current = bufferRef.current.filter(
        (a) => a.payload?.areaId !== deletedId
      );
      setAlarms([...bufferRef.current]);
      setVisibleAlarms([...bufferRef.current]);
      console.log(`[ALARMS] Silinen alanın alarmları temizlendi: ${deletedId}`);
    };
  }

// dışarıdan gelen güncelleme fonksiyonunu tanımla
if (onAreaUpdatedRef) {
  onAreaUpdatedRef.current = (updatedId) => {
    // Güncellenen alanın eski alarmlarını temizle
    bufferRef.current = bufferRef.current.filter(
      (a) => a.payload?.areaId !== updatedId
    );
    setAlarms([...bufferRef.current]);
    setVisibleAlarms([...bufferRef.current]);
    console.log(`[ALARMS] Güncellenen alanın eski alarmları temizlendi: ${updatedId}`);
  };
}


  useAlarmsWebSocket('http://localhost:8082/ws', handleAlarmMessage);

  return (
    <div className="alarm-overlay">
      <h4>ALARMS</h4>
      {visibleAlarms.length === 0 && <p>No alarm</p>}
      <ul className="alarm-list">
        {visibleAlarms.map((a, idx) => (
          <li key={idx} className="alarm-item">
            <b>{a.payload?.areaId}</b> —{' '}
            <button
              className="alarm-track-button"
              onClick={() => focusOnTrack && focusOnTrack(a.payload?.track?._id)}
            >
              {`Track${idx + 1}`}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
