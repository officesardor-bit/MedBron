import { Search, Sparkles } from 'lucide-react'
import CityDropdown from './CityDropdown'
import CustomDatePicker from './CustomDatePicker'

export default function Hero({
  searchQuery,
  onSearchQueryChange,
  selectedCity,
  onCityChange,
  selectedDate,
  onDateChange,
  onSearchSubmit,
  onOpenAi,
}) {
  const handleSubmit = (e) => {
    e.preventDefault()
    onSearchSubmit()
  }

  return (
    <section
      id="top"
      className="relative bg-gradient-to-br from-[#0F3299] via-[#1658E0] to-[#0A9FD8] text-white"
    >
      {/* Subtle decorative radial glows matching Figma */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-cyan-300/15 blur-3xl" />
        <div className="absolute -bottom-32 -left-24 w-80 h-80 rounded-full bg-indigo-400/20 blur-3xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-14 sm:pt-16 sm:pb-16 text-center">
        {/* Top pill badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/20 backdrop-blur-sm text-xs sm:text-sm font-medium text-blue-50 mb-6">
          <span className="text-[11px] font-bold tracking-wider uppercase text-sky-200">
            uz
          </span>
          <span>O'zbekiston bo'ylab 500+ klinika</span>
        </div>

        {/* Main Heading */}
        <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.15] max-w-3xl mx-auto">
          Shifokorga <span className="text-[#7DD3FC]">online</span> yozilish
          <br className="hidden sm:block" /> hech qachon bu qadar oson bo'lmagan
        </h1>

        {/* Subtitle */}
        <p className="mt-4 text-sm sm:text-base text-blue-100/90 max-w-xl mx-auto font-normal">
          Akfa Medline, UMID, Shifobaxsh va boshqa 500+ klinikaga bir joydan bron qiling
        </p>

        {/* Search Bar Card */}
        <form
          onSubmit={handleSubmit}
          className="relative z-30 mt-8 sm:mt-10 max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl shadow-blue-950/25 p-2.5 sm:p-2 text-left"
        >
          <div className="flex flex-col md:grid md:grid-cols-12 items-stretch md:items-center gap-1 md:gap-0">
            {/* Search input */}
            <div className="w-full md:col-span-4 flex items-center gap-3 px-3.5 py-2.5 md:border-r border-slate-100">
              <Search className="w-5 h-5 text-slate-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <label
                  htmlFor="hero-search-input"
                  className="block text-[10px] font-bold uppercase tracking-wider text-slate-400"
                >
                  Mutaxassislik yoki klinika
                </label>
                <input
                  id="hero-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchQueryChange(e.target.value)}
                  placeholder="Kardiolog, tish, Akfa..."
                  className="w-full text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent mt-0.5"
                />
              </div>
            </div>

            {/* Custom City Dropdown */}
            <div className="w-full md:col-span-3 relative z-30 flex items-center px-3.5 py-2.5 md:border-r border-slate-100 border-t md:border-t-0">
              <CityDropdown
                selectedCity={selectedCity}
                onCityChange={onCityChange}
              />
            </div>

            {/* Custom DatePicker */}
            <div className="w-full md:col-span-3 relative z-40 flex items-center px-3.5 py-2.5 border-t md:border-t-0 border-slate-100">
              <CustomDatePicker
                value={selectedDate}
                onChange={onDateChange}
                variant="hero"
                align="right"
              />
            </div>

            {/* Submit button */}
            <div className="w-full md:col-span-2 relative z-10 p-1">
              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] active:scale-[0.99] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-md shadow-blue-600/25 transition-all cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>Qidirish</span>
              </button>
            </div>
          </div>
        </form>

        {/* AI Assistant CTA below search panel */}
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={onOpenAi}
            className="group inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 backdrop-blur-md text-xs sm:text-sm font-medium text-white shadow-lg shadow-blue-950/15 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-300 group-hover:scale-110 transition-transform shrink-0" />
            <span>
              ✨ Qaysi shifokorga yozilishni bilmaysizmi?{' '}
              <strong className="underline decoration-sky-300 underline-offset-4 font-semibold">
                AI yordamchidan so‘rang
              </strong>
            </span>
          </button>
        </div>

        {/* Stats Row */}
        <div className="mt-9 sm:mt-10 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl mx-auto">
          <div>
            <div className="text-2xl sm:text-[26px] font-extrabold tracking-tight">
              500+
            </div>
            <div className="text-xs text-blue-100/80 mt-0.5">Klinika</div>
          </div>
          <div>
            <div className="text-2xl sm:text-[26px] font-extrabold tracking-tight">
              12,000+
            </div>
            <div className="text-xs text-blue-100/80 mt-0.5">Shifokor</div>
          </div>
          <div>
            <div className="text-2xl sm:text-[26px] font-extrabold tracking-tight">
              98%
            </div>
            <div className="text-xs text-blue-100/80 mt-0.5">Mamnuniyat</div>
          </div>
          <div>
            <div className="text-2xl sm:text-[26px] font-extrabold tracking-tight">
              0 so'm
            </div>
            <div className="text-xs text-blue-100/80 mt-0.5">Xizmat haqqi</div>
          </div>
        </div>
      </div>
    </section>
  )
}
