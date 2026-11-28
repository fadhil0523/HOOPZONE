export interface User {
  name: string;
  email: string;
}

export interface PlayerSchedule {
  id: string;
  playerName: string;
  date: string;           // Format: YYYY-MM-DD
  startTime: string;      // Format: HH:mm
  endTime: string;        // Format: HH:mm
  note?: string;
  participants?: string[]; // Daftar player yang ikut gabung
}

export interface BasketballCourt {
  id: string;
  name: string;
  address: string;
  distanceKm: number;
  type: 'Indoor' | 'Outdoor';
  schedules: PlayerSchedule[];
}