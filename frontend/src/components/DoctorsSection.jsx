import {
  Award,
  Building2,
  MapPin,
  Search,
  Star,
  Stethoscope,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { formatPrice } from '../utils/formatters'

export default function DoctorsSection({
  clinics = [],
  isLoading = false,
  onBookDoctor,
}) {
  const [selectedSpec, setSelectedSpec] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const doctors = useMemo(() => {
    const all = []
    for (const clinic of clinics) {
      for (const doc of clinic.doctors || []) {
        all.push({ ...doc, clinic })
      }
    }
    return all
  }, [clinics])

  const specialties = useMemo(
    () => [...new Set(doctors.map((d) => d.specialty))],
    [doctors]
  )

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return doctors.filter((doc) => {
      if (selectedSpec && doc.specialty !== selectedSpec) return false
      if (q) {
        const hay = `${doc.name} ${doc.specialty} ${doc.clinic.name} ${doc.clinic.city}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [doctors, selectedSpec, searchQuery])

  return (
    <section className="animate-dropdown">
      {/* Banner */}
      <div className="bg-gradient-to-br from-[#0F3299] via-[#1658E0] to-[#0A9FD8] text-white py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-semibold text-sky-100 mb-3">
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Tasdiqlangan mutaxassislar</span>
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              O‘zbekistonning yetakchi shifokorlari
            </h1>
            <p className="text-sm sm:text-base text-blue-100 mt-1.5 max-w-2xl">
              Tajribali shifokorni mutaxassisligi va reytingi bo‘yicha tanlang
              hamda qulay vaqtga online navbat oling.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Shifokor yoki klinika qidirish..."
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white text-slate-800 placeholder:text-slate-400 text-sm font-medium shadow-lg focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Filters & Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setSelectedSpec('')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              selectedSpec === ''
                ? 'bg-[#1A62F5] text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-300'
            }`}
          >
            Barcha mutaxassisliklar ({doctors.length})
          </button>
          {specialties.map((spec) => (
            <button
              key={spec}
              type="button"
              onClick={() =>
                setSelectedSpec(selectedSpec === spec ? '' : spec)
              }
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                selectedSpec === spec
                  ? 'bg-[#1A62F5] text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-300'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 h-60 animate-pulse space-y-3"
              >
                <div className="w-12 h-12 rounded-2xl bg-slate-200" />
                <div className="h-4 w-3/4 bg-slate-200 rounded" />
                <div className="h-3 w-1/2 bg-slate-100 rounded" />
                <div className="h-3 w-2/3 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredDoctors.map((doc) => (
              <article
                key={doc.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-50 to-sky-100 text-[#1A62F5] flex items-center justify-center font-extrabold text-base border border-blue-100 shrink-0">
                      {doc.name
                        .replace('Dr. ', '')
                        .split(' ')
                        .map((p) => p[0])
                        .join('')}
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {doc.rating.toFixed(1)}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-base text-slate-900 leading-snug">
                      {doc.name}
                    </h3>
                    <span className="inline-block mt-1 px-2.5 py-0.5 rounded-md bg-blue-50 text-[#1A62F5] text-xs font-semibold">
                      {doc.specialty}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                    <div className="flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="font-semibold text-slate-700">
                        {doc.experience}
                      </span>
                      <span className="text-slate-400">· {doc.degree}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#1A62F5] shrink-0" />
                      <span className="truncate font-medium">
                        {doc.clinic.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {doc.clinic.district}, {doc.clinic.city}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-slate-400">
                      Konsultatsiya
                    </div>
                    <div className="text-sm font-extrabold text-slate-900">
                      {formatPrice(doc.price)} so'm
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onBookDoctor(doc.clinic, doc.specialty, doc.id)
                    }
                    className="px-4 py-2 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] text-white text-xs font-semibold shadow-sm shadow-blue-600/20 transition-colors cursor-pointer"
                  >
                    Qabulga yozilish
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
