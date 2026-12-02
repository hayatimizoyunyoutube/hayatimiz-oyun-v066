'use client';

// Supabase yönetim ekranı. Yerel veriyi bozmaz; yalnızca açıkça tıklanan işlemde yazar.
// Anahtarlar tarayıcıya gelmez; tüm istekler kendi route handler'larımıza gider.

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Pill from '@/components/ui/Pill';
import SectionHead from '@/components/ui/SectionHead';
import StatCard from '@/components/ui/StatCard';
import { supabaseApi } from '@/lib/supabase/api';

const TABLOLAR = [
  ['roller', '👑 Roller', '10 rol, etiket ve erişim sınıfı'],
  ['videolar', '🎬 Videolar', 'Video arşivinin tamamı'],
  ['seriler', '🎬 Seriler', 'Seri adına göre gruplanan kayıtlar'],
  ['oynatma_listeleri', '📺 Oynatma Listeleri', 'Seri, tür ve genel liste grupları'],
  ['yayin_takvimi', '📅 Yayın Takvimi', 'Planlanan yayın ve video bağlantıları'],
  ['kullanicilar', '👥 Kullanıcılar', 'E-posta, ad, şifre ve rol'],
  ['guncelleme_notlari', '📝 Güncellemeler', 'Sürüm notları ve durumları'],
  ['bakim_ayarlari', '🛠️ Bakım Ayarları', 'Tek satırda bakım durumu'],
  ['aktiviteler', '📜 Aktiviteler', 'Yönetim işlem geçmişi'],
  ['site_ayarlari', '⚙️ Site Ayarları', 'Sürüm, kurucu, düzenleme ve kisi: kişisel anahtarları'],
];

function saat() {
  return new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function AdminSupabaseManager({ payload, onVeri, onBildir, onIcerikBosalt }) {
  const [durum, setDurum] = useState(null);
  const [mesaj, setMesaj] = useState('');
  const [hata, setHata] = useState('');
  const [islem, setIslem] = useState('');
  const [sonIslem, setSonIslem] = useState('Henüz işlem yok');

  async function durumAl() {
    setHata('');
    try {
      const sonuç = await supabaseApi('durum');
      setDurum(sonuç);
      setMesaj(sonuç.mesaj);
    } catch (hataDurum) {
      setDurum(hataDurum.veri || null);
      setHata(hataDurum.message);
      setMesaj('');
    }
  }

  useEffect(() => { durumAl(); }, []);

  async function calistir(etiket, iş, onay) {
    if (onay && typeof window !== 'undefined' && !window.confirm(onay)) return;
    setIslem(etiket);
    setHata('');
    setMesaj('');
    try {
      const sonuç = await iş();
      setMesaj(sonuç.mesaj);
      setSonIslem(`${etiket} • ${saat()}`);
      onBildir(sonuç.mesaj);
      await durumAl();
    } catch (hataIslem) {
      setHata(hataIslem.message);
      setSonIslem(`${etiket} başarısız • ${saat()}`);
    } finally {
      setIslem('');
    }
  }

  const hazir = Boolean(durum?.ayarlar?.hazir);
  const yukleniyor = durum === null;
  const bagli = Boolean(durum?.baglanti?.bagli || durum?.ok);
  const sayilar = durum?.sayilar || {};
  const toplamSatir = Object.values(sayilar).reduce((toplam, deger) => toplam + Number(deger || 0), 0);
  const yerelVideo = payload?.videolar?.length || 0;
  const mesajSinifi = hata
    ? 'panel supabaseMessage is-error'
    : mesaj
      ? 'panel supabaseMessage is-ok'
      : 'panel supabaseMessage';

  return (
    <>
      <SectionHead
        title="🗄️ Supabase Veri Merkezi"
        text="Türkçe tablolar, yerel veriyle birebir eşleşir. Site localStorage ile çalışmaya devam eder; Supabase yalnızca sen istediğinde yazılır veya okunur."
      >
        <button className="btn primary" type="button" disabled={Boolean(islem)} onClick={durumAl}>🔄 Durumu Yenile</button>
      </SectionHead>

      <div className="statsGrid supabaseStats">
        <StatCard value={hata ? 'Hata' : yukleniyor ? 'Kontrol ediliyor' : hazir ? (bagli ? 'Bağlı' : 'Hata') : 'Kurulmadı'} label="🔌 Bağlantı" note={hata ? 'İstek başarısız' : yukleniyor ? 'Sunucuya soruluyor' : hazir ? 'Sunucu ortamı okundu' : '.env.local gerekli'} />
        <StatCard value={yukleniyor ? '…' : hazir ? TABLOLAR.length : '—'} label="🗄️ Türkçe tablo" note="public şeması" />
        <StatCard value={toplamSatir} label="📊 Supabase satırı" note="Tüm tabloların toplamı" />
        <StatCard value={yerelVideo} label="🎬 Yerel video" note="Yükleme kaynağı" />
      </div>

      <div className="supabaseLayout">
        <section className="panel supabaseTables">
          <div className="sectionHead compact">
            <div>
              <h2>🧩 Tablo Eşlemesi</h2>
              <p>Her satır gerçek tablo adı, Türkçe karşılığı ve anlık kayıt sayısıyla gösterilir.</p>
            </div>
            <span className="badge">{TABLOLAR.length} tablo</span>
          </div>
          <div className="supabaseTableGrid">
            {TABLOLAR.map(([ad, etiket, detay]) => (
              <article className="supabaseTable" key={ad}>
                <div>
                  <b>{etiket}</b>
                  <small>{ad}</small>
                </div>
                <span>{yukleniyor ? '…' : hazir ? Number(sayilar[ad] || 0) : '—'}</span>
                <p>{detay}</p>
              </article>
            ))}
          </div>
        </section>

        <div className="supabaseSide">
          <section className="panel supabaseActions">
            <h2>🚀 İşlemler</h2>
            <p>Yükleme yerel veriyi Supabase'e eşitler. Çekme Supabase verisini yerel depolamaya yazar. İkisi de onay ister.</p>
            <div className="actions">
              <button className="btn" type="button" disabled={Boolean(islem)} onClick={durumAl}>🔌 Bağlantıyı Test Et</button>
              <button
                className="btn primary"
                type="button"
                disabled={Boolean(islem) || !hazir}
                onClick={() => calistir(
                  'Yükleme',
                  () => supabaseApi('veri', { method: 'POST', body: payload }),
                  'Supabase tabloları yerel veriyle eşitlenecek. Mevcut uzak kayıtlar değiştirilecek. Devam edilsin mi?',
                )}
              >⬆️ Yerel Veriyi Yükle</button>
              <button
                className="btn"
                type="button"
                disabled={Boolean(islem) || !hazir}
                onClick={() => calistir(
                  'Çekme',
                  async () => {
                    const sonuç = await supabaseApi('veri');
                    if (onVeri(sonuç.veri) === false) throw new Error('Yerel depolamaya yazılamadı; mevcut veriler korundu.');
                    return { mesaj: `${sonuç.veri.videolar.length} video, ${sonuç.veri.kullanicilar.length} kullanıcı yerel depolamaya alındı.` };
                  },
                  'Yerel video, kullanıcı, takvim, not ve aktivite kayıtları Supabase verisiyle değiştirilecek. Devam edilsin mi?',
                )}
              >⬇️ Supabase'den Çek</button>
              <button
                className="btn danger"
                type="button"
                disabled={Boolean(islem) || !hazir}
                onClick={() => calistir(
                  'Sıfırla ve Yeniden Getir',
                  async () => {
                    const önizleme = await supabaseApi('yenile');
                    const onay = typeof window !== 'undefined' && window.confirm(
                      `Tüm içerik silinip YouTube'dan yeniden getirilecek.\n\nKanalda ${önizleme.kanalVideo} video bulundu, arşivde ${önizleme.mevcutVideo} video var.\n\nElle düzenlenmiş seri/sezon kararları ve izlenme bilgileri korunur. Devam edilsin mi?`,
                    );
                    if (!onay) return { mesaj: 'İşlem iptal edildi; hiçbir kayıt silinmedi.' };
                    const sonuç = await supabaseApi('yenile', { method: 'POST' });
                    const veri = await supabaseApi('veri');
                    if (onVeri(veri.veri) === false) {
                      throw new Error('Yeniden getirildi ancak yerel depolamaya yazılamadı; sayfayı yenileyip Supabase\'den Çek deneyin.');
                    }
                    return { mesaj: sonuç.mesaj };
                  },
                )}
              >🔄 İçerikleri Sıfırla ve Yeniden Getir</button>
              <button
                className="btn danger"
                type="button"
                disabled={Boolean(islem) || !hazir}
                onClick={() => calistir(
                  'Tüm içeriği boşalt',
                  async () => {
                    // Videolar ve listeler boş gönderilir: Supabase'deki içerik silinir,
                    // kullanıcılar ve site ayarları yerel kayıttan geri yazılır.
                    const bosPayload = { ...payload, videolar: [], oynatmaListeleri: [] };
                    await supabaseApi('veri', { method: 'POST', body: bosPayload });
                    if (typeof onIcerikBosalt === 'function' && onIcerikBosalt() === false) {
                      throw new Error('Supabase boşaltıldı ancak bu tarayıcıdaki içerik silinemedi; sayfayı yenileyip tekrar deneyin.');
                    }
                    return { mesaj: 'Supabase ve bu tarayıcıdaki tüm videolar, oynatma listeleri ve seriler silindi. Kullanıcılar ve site ayarları korundu.' };
                  },
                  'Supabase’deki ve bu tarayıcıdaki TÜM videolar, oynatma listeleri ve seriler silinecek.\n\nKullanıcı hesapları ve site ayarları korunur. Bu işlem geri alınamaz; içerik ancak “Sıfırla ve Yeniden Getir” ile geri gelir.\n\nDevam edilsin mi?',
                )}
              >🧨 İçerikleri Tamamen Boşalt (Yerel + Supabase)</button>
            </div>
            <p className="muted">🔄 <b>Sıfırla ve Yeniden Getir:</b> Supabase'deki videolar, seriler ve oynatma listeleri boşaltılır; kanalın tüm YouTube videoları (tamamlanmış canlı yayınlar dahil) yeniden eklenir. İşlem öncesi kayıtlar bellekte yedeklenir, hata olursa geri yüklenir.</p>
            <p className="muted">🧨 <b>İçerikleri Tamamen Boşalt:</b> Videolar, oynatma listeleri ve seriler hem Supabase'den hem de bu tarayıcının yerel depolamasından silinir; site boş kalır. Kullanıcı hesapları ve site ayarları silinmez. İçeriği geri getirmek için “Sıfırla ve Yeniden Getir” kullanılır.</p>
          </section>

          <section className={mesajSinifi}>
            <h2>📡 Son Durum</h2>
            <p>{hata || mesaj || (yukleniyor ? 'Bağlantı kontrol ediliyor…' : hazir ? 'Bağlantı kontrol edildi.' : 'Ortam değişkenleri okunamadı.')}</p>
            <small>{sonIslem}</small>
            {islem ? <Pill tone="accent">{islem} sürüyor…</Pill> : null}
          </section>

          <section className="panel supabaseSetup">
            <h2>🔐 Kurulum</h2>
            <p>Anahtarlar yalnızca sunucuda okunur ve tarayıcıya gönderilmez. SQL dosyası Supabase SQL Editor'da bir kez çalıştırılır.</p>
            <ol>
              <li><code>public/sql/hayatimiz-oyun-turkce-tablolar.sql</code> dosyasını çalıştır.</li>
              <li><code>.env.local</code> içine <code>SUPABASE_URL</code> ve <code>SUPABASE_SERVICE_ROLE_KEY</code> yaz.</li>
              <li>Next.js sunucusunu yeniden başlatıp buradan test et.</li>
            </ol>
            <div className="actions">
              <Link className="btn" href="/yetkili-rehberi">👑 Yetkili Rehberi</Link>
              <Link className="btn" href="/yonetim/veri-sagligi">💾 Veri Sağlığı</Link>
            </div>
          </section>
        </div>
      </div>

      <section className="panel supabaseNote">
        <b>✅ Yerel veri korunur</b>
        <p>Bağlantı kurulmadıysa veya bir işlem başarısız olursa localStorage değişmez. Giriş oturumu da senkronize edilmez; yalnızca video, seri, oynatma listesi, kullanıcı, takvim, güncelleme, bakım ve aktivite kayıtları taşınır.</p>
      </section>
    </>
  );
}
