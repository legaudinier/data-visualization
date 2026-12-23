/**
 * Formats a 24-hour number (e.g. 0, 14) into "12AM", "2PM"
 */
export const formatHourAmPm = (hour: number): string => {
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}${period}`;
};

/**
 * Formats a "HH:MM(:SS)" string (e.g. "14:30:00") into "2:30 PM"
 */
export const formatTimeAmPm = (time?: string): string => {
  if (!time) return '';
  const parts = time.split(':').map(Number);
  if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
    return time;
  }
  let [hours, minutes] = parts;
  const period = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes.toString().padStart(2, '0')} ${period}`;
};

/**
 * Formats minutes since midnight (e.g. 390) into "6:30" (24h) or "6:30 AM"
 */
export const formatMinutesToTime = (totalMinutes: number, includeAmPm = false): string => {
  const clamped = Math.max(0, Math.min(1439, Math.round(totalMinutes)));
  const hours = Math.floor(clamped / 60);
  const mins = clamped % 60;
  const raw = `${hours}:${mins.toString().padStart(2, '0')}`;
  return includeAmPm ? formatTimeAmPm(raw) : raw;
};

/**
 * Maps raw event codes/lane names ('B', 'P', 'M_Feed', 'H_Pump') to 'Feed' or 'Pump'
 */
export const formatEventLabel = (name?: string): string => {
  if (!name) return '';
  if (name === 'B' || name.includes('Feed')) return 'Feed';
  if (name === 'P' || name.includes('Pump')) return 'Pump';
  return name;
};

/**
 * Formats duration into rounded minutes (e.g. "15 minutes")
 */
export const formatDurationMinutes = (value: number, fromSeconds = false): string => {
  const mins = fromSeconds ? Math.round(value / 60) : Math.round(value);
  return `${mins} minutes`;
};
