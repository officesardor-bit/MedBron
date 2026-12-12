import {
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Phone,
  QrCode,
  Search,
  Stethoscope,
  Ticket,
  X,
  XCircle,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { verifyAppointment } from '../services/api'
import { adaptAppointment } from '../utils/clinicAdapter'
import {
  addMinutesToTime,
  formatDisplayDate,
  formatPhoneInput,
  formatPrice,
} from '../utils/formatters'
import QrCodeSvg from './QrCodeSvg'

export default function MyBookingsDrawer({
  isOpen,
  bookings,
  isLoading,
  error,
  searchPhone,
  onSearchPhoneChange,
  onFetchBookings,
  onClose,
  onCancelBooking,
}) {
  const [confirmCancelId, setConfirmCancelId] = useState(null)
  const [cancellingId, setCancellingId] = useState(null)
  const [cancelError, setCancelError] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'active' | 'cancelled'
  const [drawerTab, setDrawerTab] = useState('list') // 'list' | 'verify'

  // QR Verification tab state
  const [tokenInput, setTokenInput] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [verifyError, setVerifyError] = useState('')
  const [verifiedTicket, setVerifiedTicket] = useState(null)

  useEffect(() => {
    if (!isOpen) return
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEsc)
    return () => document.removeEventListener('keydown', handleEsc)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const activeCount = bookings.filter((b) => b.status !== 'cancelled').length
  const cancelledCount = bookings.filter((b) => b.status === 'cancelled').length

  const visibleBookings = bookings.filter((b) => {
    if (statusFilter === 'active') return b.status !== 'cancelled'
    if (statusFilter === 'cancelled') return b.status === 'cancelled'
    return true
  })

  const handlePhoneSearch = (e) => {
    e.preventDefault()
    onFetchBookings(searchPhone)
  }

  const handleConfirmCancel = async (booking) => {
    setCancelError('')
    setCancellingId(booking.id)
    try {
      await onCancelBooking(booking)
      setConfirmCancelId(null)
    } catch (err) {
      setCancelError(err.message || 'Bronni bekor qilishda xatolik yuz berdi.')
    } finally {
      setCancellingId(null)
    }
  }

  const runTokenVerify = async (rawToken) => {
    const cleanToken = String(rawToken || '').trim()
    if (!cleanToken) {
      setVerifyError('Iltimos, QR talon kodini kiriting (masalan: MEDBRON-...).')
      return
    }
    setVerifying(true)
    setVerifyError('')
    setVerifiedTicket(null)
    try {
      const res = await verifyAppointment(cleanToken)
      setVerifiedTicket(adaptAppointment(res.data))
    } catch (err) {
      setVerifyError(
        err.status === 404
          ? 'Bunday QR talon kodi bazadan topilmadi.'
          : err.message || 'Tekshirishda xatolik yuz berdi.'
      )
    } finally {
      setVerifying(false)
    }
  }

  const handleQuickVerify = (token) => {
    setDrawerTab('verify')
    setTokenInput(token)
    runTokenVerify(token)
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-xs">
      {/* Backdrop click closes drawer */}
      <div className="flex-1" onClick={onClose} />

      {/* Right Slide-Over Drawer */}
      <aside className="relative w-full max-w-[95vw] sm:max-w-lg bg-[#F8FAFC] h-full shadow-2xl flex flex-col border-l border-slate-200 animate-dropdown">
        {/* Drawer Header */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-[#0F359E] via-[#1658E0] to-[#0A9FD8] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center">
              <Ticket className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg">Mening bronlarim</h3>
                <span className="px-2 py-0.5 rounded-full bg-white/20 text-xs font-bold">
                  {activeCount} ta aktiv
                </span>
              </div>
              <p className="text-xs text-blue-100">
                Elektron QR-talonlar va jonli navbat holati
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
            aria-label="Yopish"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher: List vs QR Verify */}
        <div className="px-5 pt-3 pb-2 bg-white border-b border-slate-200/80 space-y-2.5 shrink-0">
          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => setDrawerTab('list')}
              className={`py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                drawerTab === 'list'
                  ? 'bg-white text-[#1A62F5] shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              <Ticket className="w-3.5 h-3.5" />
              Bronlarim ({bookings.length})
            </button>
            <button
              type="button"
              onClick={() => setDrawerTab('verify')}
              className={`py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                drawerTab === 'verify'
                  ? 'bg-white text-[#1A62F5] shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              QR Tekshirish
            </button>
          </div>

          {drawerTab === 'list' && (
            <>
              {/* Phone Search Form */}
              <form
                onSubmit={handlePhoneSearch}
                className="flex items-center gap-2"
              >
                <div className="relative flex-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={searchPhone}
                    onChange={(e) =>
                      onSearchPhoneChange(formatPhoneInput(e.target.value))
                    }
                    placeholder="+998 90 123 45 67"
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#1A62F5]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-3.5 py-2 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {isLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Search className="w-3.5 h-3.5" />
                  )}
                  Qidirish
                </button>
              </form>

              {/* Status Filter Tabs */}
              <div className="flex items-center gap-2 pb-1">
                {[
                  { id: 'all', label: `Barchasi (${bookings.length})` },
                  { id: 'active', label: `Aktiv (${activeCount})` },
                  {
                    id: 'cancelled',
                    label: `Bekor qilingan (${cancelledCount})`,
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      statusFilter === tab.id
                        ? 'bg-[#1A62F5] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-5 space-y-4">
          {drawerTab === 'verify' ? (
            /* QR VERIFY TAB */
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  runTokenVerify(tokenInput)
                }}
                className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-xs"
              >
                <div className="text-xs font-bold text-slate-900">
                  Elektron QR talonni bazadan tekshirish
                </div>
                <p className="text-[11px] text-slate-500">
                  Bron kodini kiriting (masalan:{' '}
                  <span className="font-mono font-semibold text-slate-700">
                    MEDBRON-A1B2C3D4
                  </span>
                  ).
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={tokenInput}
                    onChange={(e) =>
                      setTokenInput(e.target.value.toUpperCase())
                    }
                    placeholder="MEDBRON-..."
                    className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:border-[#1A62F5]"
                  />
                  <button
                    type="submit"
                    disabled={verifying}
                    className="px-4 py-2.5 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {verifying && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Tekshirish
                  </button>
                </div>
              </form>

              {verifyError && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {verifyError}
                </div>
              )}

              {verifiedTicket && (
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                    <span className="text-sm font-extrabold text-[#1A62F5] font-mono">
                      {verifiedTicket.qr_code_token}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        verifiedTicket.status === 'cancelled'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {verifiedTicket.status === 'cancelled'
                        ? 'Bekor qilingan'
                        : 'Tasdiqlangan'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-slate-400">Bemor</div>
                      <div className="font-bold text-slate-900 mt-0.5">
                        {verifiedTicket.patientName}
                      </div>
                      <div className="text-slate-500">
                        {verifiedTicket.patientPhone}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400">Klinika</div>
                      <div className="font-bold text-slate-900 mt-0.5">
                        {verifiedTicket.clinicName}
                      </div>
                      <div className="text-slate-500">
                        {verifiedTicket.clinicCity}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400">Shifokor</div>
                      <div className="font-bold text-slate-900 mt-0.5">
                        {verifiedTicket.doctorName}
                      </div>
                      <div className="text-[#1A62F5] font-semibold">
                        {verifiedTicket.specialty}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400">Sana va vaqt</div>
                      <div className="font-bold text-slate-900 mt-0.5">
                        {formatDisplayDate(verifiedTicket.date)} ·{' '}
                        {verifiedTicket.time}
                      </div>
                      <div className="text-slate-600 font-semibold">
                        {formatPrice(verifiedTicket.price)} so'm
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : isLoading ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
              <Loader2 className="w-8 h-8 text-[#1A62F5] animate-spin mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-700">
                Bronlar bazadan yuklanmoqda...
              </p>
            </div>
          ) : error ? (
            <div className="bg-rose-50 rounded-2xl border border-rose-200 p-5 text-center space-y-2">
              <p className="text-xs font-semibold text-rose-700">{error}</p>
              <button
                type="button"
                onClick={() => onFetchBookings(searchPhone)}
                className="px-4 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
              >
                Qayta urinish
              </button>
            </div>
          ) : visibleBookings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
              <Ticket className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-800">
                Bronlar topilmadi
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Bron qilgan telefon raqamingizni kiriting yoki klinikadan yangi
                navbat oling.
              </p>
            </div>
          ) : (
            <>
              {cancelError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {cancelError}
                </div>
              )}

              {visibleBookings.map((booking) => {
                const isCancelled = booking.status === 'cancelled'
                const queueAhead = booking.queueAhead ?? 0
                const estimatedTime =
                  queueAhead === 0
                    ? booking.time
                    : addMinutesToTime(booking.time, queueAhead * 5)
                const isConfirmingCancel = confirmCancelId === booking.id
                const isCancelling = cancellingId === booking.id
                const qrPayload = `${window.location.origin}/verify/${booking.qr_code_token}`

                return (
                  <article
                    key={booking.id || booking.code}
                    className={`rounded-2xl border bg-white shadow-sm overflow-hidden transition-all ${
                      isCancelled
                        ? 'border-slate-200 opacity-75'
                        : 'border-slate-200/90 hover:shadow-md'
                    }`}
                  >
                    {/* Ticket Top Strip */}
                    <div
                      className={`px-4 py-2.5 border-b border-dashed flex items-center justify-between gap-2 ${
                        isCancelled
                          ? 'bg-slate-50 border-slate-200'
                          : 'bg-blue-50/60 border-blue-200/80'
                      }`}
                    >
                      <span
                        className={`text-xs sm:text-sm font-extrabold tracking-wide font-mono ${
                          isCancelled
                            ? 'text-slate-500 line-through'
                            : 'text-[#1A62F5]'
                        }`}
                      >
                        {booking.code}
                      </span>

                      {isCancelled ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[11px] font-semibold">
                          <XCircle className="w-3 h-3" />
                          Bekor qilingan
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          Tasdiqlangan
                        </span>
                      )}
                    </div>

                    {/* Ticket Main Content + QR */}
                    <div className="p-4 flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-2 flex-1">
                        <div>
                          <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                            {booking.clinicName}
                          </h4>
                          {booking.clinicAddress && (
                            <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                              <MapPin className="w-3 h-3 shrink-0 text-slate-400" />
                              <span className="truncate">
                                {booking.clinicAddress}
                              </span>
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                            <Stethoscope className="w-3.5 h-3.5 text-[#1A62F5]" />
                            {booking.doctorName}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#1A62F5] font-semibold text-[11px]">
                            {booking.specialty}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 pt-0.5">
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                            <Calendar className="w-3.5 h-3.5 text-[#1A62F5]" />
                            {formatDisplayDate(booking.date) || booking.date}
                          </span>
                          <span className="inline-flex items-center gap-1 font-bold text-[#1A62F5]">
                            <Clock className="w-3.5 h-3.5" />
                            {booking.time}
                          </span>
                          <span className="text-slate-500 font-medium">
                            {formatPrice(booking.price)} so'm
                          </span>
                        </div>
                      </div>

                      {/* SVG QR Code */}
                      <div className="flex flex-col items-center shrink-0">
                        <QrCodeSvg value={qrPayload} size={74} />
                        <span className="text-[10px] font-medium text-slate-400 mt-1">
                          Registratura QR
                        </span>
                      </div>
                    </div>

                    {/* Live Queue Indicator (only active) */}
                    {!isCancelled && (
                      <div className="mx-4 mb-3 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center gap-2.5">
                        <span className="relative flex h-2.5 w-2.5 shrink-0">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                        </span>
                        <div className="text-xs text-emerald-900 leading-snug">
                          <span className="font-bold text-emerald-700">
                            Jonli navbat:{' '}
                          </span>
                          {queueAhead === 0 ? (
                            <span>
                              <strong>Siz birinchi navbatdasiz!</strong> •
                              Taxminiy kirish: <strong>{estimatedTime}</strong>
                            </span>
                          ) : (
                            <span>
                              Sizdan oldin <strong>{queueAhead} kishi</strong>{' '}
                              bor • Taxminiy kirish:{' '}
                              <strong>{estimatedTime}</strong>
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Cancel Confirmation */}
                    {!isCancelled && isConfirmingCancel && (
                      <div className="mx-4 mb-3 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-rose-800">
                          Haqiqatan ham bronni bekor qilasizmi?
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isCancelling}
                            onClick={() => setConfirmCancelId(null)}
                            className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            Yo‘q
                          </button>
                          <button
                            type="button"
                            disabled={isCancelling}
                            onClick={() => handleConfirmCancel(booking)}
                            className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            {isCancelling && (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            )}
                            Ha, bekor qilish
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="px-4 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleQuickVerify(booking.qr_code_token)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:border-[#1A62F5] hover:text-[#1A62F5] text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        QR ni tekshirish
                      </button>

                      {!isCancelled && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmCancelId(
                              isConfirmingCancel ? null : booking.id
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Bekor qilish
                        </button>
                      )}
                    </div>
                  </article>
                )
              })}
            </>
          )}
        </div>
      </aside>
    </div>
  )
}
