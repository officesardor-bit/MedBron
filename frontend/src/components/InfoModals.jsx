import {
  CheckCircle2,
  KeyRound,
  LogOut,
  Phone,
  Shield,
  User,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { formatPhoneInput } from '../utils/formatters'

export function AuthModal({
  isOpen,
  mode,
  currentUser,
  onClose,
  onLogin,
  onLogout,
}) {
  const [tab, setTab] = useState(mode === 'register' ? 'register' : 'login')
  const [step, setStep] = useState('details') // 'details' | 'sms'
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('+998 ')
  const [smsCode, setSmsCode] = useState('')
  const [error, setError] = useState('')

  if (!isOpen) return null

  const activeTab = mode === 'profile' ? 'profile' : tab

  const handleSendSms = (e) => {
    e.preventDefault()
    setError('')
    const digits = phone.replace(/\D/g, '')
    if (name.trim().length < 2) {
      setError('Iltimos, ismingizni kiriting.')
      return
    }
    if (digits.length < 12) {
      setError("To'liq telefon raqamingizni kiriting (+998 XX XXX XX XX).")
      return
    }
    setStep('sms')
  }

  const handleVerifySms = (e) => {
    e.preventDefault()
    setError('')
    const cleanCode = smsCode.replace(/\D/g, '')
    if (cleanCode.length !== 4) {
      setError('Iltimos, 4 xonali SMS kodni kiriting (masalan: 1234).')
      return
    }

    onLogin({
      name: name.trim(),
      phone: phone.trim(),
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="w-full max-w-[95vw] sm:max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden animate-dropdown">
        <div className="px-6 py-4 bg-gradient-to-r from-[#0F359E] to-[#1A62F5] text-white flex items-center justify-between">
          <div>
            <h3 className="font-bold text-lg">
              {activeTab === 'profile'
                ? 'Shaxsiy kabinet'
                : activeTab === 'register'
                ? "Ro'yxatdan o'tish"
                : 'Tizimga kirish'}
            </h3>
            {step === 'sms' && activeTab !== 'profile' && (
              <p className="text-xs text-blue-100">SMS-kod tasdiqlash</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
            aria-label="Yopish"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'profile' && currentUser ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="w-12 h-12 rounded-2xl bg-blue-100 text-[#1A62F5] flex items-center justify-center">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-bold text-slate-900">
                    {currentUser.name}
                  </div>
                  <div className="text-sm text-slate-500">
                    {currentUser.phone}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onLogout()
                  onClose()
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm font-semibold cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Chiqish
              </button>
            </div>
          ) : step === 'sms' ? (
            <form onSubmit={handleVerifySms} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-start gap-2.5 text-xs text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong>{phone}</strong> raqamiga 4 xonali tasdiqlash kodi
                  yuborildi.
                  <div className="mt-0.5 text-emerald-700 font-semibold">
                    Demo kod: 1234 (yoki istalgan 4 ta raqam)
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  SMS tasdiqlash kodi
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    autoFocus
                    value={smsCode}
                    onChange={(e) =>
                      setSmsCode(e.target.value.replace(/\D/g, '').slice(0, 4))
                    }
                    placeholder="1234"
                    className="w-full pl-9 pr-3 py-3 rounded-xl border border-slate-200 text-base font-bold tracking-[0.35em] text-slate-900 focus:outline-none focus:border-[#1A62F5]"
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs font-semibold text-rose-600">{error}</p>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep('details')
                    setError('')
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Orqaga
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] text-white text-sm font-semibold shadow-sm cursor-pointer"
                >
                  Tasdiqlash va kirish
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSendSms} className="space-y-4">
              <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setTab('login')
                    setError('')
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'login'
                      ? 'bg-white text-[#1A62F5] shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  Kirish
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('register')
                    setError('')
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'register'
                      ? 'bg-white text-[#1A62F5] shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  Ro'yxatdan o'tish
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Ismingiz
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Masalan: Dilshodbek Karimov"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1A62F5]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Telefon raqami
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
                    placeholder="+998 90 123 45 67"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1A62F5]"
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs font-semibold text-rose-600">{error}</p>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] text-white text-sm font-semibold shadow-sm cursor-pointer"
              >
                SMS kod yuborish
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export function SimpleInfoModal({ title, onClose }) {
  if (!title) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="w-full max-w-[95vw] sm:max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-sky-400" />
            <h3 className="font-bold text-base">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 text-sm text-slate-600 space-y-3 leading-relaxed">
          {title === 'Aloqa' ? (
            <>
              <p>
                MedBron qo‘llab-quvvatlash markazi har kuni 08:00 dan 22:00 gacha
                xizmat ko‘rsatadi.
              </p>
              <p className="font-semibold text-slate-900">
                Telefon: +998 71 200 00 00
                <br />
                Email: support@medbron.uz
                <br />
                Manzil: Toshkent shahri, Amir Temur ko‘chasi, 15
              </p>
            </>
          ) : (
            <p>
              MedBron platformasi foydalanuvchilarning shaxsiy va tibbiy
              ma'lumotlarini SSL shifrlash orqali himoya qiladi. Navbat olish
              xizmati bemorlar uchun mutlaqo bepul (0 so'm) taqdim etiladi.
            </p>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#1A62F5] text-white font-semibold text-sm cursor-pointer"
          >
            Tushunarli
          </button>
        </div>
      </div>
    </div>
  )
}
