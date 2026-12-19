export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function padTwoDigits(num) {
  return String(num).padStart(2, '0');
}

export function formatDateKey(year, monthIndex, day) {
  return `${year}-${padTwoDigits(monthIndex + 1)}-${padTwoDigits(day)}`;
}

export function parseDateKey(dateKey) {
  if (typeof dateKey !== 'string') {
    return null;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) {
    return null;
  }
  return { year, monthIndex, day };
}

export function formatMonthLabel(year, monthIndex) {
  const safeMonth = MONTH_NAMES[monthIndex] || MONTH_NAMES[0];
  return `${safeMonth} ${year}`;
}

export function stepMonth(year, monthIndex, delta) {
  const totalMonths = year * 12 + monthIndex + delta;
  const nextYear = Math.floor(totalMonths / 12);
  const nextMonthIndex = ((totalMonths % 12) + 12) % 12;
  return { year: nextYear, monthIndex: nextMonthIndex };
}

export function getMonthCalendarCells(year, monthIndex) {
  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstWeekday; i += 1) {
    cells.push({
      key: `empty-start-${year}-${monthIndex}-${i}`,
      day: null,
      dateKey: null,
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      key: formatDateKey(year, monthIndex, day),
      day,
      dateKey: formatDateKey(year, monthIndex, day),
    });
  }

  return cells;
}

export function getEventsByDateKey(events) {
  const map = {};
  if (!Array.isArray(events)) {
    return map;
  }

  for (const event of events) {
    if (!event || !event.dateKey) {
      continue;
    }
    if (!map[event.dateKey]) {
      map[event.dateKey] = [];
    }
    map[event.dateKey].push(event);
  }

  return map;
}

export function resolveInitialCalendarState(timelineEvents, fallbackDate = new Date()) {
  if (Array.isArray(timelineEvents)) {
    for (const item of timelineEvents) {
      if (item && item.dateKey) {
        const parsed = parseDateKey(item.dateKey);
        if (parsed) {
          return {
            year: parsed.year,
            monthIndex: parsed.monthIndex,
            selectedDateKey: item.dateKey,
          };
        }
      }
    }
  }

  const safeDate = fallbackDate instanceof Date && !Number.isNaN(fallbackDate.getTime())
    ? fallbackDate
    : new Date();

  const year = safeDate.getFullYear();
  const monthIndex = safeDate.getMonth();
  const day = safeDate.getDate();

  return {
    year,
    monthIndex,
    selectedDateKey: formatDateKey(year, monthIndex, day),
  };
}
