import {
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Star,
  Zap,
} from 'lucide-react'
import { useState } from 'react'
import { formatPrice } from '../utils/formatters'

export default function ClinicCard({ clinic, onOpenBooking, highlightSpecialty }) {
  const [imgError, setImgError] = useState(false)

  const visibleTags = clinic.tags.slice(0, 4)
  const extraCount = clinic.tags.length > 4 ? clinic.tags.length - 4 : 0

  return (
    <article className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:shadow-slate-200/60 transition-all duration-200 overflow-hidden flex flex-col">
      {/* Top Image Banner */}
      <div className="relative h-44 bg-slate-200 overflow-hidden">
        {!imgError ? (
          <img
            src={clinic.image}
            alt={clinic.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          />
        ) : (
          <div
            className={`w-full h-full bg-gradient-to-br ${clinic.fallbackGradient}`}
          />
        )}

        {/* Dark bottom gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/25 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <div>
            {clinic.badge && (
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold text-white shadow-sm ${
                  clinic.badgeType === 'purple'
                    ? 'bg-violet-600'
                    : 'bg-[#1A62F5]'
                }`}
              >
                {clinic.badge}
              </span>
            )}
          </div>

          {clinic.verified && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-emerald-600 text-xs font-semibold shadow-sm">
              <Check className="w-3.5 h-3.5 stroke-[2.75]" />
              Tasdiqlangan
            </span>
          )}
        </div>

        {/* Bottom-left Title & Location */}
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <h3 className="text-lg font-bold leading-snug tracking-tight">
            {clinic.name}
          </h3>
          <p className="text-xs text-slate-200/95 mt-0.5">
            {clinic.district}, {clinic.city}
          </p>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        {/* Rating & Languages */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, idx) => (
                <Star
                  key={idx}
                  className={`w-3.5 h-3.5 ${
                    idx < Math.round(clinic.rating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'fill-slate-200 text-slate-200'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-bold text-slate-900">
              {clinic.rating.toFixed(1)}
            </span>
            <span className="text-xs text-slate-400">
              ({formatPrice(clinic.reviews)} sharh)
            </span>
          </div>

          <div className="flex items-center gap-1">
            {clinic.languages.map((lang) => (
              <span
                key={lang}
                className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold"
              >
                {lang}
              </span>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap items-center gap-1.5 mt-3.5">
          {visibleTags.map((tag) => {
            const isHighlighted =
              highlightSpecialty &&
              tag.toLowerCase() === highlightSpecialty.toLowerCase()
            return (
              <span
                key={tag}
                className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                  isHighlighted
                    ? 'bg-[#1A62F5] text-white'
                    : 'bg-blue-50 text-[#1A62F5]'
                }`}
              >
                {tag}
              </span>
            )
          })}
          {extraCount > 0 && (
            <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-semibold">
              +{extraCount}
            </span>
          )}
        </div>

        <div className="border-t border-slate-100 my-4 mt-auto pt-4" />

        {/* Price & Action */}
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="text-[11px] text-slate-400 font-medium">
              Konsultatsiya narxi
            </div>
            <div className="mt-0.5 flex items-baseline gap-1">
              <span className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                {formatPrice(clinic.price)}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                so'm dan
              </span>
            </div>

            <div className="mt-2 flex items-center gap-1.5 text-xs font-medium">
              {clinic.availabilityType === 'today' && (
                <>
                  <Zap className="w-3.5 h-3.5 text-emerald-500 fill-emerald-500" />
                  <span className="text-emerald-600 font-semibold">
                    {clinic.availability}
                  </span>
                </>
              )}
              {clinic.availabilityType === 'tomorrow' && (
                <>
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-slate-600">{clinic.availability}</span>
                </>
              )}
              {clinic.availabilityType === 'later' && (
                <>
                  <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-slate-600">{clinic.availability}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-col items-end shrink-0">
            <button
              type="button"
              onClick={() => onOpenBooking(clinic, highlightSpecialty || '')}
              className="px-5 py-2.5 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] active:scale-[0.98] text-white text-sm font-semibold shadow-sm shadow-blue-600/20 transition-all cursor-pointer"
            >
              Bron qilish
            </button>
            <button
              type="button"
              onClick={() => onOpenBooking(clinic, highlightSpecialty || '')}
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#1A62F5] hover:text-[#1554D6] transition-colors cursor-pointer"
            >
              <span>Vaqtlarni ko'rish</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
