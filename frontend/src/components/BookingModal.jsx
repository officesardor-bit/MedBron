import {
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  MapPin,
  Phone,
  Printer,
  RefreshCw,
  ShieldCheck,
  Star,
  Stethoscope,
  User,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { createAppointment, getDoctorSlots } from '../services/api'
import { adaptAppointment } from '../utils/clinicAdapter'
import {
  addMinutesToTime,
  formatDisplayDate,
  formatPhoneInput,
  formatPrice,
  getOffsetIsoDate,
} from '../utils/formatters'
import CustomDatePicker from './CustomDatePicker'
import QrCodeSvg from './QrCodeSvg'

function getTelegramUser() {
  if (typeof window === 'undefined') return null
  return window.Telegram?.WebApp?.initDataUnsafe?.user || null
}

export default function BookingModal({
  isOpen,
  clinic,
  initialSpecialty,
  initialDoctorId,
  initialLabTest,
  defaultDate,
  currentUser,
  savedPhone,
  onClose,
  onBookingConfirmed,
}) {
  const initialSpec =
    clinic && initialSpecialty && clinic.specialties.includes(initialSpecialty)
      ? initialSpecialty
      : clinic?.specialties[0] || ''

  const initialMatchingDocs =
    clinic?.doctors.filter((d) => d.specialty === initialSpec) || []

  const [selectedSpecialty, setSelectedSpecialty] = useState(initialSpec)
  const [selectedDoctorId, setSelectedDoctorId] = useState(
    initialDoctorId || initialMatchingDocs[0]?.id || clinic?.doctors[0]?.id || ''
  )
  const [date, setDate] = useState(defaultDate || getOffsetIsoDate(0))
  const [slots, setSlots] = useState([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [slotsError, setSlotsError] = useState('')
  const [selectedSlot, setSelectedSlot] = useState('')
  const tgUser = getTelegramUser()
  const telegramId = tgUser?.id ? String(tgUser.id) : ''
  const telegramName = [tgUser?.first_name, tgUser?.last_name]
    .filter(Boolean)
    .join(' ')
    .trim()

  const [patientName, setPatientName] = useState(
    currentUser?.name || telegramName || ''
  )
  const [patientPhone, setPatientPhone] = useState(
    currentUser?.phone || savedPhone || '+998 '
  )
  const [notes, setNotes] = useState(
    initialLabTest ? `Laboratoriya tahlili: ${initialLabTest.title}` : ''
  )
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmedTicket, setConfirmedTicket] = useState(null)
  const [copiedCode, setCopiedCode] = useState(false)

  const doctorsForSpecialty = useMemo(() => {
    if (!clinic) return []
    if (!selectedSpecialty) return clinic.doctors
    const filtered = clinic.doctors.filter(
      (d) => d.specialty === selectedSpecialty
    )
    return filtered.length > 0 ? filtered : clinic.doctors
  }, [clinic, selectedSpecialty])

  const selectedDoctor = useMemo(() => {
    if (!clinic) return null
    return (
      doctorsForSpecialty.find((d) => String(d.id) === String(selectedDoctorId)) ||
      doctorsForSpecialty[0] ||
      null
    )
  }, [clinic, doctorsForSpecialty, selectedDoctorId])

  const fetchSlots = useCallback(async (doctorId, targetDate) => {
    if (!doctorId || !targetDate) {
      setSlots([])
      return
    }
    setSlotsLoading(true)
    setSlotsError('')
    try {
      const res = await getDoctorSlots(doctorId, targetDate)
      const fetched = Array.isArray(res?.slots) ? res.slots : []
      setSlots(fetched)
      setSelectedSlot((prev) => {
        if (prev && fetched.some((s) => s.time === prev && s.available)) {
          return prev
        }
        return fetched.find((s) => s.available)?.time || ''
      })
    } catch (err) {
      setSlots([])
      setSelectedSlot('')
      setSlotsError(err.message || 'Bo‘sh vaqtlarni yuklab bo‘lmadi.')
    } finally {
      setSlotsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isOpen || !selectedDoctor?.id || !date || confirmedTicket) return
    let cancelled = false
    Promise.resolve().then(() => {
      if (!cancelled) {
        fetchSlots(selectedDoctor.id, date)
      }
    })
    return () => {
      cancelled = true
    }
  }, [isOpen, selectedDoctor?.id, date, confirmedTicket, fetchSlots])

  if (!isOpen || !clinic) return null

  const handleSpecialtyChange = (spec) => {
    setSelectedSpecialty(spec)
    const docs = clinic.doctors.filter((d) => d.specialty === spec)
    if (docs.length > 0) {
      setSelectedDoctorId(docs[0].id)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!selectedDoctor) {
      setError('Iltimos, shifokorni tanlang.')
      return
    }
    if (!date) {
      setError('Iltimos, qabul sanasini tanlang.')
      return
    }
    if (!selectedSlot) {
      setError('Iltimos, bo‘sh vaqtni tanlang.')
      return
    }
    if (patientName.trim().length < 2) {
      setError('Iltimos, ism va familiyangizni kiriting.')
      return
    }
    const phoneDigits = patientPhone.replace(/\D/g, '')
    if (phoneDigits.length < 12) {
      setError(
        "Iltimos, to‘liq telefon raqamingizni kiriting (+998 XX XXX XX XX)."
      )
      return
    }

    setIsSubmitting(true)
    try {
      const response = await createAppointment({
        patient_name: patientName.trim(),
        patient_phone: patientPhone.trim(),
        patient_telegram_id: telegramId || undefined,
        doctor_id: selectedDoctor.id,
        appointment_date: date,
        appointment_time: selectedSlot,
        notes: notes.trim() || undefined,
      })``

      const adapted = adaptAppointment(response.data)
      const ticket = {
        ...adapted,
        specialty: initialLabTest ? initialLabTest.title : adapted.specialty,
        doctorName: initialLabTest
          ? 'Laboratoriya bo‘limi'
          : adapted.doctorName,
        price: initialLabTest ? initialLabTest.price : adapted.price,
      }

      setConfirmedTicket(ticket)
      onBookingConfirmed(ticket, patientPhone.trim())
      fetchSlots(selectedDoctor.id, date)
    } catch (err) {
      if (err.status === 409) {
        setError(
          'Bu vaqt allaqachon band qilingan, iltimos boshqa vaqt tanlang'
        )
        fetchSlots(selectedDoctor.id, date)
      } else {
        setError(
          err.message || "Bronni saqlashda xatolik yuz berdi. Qayta urinib ko'ring."
        )
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCopyCode = () => {
    if (!confirmedTicket) return
    navigator.clipboard?.writeText(confirmedTicket.code)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  const qrVerifyPayload = confirmedTicket
    ? `${window.location.origin}/verify/${confirmedTicket.qr_code_token}`
    : ''

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="relative w-full max-w-[95vw] sm:max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col">
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-[#0F359E] to-[#1A62F5] text-white flex items-center justify-between gap-4 shrink-0">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-200">
              {confirmedTicket ? 'Elektron talon tayyor' : 'Online navbat olish'}
            </span>
            <h3 className="text-lg sm:text-xl font-bold leading-tight">
              {clinic.name}
            </h3>
            <p className="text-xs text-blue-100 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{clinic.address}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer shrink-0"
            aria-label="Yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto custom-scrollbar flex-1">
          {confirmedTicket ? (
            /* ELECTRONIC TICKET VIEW */
            <div className="space-y-5">
              {/* Success Banner */}
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm sm:text-base">
                    Navbatingiz muvaffaqiyatli tasdiqlandi!
                  </h4>
                  <p className="text-xs sm:text-sm text-emerald-800 mt-0.5">
                    <strong>{confirmedTicket.patientPhone}</strong> raqamiga
                    bron kodi va qabul eslatmasi bilan SMS-xabar yuborildi.
                  </p>
                </div>
              </div>

              {/* Ticket Card */}
              <div className="border-2 border-dashed border-blue-200 rounded-2xl bg-slate-50/70 overflow-hidden">
                <div className="bg-white p-5 border-b border-dashed border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Elektron talon kodi
                    </div>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-xl sm:text-2xl font-extrabold text-[#1A62F5] tracking-wider">
                        {confirmedTicket.code}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1A62F5] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        {copiedCode ? 'Nusxalandi' : 'Nusxa olish'}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-slate-50 px-3 py-2 rounded-2xl border border-slate-200/80 w-fit">
                    <QrCodeSvg value={qrVerifyPayload} size={72} />
                    <div className="text-xs text-slate-600 leading-tight">
                      <div className="font-bold text-slate-900">
                        Klinikaga ko‘rsating
                      </div>
                      <div>Navbatsiz kirish QR</div>
                    </div>
                  </div>
                </div>

                {/* Live Queue Strip */}
                <div className="mx-5 mt-4 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center gap-2.5">
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                  </span>
                  <div className="text-xs text-emerald-900">
                    <span className="font-bold text-emerald-700">
                      Jonli navbat:{' '}
                    </span>
                    {confirmedTicket.queueAhead === 0 ? (
                      <>
                        <strong>Siz birinchi navbatdasiz!</strong> • Taxminiy
                        kirish: <strong>{confirmedTicket.time}</strong>
                      </>
                    ) : (
                      <>
                        Sizdan oldin{' '}
                        <strong>{confirmedTicket.queueAhead} kishi</strong> bor
                        • Taxminiy kirish:{' '}
                        <strong>
                          {addMinutesToTime(
                            confirmedTicket.time,
                            confirmedTicket.queueAhead * 5
                          )}
                        </strong>
                      </>
                    )}
                  </div>
                </div>

                <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-xs text-slate-400">Klinika</div>
                    <div className="font-bold text-slate-900 mt-0.5">
                      {confirmedTicket.clinicName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {confirmedTicket.clinicAddress}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">
                      Shifokor va mutaxassislik
                    </div>
                    <div className="font-bold text-slate-900 mt-0.5">
                      {confirmedTicket.doctorName}
                    </div>
                    <div className="text-xs text-[#1A62F5] font-semibold">
                      {confirmedTicket.specialty}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">
                      Qabul sanasi va vaqti
                    </div>
                    <div className="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#1A62F5]" />
                      <span>{formatDisplayDate(confirmedTicket.date)}</span>
                      <span className="text-slate-300">•</span>
                      <Clock className="w-4 h-4 text-[#1A62F5]" />
                      <span className="text-[#1A62F5]">
                        {confirmedTicket.time}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">
                      Bemor va konsultatsiya narxi
                    </div>
                    <div className="font-bold text-slate-900 mt-0.5">
                      {confirmedTicket.patientName}
                    </div>
                    <div className="text-xs text-slate-600">
                      {formatPrice(confirmedTicket.price)} so'm (klinikada to‘lanadi)
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Talonni chop etish
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  Tayyor, yopish
                </button>
              </div>
            </div>
          ) : (
            /* BOOKING FORM */
            <form onSubmit={handleSubmit} className="space-y-5">
              {initialLabTest && (
                <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200/80 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#1A62F5]">
                      Tanlangan laboratoriya tahlili
                    </div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">
                      {initialLabTest.title}
                    </div>
                    <div className="text-xs text-slate-600">
                      {initialLabTest.prep} · {initialLabTest.turnaround}
                    </div>
                  </div>
                  <div className="text-sm font-extrabold text-[#1A62F5] shrink-0">
                    {formatPrice(initialLabTest.price)} so'm
                  </div>
                </div>
              )}

              {/* 1. Specialty & Doctor */}
              {!initialLabTest && (
                <div>
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2.5">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-[#1A62F5] text-xs font-bold flex items-center justify-center">
                      1
                    </span>
                    <span>Mutaxassislik va shifokorni tanlang</span>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    {clinic.specialties.map((spec) => {
                      const active = selectedSpecialty === spec
                      return (
                        <button
                          key={spec}
                          type="button"
                          onClick={() => handleSpecialtyChange(spec)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${active
                            ? 'bg-[#1A62F5] text-white border-[#1A62F5] shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
                            }`}
                        >
                          {spec}
                        </button>
                      )
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {doctorsForSpecialty.map((doc) => {
                      const active =
                        String(selectedDoctor?.id) === String(doc.id)
                      return (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => setSelectedDoctorId(doc.id)}
                          className={`text-left p-3 rounded-2xl border transition-all cursor-pointer ${active
                            ? 'border-[#1A62F5] bg-blue-50/70 ring-2 ring-[#1A62F5]/20'
                            : 'border-slate-200 hover:border-blue-300 bg-white'
                            }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <div className="w-9 h-9 rounded-xl bg-blue-100 text-[#1A62F5] flex items-center justify-center shrink-0">
                                <Stethoscope className="w-4 h-4" />
                              </div>
                              <div>
                                <div className="text-sm font-bold text-slate-900">
                                  {doc.name}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {doc.specialty} · {doc.experience}
                                </div>
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600">
                              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                              {doc.rating}
                            </span>
                          </div>
                          <div className="mt-2 flex items-center justify-between text-xs">
                            <span className="text-slate-500">{doc.degree}</span>
                            <span className="font-bold text-[#1A62F5]">
                              {formatPrice(doc.price)} so'm
                            </span>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* 2. Date & Live Time Slots */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-[#1A62F5] text-xs font-bold flex items-center justify-center">
                      2
                    </span>
                    <span>Sana va bo‘sh vaqt slotini tanlang</span>
                  </div>
                  {selectedDoctor?.id && date && (
                    <button
                      type="button"
                      onClick={() => fetchSlots(selectedDoctor.id, date)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A62F5] hover:text-[#1554D6] cursor-pointer"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${slotsLoading ? 'animate-spin' : ''
                          }`}
                      />
                      Yangilash
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-4">
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Qabul sanasi
                    </label>
                    <CustomDatePicker
                      value={date}
                      onChange={setDate}
                      variant="field"
                      align="left"
                    />
                  </div>
                  <div className="sm:col-span-8">
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Bo‘sh vaqtlar ({formatDisplayDate(date) || 'tanlang'})
                    </label>

                    {slotsLoading ? (
                      <div className="flex items-center gap-2 py-3 text-xs text-slate-500">
                        <Loader2 className="w-4 h-4 animate-spin text-[#1A62F5]" />
                        <span>Bo‘sh vaqtlar yuklanmoqda...</span>
                      </div>
                    ) : slotsError ? (
                      <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center justify-between gap-2">
                        <span>{slotsError}</span>
                        <button
                          type="button"
                          onClick={() =>
                            selectedDoctor?.id &&
                            fetchSlots(selectedDoctor.id, date)
                          }
                          className="font-bold underline cursor-pointer shrink-0"
                        >
                          Qayta urinish
                        </button>
                      </div>
                    ) : slots.length === 0 ? (
                      <div className="py-2.5 text-xs text-slate-500">
                        Ushbu sana uchun bo‘sh vaqtlar topilmadi.
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {slots.map((slot) => {
                          const isBusy = !slot.available
                          const isSelected = selectedSlot === slot.time
                          return (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={isBusy}
                              onClick={() => setSelectedSlot(slot.time)}
                              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all inline-flex items-center gap-1.5 ${isBusy
                                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                                : isSelected
                                  ? 'bg-[#1A62F5] text-white border-[#1A62F5] shadow-sm cursor-pointer'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#1A62F5] cursor-pointer'
                                }`}
                            >
                              <span className={isBusy ? 'line-through' : ''}>
                                {slot.time}
                              </span>
                              {isBusy && (
                                <span className="text-[10px] font-bold text-rose-500">
                                  Band
                                </span>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 3. Patient Info */}
              <div>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2.5">
                  <span className="w-6 h-6 rounded-full bg-blue-100 text-[#1A62F5] text-xs font-bold flex items-center justify-center">
                    3
                  </span>
                  <span>Bemor ma'lumotlari</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Ism va familiya *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        placeholder="Masalan: Abdulloh Karimov"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#1A62F5]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Telefon raqami *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={patientPhone}
                        onChange={(e) =>
                          setPatientPhone(formatPhoneInput(e.target.value))
                        }
                        placeholder="+998 90 123 45 67"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#1A62F5]"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-3">
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    Qisqacha shikoyat yoki izoh (ixtiyoriy)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Masalan: Bosh og‘rig‘i 3 kundan beri bezovta qilyapti"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-[#1A62F5]"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {error}
                </div>
              )}

              {/* Footer / Confirm */}
              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Bron bepul · Xizmat haqqi:{' '}
                    <strong className="text-slate-900">0 so'm</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={isSubmitting}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    Bekor qilish
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || slotsLoading || !selectedSlot}
                    className="px-6 py-2.5 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] disabled:opacity-50 text-white text-sm font-semibold shadow-md shadow-blue-600/20 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSubmitting && (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}
                    <span>
                      {isSubmitting
                        ? 'Tasdiqlanmoqda...'
                        : `Tasdiqlash (${formatPrice(
                          initialLabTest
                            ? initialLabTest.price
                            : selectedDoctor?.price || clinic.price
                        )} so'm)`}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
