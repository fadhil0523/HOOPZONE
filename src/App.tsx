import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';
import { INITIAL_COURTS } from './MockData';
import { type BasketballCourt, type PlayerSchedule, type User } from './Types';

export default function App() {
  // Load data courts & user dari localStorage jika ada
  const [courts, setCourts] = useState<BasketballCourt[]>(() => {
    const saved = localStorage.getItem('hoopzone_courts');
    return saved ? JSON.parse(saved) : INITIAL_COURTS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('hoopzone_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Simpan otomatis setiap ada perubahan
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

  // State Filter & Pencarian
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'All' | 'Indoor' | 'Outdoor'>('All');

  // State Kontrol Modal
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isAddCourtModalOpen, setIsAddCourtModalOpen] = useState(false);
  const [selectedCourtId, setSelectedCourtId] = useState<string | null>(null);

  // State Form Login
  const [loginName, setLoginName] = useState('');
  const [loginEmail, setLoginEmail] = useState('');

  // State Form Tambah Court
  const [courtName, setCourtName] = useState('');
  const [courtAddress, setCourtAddress] = useState('');
  const [courtDistance, setCourtDistance] = useState('1.5');
  const [courtType, setCourtType] = useState<'Indoor' | 'Outdoor'>('Outdoor');

  // State Form Tambah Jadwal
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

  // --- HANDLERS ---

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginName.trim() || !loginEmail.trim()) return;

    const user: User = {
      name: loginName.trim(),
      email: loginEmail.trim(),
    };
    setCurrentUser(user);
    setPlayerName(user.name); // Otomatis isi nama player saat pasang jadwal
    setLoginName('');
    setLoginEmail('');
    setIsLoginModalOpen(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  // Cek login sebelum membuka modal Tambah Court
  const openAddCourtModal = () => {
    if (!currentUser) {
      setIsLoginModalOpen(true);
      return;
    }
    setIsAddCourtModalOpen(true);
  };

  // Cek login sebelum membuka modal Set Jadwal
  const openScheduleModal = (courtId: string) => {
    if (!currentUser) {
      setIsLoginModalOpen(true);
      return;
    }
    setPlayerName(currentUser.name);
    setSelectedCourtId(courtId);
  };

  const handleAddCourt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courtName.trim() || !courtAddress.trim()) return;

    const newCourt: BasketballCourt = {
      id: `court-${Date.now()}`,
      name: courtName.trim(),
      address: courtAddress.trim(),
      distanceKm: parseFloat(courtDistance) || 1.0,
      type: courtType,
      schedules: [],
    };

    setCourts((prev) => [...prev, newCourt]);
    setCourtName('');
    setCourtAddress('');
    setCourtDistance('1.5');
    setCourtType('Outdoor');
    setIsAddCourtModalOpen(false);
  };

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

    setNote('');
    setSelectedCourtId(null);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900 antialiased selection:bg-orange-100 selection:text-orange-900">
      {/* Minimalist Glass Navbar */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-zinc-200/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white font-bold text-base shadow-xs">
              🏀
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-zinc-900 leading-none">
                HoopZone
              </h1>
              <p className="text-[11px] text-zinc-500 mt-0.5 hidden sm:block">
                Court Finder & Pickup Schedule
              </p>
            </div>
          </div>

          {/* Auth Controls */}
          <div className="flex items-center gap-2">
            {currentUser ? (
              <>
                <div className="flex items-center gap-2 bg-zinc-100 px-3 py-1.5 rounded-full">
                  <div className="w-5 h-5 rounded-full bg-orange-500 text-white text-[11px] font-bold flex items-center justify-center">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs font-medium text-zinc-700 max-w-[100px] truncate">
                    {currentUser.name}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  title="Keluar"
                  className="p-2 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-white px-3.5 py-2 rounded-xl transition cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                Masuk
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* Top Action Bar: Search, Filter & Tambah Court */}
        <div className="flex flex-col gap-3 mb-8">
          <div className="flex flex-col sm:flex-row gap-3">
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

            <button
              onClick={openAddCourtModal}
              className="inline-flex items-center justify-center gap-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-xs transition cursor-pointer shrink-0"
            >
              <Building2 className="w-4 h-4" />
              Tambah Court
            </button>
          </div>

          {/* Segmented Filter */}
          <div className="flex items-center justify-between">
            <div className="inline-flex p-1 bg-zinc-200/60 rounded-xl">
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

            <span className="text-xs text-zinc-400">
              {filteredCourts.length} lapangan ditemukan
            </span>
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
                    onClick={() => openScheduleModal(court.id)}
                    className="inline-flex items-center justify-center gap-1.5 bg-zinc-900 hover:bg-orange-600 text-white text-xs font-medium px-4 py-2.5 rounded-xl transition-colors duration-200 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Set Jadwal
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
                          className="bg-zinc-50/70 hover:bg-orange-50/40 border border-zinc-200/70 hover:border-orange-200/80 rounded-xl p-3.5 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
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
                Coba ubah kata kunci pencarian atau tambahkan lapangan baru.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* --- MODAL 1: LOGIN --- */}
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
                  Login untuk menambah court atau pasang jadwal main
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

      {/* --- MODAL 2: TAMBAH COURT BARU --- */}
      {isAddCourtModalOpen && (
        <div
          className="fixed inset-0 bg-zinc-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          onClick={() => setIsAddCourtModalOpen(false)}
        >
          <div
            className="bg-white border border-zinc-200 rounded-2xl max-w-md w-full p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold text-zinc-900">Tambah Court Baru</h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Daftarkan lapangan basket di sekitarmu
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
                  Alamat Lengkap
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

      {/* --- MODAL 3: SET JADWAL MAIN --- */}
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
                <h2 className="text-base font-semibold text-zinc-900">Set Jadwal Main</h2>
                <p className="text-xs text-zinc-500 mt-0.5">{selectedCourt.name}</p>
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