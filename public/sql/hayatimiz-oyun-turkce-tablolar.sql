-- HAYATIMIZ OYUN — SUPABASE TÜRKÇE ŞEMA
-- Sürüm: v0.6.6 site modeli · 29.11.2026
--
-- Yalnızca bu 10 Türkçe tablo DROP edilip boş olarak yeniden kurulur.
-- public şemasındaki başka tablolara, auth.users, storage ve diğer şemalara dokunulmaz.
-- Örnek/sahte veri eklenmez; tablolar boş kalır.
-- Bu dosyayı Supabase SQL Editor > New query içinde çalıştır.

begin;

-- Yalnızca uygulamanın kullandığı tablolar; yeniden çalıştırım güvenlidir.
drop table if exists public.roller cascade;
drop table if exists public.videolar cascade;
drop table if exists public.seriler cascade;
drop table if exists public.oynatma_listeleri cascade;
drop table if exists public.yayin_takvimi cascade;
drop table if exists public.kullanicilar cascade;
drop table if exists public.guncelleme_notlari cascade;
drop table if exists public.bakim_ayarlari cascade;
drop table if exists public.aktiviteler cascade;
drop table if exists public.site_ayarlari cascade;

-- Ortak güncelleme zamanı tetikleyicisi.
create or replace function public.guncelleme_zamanini_ayarla()
returns trigger
language plpgsql
as $$
begin
  new.guncelleme_tarihi := now();
  return new;
end;
$$;

-- 01 — Rol tanımları. Site sabitleriyle birebir eşleşir; örnek kayıt eklenmez.
create table public.roller (
  anahtar text primary key,
  etiket text not null,
  grup text not null,
  aciklama text not null default '',
  yonetim_erisimi boolean not null default false,
  atanabilir boolean not null default false
);

-- 02 — Videolar. Site arşivinin tamamı; dizi/sezon ve gerçek YouTube alanları dahil.
create table public.videolar (
  id text primary key,
  baslik text not null,
  durum text not null default 'Planlandı',
  tur text not null default '',
  seri_adi text not null default '',
  seri_sira integer not null default 0,
  sezon_adi text not null default '',
  sezon_no integer not null default 0,
  seri_elle boolean not null default false,
  platformlar text not null default '',
  kapak_url text not null default '',
  cikis_tarihi text not null default '',
  bolum_sayisi integer not null default 0,
  izlenen_bolum integer not null default 0,
  playlist_url text not null default '',
  youtube_id text not null default '',
  youtube_url text not null default '',
  youtube_yayin_tarihi text not null default '',
  canli_yayin boolean not null default false,
  kaynak text not null default '',
  rawg_id text not null default '',
  rawg_slug text not null default '',
  steam_app_id text not null default '',
  puan text not null default '',
  meta_kaynagi text not null default '',
  hikaye text not null default '',
  karakter_mekan text not null default '',
  aciklama text not null default '',
  etiketler text not null default '',
  olusturma_tarihi timestamptz not null default now(),
  guncelleme_tarihi timestamptz not null default now()
);

create index videolar_durum_idx on public.videolar (durum);
create index videolar_seri_idx on public.videolar (seri_adi, sezon_adi);
create index videolar_youtube_id_idx on public.videolar (youtube_id);

-- 03 — Seriler. Site oynatma listelerini seri adına göre gruplar.
create table public.seriler (
  id text primary key,
  ad text not null,
  aciklama text not null default '',
  kapak_url text not null default '',
  olusturma_tarihi timestamptz not null default now(),
  guncelleme_tarihi timestamptz not null default now()
);

-- 04 — Oynatma listeleri. Gerçek YouTube listeleri kaynak='YouTube' ile saklanır;
-- kaynak='Yerel' satırları videolardan türetilen gruplardır.
create table public.oynatma_listeleri (
  id text primary key,
  ad text not null,
  tur text not null default 'genel',
  video_ids text[] not null default '{}',
  video_sayisi integer not null default 0,
  kapak_url text not null default '',
  kaynak text not null default 'Yerel',
  youtube_url text not null default '',
  olusturma_tarihi timestamptz not null default now(),
  guncelleme_tarihi timestamptz not null default now()
);

create index oynatma_listeleri_tur_idx on public.oynatma_listeleri (tur);
create index oynatma_listeleri_kaynak_idx on public.oynatma_listeleri (kaynak);

-- 05 — Yayın takvimi.
create table public.yayin_takvimi (
  id text primary key,
  baslik text not null,
  tarih text not null default '',
  saat text not null default '20:00',
  tur text not null default 'Yayın',
  oyun_basligi text not null default '',
  bolum_no text not null default '',
  video_url text not null default '',
  olusturma_tarihi timestamptz not null default now()
);

create index yayin_takvimi_tarih_idx on public.yayin_takvimi (tarih);

-- 06 — Kullanıcılar ve yetkiler. E-posta birincil anahtardır.
create table public.kullanicilar (
  e_posta text primary key,
  ad text not null default '',
  sifre text not null default '',
  rol text not null default 'uye',
  olusturma_tarihi timestamptz not null default now(),
  guncelleme_tarihi timestamptz not null default now()
);

-- 07 — Güncelleme notları.
create table public.guncelleme_notlari (
  id text primary key,
  surum text not null default '',
  durum text not null default 'Tamamlandı',
  baslik text not null,
  ozet text not null default '',
  olusturma_tarihi timestamptz not null default now()
);

-- 08 — Bakım ayarları. Tek satır kullanılır; boş başlangıç = bakım kapalı.
create table public.bakim_ayarlari (
  id text primary key,
  etkin boolean not null default false,
  yuzde integer not null default 0,
  mesaj text not null default '',
  tahmini_acilis text not null default '',
  bitis_tarihi text not null default '',
  guncelleme_tarihi timestamptz not null default now()
);

-- 09 — Yönetim aktivitesi.
create table public.aktiviteler (
  id text primary key,
  olay text not null,
  detay text not null default '',
  aktor text not null default '',
  tarih timestamptz not null default now()
);

create index aktiviteler_tarih_idx on public.aktiviteler (tarih desc);

-- 10 — Site ayarları (anahtar/değer). Sürüm, referans sürüm, kurucu ve düzenleme işaretleri.
create table public.site_ayarlari (
  anahtar text primary key,
  deger text not null default '',
  guncelleme_tarihi timestamptz not null default now()
);

-- Güncelleme tetikleyicileri.
create trigger videolar_zaman before update on public.videolar
  for each row execute function public.guncelleme_zamanini_ayarla();
create trigger seriler_zaman before update on public.seriler
  for each row execute function public.guncelleme_zamanini_ayarla();
create trigger oynatma_listeleri_zaman before update on public.oynatma_listeleri
  for each row execute function public.guncelleme_zamanini_ayarla();
create trigger kullanicilar_zaman before update on public.kullanicilar
  for each row execute function public.guncelleme_zamanini_ayarla();
create trigger bakim_zaman before update on public.bakim_ayarlari
  for each row execute function public.guncelleme_zamanini_ayarla();
create trigger site_ayarlari_zaman before update on public.site_ayarlari
  for each row execute function public.guncelleme_zamanini_ayarla();

-- Satır düzeyi güvenlik. service_role anahtarı RLS'i bypass eder.
alter table public.roller enable row level security;
alter table public.videolar enable row level security;
alter table public.seriler enable row level security;
alter table public.oynatma_listeleri enable row level security;
alter table public.yayin_takvimi enable row level security;
alter table public.kullanicilar enable row level security;
alter table public.guncelleme_notlari enable row level security;
alter table public.bakim_ayarlari enable row level security;
alter table public.aktiviteler enable row level security;
alter table public.site_ayarlari enable row level security;

-- Public içerik okunabilir; yönetim tabloları yalnızca sunucu tarafındaki service_role ile yazılır/okunur.
create policy "roller_herkes_okur" on public.roller
  for select to anon, authenticated using (true);
create policy "videolar_herkes_okur" on public.videolar
  for select to anon, authenticated using (true);
create policy "seriler_herkes_okur" on public.seriler
  for select to anon, authenticated using (true);
create policy "oynatma_listeleri_herkes_okur" on public.oynatma_listeleri
  for select to anon, authenticated using (true);
create policy "yayin_takvimi_herkes_okur" on public.yayin_takvimi
  for select to anon, authenticated using (true);
create policy "guncelleme_notlari_herkes_okur" on public.guncelleme_notlari
  for select to anon, authenticated using (true);

commit;

-- Sonuç: 10 boş Türkçe tablo, 7 indeks, 6 public okuma politikası, 6 güncelleme tetikleyicisi.
-- Site bu şemayı SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY ayarlandığında kullanır.
