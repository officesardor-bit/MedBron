import { Check, MapPin, SlidersHorizontal } from 'lucide-react'
import { CITIES, SERVICES } from '../data/specialties'
import { formatPrice } from '../utils/formatters'

export default function FilterSidebar({
  selectedCity,
  onCityChange,
  maxPrice,
  onMaxPriceChange,
  selectedServices,
  onToggleService,
  onResetFilters,
  hasActiveFilters,
}) {
  const sliderPercent = ((maxPrice - 30000) / (200000 - 30000)) * 100

  return (
    <aside className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 lg:sticky lg:top-20">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-700 lg:hidden" />
          <h3 className="text-[15px] font-bold text-slate-900">Filtrlar</h3>
        </div>
        <button
          type="button"
          onClick={onResetFilters}
          className={`text-xs font-semibold transition-colors cursor-pointer ${
            hasActiveFilters
              ? 'text-[#1A62F5] hover:text-[#1554D6]'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          Tozalash
        </button>
      </div>

      {/* Shahar */}
      <div className="py-4 border-b border-slate-100">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
          Shahar
        </div>
        <div className="max-h-56 overflow-y-auto custom-scrollbar pr-1 space-y-1">
          <button
            type="button"
            onClick={() => onCityChange('')}
            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
              selectedCity === ''
                ? 'bg-blue-50 text-[#1A62F5] font-semibold'
                : 'text-slate-700 hover:bg-slate-50 font-medium'
            }`}
          >
            <span className="flex items-center gap-2">
              <MapPin
                className={`w-3.5 h-3.5 ${
                  selectedCity === '' ? 'text-[#1A62F5]' : 'text-slate-400'
                }`}
              />
              <span>Barcha shaharlar</span>
            </span>
            {selectedCity === '' && (
              <Check className="w-3.5 h-3.5 text-[#1A62F5]" />
            )}
          </button>

          {CITIES.map((city) => {
            const active = selectedCity === city
            return (
              <button
                key={city}
                type="button"
                onClick={() => onCityChange(active ? '' : city)}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-50 text-[#1A62F5] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50 font-medium'
                }`}
              >
                <span className="flex items-center gap-2">
                  <MapPin
                    className={`w-3.5 h-3.5 ${
                      active ? 'text-[#1A62F5]' : 'text-slate-400'
                    }`}
                  />
                  <span>{city}</span>
                </span>
                {active && <Check className="w-3.5 h-3.5 text-[#1A62F5]" />}
              </button>
            )
          })}
        </div>
      </div>

      {/* Maksimal narx */}
      <div className="py-4 border-b border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Maksimal narx
          </span>
          <span className="text-xs font-bold text-[#1A62F5]">
            {formatPrice(maxPrice)}
          </span>
        </div>

        <input
          type="range"
          min={30000}
          max={200000}
          step={5000}
          value={maxPrice}
          onChange={(e) => onMaxPriceChange(Number(e.target.value))}
          style={{
            background: `linear-gradient(to right, #1A62F5 0%, #1A62F5 ${sliderPercent}%, #E2E8F0 ${sliderPercent}%, #E2E8F0 100%)`,
          }}
          className="w-full medbron-slider"
          aria-label="Maksimal narx"
        />

        <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 font-medium">
          <span>30,000</span>
          <span>200,000 so'm</span>
        </div>
      </div>

      {/* Xizmatlar */}
      <div className="pt-4">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
          Xizmatlar
        </div>
        <div className="space-y-2.5">
          {SERVICES.map((service) => {
            const checked = selectedServices.includes(service)
            return (
              <label
                key={service}
                className="flex items-center gap-2.5 cursor-pointer group select-none"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleService(service)}
                  className="w-4 h-4 rounded border-slate-300 text-[#1A62F5] focus:ring-[#1A62F5] cursor-pointer accent-[#1A62F5]"
                />
                <span
                  className={`text-sm transition-colors ${
                    checked
                      ? 'font-semibold text-[#1A62F5]'
                      : 'text-slate-700 group-hover:text-slate-900'
                  }`}
                >
                  {service}
                </span>
              </label>
            )
          })}
        </div>
      </div>
    </aside>
  )
}
