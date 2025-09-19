import React, { useState, useContext } from 'react';
import { FocusContext } from './FocusManager';

export default function TrackSearchBar({ alarms }) {
  const [input, setInput] = useState('');
  const { focusOnTrack } = useContext(FocusContext);

  const handleSearch = () => {
    const trimmed = input.trim().toLowerCase();

    // "track 3" → index 2
    const match = trimmed.match(/^track\s*(\d+)$/);
    if (match) {
      const index = parseInt(match[1], 10) - 1;
      const target = alarms?.[index]?.payload?.track?._id;
      if (target && focusOnTrack) {
        focusOnTrack(target);
      } else {
        console.warn(`[SEARCH] Track ${index + 1} bulunamadı`);
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <div className="track-search-container">
      <input
        type="text"
        className="track-search-input"
        placeholder="Exp: Track2"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      <button className="track-search-button" onClick={handleSearch}>
        Focus
      </button>
    </div>
  );
}
