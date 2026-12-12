import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { formatDisplayDate, getOffsetIsoDate } from '../utils/formatters'

const UZ_MONTHS = [
  'Yanvar',
  'Fevral',
  'Mart',
  'Aprel',
  'May',
  'Iyun',
  'Iyul',
  'Avgust',
  'Sentabr',
  'Oktabr',
  'Noyabr',
  'Dekabr',
]

const UZ_WEEKDAYS = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya']

function parseIsoParts(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null
  const [y, m, d] = iso.split('-').map(Number)
  return { year: y, month: m - 1, day: d }
}

export default function CustomDatePicker({
  value,
  onChange,
  variant = 'hero', // 'hero' | 'field'
  align = 'right', // 'left' | 'right'
}) {
  const todayIso = useMemo(() => getOffsetIsoDate(0), [])
  const tomorrowIso = useMemo(() => getOffsetIsoDate(1), [])
  const dayAfterIso = useMemo(() => getOffsetIsoDate(2), [])

  const todayParts = useMemo(() => parseIsoParts(todayIso), [todayIso])

  const [isOpen, setIsOpen] = useState(false)
  const initialParts = parseIsoParts(value) || todayParts
  const [viewYear, setViewYear] = useState(initialParts.year)
  const [viewMonth, setViewMonth] = useState(initialParts.month)

  const containerRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false)
      }
    }
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const handleToggle = () => {
    if (!isOpen) {
      const target = parseIsoParts(value) || todayParts
      setViewYear(target.year)
      setViewMonth(target.month)
    }
    setIsOpen((prev) => !prev)
  }

  const canGoPrev =
    viewYear > todayParts.year ||
    (viewYear === todayParts.year && viewMonth > todayParts.month)

  const handlePrevMonth = () => {
    if (!canGoPrev) return
    if (viewMonth === 0) {
      setViewYear((y) => y - 1)
      setViewMonth(11)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1)
      setViewMonth(0)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1)
    // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
    const startOffset = (firstDay.getDay() + 6) % 7
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()

    const cells = []
    for (let i = 0; i < startOffset; i++) {
      cells.push({ type: 'empty', key: `empty-${i}` })
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${viewYear}-${String(viewMonth + 1).padStart(
        2,
        '0'
      )}-${String(day).padStart(2, '0')}`
      const isPast = iso < todayIso
      cells.push({
        type: 'day',
        key: iso,
        day,
        iso,
        isPast,
        isToday: iso === todayIso,
        isSelected: iso === value,
      })
    }
    return cells
  }, [viewYear, viewMonth, todayIso, value])

  const selectDateAndClose = (iso) => {
    onChange(iso)
    const parts = parseIsoParts(iso)
    if (parts) {
      setViewYear(parts.year)
      setViewMonth(parts.month)
    }
    setIsOpen(false)
  }

  const handleClear = () => {
    onChange('')
    setIsOpen(false)
  }

  const displayText = formatDisplayDate(value)

  return (
    <div ref={containerRef} className="relative w-full">
      {variant === 'hero' ? (
        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={isOpen}
          className="w-full flex items-center gap-3 text-left cursor-pointer group focus:outline-none"
        >
          <Calendar className="w-5 h-5 text-slate-400 group-hover:text-[#1A62F5] transition-colors shrink-0" />
          <div className="flex-1 min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Sana
            </span>
            <div className="mt-0.5 flex items-center justify-between gap-2">
              <span
                className={`text-sm font-semibold whitespace-nowrap ${
                  displayText ? 'text-slate-800' : 'text-slate-400'
                }`}
              >
                {displayText || 'Sanani tanlang'}
              </span>
            </div>
          </div>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={isOpen}
          className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-slate-200 hover:border-[#1A62F5] bg-white text-sm font-semibold text-slate-800 transition-colors cursor-pointer"
        >
          <span className={displayText ? 'text-slate-800' : 'text-slate-400'}>
            {displayText || 'Sanani tanlang'}
          </span>
          <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
        </button>
      )}

      {isOpen && (
        <div
          className={`animate-dropdown absolute top-[calc(100%+12px)] z-50 w-[min(320px,calc(100vw-2rem))] bg-white rounded-2xl shadow-xl shadow-slate-900/15 border border-slate-200/80 p-3.5 ${
            align === 'left'
              ? 'left-0'
              : 'left-1/2 -translate-x-1/2 md:translate-x-0 md:left-auto md:right-0'
          }`}
        >
          {/* Quick Select Pills */}
          <div className="grid grid-cols-3 gap-1.5 mb-3">
            {[
              { label: 'Bugun', iso: todayIso },
              { label: 'Ertaga', iso: tomorrowIso },
              { label: 'Indinga', iso: dayAfterIso },
            ].map((pill) => {
              const active = value === pill.iso
              return (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => selectDateAndClose(pill.iso)}
                  className={`py-1.5 px-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1A62F5] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-[#1A62F5]'
                  }`}
                >
                  {pill.label}
                </button>
              )
            })}
          </div>

          {/* Month & Year Navigation */}
          <div className="flex items-center justify-between px-1 pb-2.5 border-b border-slate-100">
            <span className="text-sm font-bold text-slate-900">
              {UZ_MONTHS[viewMonth]} {viewYear}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                disabled={!canGoPrev}
                aria-label="Oldingi oy"
                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Keyingi oy"
                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 mt-2.5 mb-1 text-center">
            {UZ_WEEKDAYS.map((dayName) => (
              <div
                key={dayName}
                className="text-[11px] font-bold text-slate-400 py-1"
              >
                {dayName}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {calendarCells.map((cell) => {
              if (cell.type === 'empty') {
                return <div key={cell.key} className="h-9" />
              }

              return (
                <button
                  key={cell.key}
                  type="button"
                  disabled={cell.isPast}
                  onClick={() => selectDateAndClose(cell.iso)}
                  className={`h-9 w-9 mx-auto rounded-full text-xs font-semibold flex items-center justify-center transition-all ${
                    cell.isPast
                      ? 'text-slate-300 cursor-not-allowed'
                      : cell.isSelected
                      ? 'bg-[#1A62F5] text-white font-bold shadow-md shadow-blue-600/30 cursor-pointer'
                      : cell.isToday
                      ? 'text-[#1A62F5] bg-blue-50 ring-1 ring-[#1A62F5]/40 hover:bg-blue-100 cursor-pointer'
                      : 'text-slate-700 hover:bg-slate-100 cursor-pointer'
                  }`}
                >
                  {cell.day}
                </button>
              )
            })}
          </div>

          {/* Footer Buttons */}
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={handleClear}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Tozalash
            </button>
            <button
              type="button"
              onClick={() => selectDateAndClose(todayIso)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#1A62F5] bg-blue-50 hover:bg-blue-100 transition-colors cursor-pointer"
            >
              Bugun
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
