import React, { useState, useEffect } from 'react';
import {
  Routes,
  Route,
  useNavigate,
  useParams,
  Link,
} from 'react-router-dom';
import {
  MapPin,
  Clock,
  Plus,
  Users,
  Search,
  Calendar,
  X,
  Navigation,
  LogIn,
  LogOut,
  Building2,
  ExternalLink,
  Check,
  Flame,
  ArrowLeft,
  Banknote,
  Trophy,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { INITIAL_COURTS } from './MockData';
import { type BasketballCourt, type PlayerSchedule, type User } from './Types';

// Helper cek apakah jadwal sedang berlangsung sekarang (LIVE)
const isScheduleLive = (sch: PlayerSchedule, todayStr: string) => {
  if (sch.date !== todayStr) return false;
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const [startH, startM] = sch.startTime.split(':').map(Number);
  const [endH, endM] = sch.endTime.split(':').map(Number);
  const startTotal = startH * 60 + startM;
  const endTotal = endH * 60 + endM;

  return currentMinutes >= startTotal && currentMinutes <= endTotal;
};

// =========================================================
// KOMPONEN HALAMAN 1: DAFTAR COURT (Route: "/")
// =========================================================
interface CourtListPageProps {
  courts: BasketballCourt[];
  currentUser: User | null;
  today: string;
  tomorrow: string;
  onOpenAddCourt: () => void;
  onOpenSchedule: (courtId: string) => void;
  onToggleJoin: (courtId: string, scheduleId: string) => void;
}

function CourtListPage({
  courts,
  currentUser,
  today,
  tomorrow,
  onOpenAddCourt,
  onOpenSchedule,
  onToggleJoin,
}: CourtListPageProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'All' | 'Indoor' | 'Outdoor'>('All');
  const [dateFilter, setDateFilter] = useState<'ALL' | 'TODAY' | 'TOMORROW'>('ALL');
  const [sortBy, setSortBy] = useState<'NEAREST' | 'ACTIVE'>('NEAREST');

  const processedCourts = courts
    .filter((court) => {
      const matchesSearch =
        court.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        court.address.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = filterType === 'All' || court.type === filterType;
      return matchesSearch && matchesType;
    })
    .map((court) => {
      const visibleSchedules = court.schedules.filter((sch) => {
        if (dateFilter === 'TODAY') return sch.date === today;
        if (dateFilter === 'TOMORROW') return sch.date === tomorrow;
        return true;
      });
      return { ...court, visibleSchedules };
    })
    .sort((a, b) => {
      if (sortBy === 'ACTIVE') {
        return b.visibleSchedules.length - a.visibleSchedules.length;
      }
      return a.distanceKm - b.distanceKm;
    });

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-7">
      {/* Search & Tambah Court */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari nama lapangan atau area..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100 transition"
          />
        </div>

        <button
          onClick={onOpenAddCourt}
          className="inline-flex items-center justify-center gap-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs transition cursor-pointer shrink-0"
        >
          <Building2 className="w-4 h-4" />
          + Tambah Court
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-7 pb-4 border-b border-zinc-200/70">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 bg-zinc-200/60 rounded-xl">
            {(['All', 'Indoor', 'Outdoor'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                  filterType === type
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {type === 'All' ? 'Semua' : type}
              </button>
            ))}
          </div>

          <div className="inline-flex p-1 bg-zinc-200/60 rounded-xl">
            {[
              { id: 'ALL', label: 'Semua Hari' },
              { id: 'TODAY', label: 'Hari Ini' },
              { id: 'TOMORROW', label: 'Besok' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setDateFilter(tab.id as 'ALL' | 'TODAY' | 'TOMORROW')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                  dateFilter === tab.id
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => setSortBy(sortBy === 'NEAREST' ? 'ACTIVE' : 'NEAREST')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 bg-white border border-zinc-200 px-3 py-1.5 rounded-xl transition cursor-pointer"
        >
          {sortBy === 'NEAREST' ? (
            <>
              <Navigation className="w-3.5 h-3.5 text-orange-500" />
              Urut: Terdekat
            </>
          ) : (
            <>
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              Urut: Paling Ramai
            </>
          )}
        </button>
      </div>

      {/* Daftar Lapangan */}
      <div className="space-y-5">
        {processedCourts.map((court) => {
          const hasLiveSession = court.visibleSchedules.some((s) =>
            isScheduleLive(s, today)
          );

          return (
            <article
              key={court.id}
              onClick={() => navigate(`/court/${court.id}`)}
              className={`group/card bg-white border rounded-2xl p-5 sm:p-6 transition duration-200 cursor-pointer ${
                hasLiveSession
                  ? 'border-emerald-300/80 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.08)]'
                  : 'border-zinc-200/80 hover:border-orange-300 hover:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.06)]'
              }`}
            >
              {/* Header Kartu */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold tracking-tight text-zinc-900 group-hover/card:text-orange-600 transition-colors flex items-center gap-1">
                      {court.name}
                      <ChevronRight className="w-4 h-4 text-zinc-300 group-hover/card:text-orange-500 group-hover/card:translate-x-0.5 transition-all" />
                    </h2>

                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${
                        court.type === 'Indoor'
                          ? 'bg-sky-50 text-sky-700 border-sky-200/60'
                          : 'bg-amber-50 text-amber-700 border-amber-200/60'
                      }`}
                    >
                      {court.type}
                    </span>

                    {hasLiveSession && (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                        Sedang Main
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-zinc-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span>{court.address}</span>
                    </span>

                    <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md">
                      <Navigation className="w-3 h-3" />
                      {court.distanceKm} km
                    </span>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenSchedule(court.id);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 bg-zinc-900 hover:bg-orange-600 text-white text-xs font-medium px-4 py-2.5 rounded-xl transition-colors duration-200 cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Set Jadwal
                </button>
              </div>

              {/* Divider */}
              <div className="my-4 border-t border-zinc-100" />

              {/* List Jadwal Player */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-medium text-zinc-500 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-zinc-400" />
                    Jadwal Player
                  </h3>
                  <span className="text-[11px] font-medium text-orange-600 group-hover/card:underline">
                    Lihat detail & peta →
                  </span>
                </div>

                {court.visibleSchedules.length === 0 ? (
                  <div className="py-4 px-4 rounded-xl bg-zinc-50/80 border border-dashed border-zinc-200 text-center">
                    <p className="text-xs text-zinc-400">
                      Belum ada jadwal main untuk filter ini.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {court.visibleSchedules.map((sch) => {
                      const live = isScheduleLive(sch, today);
                      const participants = sch.participants || [];
                      const isJoined = currentUser
                        ? participants.includes(currentUser.name)
                        : false;

                      return (
                        <div
                          key={sch.id}
                          onClick={(e) => e.stopPropagation()}
                          className={`rounded-xl p-3.5 border transition-colors flex flex-col justify-between cursor-default ${
                            live
                              ? 'bg-emerald-50/40 border-emerald-200/80'
                              : 'bg-zinc-50/70 border-zinc-200/70'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <div className="w-6 h-6 rounded-full bg-orange-100 text-orange-700 font-semibold text-xs flex items-center justify-center shrink-0">
                                  {sch.playerName.charAt(0).toUpperCase()}
                                </div>
                                <span className="font-medium text-sm text-zinc-800 truncate">
                                  {sch.playerName}
                                </span>
                              </div>

                              <span
                                className={`text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-md inline-flex items-center gap-1 shrink-0 ${
                                  live
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-orange-100/80 text-orange-700'
                                }`}
                              >
                                <Clock className="w-3 h-3" />
                                {sch.startTime}–{sch.endTime}
                              </span>
                            </div>

                            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-zinc-400">
                              <Calendar className="w-3 h-3" />
                              <span>{sch.date === today ? 'Hari Ini' : sch.date}</span>
                            </div>

                            {sch.note && (
                              <p className="mt-2 text-xs text-zinc-600 leading-relaxed bg-white px-2.5 py-1.5 rounded-lg border border-zinc-200/60">
                                {sch.note}
                              </p>
                            )}
                          </div>

                          <div className="mt-3 pt-2.5 border-t border-zinc-200/60 flex items-center justify-between gap-2">
                            <span className="text-[11px] text-zinc-500">
                              {participants.length > 0
                                ? `+${participants.length} ikut (${participants.join(', ')})`
                                : 'Terbuka untuk gabung'}
                            </span>

                            <button
                              onClick={() => onToggleJoin(court.id, sch.id)}
                              className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg transition cursor-pointer shrink-0 ${
                                isJoined
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-white hover:bg-orange-50 text-zinc-700 hover:text-orange-700 border border-zinc-200'
                              }`}
                            >
                              {isJoined ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  Ikut
                                </>
                              ) : (
                                '+ Ikut'
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </article>
          );
        })}

        {processedCourts.length === 0 && (
          <div className="text-center py-16 bg-white border border-zinc-200/80 rounded-2xl">
            <p className="text-sm font-medium text-zinc-600">Lapangan tidak ditemukan</p>
            <p className="text-xs text-zinc-400 mt-1">
              Coba ubah filter pencarian atau tambahkan court baru.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

// =========================================================
// KOMPONEN HALAMAN 2: DETAIL COURT & MAPS (Route: "/court/:id")
// =========================================================
interface CourtDetailPageProps {
  courts: BasketballCourt[];
  currentUser: User | null;
  today: string;
  onOpenSchedule: (courtId: string) => void;
  onToggleJoin: (courtId: string, scheduleId: string) => void;
}

function CourtDetailPage({
  courts,
  currentUser,
  today,
  onOpenSchedule,
  onToggleJoin,
}: CourtDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const court = courts.find((c) => c.id === id);

  if (!court) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="bg-white border border-zinc-200 rounded-2xl p-8">
          <h2 className="text-lg font-semibold text-zinc-900">Lapangan tidak ditemukan</h2>
          <p className="text-xs text-zinc-500 mt-1 mb-5">
            Data lapangan mungkin sudah dihapus atau URL tidak valid.
          </p>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 bg-zinc-900 text-white text-xs font-medium px-4 py-2.5 rounded-xl cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke Beranda
          </button>
        </div>
      </main>
    );
  }

  const mapsQuery = encodeURIComponent(`${court.name} ${court.address}`);

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-7 space-y-6">
      {/* Tombol Kembali */}
      <button
        onClick={() => navigate('/')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 bg-white border border-zinc-200 px-3.5 py-2 rounded-xl transition cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Kembali ke Daftar Court
      </button>

      {/* Card Informasi Utama Court */}
      <section className="bg-white border border-zinc-200/80 rounded-2xl p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-xs font-medium px-2.5 py-0.5 rounded-md border ${
                  court.type === 'Indoor'
                    ? 'bg-sky-50 text-sky-700 border-sky-200/60'
                    : 'bg-amber-50 text-amber-700 border-amber-200/60'
                }`}
              >
                {court.type}
              </span>

              <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-md">
                <Navigation className="w-3 h-3" />
                {court.distanceKm} km dari lokasimu
              </span>

              {court.schedules.some((s) => isScheduleLive(s, today)) && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  Sedang Ramai Sekarang
                </span>
              )}
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              {court.name}
            </h1>

            <p className="text-sm text-zinc-500 flex items-start gap-1.5">
              <MapPin className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
              <span>{court.address}</span>
            </p>
          </div>

          <button
            onClick={() => onOpenSchedule(court.id)}
            className="inline-flex items-center justify-center gap-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs transition cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            Set Jadwal di Sini
          </button>
        </div>

        {/* Grid Spesifikasi & Detail Lapangan */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-6 border-t border-zinc-100">
          <div className="bg-zinc-50/80 border border-zinc-200/60 rounded-xl p-3.5">
            <span className="text-[11px] font-medium text-zinc-400 flex items-center gap-1.5">
              <Banknote className="w-3.5 h-3.5 text-zinc-400" />
              Biaya / Tarif
            </span>
            <p className="text-sm font-semibold text-zinc-800 mt-1">
              {court.priceInfo || 'Gratis / Umum'}
            </p>
          </div>

          <div className="bg-zinc-50/80 border border-zinc-200/60 rounded-xl p-3.5">
            <span className="text-[11px] font-medium text-zinc-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-zinc-400" />
              Jam Operasional
            </span>
            <p className="text-sm font-semibold text-zinc-800 mt-1">
              {court.openHours || '06:00 - 22:00'}
            </p>
          </div>

          <div className="bg-zinc-50/80 border border-zinc-200/60 rounded-xl p-3.5">
            <span className="text-[11px] font-medium text-zinc-400 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-zinc-400" />
              Jumlah Ring
            </span>
            <p className="text-sm font-semibold text-zinc-800 mt-1">
              {court.hoopsCount || 2} Ring Basket
            </p>
          </div>
        </div>

        {/* Fasilitas */}
        {court.facilities && court.facilities.length > 0 && (
          <div className="mt-5">
            <span className="text-xs font-medium text-zinc-500 flex items-center gap-1.5 mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-orange-500" />
              Fasilitas Lapangan
            </span>
            <div className="flex flex-wrap gap-2">
              {court.facilities.map((facility, index) => (
                <span
                  key={index}
                  className="text-xs font-medium text-zinc-700 bg-zinc-100 px-3 py-1 rounded-lg"
                >
                  {facility}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Section Google Maps Interaktif */}
      <section className="bg-white border border-zinc-200/80 rounded-2xl p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-zinc-900">Lokasi Google Maps</h2>
            <p className="text-xs text-zinc-500">
              Cek rute dan titik lokasi lapangan secara langsung
            </p>
          </div>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-orange-600 hover:text-orange-700 bg-orange-50 hover:bg-orange-100/80 px-3.5 py-2 rounded-xl transition shrink-0"
          >
            <span>Buka App Maps</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="w-full h-72 sm:h-80 rounded-xl overflow-hidden border border-zinc-200 bg-zinc-100">
          <iframe
            title={`Peta ${court.name}`}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://maps.google.com/maps?q=${mapsQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
          />
        </div>
      </section>

      {/* Section Jadwal Main di Lapangan Ini */}
      <section className="bg-white border border-zinc-200/80 rounded-2xl p-5 sm:p-6 shadow-xs">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-zinc-900">
            Jadwal Player ({court.schedules.length})
          </h2>
          <p className="text-xs text-zinc-500">
            Daftar pemain yang sudah menjadwalkan main di lapangan ini
          </p>
        </div>

        {court.schedules.length === 0 ? (
          <div className="py-8 px-4 rounded-xl bg-zinc-50/80 border border-dashed border-zinc-200 text-center">
            <p className="text-xs text-zinc-500">
              Belum ada jadwal main di lapangan ini. Klik{' '}
              <strong>Set Jadwal di Sini</strong> untuk mulai.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {court.schedules.map((sch) => {
              const live = isScheduleLive(sch, today);
              const participants = sch.participants || [];
              const isJoined = currentUser
                ? participants.includes(currentUser.name)
                : false;

              return (
                <div
                  key={sch.id}
                  className={`rounded-xl p-4 border transition-colors flex flex-col justify-between ${
                    live
                      ? 'bg-emerald-50/40 border-emerald-200/80'
                      : 'bg-zinc-50/70 border-zinc-200/70'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-6 h-6 rounded-full bg-orange-100 text-orange-700 font-semibold text-xs flex items-center justify-center shrink-0">
                          {sch.playerName.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-sm text-zinc-800 truncate">
                          {sch.playerName}
                        </span>
                      </div>

                      <span
                        className={`text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-md inline-flex items-center gap-1 shrink-0 ${
                          live
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-orange-100/80 text-orange-700'
                        }`}
                      >
                        <Clock className="w-3 h-3" />
                        {sch.startTime}–{sch.endTime}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-1.5 text-[11px] text-zinc-400">
                      <Calendar className="w-3 h-3" />
                      <span>{sch.date === today ? 'Hari Ini' : sch.date}</span>
                    </div>

                    {sch.note && (
                      <p className="mt-2.5 text-xs text-zinc-600 leading-relaxed bg-white px-3 py-2 rounded-lg border border-zinc-200/60">
                        {sch.note}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-zinc-200/60 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-zinc-500">
                      {participants.length > 0
                        ? `+${participants.length} ikut (${participants.join(', ')})`
                        : 'Terbuka untuk gabung'}
                    </span>

                    <button
                      onClick={() => onToggleJoin(court.id, sch.id)}
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg transition cursor-pointer shrink-0 ${
                        isJoined
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white hover:bg-orange-50 text-zinc-700 hover:text-orange-700 border border-zinc-200'
                      }`}
                    >
                      {isJoined ? (
                        <>
                          <Check className="w-3 h-3" />
                          Ikut
                        </>
                      ) : (
                        '+ Ikut'
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

// =========================================================
// ROOT APP COMPONENT (State Global, Navbar, Routes & Modals)
// =========================================================
export default function App() {
  const [courts, setCourts] = useState<BasketballCourt[]>(() => {
    const saved = localStorage.getItem('hoopzone_courts');
    return saved ? JSON.parse(saved) : INITIAL_COURTS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('hoopzone_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  useEffect(() => {
    localStorage.setItem('hoopzone_courts', JSON.stringify(courts));
  }, [courts]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('hoopzone_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('hoopzone_user');
    }
  }, [currentUser]);

  const today = new Date().toISOString().split('T')[0];
  const tomorrowObj = new Date();
  tomorrowObj.setDate(tomorrowObj.getDate() + 1);
  const tomorrow = tomorrowObj.toISOString().split('T')[0];

  // State Modal
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isAddCourtModalOpen, setIsAddCourtModalOpen] = useState(false);
  const [scheduleModalCourtId, setScheduleModalCourtId] = useState<string | null>(null);

  // State Form Login
  const [loginName, setLoginName] = useState('');
  const [loginEmail, setLoginEmail] = useState('');

  // State Form Tambah Court
  const [courtName, setCourtName] = useState('');
  const [courtAddress, setCourtAddress] = useState('');
  const [courtDistance, setCourtDistance] = useState('1.5');
  const [courtType, setCourtType] = useState<'Indoor' | 'Outdoor'>('Outdoor');
  const [courtPrice, setCourtPrice] = useState('Gratis');
  const [courtHours, setCourtHours] = useState('06:00 - 22:00');
  const [courtHoops, setCourtHoops] = useState('2');
  const [courtFacilities, setCourtFacilities] = useState('Lampu Malam, Parkir');

  // State Form Tambah Jadwal
  const [playerName, setPlayerName] = useState('');
  const [date, setDate] = useState(today);
  const [startTime, setStartTime] = useState('17:00');
  const [endTime, setEndTime] = useState('19:00');
  const [note, setNote] = useState('');

  const scheduleModalCourt = courts.find((c) => c.id === scheduleModalCourtId);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginName.trim() || !loginEmail.trim()) return;

    const user: User = { name: loginName.trim(), email: loginEmail.trim() };
    setCurrentUser(user);
    setPlayerName(user.name);
    setLoginName('');
    setLoginEmail('');
    setIsLoginModalOpen(false);
  };

  const openAddCourtModal = () => {
    if (!currentUser) return setIsLoginModalOpen(true);
    setIsAddCourtModalOpen(true);
  };

  const openScheduleModal = (courtId: string) => {
    if (!currentUser) return setIsLoginModalOpen(true);
    setPlayerName(currentUser.name);
    setScheduleModalCourtId(courtId);
  };

  const handleAddCourt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courtName.trim() || !courtAddress.trim()) return;

    const parsedFacilities = courtFacilities
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const newCourt: BasketballCourt = {
      id: `court-${Date.now()}`,
      name: courtName.trim(),
      address: courtAddress.trim(),
      distanceKm: parseFloat(courtDistance) || 1.0,
      type: courtType,
      priceInfo: courtPrice.trim() || 'Gratis',
      openHours: courtHours.trim() || '06:00 - 22:00',
      hoopsCount: parseInt(courtHoops, 10) || 2,
      facilities: parsedFacilities,
      schedules: [],
    };

    setCourts((prev) => [...prev, newCourt]);
    setCourtName('');
    setCourtAddress('');
    setCourtDistance('1.5');
    setIsAddCourtModalOpen(false);
  };

  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleModalCourtId || !playerName.trim()) return;

    const newSchedule: PlayerSchedule = {
      id: `sch-${Date.now()}`,
      playerName: playerName.trim(),
      date,
      startTime,
      endTime,
      note: note.trim(),
      participants: [],
    };

    setCourts((prevCourts) =>
      prevCourts.map((court) =>
        court.id === scheduleModalCourtId
          ? { ...court, schedules: [...court.schedules, newSchedule] }
          : court
      )
    );

    setNote('');
    setScheduleModalCourtId(null);
  };

  const handleToggleJoin = (courtId: string, scheduleId: string) => {
    if (!currentUser) return setIsLoginModalOpen(true);

    setCourts((prevCourts) =>
      prevCourts.map((court) => {
        if (court.id !== courtId) return court;
        return {
          ...court,
          schedules: court.schedules.map((sch) => {
            if (sch.id !== scheduleId) return sch;
            const currentParticipants = sch.participants || [];
            const alreadyJoined = currentParticipants.includes(currentUser.name);

            return {
              ...sch,
              participants: alreadyJoined
                ? currentParticipants.filter((name) => name !== currentUser.name)
                : [...currentParticipants, currentUser.name],
            };
          }),
        };
      })
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-zinc-900 antialiased selection:bg-orange-100 selection:text-orange-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 bg-white/85 backdrop-blur-md border-b border-zinc-200/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white text-base shadow-xs group-hover:scale-105 transition">
              🏀
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-zinc-900 leading-none">
                HoopZone
              </h1>
              <p className="text-[11px] text-zinc-500 mt-1 hidden sm:block">
                Cari lapangan & jadwal pickup game
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            {currentUser ? (
              <>
                <div className="flex items-center gap-2 bg-zinc-100/90 border border-zinc-200/60 px-3 py-1.5 rounded-full">
                  <div className="w-5 h-5 rounded-full bg-orange-600 text-white text-[11px] font-bold flex items-center justify-center">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs font-medium text-zinc-800 max-w-[110px] truncate">
                    {currentUser.name}
                  </span>
                </div>
                <button
                  onClick={() => setCurrentUser(null)}
                  title="Keluar"
                  className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2 rounded-xl transition cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                Masuk
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Routing Halaman */}
      <Routes>
        <Route
          path="/"
          element={
            <CourtListPage
              courts={courts}
              currentUser={currentUser}
              today={today}
              tomorrow={tomorrow}
              onOpenAddCourt={openAddCourtModal}
              onOpenSchedule={openScheduleModal}
              onToggleJoin={handleToggleJoin}
            />
          }
        />
        <Route
          path="/court/:id"
          element={
            <CourtDetailPage
              courts={courts}
              currentUser={currentUser}
              today={today}
              onOpenSchedule={openScheduleModal}
              onToggleJoin={handleToggleJoin}
            />
          }
        />
      </Routes>

      {/* --- MODAL LOGIN --- */}
      {isLoginModalOpen && (
        <div
          className="fixed inset-0 bg-zinc-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          onClick={() => setIsLoginModalOpen(false)}
        >
          <div
            className="bg-white border border-zinc-200 rounded-2xl max-w-sm w-full p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold text-zinc-900">Masuk ke HoopZone</h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Login untuk menambah court, jadwal, atau ikut main
                </p>
              </div>
              <button
                onClick={() => setIsLoginModalOpen(false)}
                className="p-1 text-zinc-400 hover:text-zinc-700 rounded-lg hover:bg-zinc-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Nama Panggilan / Tim
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Reza"
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-zinc-50/50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="reza@email.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-3.5 py-2 bg-zinc-50/50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100 transition"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 text-xs font-medium bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs transition cursor-pointer"
              >
                Masuk Sekarang
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL TAMBAH COURT --- */}
      {isAddCourtModalOpen && (
        <div
          className="fixed inset-0 bg-zinc-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          onClick={() => setIsAddCourtModalOpen(false)}
        >
          <div
            className="bg-white border border-zinc-200 rounded-2xl max-w-md w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold text-zinc-900">Tambah Court Baru</h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Lengkapi detail lapangan basket di sekitarmu
                </p>
              </div>
              <button
                onClick={() => setIsAddCourtModalOpen(false)}
                className="p-1 text-zinc-400 hover:text-zinc-700 rounded-lg hover:bg-zinc-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddCourt} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Nama Lapangan
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Lapangan Basket UI Depok"
                  value={courtName}
                  onChange={(e) => setCourtName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-zinc-50/50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Alamat Lengkap (untuk titik Google Maps)
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Jl. Margonda Raya, Depok"
                  value={courtAddress}
                  onChange={(e) => setCourtAddress(e.target.value)}
                  className="w-full px-3.5 py-2 bg-zinc-50/50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Tipe Lapangan
                  </label>
                  <select
                    value={courtType}
                    onChange={(e) => setCourtType(e.target.value as 'Indoor' | 'Outdoor')}
                    className="w-full px-3.5 py-2 bg-zinc-50/50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100 transition"
                  >
                    <option value="Outdoor">Outdoor</option>
                    <option value="Indoor">Indoor</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Estimasi Jarak (km)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    required
                    value={courtDistance}
                    onChange={(e) => setCourtDistance(e.target.value)}
                    className="w-full px-3.5 py-2 bg-zinc-50/50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Biaya / Tarif
                  </label>
                  <input
                    type="text"
                    placeholder="Gratis / Rp 150rb/jam"
                    value={courtPrice}
                    onChange={(e) => setCourtPrice(e.target.value)}
                    className="w-full px-3.5 py-2 bg-zinc-50/50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Jumlah Ring
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={courtHoops}
                    onChange={(e) => setCourtHoops(e.target.value)}
                    className="w-full px-3.5 py-2 bg-zinc-50/50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Jam Operasional
                </label>
                <input
                  type="text"
                  placeholder="06:00 - 22:00"
                  value={courtHours}
                  onChange={(e) => setCourtHours(e.target.value)}
                  className="w-full px-3.5 py-2 bg-zinc-50/50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Fasilitas <span className="text-zinc-400 font-normal">(pisahkan dengan koma)</span>
                </label>
                <input
                  type="text"
                  placeholder="Lampu Malam, Toilet, Parkir"
                  value={courtFacilities}
                  onChange={(e) => setCourtFacilities(e.target.value)}
                  className="w-full px-3.5 py-2 bg-zinc-50/50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100 transition"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setIsAddCourtModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100 rounded-xl transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs transition cursor-pointer"
                >
                  Simpan Court
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL SET JADWAL --- */}
      {scheduleModalCourt && (
        <div
          className="fixed inset-0 bg-zinc-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          onClick={() => setScheduleModalCourtId(null)}
        >
          <div
            className="bg-white border border-zinc-200 rounded-2xl max-w-md w-full p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold text-zinc-900">Set Jadwal Main</h2>
                <p className="text-xs text-zinc-500 mt-0.5">{scheduleModalCourt.name}</p>
              </div>
              <button
                onClick={() => setScheduleModalCourtId(null)}
                className="p-1 text-zinc-400 hover:text-zinc-700 rounded-lg hover:bg-zinc-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSchedule} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Nama Kamu / Tim
                </label>
                <input
                  type="text"
                  required
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-zinc-50/50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Tanggal
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2 bg-zinc-50/50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Jam Mulai
                  </label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3.5 py-2 bg-zinc-50/50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Jam Selesai
                  </label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3.5 py-2 bg-zinc-50/50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Catatan <span className="text-zinc-400 font-normal">(opsional)</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Cari lawan 3x3, bawa bola sendiri"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full px-3.5 py-2 bg-zinc-50/50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100 transition"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setScheduleModalCourtId(null)}
                  className="px-4 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100 rounded-xl transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs transition cursor-pointer"
                >
                  Simpan Jadwal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}