import {
  BadgeCheck,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Crown,
  Phone,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { formatDisplayDate, formatPrice, getOffsetIsoDate } from '../utils/formatters'

const STATUS_OPTIONS = ['Kutilmoqda', 'Qabulda', 'Yakunlandi', 'Kelmadi']

const STATUS_STYLES = {
  Kutilmoqda: {
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
  Qabulda: {
    badge: 'bg-blue-50 text-[#1A62F5] border-blue-200',
    dot: 'bg-[#1A62F5]',
  },
  Yakunlandi: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  Kelmadi: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: 'bg-rose-500',
  },
}

const WEEKLY_DATA = [
  { day: 'Du', count: 18, heightClass: 'h-[52%]', isToday: false },
  { day: 'Se', count: 22, heightClass: 'h-[64%]', isToday: false },
  { day: 'Ch', count: 24, heightClass: 'h-[70%]', isToday: true },
  { day: 'Pa', count: 21, heightClass: 'h-[61%]', isToday: false },
  { day: 'Ju', count: 29, heightClass: 'h-[84%]', isToday: false },
  { day: 'Sh', count: 31, heightClass: 'h-[90%]', isToday: false },
  { day: 'Ya', count: 16, heightClass: 'h-[46%]', isToday: false },
]

export default function ClinicDashboard({
  onBackToSite,
  userBookings,
  demoPatients,
  bookingStatusOverrides,
  onChangePatientStatus,
}) {
  const [statusFilter, setStatusFilter] = useState('Barchasi')
  const todayDisplay = formatDisplayDate(getOffsetIsoDate(0))

  const combinedPatients = useMemo(() => {
    const liveRows = userBookings
      .filter((b) => b.status !== 'cancelled')
      .map((b) => ({
        id: `live-${b.code}`,
        code: b.code,
        name: b.patientName,
        phone: b.patientPhone,
        doctor: `${b.doctorName} (${b.specialty})`,
        clinicName: b.clinicName,
        time: b.time,
        price: b.price || 110000,
        status: bookingStatusOverrides[b.code] || 'Kutilmoqda',
        isFromSite: true,
      }))

    const demoRows = demoPatients.map((p) => ({
      ...p,
      isFromSite: false,
    }))

    return [...liveRows, ...demoRows]
  }, [userBookings, demoPatients, bookingStatusOverrides])

  const filteredPatients = useMemo(() => {
    if (statusFilter === 'Barchasi') return combinedPatients
    return combinedPatients.filter((p) => p.status === statusFilter)
  }, [combinedPatients, statusFilter])

  // Dynamic KPIs anchored on realistic clinic baseline + live site bookings
  const extraBookingsCount = userBookings.filter(
    (b) => b.status !== 'cancelled'
  ).length
  const extraRevenue = userBookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + (Number(b.price) || 0), 0)

  const totalTodayBookings = 24 + extraBookingsCount
  const totalTodayRevenue = 3840000 + extraRevenue

  const kpis = [
    {
      title: 'Bugungi bronlar',
      value: `${totalTodayBookings} ta`,
      badge: '+18%',
      badgeColor: 'bg-emerald-50 text-emerald-700',
      subtitle: 'O‘tgan haftaga nisbatan',
      icon: CalendarCheck2,
      iconBg: 'bg-blue-50 text-[#1A62F5]',
    },
    {
      title: 'Kelish darajasi',
      value: '94%',
      badge: 'Yuqori',
      badgeColor: 'bg-emerald-50 text-emerald-700',
      subtitle: 'SMS va AI eslatmalar hisobiga',
      icon: UserCheck,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Bugungi daromad',
      value: `${formatPrice(totalTodayRevenue)} so‘m`,
      badge: '+12%',
      badgeColor: 'bg-blue-50 text-[#1A62F5]',
      subtitle: 'Online bronlar orqali tushum',
      icon: Wallet,
      iconBg: 'bg-indigo-50 text-indigo-600',
    },
    {
      title: 'O‘rtacha kutish vaqti',
      value: '4 daqiqa',
      badge: '-65%',
      badgeColor: 'bg-amber-50 text-amber-700',
      subtitle: 'Jonli QR-navbat natijasi',
      icon: Clock,
      iconBg: 'bg-amber-50 text-amber-600',
    },
  ]

  const cycleStatus = (patient) => {
    const idx = STATUS_OPTIONS.indexOf(patient.status)
    const next = STATUS_OPTIONS[(idx + 1) % STATUS_OPTIONS.length]
    onChangePatientStatus(patient, next)
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex flex-col overflow-x-clip">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-semibold transition-colors cursor-pointer shrink-0"
            >
              <span>← Bemor saytiga qaytish</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 min-w-0">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-100">
              <Building2 className="w-4 h-4 text-[#1A62F5] shrink-0" />
              <span className="text-xs font-bold text-slate-900 truncate">
                Akfa Medline · Klinika kabineti
              </span>
              <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            </div>
            <span className="px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold shrink-0">
              {todayDisplay}
            </span>
          </div>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Title Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1A62F5]">
              <Building2 className="w-3.5 h-3.5" />
              <span>MedBron B2B Klinika Boshqaruv Paneli</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Klinika boshqaruv paneli
            </h1>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-xs font-semibold text-emerald-800 w-fit">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <span>Real vaqt sinxronizatsiyasi yoqilgan</span>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon
            return (
              <div
                key={kpi.title}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`w-10 h-10 rounded-xl ${kpi.iconBg} flex items-center justify-center`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${kpi.badgeColor}`}
                  >
                    {kpi.badge}
                  </span>
                </div>
                <div className="mt-4">
                  <div className="text-xs font-medium text-slate-500">
                    {kpi.title}
                  </div>
                  <div className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5 tracking-tight">
                    {kpi.value}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    {kpi.subtitle}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Charts Row: Weekly Bar Chart + Channels Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Weekly Bar Chart (Pure Tailwind CSS) */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Haftalik bronlar dinamikasi
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Du–Ya kunlari bo‘yicha tasdiqlangan online qabullar soni
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#1A62F5] text-xs font-semibold w-fit">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Jami: 161 ta bron</span>
              </div>
            </div>

            {/* Pure Tailwind Bar Chart */}
            <div className="relative h-52 flex items-end justify-between gap-2 sm:gap-4 pt-6 pb-2 border-b border-slate-200">
              {/* Subtle background gridlines */}
              <div className="pointer-events-none absolute inset-x-0 top-6 bottom-2 flex flex-col justify-between">
                <div className="border-t border-dashed border-slate-100 w-full" />
                <div className="border-t border-dashed border-slate-100 w-full" />
                <div className="border-t border-dashed border-slate-100 w-full" />
              </div>

              {WEEKLY_DATA.map((item) => {
                const displayCount = item.isToday
                  ? item.count + extraBookingsCount
                  : item.count
                return (
                  <div
                    key={item.day}
                    className="relative z-10 flex-1 h-full flex flex-col items-center justify-end group"
                  >
                    <span className="text-[11px] font-bold text-slate-600 mb-1.5 group-hover:text-[#1A62F5] transition-colors">
                      {displayCount}
                    </span>
                    <div
                      className={`w-full max-w-[44px] ${item.heightClass} rounded-t-xl transition-all duration-300 ${
                        item.isToday
                          ? 'bg-gradient-to-t from-[#1034A6] to-[#1A62F5] shadow-md shadow-blue-600/25'
                          : 'bg-blue-100 group-hover:bg-[#1A62F5]/80'
                      }`}
                    />
                  </div>
                )
              })}
            </div>

            {/* Day labels */}
            <div className="flex items-center justify-between gap-2 sm:gap-4 pt-2.5">
              {WEEKLY_DATA.map((item) => (
                <div key={item.day} className="flex-1 text-center">
                  <span
                    className={`text-xs font-bold ${
                      item.isToday
                        ? 'text-[#1A62F5] bg-blue-50 px-2 py-0.5 rounded-md'
                        : 'text-slate-500'
                    }`}
                  >
                    {item.day}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right B2B Channel Summary Card */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-5">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Mijozlar oqimi manbasi
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                MedBron ekotizimi orqali kelgan bemorlar ulushi
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-700">MedBron Qidiruv</span>
                    <span className="text-slate-900 font-bold">56%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full w-[56%] rounded-full bg-[#1A62F5]" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                    <span className="inline-flex items-center gap-1 text-slate-700">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      MedBron AI yo‘naltirish
                    </span>
                    <span className="text-slate-900 font-bold">31%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full w-[31%] rounded-full bg-emerald-500" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-700">Qayta tashriflar</span>
                    <span className="text-slate-900 font-bold">13%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full w-[13%] rounded-full bg-indigo-500" />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100 text-xs text-slate-700 leading-relaxed">
              <strong className="text-[#1A62F5]">AI effekti:</strong> Simptom
              tahlili orqali yo‘naltirilgan bemorlarning{' '}
              <strong>96 foizi</strong> belgilangan vaqtda qabulga keladi.
            </div>
          </div>
        </div>

        {/* Today's Patients Table */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#1A62F5]" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Bugungi bemorlar jadvali ({filteredPatients.length})
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Holatni bir bosishda o‘zgartiring: Kutilmoqda → Qabulda →
                Yakunlandi yoki Kelmadi
              </p>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {['Barchasi', ...STATUS_OPTIONS].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    statusFilter === status
                      ? 'bg-[#1A62F5] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Ism-familiya</th>
                  <th className="py-3.5 px-4">Telefon</th>
                  <th className="py-3.5 px-4">Shifokor</th>
                  <th className="py-3.5 px-4">Vaqt</th>
                  <th className="py-3.5 px-4">Joriy holat</th>
                  <th className="py-3.5 px-5 text-right">
                    Holatni boshqarish
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredPatients.map((patient) => {
                  const style =
                    STATUS_STYLES[patient.status] || STATUS_STYLES.Kutilmoqda
                  return (
                    <tr
                      key={patient.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-900">
                            {patient.name}
                          </span>
                          {patient.isFromSite && (
                            <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#1A62F5] text-[10px] font-bold border border-blue-100">
                              Online bron {patient.code}
                            </span>
                          )}
                        </div>
                        {patient.clinicName && (
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {patient.clinicName}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-xs font-medium text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          {patient.phone}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-xs font-semibold text-slate-700">
                        {patient.doctor}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold">
                          <Clock className="w-3.5 h-3.5 text-[#1A62F5]" />
                          {patient.time}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => cycleStatus(patient)}
                          title="Keyingi holatga o‘tkazish uchun bosing"
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-transform active:scale-95 cursor-pointer ${style.badge}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${style.dot}`}
                          />
                          {patient.status}
                        </button>
                      </td>

                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                          {STATUS_OPTIONS.map((opt) => {
                            const active = patient.status === opt
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  onChangePatientStatus(patient, opt)
                                }
                                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                                  active
                                    ? 'bg-white text-slate-900 shadow-xs'
                                    : 'text-slate-500 hover:text-slate-900'
                                }`}
                              >
                                {opt}
                              </button>
                            )
                          })}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Bottom Active Plan Block */}
        <section className="rounded-2xl bg-gradient-to-r from-[#0B132B] via-[#10255A] to-[#1A62F5] text-white p-5 sm:p-6 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 text-[11px] font-bold border border-emerald-300/30">
                  Faol obuna
                </span>
                <span className="text-xs text-blue-200">
                  B2B SaaS hamkorlik dasturi
                </span>
              </div>
              <p className="text-sm sm:text-base font-bold mt-1">
                Faol tarif: MedBron Pro — oyiga 490 000 so‘m (Cheksiz bronlar +
                AI yo‘naltirish)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-blue-100 shrink-0">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              SMS eslatmalar
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              QR-registratura
            </span>
          </div>
        </section>
      </main>
    </div>
  )
}
