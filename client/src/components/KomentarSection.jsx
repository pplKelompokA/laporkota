import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const KomentarSection = ({ id_laporan }) => {
  const [komentarList, setKomentarList] = useState([]);
  const [isiKomentar, setIsiKomentar] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const headers = useMemo(() => ({
    Authorization: `Bearer ${localStorage.getItem('token')}`,
  }), []);

  const fetchKomentar = useCallback(async () => {
    try {
      const response = await axios.get(`/api/komentar/${id_laporan}`, { headers });
      setKomentarList(Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      setKomentarList([]);
      setMessage('Komentar belum dapat dimuat.');
    }
  }, [headers, id_laporan]);

  useEffect(() => { fetchKomentar(); }, [fetchKomentar]);

  const commentsByParent = useMemo(() => {
    const grouped = {};
    komentarList.forEach((comment) => {
      const key = comment.parent_id || 'root';
      grouped[key] = [...(grouped[key] || []), comment];
    });
    return grouped;
  }, [komentarList]);

  const submitComment = async (text, parentId = null) => {
    if (!text.trim()) return;
    setLoading(true);
    setMessage('');
    try {
      await axios.post('/api/komentar', {
        id_laporan,
        isi_komentar: text.trim(),
        parent_id: parentId,
      }, { headers });
      setIsiKomentar('');
      setReplyText('');
      setReplyTo(null);
      await fetchKomentar();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Komentar gagal dikirim.');
    } finally {
      setLoading(false);
    }
  };

  const reportComment = async (commentId) => {
    if (!window.confirm('Laporkan komentar ini karena mengandung unsur SARA?')) return;
    setMessage('');
    try {
      await axios.post(`/api/komentar/${commentId}/report`, { alasan: 'SARA' }, { headers });
      setMessage('Komentar telah dilaporkan dan akan ditinjau.');
      await fetchKomentar();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Komentar gagal dilaporkan.');
    }
  };

  const renderComments = (parentId = null, depth = 0) => (
    (commentsByParent[parentId || 'root'] || []).map((comment) => (
      <div key={comment.id_komentar} style={{ marginLeft: depth ? 22 : 0, marginTop: 10 }}>
        <div style={{ padding: 10, background: depth ? '#f8fafc' : '#fff', border: '1px solid #e2e8f0', borderRadius: 9 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <strong style={{ fontSize: 13 }}>{comment.nama || 'Pengguna'}</strong>
            <span style={{ color: '#94a3b8', fontSize: 11 }}>
              {comment.created_at ? new Date(comment.created_at).toLocaleString('id-ID') : ''}
            </span>
          </div>
          <div style={{ marginTop: 5, color: '#334155', fontSize: 14 }}>{comment.isi_komentar}</div>
          <div style={{ display: 'flex', gap: 12, marginTop: 7 }}>
            <button type="button" onClick={() => { setReplyTo(comment.id_komentar); setReplyText(''); }} style={linkButton}>Balas</button>
            <button
              type="button"
              disabled={Boolean(Number(comment.reported_by_me))}
              onClick={() => reportComment(comment.id_komentar)}
              style={{ ...linkButton, color: '#dc2626' }}
            >
              {Number(comment.reported_by_me) ? 'Sudah dilaporkan' : 'Laporkan SARA'}
            </button>
          </div>
          {replyTo === comment.id_komentar && (
            <div style={{ display: 'flex', gap: 6, marginTop: 9 }}>
              <input
                value={replyText}
                maxLength={255}
                placeholder={`Balas ${comment.nama || 'komentar'}...`}
                onChange={(event) => setReplyText(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Enter') submitComment(replyText, comment.id_komentar); }}
                style={inputStyle}
              />
              <button type="button" disabled={loading} onClick={() => submitComment(replyText, comment.id_komentar)} style={sendButton}>Kirim</button>
              <button type="button" onClick={() => setReplyTo(null)} style={cancelButton}>Batal</button>
            </div>
          )}
        </div>
        {renderComments(comment.id_komentar, depth + 1)}
      </div>
    ))
  );

  return (
    <section aria-label="Diskusi laporan">
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={isiKomentar}
          maxLength={255}
          placeholder="Tulis komentar..."
          onChange={(event) => setIsiKomentar(event.target.value)}
          onKeyDown={(event) => { if (event.key === 'Enter') submitComment(isiKomentar); }}
          style={inputStyle}
        />
        <button type="button" disabled={loading || !isiKomentar.trim()} onClick={() => submitComment(isiKomentar)} style={sendButton}>
          {loading ? 'Mengirim...' : 'Kirim'}
        </button>
      </div>
      {message && <p style={{ color: '#64748b', fontSize: 12 }}>{message}</p>}
      <div>{komentarList.length ? renderComments() : <p style={{ color: '#94a3b8', fontSize: 13 }}>Belum ada komentar.</p>}</div>
    </section>
  );
};

const inputStyle = { flex: 1, minWidth: 0, padding: '9px 10px', border: '1px solid #cbd5e1', borderRadius: 8 };
const sendButton = { padding: '8px 12px', border: 0, borderRadius: 8, background: '#2563eb', color: '#fff', cursor: 'pointer' };
const cancelButton = { padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff', cursor: 'pointer' };
const linkButton = { padding: 0, border: 0, background: 'transparent', color: '#2563eb', fontSize: 12, cursor: 'pointer' };

export default KomentarSection;
