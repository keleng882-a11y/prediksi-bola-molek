export interface WibClockInfo {
  dateKey: string; // YYYY-MM-DD in Asia/Jakarta
  fullDateLabel: string; // e.g. "Kamis, 24 Desember 2026"
  timeString: string; // e.g. "21:27:05"
  hour: number;
  minute: number;
  second: number;
  dayOfWeek: number; // 0 = Minggu ... 6 = Sabtu
  dayName: string;
  countdownToMidnight: string; // HH:MM:SS
  threeHourSlotIndex: number; // 0..7
  nextThreeHourSlotLabel: string; // e.g. "00:00 WIB"
}

const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function getWibClock(now: Date = new Date()): WibClockInfo {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    weekday: 'short',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const map: Record<string, string> = {};
  for (const part of parts) {
    map[part.type] = part.value;
  }

  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  let hour = Number(map.hour);
  if (hour === 24) hour = 0;
  const minute = Number(map.minute);
  const second = Number(map.second);

  const weekdayShort = map.weekday;
  const dayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const dayOfWeek = dayMap[weekdayShort] ?? 0;
  const dayName = DAYS_ID[dayOfWeek];
  const monthName = MONTHS_ID[month - 1];

  const pad = (n: number) => String(n).padStart(2, '0');
  const dateKey = `${year}-${pad(month)}-${pad(day)}`;
  const fullDateLabel = `${dayName}, ${day} ${monthName} ${year}`;
  const timeString = `${pad(hour)}:${pad(minute)}:${pad(second)}`;

  const totalSecNow = hour * 3600 + minute * 60 + second;
  const secLeft = 86400 - totalSecNow;
  const remH = Math.floor(secLeft / 3600);
  const remM = Math.floor((secLeft % 3600) / 60);
  const remS = secLeft % 60;
  const countdownToMidnight = `${pad(remH)}:${pad(remM)}:${pad(remS)}`;

  const threeHourSlotIndex = Math.floor(hour / 3);
  const nextSlotHour = ((threeHourSlotIndex + 1) * 3) % 24;
  const nextThreeHourSlotLabel = `${pad(nextSlotHour)}:00 WIB`;

  return {
    dateKey,
    fullDateLabel,
    timeString,
    hour,
    minute,
    second,
    dayOfWeek,
    dayName,
    countdownToMidnight,
    threeHourSlotIndex,
    nextThreeHourSlotLabel,
  };
}

export function getMinutesFromTimeStr(timeStr: string): number | null {
  const match = timeStr.match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function formatCountdownToMinutes(targetMinutes: number, currentHour: number, currentMin: number, currentSec: number): string {
  const targetSec = targetMinutes * 60;
  let nowSec = currentHour * 3600 + currentMin * 60 + currentSec;
  let diff = targetSec - nowSec;
  if (diff < 0) diff += 86400;
  const pad = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
