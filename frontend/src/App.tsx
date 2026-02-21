import { useState, useEffect, useCallback } from 'react';
import { AddressInput } from './components/AddressInput';
import { ResultPanel } from './components/ResultPanel';
import { MapView } from './components/MapView';
import { HistoryPanel } from './components/HistoryPanel';
import { InfoModal } from './components/InfoModal';
import { translateAddress, geocodeAddress, reverseGeocode } from './lib/api';
import { getHistory, saveHistory, deleteHistory, clearHistory, generateId } from './lib/history';
import type { TranslatedAddress, HistoryItem, AppState } from './types';
import './App.css';

function App() {
  const [address, setAddress] = useState('');
  const [result, setResult] = useState<TranslatedAddress | null>(null);
  const [coordinates, setCoordinates] = useState<{ lng: number; lat: number } | null>(null);
  const [useAbbreviation, setUseAbbreviation] = useState(false);
  const [appState, setAppState] = useState<AppState>('initial');
  const [error, setError] = useState<string | null>(null);
  const [locateStatus, setLocateStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [darkMode, setDarkMode] = useState(false);

  // Load history on mount
  useEffect(() => {
    setHistory(getHistory());
    // Check system dark mode preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setDarkMode(prefersDark);
  }, []);

  // Apply dark mode class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const handleTranslate = useCallback(async () => {
    if (!address.trim()) return;

    setAppState(result ? 'replacing' : 'translating');
    setError(null);

    try {
      // Translate address
      const translated = await translateAddress({
        address: address.trim(),
        useAbbreviation,
      });
      setResult(translated);

      // Geocode to get coordinates
      try {
        const geo = await geocodeAddress({ address: address.trim() });
        setCoordinates({ lng: geo.lng, lat: geo.lat });

        // Merge postal code from geocode if translation didn't provide one
        const finalResult = {
          ...translated,
          postalCode: translated.postalCode || geo.postalCode || '',
        };
        setResult(finalResult);

        // Save to history with merged postal code
        const historyItem: HistoryItem = {
          id: generateId(),
          originalAddress: address.trim(),
          translatedAddress: finalResult,
          coordinates: { lng: geo.lng, lat: geo.lat },
          useAbbreviation,
          createdAt: Date.now(),
        };
        saveHistory(historyItem);
        setHistory(getHistory());
      } catch (geoError) {
        console.warn('Geocoding failed:', geoError);
        // Still save to history without coordinates
        const historyItem: HistoryItem = {
          id: generateId(),
          originalAddress: address.trim(),
          translatedAddress: translated,
          coordinates: undefined,
          useAbbreviation,
          createdAt: Date.now(),
        };
        saveHistory(historyItem);
        setHistory(getHistory());
      }

      setAppState('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : '翻译失败，请重试');
      setAppState('error');
    }
  }, [address, useAbbreviation, result]);

  const handleLocate = useCallback(async () => {
    if (!navigator.geolocation) {
      setLocateStatus('error');
      setTimeout(() => setLocateStatus('idle'), 2000);
      return;
    }

    setLocateStatus('loading');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { longitude, latitude } = position.coords;
          const result = await reverseGeocode({ lng: longitude, lat: latitude });
          setAddress(result.formattedAddress);
          setCoordinates({ lng: longitude, lat: latitude });
          setLocateStatus('success');
          setTimeout(() => setLocateStatus('idle'), 2000);
        } catch (err) {
          console.error('Reverse geocode failed:', err);
          setLocateStatus('error');
          setTimeout(() => setLocateStatus('idle'), 2000);
        }
      },
      (err) => {
        console.error('Geolocation failed:', err);
        setLocateStatus('error');
        setTimeout(() => setLocateStatus('idle'), 2000);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  const handleHistorySelect = (item: HistoryItem) => {
    setAddress(item.originalAddress);
    setResult(item.translatedAddress);
    setCoordinates(item.coordinates || null);
    setUseAbbreviation(item.useAbbreviation);
    setAppState('success');
    setHistoryOpen(false);
  };

  const handleHistoryDelete = (id: string) => {
    deleteHistory(id);
    setHistory(getHistory());
  };

  const handleHistoryClear = () => {
    clearHistory();
    setHistory([]);
  };

  const handleAbbreviationChange = (value: boolean) => {
    setUseAbbreviation(value);
  };

  const isTranslating = appState === 'translating' || appState === 'replacing';

  return (
    <div className="app">
      <div className="left-panel">
        <header className="app-header">
          <h1>Address Translator</h1>
          <div className="header-actions">
            <button
              className="info-btn"
              onClick={() => setInfoOpen(true)}
              title="关于与帮助"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4" />
                <path d="M12 8h.01" />
              </svg>
            </button>
            <a
              href="https://github.com/tombcato/chinese-address-translator"
              target="_blank"
              rel="noopener noreferrer"
              className="github-link"
              title="View on GitHub"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
              </svg>
            </a>
            <button
              className="theme-toggle"
              onClick={() => setDarkMode(!darkMode)}
              title={darkMode ? '切换到浅色模式' : '切换到深色模式'}
            >
              {darkMode ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="5" />
                  <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>
          </div>
        </header>
        <p className="app-subtitle">将中文地址翻译为英文地址</p>

        <AddressInput
          value={address}
          onChange={(v) => {
            setAddress(v);
            if (v.trim() && appState === 'initial') {
              setAppState('ready');
            } else if (!v.trim()) {
              setAppState('initial');
            }
          }}
          onTranslate={handleTranslate}
          onLocate={handleLocate}
          onHistoryOpen={() => setHistoryOpen(true)}
          isTranslating={isTranslating}
          locateStatus={locateStatus}
        />

        <ResultPanel
          result={result}
          useAbbreviation={useAbbreviation}
          onAbbreviationChange={handleAbbreviationChange}
          isLoading={isTranslating}
          error={error}
          originalAddress={address}
        />
      </div>

      <div className="map-wrapper">
        <MapView center={coordinates} address={result?.fullAddress} darkMode={darkMode} />
      </div>

      <HistoryPanel
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        history={history}
        onSelect={handleHistorySelect}
        onDelete={handleHistoryDelete}
        onClear={handleHistoryClear}
      />

      <InfoModal
        isOpen={infoOpen}
        onClose={() => setInfoOpen(false)}
      />
    </div>
  );
}

export default App;
