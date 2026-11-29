// Bölüm ilerlemesi çubuğu.

import { yüzde } from '@/lib/utils';

export default function Progress({ izlenen, toplam, gösterEtiket = true }) {
  const oran = yüzde(izlenen, toplam);
  return (
    <div className="progress">
      <i><span style={{ width: `${oran}%` }} /></i>
      {gösterEtiket ? <small>{izlenen}/{toplam} bölüm • %{oran} takip</small> : null}
    </div>
  );
}
