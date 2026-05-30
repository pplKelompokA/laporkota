import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const LaporanMap = ({ data }) => {
    const navigate = useNavigate();

    const centerPosition = [-6.2088, 106.8456];

    return (
        <div style={{ height: '500px', width: '100%', borderRadius: '12px', overflow: 'hidden', border: '1px solid #eaedf1' }}>
            <MapContainer center={centerPosition} zoom={11} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />

                {data.map((laporan) => (
                    laporan.latitude && laporan.longitude && (
                        <Marker key={laporan.id_laporan} position={[laporan.latitude, laporan.longitude]}>
                            <Popup>
                                <div style={{ padding: '5px' }}>
                                    <h4 style={{ margin: '0 0 5px 0' }}>{laporan.judul_laporan}</h4>
                                    <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#666' }}>{laporan.lokasi_alamat}</p>
                                    <button
                                        onClick={() => navigate(`/laporan/${laporan.id_laporan}`)}
                                        style={{ background: '#6ca0b6', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                                    >
                                        Lihat Detail
                                    </button>
                                </div>
                            </Popup>
                        </Marker>
                    )
                ))}
            </MapContainer>
        </div>
    );
};

export default LaporanMap;