import { useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Custom interactive calendar picker that strictly blocks all past dates.
 */
export default function DatePickerCalendar({ value, onChange }) {
  const [today] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });

  const initialMonth = useMemo(() => {
    if (value) {
      const parsed = new Date(`${value}T00:00:00`);
      if (!Number.isNaN(parsed.getTime()) && parsed >= today) {
        return new Date(parsed.getFullYear(), parsed.getMonth(), 1);
      }
    }
    return new Date(today.getFullYear(), today.getMonth(), 1);
  }, [value, today]);

  const [monthOverride, setMonthOverride] = useState(null);
  const viewMonth =
    monthOverride && monthOverride.forValue === value ? monthOverride.month : initialMonth;

  const setViewMonth = (nextMonth) => {
    setMonthOverride({ forValue: value, month: nextMonth });
  };

  const canGoPrev =
    viewMonth.getFullYear() > today.getFullYear() ||
    (viewMonth.getFullYear() === today.getFullYear() && viewMonth.getMonth() > today.getMonth());

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthLabel = viewMonth.toLocaleDateString('en-KE', {
    month: 'long',
    year: 'numeric',
  });

  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const dt = new Date(year, month, day);
    const iso = toIsoDate(dt);
    const isPast = dt < today;
    const isToday = dt.getTime() === today.getTime();
    const isSelected = value === iso;
    cells.push({ day, iso, isPast, isToday, isSelected });
  }

  return (
    <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-goldtext" />
          <span className="text-sm font-semibold tracking-wide text-ink">{monthLabel}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!canGoPrev}
            onClick={() => setViewMonth(new Date(year, month - 1, 1))}
            aria-label="Previous month"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-bg text-ink transition enabled:hover:border-gold enabled:hover:text-goldtext disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMonth(new Date(year, month + 1, 1))}
            aria-label="Next month"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-bg text-ink transition hover:border-gold hover:text-goldtext"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] sm:text-[11px] font-medium uppercase tracking-wider text-muted mb-1.5 sm:mb-2">
        {WEEKDAYS.map((day) => (
          <div key={day} className="py-1">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, index) => {
          if (!cell) return <div key={`blank-${index}`} />;

          return (
            <button
              key={cell.iso}
              type="button"
              disabled={cell.isPast}
              onClick={() => onChange(cell.iso)}
              aria-label={`Select ${cell.iso}`}
              aria-pressed={cell.isSelected}
              className={`relative flex h-10 sm:h-11 items-center justify-center rounded-xl text-xs sm:text-sm font-medium transition ${
                cell.isPast
                  ? 'text-muted/35 line-through cursor-not-allowed'
                  : cell.isSelected
                    ? 'bg-gold text-ink font-bold'
                    : cell.isToday
                      ? 'border border-gold text-goldtext font-semibold hover:bg-bg'
                      : 'text-ink hover:bg-bg hover:text-goldtext'
              }`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-t border-line pt-3 text-[11px] sm:text-xs text-muted">
        <span>Past dates are automatically blocked</span>
        {value ? (
          <span className="font-semibold text-goldtext">Selected: {value}</span>
        ) : (
          <span className="font-medium text-ink">Tap a future date</span>
        )}
      </div>
    </div>
  );
}
