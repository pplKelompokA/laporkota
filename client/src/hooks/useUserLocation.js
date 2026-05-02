import { useState, useCallback } from 'react';

/**
 * Status lokasi:
 *  - 'idle'        : belum pernah diminta
 *  - 'requesting'  : sedang meminta izin ke browser
 *  - 'granted'     : koordinat berhasil didapat
 *  - 'denied'      : user menolak izin
 *  - 'unavailable' : perangkat tidak support geolocation
 */

const useUserLocation = () => {
  const [status, setStatus] = useState('idle');
  const [coords, setCoords] = useState(null); // { lat, lon }
  const [error,  setError]  = useState(null);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus('unavailable');
      setError('Perangkat ini tidak mendukung fitur lokasi.');
      return;
    }

    setStatus('requesting');
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
        setStatus('granted');
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setStatus('denied');
          setError('Akses lokasi ditolak. Aktifkan izin lokasi di pengaturan browser.');
        } else {
          setStatus('unavailable');
          setError('Lokasi tidak dapat ditentukan saat ini.');
        }
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  const resetLocation = useCallback(() => {
    setStatus('idle');
    setCoords(null);
    setError(null);
  }, []);

  return { status, coords, error, requestLocation, resetLocation };
};

export default useUserLocation;
