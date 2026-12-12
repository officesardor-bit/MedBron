import {
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  QrCode,
  Search,
  Stethoscope,
  XCircle,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { verifyAppointment } from '../services/api'
import { adaptAppointment } from '../utils/clinicAdapter'
import { formatDisplayDate, formatPrice } from '../utils/formatters'
import MedBronLogo from './MedBronLogo'
import QrCodeSvg from './QrCodeSvg'

export default function VerifyTicketView({ initialToken, onBackToSite }) {
  const [tokenInput, setTokenInput] = useState(initialToken || '')
  const [loading, setLoading] = useState(Boolean(initialToken))
  const [error, setError] = useState('')
  const [ticket, setTicket] = useState(null)

  const runVerify = useCallback(async (rawToken) => {
    const clean = String(rawToken || '').trim()
    if (!clean) return
    setLoading(true)
    setError('')
    setTicket(null)
    try {
      const res = await verifyAppointment(clean)
      setTicket(adaptAppointment(res.data))
    } catch (err) {
      setError(
        err.status === 404
          ? 'Ushbu QR talon kodi bazadan topilmadi.'
          : err.message || 'Tekshirishda xatolik yuz berdi.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!initialToken) return
    let cancelled = false
    verifyAppointment(initialToken)
      .then((res) => {
        if (!cancelled) {
          setTicket(adaptAppointment(res.data))
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err.status === 404
              ? 'Ushbu QR talon kodi bazadan topilmadi.'
              : err.message || 'Tekshirishda xatolik yuz berdi.'
          )
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [initialToken])

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex flex-col">
      <header className="bg-white border-b border-slate-200/80 h-16 flex items-center">
        <div className="max-w-3xl w-full mx-auto px-4 flex items-center justify-between gap-3">
          <MedBronLogo variant="light" size="sm" />
          <button
            type="button"
            onClick={onBackToSite}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            ← Bemor saytiga qaytish
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-8 sm:py-12 space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#1A62F5] flex items-center justify-center">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Elektron QR talon tekshiruvi
              </h1>
              <p className="text-xs text-slate-500">
                Klinika registraturasi uchun tezkor tasdiqlash tizimi
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              runVerify(tokenInput)
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value.toUpperCase())}
              placeholder="MEDBRON-XXXXXXXX"
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono font-bold text-slate-800 focus:outline-none focus:border-[#1A62F5]"
            />
            <button
              type="submit"
              disabled={loading || !tokenInput.trim()}
              className="px-5 py-2.5 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              Tekshirish
            </button>
          </form>
        </div>

        {loading && (
          <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center">
            <Loader2 className="w-8 h-8 text-[#1A62F5] animate-spin mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-600">
              Talon ma'lumotlari tekshirilmoqda...
            </p>
          </div>
        )}

        {error && !loading && (
          <div className="bg-rose-50 rounded-3xl border border-rose-200 p-6 text-center space-y-2">
            <XCircle className="w-10 h-10 text-rose-500 mx-auto" />
            <h2 className="text-base font-bold text-rose-900">
              Talon tasdiqlanmadi
            </h2>
            <p className="text-sm text-rose-700">{error}</p>
          </div>
        )}

        {ticket && !loading && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden">
            <div
              className={`px-6 py-4 flex items-center justify-between ${
                ticket.status === 'cancelled'
                  ? 'bg-rose-50 text-rose-800 border-b border-rose-200'
                  : 'bg-emerald-50 text-emerald-900 border-b border-emerald-200'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                {ticket.status === 'cancelled' ? (
                  <XCircle className="w-5 h-5 text-rose-600" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                )}
                <span>
                  {ticket.status === 'cancelled'
                    ? 'Ushbu bron bekor qilingan'
                    : 'Haqiqiy elektron talon'}
                </span>
              </div>
              <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[#1A62F5]">
                {ticket.qr_code_token}
              </span>
            </div>

            <div className="p-6 flex flex-col sm:flex-row items-start justify-between gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 text-sm">
                <div>
                  <div className="text-xs text-slate-400">Bemor</div>
                  <div className="font-bold text-slate-900 mt-0.5">
                    {ticket.patientName}
                  </div>
                  <div className="text-xs text-slate-500">
                    {ticket.patientPhone}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Klinika</div>
                  <div className="font-bold text-slate-900 mt-0.5">
                    {ticket.clinicName}
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3 shrink-0" />
                    {ticket.clinicAddress}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Shifokor</div>
                  <div className="font-bold text-slate-900 mt-0.5 flex items-center gap-1">
                    <Stethoscope className="w-3.5 h-3.5 text-[#1A62F5]" />
                    {ticket.doctorName}
                  </div>
                  <div className="text-xs text-[#1A62F5] font-semibold">
                    {ticket.specialty}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Qabul vaqti</div>
                  <div className="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#1A62F5]" />
                    {formatDisplayDate(ticket.date)}
                    <Clock className="w-3.5 h-3.5 text-[#1A62F5] ml-1" />
                    {ticket.time}
                  </div>
                  <div className="text-xs text-slate-600 font-semibold mt-0.5">
                    {formatPrice(ticket.price)} so'm
                  </div>
                </div>
              </div>

              <QrCodeSvg
                value={`${window.location.origin}/verify/${ticket.qr_code_token}`}
                size={96}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
