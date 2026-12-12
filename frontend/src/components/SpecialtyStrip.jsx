import { ArrowRight } from 'lucide-react'
import { SPECIALTIES } from '../data/specialties'

export default function SpecialtyStrip({
  selectedSpecialty,
  onSelectSpecialty,
  onViewAll,
}) {
  return (
    <section className="bg-white border-b border-slate-100 py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            Mutaxassisliklar bo'yicha
          </h2>
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#1A62F5] hover:text-[#1554D6] transition-colors cursor-pointer"
          >
            <span>Barchasini ko'rish</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex overflow-x-auto custom-scrollbar pb-2 gap-3 snap-x snap-mandatory lg:grid lg:grid-cols-10 lg:overflow-visible lg:pb-0">
          {SPECIALTIES.map((spec) => {
            const isSelected = selectedSpecialty === spec.id
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() =>
                  onSelectSpecialty(isSelected ? '' : spec.id)
                }
                className={`group min-w-[104px] shrink-0 snap-start lg:min-w-0 flex flex-col items-center justify-center p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#1A62F5] bg-blue-50/70 shadow-sm shadow-blue-500/15 ring-2 ring-[#1A62F5]/20'
                    : 'border-slate-200/80 bg-white hover:border-blue-300 hover:shadow-md hover:-translate-y-0.5'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl ${spec.bg} flex items-center justify-center text-xl mb-2.5 group-hover:scale-105 transition-transform`}
                >
                  <span role="img" aria-label={spec.name}>
                    {spec.emoji}
                  </span>
                </div>
                <span
                  className={`text-xs font-semibold text-center leading-tight ${
                    isSelected ? 'text-[#1A62F5]' : 'text-slate-800'
                  }`}
                >
                  {spec.name}
                </span>
                <span className="text-[11px] text-slate-400 mt-1 font-medium">
                  {spec.count}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
