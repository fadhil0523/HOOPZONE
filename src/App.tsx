import React, { useState } from 'react';
import {
  MapPin,
  Clock,
  Plus,
  Users,
  Search,
  Calendar,
  X,
  Navigation,
} from 'lucide-react';
import { INITIAL_COURTS } from './MockData';
import { type BasketballCourt, type PlayerSchedule } from './Types';

export default function App() {
  const [courts, setCourts] = useState<BasketballCourt[]>(INITIAL_COURTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'All' | 'Indoor' | 'Outdoor'>('All');
  const [selectedCourtId, setSelectedCourtId] = useState<string | null>(null);

  // State untuk form tambah jadwal
  const today = new Date().toISOString().split('T')[0];
  const [playerName, setPlayerName] = useState('');
  const [date, setDate] = useState(today);
  const [startTime, setStartTime] = useState('17:00');
  const [endTime, setEndTime] = useState('19:00');
  const [note, setNote] = useState('');

  // Filter & urutkan court berdasarkan jarak terdekat
  const filteredCourts = courts
    .filter((court) => {
      const matchesSearch =
        court.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        court.address.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = filterType === 'All' || court.type === filterType;
      return matchesSearch && matchesType;
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);

  const selectedCourt = courts.find((c) => c.id === selectedCourtId);

  // Handler tambah jadwal main baru
  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourtId || !playerName.trim()) return;

    const newSchedule: PlayerSchedule = {
      id: `sch-${Date.now()}`,
      playerName: playerName.trim(),
      date,
      startTime,
      endTime,
      note: note.trim(),
    };

    setCourts((prevCourts) =>
      prevCourts.map((court) =>
        court.id === selectedCourtId
          ? { ...court, schedules: [...court.schedules, newSchedule] }
          : court
      )
    );

    // Reset form & tutup modal
    setPlayerName('');
    setNote('');
    setSelectedCourtId(null);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900 antialiased selection:bg-orange-100 selection:text-orange-900">
      {/* Minimalist Glass Navbar */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-zinc-200/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white font-bold text-base shadow-xs">
              🏀
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-zinc-900 leading-none">
                HoopZone
              </h1>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Court Finder & Pickup Schedule
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 bg-zinc-100 px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Terdekat
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* Search & Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari lapangan atau lokasi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-zinc-200/90 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100 transition"
            />
          </div>

          {/* Segmented Filter */}
          <div className="inline-flex p-1 bg-zinc-200/60 rounded-xl self-start sm:self-auto">
            {(['All', 'Indoor', 'Outdoor'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  filterType === type
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {type === 'All' ? 'Semua' : type}
              </button>
            ))}
          </div>
        </div>

        {/* Daftar Lapangan */}
        <div className="space-y-5">
          {filteredCourts.map((court) => {
            const hasPlayers = court.schedules.length > 0;

            return (
              <article
                key={court.id}
                className="bg-white border border-zinc-200/80 rounded-2xl p-5 sm:p-6 transition duration-200 hover:border-zinc-300 hover:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)]"
              >
                {/* Header Kartu Lapangan */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold tracking-tight text-zinc-900">
                        {court.name}
                      </h2>
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${
                          court.type === 'Indoor'
                            ? 'bg-sky-50 text-sky-700 border-sky-200/60'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200/60'
                        }`}
                      >
                        {court.type}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                        {court.address}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md">
                        <Navigation className="w-3 h-3" />
                        {court.distanceKm} km
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedCourtId(court.id)}
                    className="inline-flex items-center justify-center gap-1.5 bg-zinc-900 hover:bg-orange-600 text-white text-xs font-medium px-4 py-2.5 rounded-xl transition-colors duration-200 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambah Jadwal
                  </button>
                </div>

                {/* Divider Halus */}
                <div className="my-4 border-t border-zinc-100" />

                {/* Bagian Jadwal Player */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-medium text-zinc-500 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-zinc-400" />
                      Jadwal Player
                    </h3>
                    {hasPlayers && (
                      <span className="text-[11px] font-medium text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-full">
                        {court.schedules.length} sesi
                      </span>
                    )}
                  </div>

                  {!hasPlayers ? (
                    <div className="py-4 px-4 rounded-xl bg-zinc-50/80 border border-dashed border-zinc-200 text-center">
                      <p className="text-xs text-zinc-400">
                        Belum ada jadwal main di lapangan ini.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {court.schedules.map((sch) => (
                        <div
                          key={sch.id}
                          className="group bg-zinc-50/70 hover:bg-orange-50/40 border border-zinc-200/70 hover:border-orange-200/80 rounded-xl p-3.5 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              {/* Avatar Inisial Simpel */}
                              <div className="w-6 h-6 rounded-full bg-orange-100 text-orange-700 font-semibold text-xs flex items-center justify-center shrink-0">
                                {sch.playerName.charAt(0).toUpperCase()}
                              </div>
                              <span className="font-medium text-sm text-zinc-800 truncate">
                                {sch.playerName}
                              </span>
                            </div>

                            <span className="text-[11px] font-semibold text-orange-700 bg-orange-100/80 px-2 py-0.5 rounded-md inline-flex items-center gap-1 shrink-0">
                              <Clock className="w-3 h-3" />
                              {sch.startTime}–{sch.endTime}
                            </span>
                          </div>

                          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-zinc-400">
                            <Calendar className="w-3 h-3" />
                            <span>{sch.date}</span>
                          </div>

                          {sch.note && (
                            <p className="mt-2 text-xs text-zinc-600 leading-relaxed bg-white px-2.5 py-1.5 rounded-lg border border-zinc-200/60">
                              {sch.note}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}

          {filteredCourts.length === 0 && (
            <div className="text-center py-16 bg-white border border-zinc-200/80 rounded-2xl">
              <p className="text-sm font-medium text-zinc-600">Lapangan tidak ditemukan</p>
              <p className="text-xs text-zinc-400 mt-1">
                Coba ubah kata kunci pencarian atau filter tipe lapangan.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Modal Form Tambah Jadwal */}
      {selectedCourt && (
        <div
          className="fixed inset-0 bg-zinc-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedCourtId(null)}
        >
          <div
            className="bg-white border border-zinc-200 rounded-2xl max-w-md w-full p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold text-zinc-900">
                  Set Jadwal Main
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {selectedCourt.name}
                </p>
              </div>
              <button
                onClick={() => setSelectedCourtId(null)}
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
                  placeholder="Contoh: Andi / Tim Hore"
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
                  onClick={() => setSelectedCourtId(null)}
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