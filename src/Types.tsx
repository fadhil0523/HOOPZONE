export interface PlayerSchedule {
  id: string;
  playerName: string;
  date: string;       // Format: YYYY-MM-DD
  startTime: string;  // Format: HH:mm
  endTime: string;    // Format: HH:mm
  note?: string;      // Misal: "Main 5v5", "Shooting santai"
}

export interface BasketballCourt {
  id: string;
  name: string;
  address: string;
  distanceKm: number; // Jarak dari lokasi user
  type: 'Indoor' | 'Outdoor';
  schedules: PlayerSchedule[];
}