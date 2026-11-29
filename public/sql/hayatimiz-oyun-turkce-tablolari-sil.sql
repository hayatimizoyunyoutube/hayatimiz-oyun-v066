-- HAYATIMIZ OYUN — TÜRKÇE TABLOLARI KALDIR (YALNIZCA DROP)
-- Sürüm: v0.6.5 · 29.11.2026
--
-- ⚠️ GERİ DÖNÜŞSÜZ YIKICI İŞLEM
-- Uygulamanın kullandığı 10 Türkçe tablo CASCADE ile silinir.
-- Tablolar YENİDEN OLUŞTURULMAZ. Site Supabase'e okuma/yazma yapamaz hale gelir.
-- auth.users, storage ve diğer şemalara dokunulmaz.
--
-- Bu dosyayı Supabase SQL Editor > New query içinde çalıştır.
-- Önce alınan yedek: yedek/supabase-veri-2026-11-29.json
-- Alternatif (DROP + yeniden CREATE): hayatimiz-oyun-turkce-tablolar.sql

begin;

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

commit;
