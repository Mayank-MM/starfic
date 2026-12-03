import React, { useState } from 'react';
import { Search, Upload, X } from 'lucide-react';
import { applyLrclibMatch, saveCustomLyrics, searchLrclibManual } from '../services/lyricsService';

export function CustomLyricsModal({ isOpen, onClose, track, onLyricsApplied }) {
  const [tab, setTab] = useState('search'); // 'search' | 'paste'
  const [query, setQuery] = useState(() => `${track?.title || ''} ${track?.artist || ''}`.trim());
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [rawLyrics, setRawLyrics] = useState('');

  if (!isOpen || !track) return null;

  const handleSearch = async (e) => {
    e.preventDefault();
    setSearching(true);
    const items = await searchLrclibManual(query);
    setResults(items);
    setSearching(false);
  };

  const handlePickResult = (item) => {
    const data = applyLrclibMatch(track, item);
    onLyricsApplied(data);
    onClose();
  };

  const handleSaveCustom = (e) => {
    e.preventDefault();
    const data = saveCustomLyrics(track, rawLyrics);
    if (data) {
      onLyricsApplied(data);
      onClose();
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawLyrics(reader.result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">Add Lyrics — {track.title}</div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={17} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`popover-chip ${tab === 'search' ? 'active' : ''}`}
            onClick={() => setTab('search')}
          >
            Search LRCLIB
          </button>
          <button
            type="button"
            className={`popover-chip ${tab === 'paste' ? 'active' : ''}`}
            onClick={() => setTab('paste')}
          >
            Paste / Load .lrc
          </button>
        </div>

        {tab === 'search' ? (
          <div className="setting-group">
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                className="text-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Song title & artist..."
              />
              <button type="submit" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Search size={14} />
                <span>{searching ? '...' : 'Search'}</span>
              </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 230, overflowY: 'auto' }}>
              {results.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="style-list-item"
                  onClick={() => handlePickResult(item)}
                >
                  <span className="style-item-text">
                    <span className="style-item-name">
                      {item.trackName} {item.syncedLyrics ? '• Synced' : '• Plain'}
                    </span>
                    <span className="style-item-desc">
                      {item.artistName} {item.albumName ? `— ${item.albumName}` : ''}
                    </span>
                  </span>
                </button>
              ))}
              {!searching && results.length === 0 && (
                <div className="setting-help">
                  Try removing remix/version tags from the search box, or switch to <strong>Paste / Load .lrc</strong>.
                </div>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSaveCustom} className="setting-group">
            <label className="btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, width: 'fit-content', cursor: 'pointer' }}>
              <Upload size={14} />
              <span>Load .lrc / .txt file</span>
              <input type="file" accept=".lrc,.txt" onChange={handleFileUpload} style={{ display: 'none' }} />
            </label>
            <textarea
              className="text-input"
              rows={7}
              placeholder="Paste [00:12.00] synced LRC lyrics or plain text here..."
              value={rawLyrics}
              onChange={(e) => setRawLyrics(e.target.value)}
              style={{ resize: 'vertical', fontFamily: 'monospace', fontSize: '0.78rem' }}
            />
            <button type="submit" className="btn-primary">
              Save & Apply Lyrics
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
