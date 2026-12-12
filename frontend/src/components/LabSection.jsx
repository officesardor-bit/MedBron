import {
  Activity,
  Clock,
  Droplets,
  FlaskConical,
  Info,
  Microscope,
  ScanLine,
  Sun,
} from 'lucide-react'
import { formatPrice } from '../utils/formatters'

const LAB_TESTS = [
  {
    id: 'cbc',
    title: 'Umumiy qon tahlili',
    subtitle: 'Gemoglobin, leykotsitlar, eritrotsitlar va ECHT ko‘rsatkichlari',
    price: 45000,
    prep: 'Och qoringa',
    turnaround: 'Natija 2 soatda',
    clinicName: 'Akfa Medline',
    specialty: 'Terapevt',
    icon: Droplets,
    iconBg: 'bg-rose-50 text-rose-600',
  },
  {
    id: 'biochem',
    title: 'Biokimyoviy tahlil',
    subtitle: 'Jigar, buyrak faoliyati, xolesterin va qondagi glyukoza tahlili',
    price: 95000,
    prep: 'Och qoringa',
    turnaround: 'Natija 4 soatda',
    clinicName: 'MedPrime International',
    specialty: 'Terapevt',
    icon: FlaskConical,
    iconBg: 'bg-blue-50 text-[#1A62F5]',
  },
  {
    id: 'uzi',
    title: 'UZI diagnostika',
    subtitle: 'Qorin bo‘shlig‘i, buyrak va qalqonsimon bez ultratovush tekshiruvi',
    price: 80000,
    prep: 'Maxsus tayyorgarliksiz',
    turnaround: 'Natija 15 daqiqada',
    clinicName: 'UMID Med Center',
    specialty: 'Urolog',
    icon: Activity,
    iconBg: 'bg-emerald-50 text-emerald-600',
  },
  {
    id: 'mrt',
    title: 'MRT tekshiruvi',
    subtitle: 'Bosh miya, umurtqa pog‘onasi va bo‘g‘imlarning 1.5 Tesla tomografiyasi',
    price: 320000,
    prep: 'Metall buyumlarsiz',
    turnaround: 'Natija 1 soatda',
    clinicName: 'Nano Medical Clinic',
    specialty: 'Nevrolog',
    icon: ScanLine,
    iconBg: 'bg-indigo-50 text-indigo-600',
  },
  {
    id: 'vitd',
    title: 'Vitamin D tahlili',
    subtitle: '25-OH Vitamin D darajasini aniq immunoxemilyuminessent aniqlash',
    price: 140000,
    prep: 'Och qoringa',
    turnaround: 'Natija 4 soatda',
    clinicName: 'MedPrime International',
    specialty: 'Endokrinolog',
    icon: Sun,
    iconBg: 'bg-amber-50 text-amber-600',
  },
  {
    id: 'thyroid',
    title: 'Qalqonsimon bez gormonlari',
    subtitle: 'TTG (TSH), erkin T3, erkin T4 gormonlari kompleks tekshiruvi',
    price: 165000,
    prep: 'Ertalab och qoringa',
    turnaround: 'Natija 4 soatda',
    clinicName: 'Akfa Medline',
    specialty: 'Endokrinolog',
    icon: Microscope,
    iconBg: 'bg-cyan-50 text-cyan-600',
  },
]

export default function LabSection({ clinics = [], onBookLab }) {
  const findClinic = (name) =>
    clinics.find((c) => c.name === name) || clinics[0] || null

  const handleSelectTest = (test) => {
    const clinic = findClinic(test.clinicName)
    if (!clinic) return
    onBookLab(clinic, test.specialty, test)
  }

  return (
    <section className="animate-dropdown">
      {/* Banner */}
      <div className="bg-gradient-to-br from-[#0F3299] via-[#1658E0] to-[#0A9FD8] text-white py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-semibold text-sky-100 mb-3">
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Zamonaviy diagnostika markazlari</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Laboratoriya va tahlil xizmatlari
          </h1>
          <p className="text-sm sm:text-base text-blue-100 mt-1.5 max-w-2xl">
            Navbatsiz tahlil topshiring — natijalarni SMS va shaxsiy kabinet
            orqali tezkor qabul qiling.
          </p>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {LAB_TESTS.map((test) => {
            const Icon = test.icon
            const clinic = findClinic(test.clinicName)

            return (
              <article
                key={test.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between gap-5"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`w-12 h-12 rounded-2xl ${test.iconBg} flex items-center justify-center shrink-0`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                      {clinic?.name || test.clinicName}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {test.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                      {test.subtitle}
                    </p>
                  </div>

                  {/* Prep & Turnaround Pills */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 text-amber-800 text-xs font-semibold border border-amber-200/70">
                      <Info className="w-3.5 h-3.5 text-amber-600" />
                      {test.prep}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200/70">
                      <Clock className="w-3.5 h-3.5 text-emerald-600" />
                      {test.turnaround}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-slate-400">
                      Tahlil narxi
                    </div>
                    <div className="text-lg font-extrabold text-slate-900">
                      {formatPrice(test.price)}{' '}
                      <span className="text-xs font-medium text-slate-500">
                        so'm
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!clinic}
                    onClick={() => handleSelectTest(test)}
                    className="px-4 py-2.5 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] disabled:opacity-50 text-white text-xs sm:text-sm font-semibold shadow-sm shadow-blue-600/20 transition-colors cursor-pointer"
                  >
                    Tahlilga yozilish
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
