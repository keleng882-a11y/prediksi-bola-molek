export type NavView = 'beranda' | 'prediksi' | 'liveskor' | 'klasemen' | 'togel';

export interface GroundingSource {
  url: string;
  title?: string;
}

export interface MatchPrediction {
  id: string;
  league: string;
  country: string;
  kickoffWib: string; // e.g. "03:00 WIB"
  dateWib: string; // YYYY-MM-DD
  homeTeam: string;
  awayTeam: string;
  homeForm: string[]; // e.g. ['M', 'M', 'S', 'K', 'M']
  awayForm: string[];
  handicap: string; // e.g. "0 : 1/2"
  overUnder: string; // e.g. "2.5/3"
  predictedScore: string; // e.g. "2 - 1"
  recommendedPick: string; // e.g. "Home Win / Over 2.5"
  winProbHome: number; // percentage
  winProbDraw: number;
  winProbAway: number;
  confidence: 'Tinggi' | 'Menengah' | 'Ketat';
  analysis: string;
}

export interface LiveEvent {
  minute: string;
  team: 'home' | 'away';
  player: string;
  type: 'Gol' | 'Penalti' | 'Kartu Kuning' | 'Kartu Merah' | 'Assist';
}

export interface PlayerSpotlight {
  name: string;
  team: 'home' | 'away';
  position: string; // e.g. "Penyerang", "Gelandang", "Bek", "Kiper"
  number: string;
  stat: string; // e.g. "12 Gol · 4 Assist" or "Rating 8.4 · 1 Gol"
  statusNote: string; // e.g. "Starter · Top Skor" or "MVP · 90 Menit"
}

export interface MatchStatComparison {
  possessionHome?: number;
  shotsHome?: number;
  shotsAway?: number;
  shotsOnTargetHome?: number;
  shotsOnTargetAway?: number;
  foulsHome?: number;
  foulsAway?: number;
  yellowCardsHome?: number;
  yellowCardsAway?: number;
  redCardsHome?: number;
  redCardsAway?: number;
  cornersHome?: number;
  cornersAway?: number;
  offsidesHome?: number;
  offsidesAway?: number;
}

export interface PredictedScorer {
  name: string;
  position: string;
  number: string;
  chancePct: number;
  seasonStat: string;
}

export interface MatchScoreItem {
  id: string;
  league: string;
  leagueFullName: string;
  country: string;
  season: string;
  venue: string;
  venueCity: string;
  shortDateWib: string; // e.g. "26/12"
  fullDateWib: string; // e.g. "Sabtu, 26 Desember 2026"
  kickoffWib: string;
  dateWib: string;
  status: 'LIVE' | 'AKAN_DATANG' | 'SELESAI';
  minuteOrLabel: string; // e.g. "67'", "HT", "FT", "22:00 WIB"
  homeTeam: string;
  awayTeam: string;
  homeAbbr: string;
  awayAbbr: string;
  homeLogo?: string;
  awayLogo?: string;
  homeRecord?: string;
  awayRecord?: string;
  homeForm: string[];
  awayForm: string[];
  homeScore: number | null;
  awayScore: number | null;
  halfTimeScore?: string; // e.g. "1 - 0"
  attendance?: string;
  referee?: string;
  broadcast?: string;
  handicap?: string;
  overUnder?: string;
  predictedScore?: string;
  stats: MatchStatComparison;
  possessionHome?: number;
  shotsHome?: number;
  shotsAway?: number;
  events: LiveEvent[];
  predictedScorersHome: PredictedScorer[];
  predictedScorersAway: PredictedScorer[];
  upcomingPlayers: PlayerSpotlight[]; // Pemain yang akan bertanding (untuk AKAN_DATANG / LIVE)
  finishedPlayers: PlayerSpotlight[]; // Pemain yang sudah selesai bertanding (untuk SELESAI)
  predictedLineupHome?: string; // e.g. "4-3-3"
  predictedLineupAway?: string; // e.g. "4-2-3-1"
}

export interface StandingRow {
  pos: number;
  club: string;
  logo?: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
  form: string[];
  zone?: 'UCL' | 'UEL' | 'UECL' | 'RELEGATION' | 'NONE';
}

export interface LeagueStandings {
  league: string;
  country: string;
  season: string;
  rows: StandingRow[];
}

export interface SportsDailyPayload {
  wibDate: string;
  wibDateLabel: string;
  updatedAtWib: string;
  predictions: MatchPrediction[];
  matches: MatchScoreItem[];
  standings: LeagueStandings[];
  sources: GroundingSource[];
  note?: string;
}

export interface TogelMarket {
  no: number;
  id: string;
  name: string;
  scheduleLabel: string;
  activeDays: number[]; // 0 = Minggu, 1 = Senin, ..., 6 = Sabtu
  closeTimeWib: string; // e.g. "13:00 WIB" or "Tiap 3 jam"
  resultTimeWib: string; // e.g. "14:00 WIB" or "Tiap 3 jam"
  isEveryThreeHours: boolean;
  slotLabel?: string; // e.g. "Periode 15:00 WIB" for Toto Wuhan
  nextDrawWib?: string;
  isOpenToday: boolean;
  statusText: 'BUKA' | 'TUTUP SEMENTARA' | 'RESULT SELESAI' | 'LIBUR';
  periodNumber: string;
  bbfs: string; // 6-7 digits
  angkaMain: string; // 4 digits
  colokBebas: string; // e.g. "4 / 8"
  colokMacau: string; // e.g. "48 / 27"
  shio: string;
  twin: string;
  kepala: string;
  ekor: string;
  jitu4D: string[];
  jitu3D: string[];
  jitu2D: string[];
  lastResult: string; // Previous draw reference
  analysisNote: string;
}

export interface TogelDailyPayload {
  wibDate: string;
  wibDateLabel: string;
  updatedAtWib: string;
  slotIndex: number; // changes every 3 hours for Toto Wuhan
  markets: TogelMarket[];
}
