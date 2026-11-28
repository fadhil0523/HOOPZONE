import { type BasketballCourt } from './Types';

// Ambil tanggal hari ini format YYYY-MM-DD untuk data dummy
const today = new Date().toISOString().split('T')[0];

export const INITIAL_COURTS: BasketballCourt[] = [
  {
    id: 'court-1',
    name: 'GOR Basket Bulungan',
    address: 'Jl. Kyai Maja No.1, Kebayoran Baru',
    distanceKm: 1.2,
    type: 'Indoor',
    schedules: [
      {
        id: 'sch-1',
        playerName: 'Rizky & Geng',
        date: today,
        startTime: '18:00',
        endTime: '20:00',
        note: 'Spalding 5v5, kurang 2 orang',
      },
      {
        id: 'sch-2',
        playerName: 'Dimas',
        date: today,
        startTime: '20:00',
        endTime: '22:00',
        note: 'Latihan shooting',
      },
    ],
  },
  {
    id: 'court-2',
    name: 'Lapangan Basket Taman Menteng',
    address: 'Jl. HOS. Cokroaminoto, Menteng',
    distanceKm: 2.5,
    type: 'Outdoor',
    schedules: [
      {
        id: 'sch-3',
        playerName: 'Bima',
        date: today,
        startTime: '16:30',
        endTime: '18:30',
        note: 'Pickup game 3x3 santai',
      },
    ],
  },
  {
    id: 'court-3',
    name: 'Hoop Arena Senayan',
    address: 'Jl. Asia Afrika, Gelora',
    distanceKm: 3.8,
    type: 'Indoor',
    schedules: [],
  },
];