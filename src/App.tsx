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
  ExternalLink,
  Check,
  Flame,
} from 'lucide-react';
import { INITIAL_COURTS } from './MockData';
import { type BasketballCourt, type PlayerSchedule, type User } from './Types';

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

  // Tanggal Hari Ini & Besok
  const today = new Date().toISOString().split('T')[0];
  const tomorrowObj = new Date();
  tomorrowObj.setDate(tomorrowObj.getDate() + 1);
  const tomorrow = tomorrowObj.toISOString().split('T')[0];

  // State Filter, Urutan & Pencarian
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'All' | 'Indoor' | 'Outdoor'>('All');
  const [dateFilter, setDateFilter] = useState<'ALL' | 'TODAY' | 'TOMORROW'>('ALL');
  const [sortBy, setSortBy] = useState<'NEAREST' | 'ACTIVE'>('NEAREST');

  // State Modal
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
  const [playerName, setPlayerName] = useState('');
  const [date, setDate] = useState(today);
  const [startTime, setStartTime] = useState('17:00');
  const [endTime, setEndTime] = useState('19:00');
  const [note, setNote] = useState('');

  // Helper cek apakah jadwal sedang berlangsung sekarang (LIVE)
  const isScheduleLive = (sch: PlayerSchedule) => {
    if (sch.date !== today) return false;
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const [startH, startM] = sch.startTime.split(':').map(Number);
    const [endH, endM] = sch.endTime.split(':').map(Number);
    const startTotal = startH * 60 + startM;
    const endTotal = endH * 60 + endM;

    return currentMinutes >= startTotal && currentMinutes <= endTotal;
  };

  // Filter & Sorting Lapangan
  const processedCourts = courts
    .filter((court) => {
      const matchesSearch =
        court.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        court.address.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = filterType === 'All' || court.type === filterType;
      return matchesSearch && matchesType;
    })
    .map((court) => {
      // Filter jadwal di dalam setiap court sesuai dateFilter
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

  const selectedCourt = courts.find((c) => c.id === selectedCourtId);

  // --- HANDLERS ---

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
      participants: [],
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

  // Toggle Ikut Gabung (+1 Join)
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
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white text-base shadow-xs">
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
          </div>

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

      {/* Main Container */}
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
            onClick={openAddCourtModal}
            className="inline-flex items-center justify-center gap-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs transition cursor-pointer shrink-0"
          >
            <Building2 className="w-4 h-4" />
            + Tambah Court
          </button>
        </div>

        {/* Filter Bar: Tipe Lapangan, Tanggal & Urutan */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-7 pb-4 border-b border-zinc-200/70">
          <div className="flex flex-wrap items-center gap-2">
            {/* Tipe Court */}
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

            {/* Filter Tanggal */}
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

          {/* Sort Switcher */}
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
            const hasLiveSession = court.visibleSchedules.some(isScheduleLive);
            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${court.name}${court.address}`
            )}`;

            return (
              <article
                key={court.id}
                className={`bg-white border rounded-2xl p-5 sm:p-6 transition duration-200 ${
                  hasLiveSession
                    ? 'border-emerald-300/80 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.08)]'
                    : 'border-zinc-200/80 hover:border-zinc-300 hover:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)]'
                }`}
              >
                {/* Header Kartu */}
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
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-orange-600 transition group"
                      >
                        <MapPin className="w-3.5 h-3.5 text-zinc-400 group-hover:text-orange-500 shrink-0" />
                        <span>{court.address}</span>
                        <ExternalLink className="w-3 h-3 opacity-60" />
                      </a>

                      <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md">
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
                    Set Jad