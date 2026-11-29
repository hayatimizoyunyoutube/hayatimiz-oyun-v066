// Arama kutusu. Gönderimde üst bileşene temizlenmiş terimi verir.

import { useState } from 'react';

export default function SearchForm({ compact = false, onSubmit, placeholder = 'Video, seri, tür veya etiket ara...' }) {
  const [terim, setTerim] = useState('');
  return (
    <form
      className={compact ? 'searchForm compact' : 'searchForm'}
      onSubmit={(olay) => {
        olay.preventDefault();
        onSubmit(terim.trim());
      }}
    >
      <span aria-hidden="true">🔎</span>
      <input
        value={terim}
        onChange={(olay) => setTerim(olay.target.value)}
        name="q"
        placeholder={placeholder}
        aria-label="Video ara"
      />
      <button className="btn primary" type="submit">Videolarda Ara</button>
    </form>
  );
}
