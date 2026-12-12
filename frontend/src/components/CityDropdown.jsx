import { Check, ChevronDown, MapPin, Search, User } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CITIES } from '../data/specialties'

function normalizeCitySearch(str) {
  return str
    .toLowerCase()
    .replace(/[‘’`ʻ´']/g, '')
    .trim()
}

export default function CityDropdown({ selectedCity, onCityChange }) {
  const [isOpen, setIsOpen] = useState(false)
  const [citySearch, setCitySearch] = useState('')
  const containerRef = useRef(null)
  const searchInputRef = useRef(null)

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

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus()
      }, 40)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  const filteredCities = useMemo(() => {
    const q = normalizeCitySearch(citySearch)
    if (!q) return CITIES
    return CITIES.filter((city) => normalizeCitySearch(city).includes(q))
  }, [citySearch])

  const showAllOption =
    !citySearch.trim() ||
    normalizeCitySearch('Barcha shaharlar').includes(
      normalizeCitySearch(citySearch)
    )

  const handleSelect = (cityValue) => {
    onCityChange(cityValue)
    setIsOpen(false)
    setCitySearch('')
  }

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className="w-full flex items-center gap-3 text-left cursor-pointer group focus:outline-none"
      >
        <User className="w-5 h-5 text-slate-400 group-hover:text-[#1A62F5] transition-colors shrink-0" />
        <div className="flex-1 min-w-0">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Shahar
          </span>
          <div className="flex items-center justify-between gap-2 mt-0.5">
            <span className="text-sm font-semibold text-slate-800 truncate">
              {selectedCity || 'Barcha shaharlar'}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                isOpen ? 'rotate-180 text-[#1A62F5]' : ''
              }`}
            />
          </div>
        </div>
      </button>

      {/* Custom Popover Menu */}
      {isOpen && (
        <div
          role="listbox"
          className="animate-dropdown absolute left-0 right-0 md:-left-3 md:w-72 top-[calc(100%+14px)] z-50 bg-white rounded-2xl shadow-xl shadow-slate-900/15 border border-slate-200/80 overflow-hidden"
        >
          {/* Search Input */}
          <div className="p-2.5 border-b border-slate-100 bg-slate-50/60">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={citySearch}
                onChange={(e) => setCitySearch(e.target.value)}
                placeholder="Shahar qidirish..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#1A62F5] focus:ring-2 focus:ring-[#1A62F5]/15 transition-all"
              />
            </div>
          </div>

          {/* Scrollable List */}
          <div className="max-h-64 overflow-y-auto custom-scrollbar p-1.5 space-y-0.5">
            {showAllOption && (
              <button
                type="button"
                role="option"
                aria-selected={selectedCity === ''}
                onClick={() => handleSelect('')}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
                  selectedCity === ''
                    ? 'bg-blue-50 text-[#1A62F5] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50 font-medium'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <MapPin
                    className={`w-4 h-4 shrink-0 ${
                      selectedCity === '' ? 'text-[#1A62F5]' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">Barcha shaharlar</span>
                </span>
                {selectedCity === '' && (
                  <Check className="w-4 h-4 text-[#1A62F5] shrink-0" />
                )}
              </button>
            )}

            {filteredCities.map((city) => {
              const active = selectedCity === city
              return (
                <button
                  key={city}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => handleSelect(city)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-50 text-[#1A62F5] font-semibold'
                      : 'text-slate-700 hover:bg-slate-50 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <MapPin
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#1A62F5]' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{city}</span>
                  </span>
                  {active && (
                    <Check className="w-4 h-4 text-[#1A62F5] shrink-0" />
                  )}
                </button>
              )
            })}

            {!showAllOption && filteredCities.length === 0 && (
              <div className="px-3 py-5 text-center text-xs text-slate-400">
                "{citySearch}" bo‘yicha shahar topilmadi
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
