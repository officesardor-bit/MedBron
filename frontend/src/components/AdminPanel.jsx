import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  KeyRound,
  Loader2,
  LogOut,
  MapPin,
  Phone,
  Plus,
  Power,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  Stethoscope,
  Ticket,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { SPECIALTIES } from '../data/specialties'
import {
  adminLogin,
  clearAdminToken,
  createAdminDoctor,
  getAdminAppointments,
  getAdminDoctors,
  getAdminMe,
  getAdminToken,
  getClinics,
  toggleAdminDoctor,
  updateAdminAppointmentStatus,
  verifyAppointment,
} from '../services/api'
import { adaptAppointment } from '../utils/clinicAdapter'
import {
  formatDisplayDate,
  formatPhoneInput,
  formatPrice,
} from '../utils/formatters'
import CustomDatePicker from './CustomDatePicker'
import MedBronLogo from './MedBronLogo'
import QrCodeSvg from './QrCodeSvg'

const STATUS_LABELS = {
  pending: 'Kutilmoqda',
  confirmed: 'Tasdiqlangan',
  completed: 'Yakunlangan',
  cancelled: 'Bekor qilingan',
}

const STATUS_BADGES = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-blue-50 text-[#1A62F5] border-blue-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
}

export default function AdminPanel({ onBackToSite, onDoctorsChanged }) {
  const [checkingAuth, setCheckingAuth] = useState(() =>
    Boolean(getAdminToken())
  )
  const [adminUser, setAdminUser] = useState(null)

  // Login state
  const [loginPhone, setLoginPhone] = useState('+998 90 123 45 67')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  const [loginError, setLoginError] = useState('')

  // Active tab
  const [activeTab, setActiveTab] = useState('appointments') // 'appointments' | 'verify' | 'doctors'

  // Clinics for dropdowns
  const [clinics, setClinics] = useState([])

  // Appointments state
  const [appointments, setAppointments] = useState([])
  const [summary, setSummary] = useState({
    total: 0,
    today: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  })
  const [apptsLoading, setApptsLoading] = useState(false)
  const [apptsError, setApptsError] = useState('')
  const [updatingApptId, setUpdatingApptId] = useState(null)

  // Appointment filters
  const [filterSearch, setFilterSearch] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const [filterClinicId, setFilterClinicId] = useState('')
  const [filterStatus, setFilterStatus] = useState('')

  // Verification Desk state
  const [verifyTokenInput, setVerifyTokenInput] = useState('')
  const [verifyLoading, setVerifyLoading] = useState(false)
  const [verifyError, setVerifyError] = useState('')
  const [verifiedAppt, setVerifiedAppt] = useState(null)
  const [verifyActionLoading, setVerifyActionLoading] = useState(false)

  // Doctors Management state
  const [doctors, setDoctors] = useState([])
  const [doctorsLoading, setDoctorsLoading] = useState(false)
  const [doctorsError, setDoctorsError] = useState('')
  const [togglingDocId, setTogglingDocId] = useState(null)
  const [docForm, setDocForm] = useState({
    clinic_id: '',
    full_name: '',
    specialty: SPECIALTIES[0]?.id || 'Terapevt',
    experience_years: '5',
    price_uzs: '100000',
    working_days: 'Mon,Tue,Wed,Thu,Fri,Sat',
    work_start_time: '09:00',
    work_end_time: '17:00',
    slot_duration_minutes: '30',
  })
  const [creatingDoc, setCreatingDoc] = useState(false)
  const [createDocMsg, setCreateDocMsg] = useState({ type: '', text: '' })

  const handleUnauthorized = useCallback(() => {
    clearAdminToken()
    setAdminUser(null)
  }, [])

  const loadAppointments = useCallback(
    async (overrides = null) => {
      setApptsLoading(true)
      setApptsError('')
      try {
        const params = overrides || {
          search: filterSearch,
          date: filterDate,
          clinic_id: filterClinicId,
          status: filterStatus,
        }
        const res = await getAdminAppointments(params)
        setAppointments(res?.data || [])
        if (res?.summary) {
          setSummary(res.summary)
        }
      } catch (err) {
        if (err.status === 401 || err.status === 403) {
          handleUnauthorized()
        } else {
          setApptsError(err.message || 'Bronlarni yuklab bo‘lmadi.')
        }
      } finally {
        setApptsLoading(false)
      }
    },
    [
      filterSearch,
      filterDate,
      filterClinicId,
      filterStatus,
      handleUnauthorized,
    ]
  )

  const loadDoctors = useCallback(async () => {
    setDoctorsLoading(true)
    setDoctorsError('')
    try {
      const res = await getAdminDoctors()
      setDoctors(res?.data || [])
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        handleUnauthorized()
      } else {
        setDoctorsError(err.message || 'Shifokorlarni yuklab bo‘lmadi.')
      }
    } finally {
      setDoctorsLoading(false)
    }
  }, [handleUnauthorized])

  const loadClinicsList = useCallback(async () => {
    try {
      const res = await getClinics()
      const list = res?.data || []
      setClinics(list)
      setDocForm((prev) => ({
        ...prev,
        clinic_id: prev.clinic_id || String(list[0]?.id || ''),
      }))
    } catch {
      // ignore non-critical dropdown error
    }
  }, [])

  const bootstrapDashboard = useCallback(() => {
    loadClinicsList()
    loadAppointments({
      search: '',
      date: '',
      clinic_id: '',
      status: '',
    })
    loadDoctors()
  }, [loadClinicsList, loadAppointments, loadDoctors])

  // Check existing JWT on mount
  useEffect(() => {
    const token = getAdminToken()
    if (!token) return

    let cancelled = false
    getAdminMe()
      .then((res) => {
        if (!cancelled && res?.user) {
          setAdminUser(res.user)
          bootstrapDashboard()
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearAdminToken()
          setAdminUser(null)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setCheckingAuth(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [bootstrapDashboard])

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setLoginError('')
    if (!loginPhone.trim() || !loginPassword) {
      setLoginError('Telefon raqami va parolni kiriting.')
      return
    }
    setLoginLoading(true)
    try {
      const res = await adminLogin(loginPhone.trim(), loginPassword)
      setAdminUser(res.user)
      setLoginPassword('')
      bootstrapDashboard()
    } catch (err) {
      setLoginError(err.message || "Telefon raqami yoki parol noto'g'ri.")
    } finally {
      setLoginLoading(false)
    }
  }

  const handleLogout = () => {
    clearAdminToken()
    setAdminUser(null)
    setAppointments([])
    setDoctors([])
  }

  const handleStatusChange = async (appointmentId, newStatus) => {
    setUpdatingApptId(appointmentId)
    try {
      await updateAdminAppointmentStatus(appointmentId, newStatus)
      setAppointments((prev) =>
        prev.map((item) =>
          item.id === appointmentId ? { ...item, status: newStatus } : item
        )
      )
      loadAppointments()
      if (verifiedAppt && verifiedAppt.id === appointmentId) {
        setVerifiedAppt((prev) =>
          prev ? { ...prev, status: newStatus } : null
        )
      }
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        handleUnauthorized()
      } else {
        setApptsError(err.message || 'Holatni yangilab bo‘lmadi.')
      }
    } finally {
      setUpdatingApptId(null)
    }
  }

  const handleVerifySubmit = async (e) => {
    e.preventDefault()
    const clean = verifyTokenInput.trim()
    if (!clean) {
      setVerifyError('Iltimos, talon kodini kiriting (masalan: MEDBRON-...).')
      return
    }
    setVerifyLoading(true)
    setVerifyError('')
    setVerifiedAppt(null)
    try {
      const res = await verifyAppointment(clean)
      setVerifiedAppt(adaptAppointment(res.data))
    } catch (err) {
      setVerifyError(
        err.status === 404
          ? 'Ushbu QR talon kodi bazadan topilmadi.'
          : err.message || 'Tekshirishda xatolik yuz berdi.'
      )
    } finally {
      setVerifyLoading(false)
    }
  }

  const handleVerifyAction = async (newStatus) => {
    if (!verifiedAppt) return
    setVerifyActionLoading(true)
    try {
      await updateAdminAppointmentStatus(verifiedAppt.id, newStatus)
      setVerifiedAppt((prev) =>
        prev ? { ...prev, status: newStatus } : null
      )
      await loadAppointments()
    } catch (err) {
      setVerifyError(err.message || 'Holatni o‘zgartirib bo‘lmadi.')
    } finally {
      setVerifyActionLoading(false)
    }
  }

  const handleCreateDoctor = async (e) => {
    e.preventDefault()
    setCreateDocMsg({ type: '', text: '' })

    if (!docForm.clinic_id || !docForm.full_name.trim() || !docForm.specialty) {
      setCreateDocMsg({
        type: 'error',
        text: 'Klinika, shifokor ismi va mutaxassislikni kiriting.',
      })
      return
    }

    setCreatingDoc(true)
    try {
      await createAdminDoctor({
        clinic_id: Number(docForm.clinic_id),
        full_name: docForm.full_name.trim(),
        specialty: docForm.specialty,
        experience_years: Number(docForm.experience_years) || 0,
        price_uzs: Number(docForm.price_uzs) || 0,
        working_days: docForm.working_days,
        work_start_time: docForm.work_start_time,
        work_end_time: docForm.work_end_time,
        slot_duration_minutes: Number(docForm.slot_duration_minutes) || 30,
      })
      setDocForm((prev) => ({ ...prev, full_name: '' }))
      setCreateDocMsg({
        type: 'success',
        text: "Yangi shifokor muvaffaqiyatli qo'shildi!",
      })
      await loadDoctors()
      onDoctorsChanged?.()
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        handleUnauthorized()
      } else {
        setCreateDocMsg({
          type: 'error',
          text: err.message || "Shifokorni qo'shishda xatolik yuz berdi.",
        })
      }
    } finally {
      setCreatingDoc(false)
    }
  }

  const handleToggleDoctor = async (doctorId) => {
    setTogglingDocId(doctorId)
    try {
      const res = await toggleAdminDoctor(doctorId)
      setDoctors((prev) =>
        prev.map((d) =>
          d.id === doctorId ? { ...d, is_active: res.data.is_active } : d
        )
      )
      onDoctorsChanged?.()
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        handleUnauthorized()
      } else {
        setDoctorsError(err.message || 'Shifokor holatini o‘zgartirib bo‘lmadi.')
      }
    } finally {
      setTogglingDocId(null)
    }
  }

  // Checking token splash
  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#F5F7FB] flex flex-col items-center justify-center p-4">
        <Loader2 className="w-8 h-8 text-[#1A62F5] animate-spin mb-3" />
        <p className="text-sm font-semibold text-slate-600">
          Admin sessiyasi tekshirilmoqda...
        </p>
      </div>
    )
  }

  // LOGIN SCREEN
  if (!adminUser) {
    return (
      <div className="min-h-screen bg-[#F5F7FB] flex flex-col">
        <header className="bg-white border-b border-slate-200/80 h-16 flex items-center">
          <div className="max-w-5xl w-full mx-auto px-4 flex items-center justify-between gap-3">
            <MedBronLogo variant="light" size="sm" />
            <button
              type="button"
              onClick={onBackToSite}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              ← Asosiy saytga qaytish
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden">
            <div className="px-6 py-6 bg-gradient-to-r from-[#0F359E] to-[#1A62F5] text-white">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold mb-3">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-200" />
                <span>MedBron B2B</span>
              </div>
              <h1 className="text-xl font-extrabold">Klinika Admin Paneli</h1>
              <p className="text-xs text-blue-100 mt-1">
                Bronlar, QR-registratura va shifokorlarni boshqarish
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Admin telefon raqami
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={loginPhone}
                    onChange={(e) =>
                      setLoginPhone(formatPhoneInput(e.target.value))
                    }
                    placeholder="+998 90 123 45 67"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:border-[#1A62F5]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Parol
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:border-[#1A62F5]"
                  />
                </div>
              </div>

              {loginError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full py-3 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] disabled:opacity-50 text-white text-sm font-semibold shadow-md shadow-blue-600/20 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {loginLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{loginLoading ? 'Kirilmoqda...' : 'Kirish'}</span>
              </button>

              <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 text-[11px] text-slate-600">
                <strong className="text-[#1A62F5]">Demo kirish:</strong>{' '}
                <span className="font-mono font-semibold text-slate-800">
                  +998901234567
                </span>{' '}
                /{' '}
                <span className="font-mono font-semibold text-slate-800">
                  admin123
                </span>
              </div>
            </form>
          </div>
        </main>
      </div>
    )
  }

  // AUTHENTICATED ADMIN DASHBOARD
  return (
    <div className="min-h-screen bg-[#F5F7FB] flex flex-col overflow-x-clip">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <MedBronLogo variant="light" size="sm" />
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1A62F5] text-xs font-bold border border-blue-100 shrink-0">
              Admin Panel
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold text-slate-800">
              <UserCheck className="w-3.5 h-3.5 text-[#1A62F5]" />
              <span>{adminUser.full_name}</span>
            </div>

            <button
              type="button"
              onClick={onBackToSite}
              className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
            >
              ← Asosiy saytga qaytish
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Chiqish</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Tabs Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1">
          {[
            { id: 'appointments', label: 'Bronlar', icon: Ticket },
            { id: 'verify', label: 'QR Talon tekshirish', icon: QrCode },
            { id: 'doctors', label: 'Shifokorlar', icon: Stethoscope },
          ].map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${active
                  ? 'bg-[#1A62F5] text-white shadow-md shadow-blue-600/20'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-300'
                  }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* TAB 1: APPOINTMENTS */}
        {activeTab === 'appointments' && (
          <div className="space-y-6">
            {/* Summary Stat Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {[
                {
                  label: 'Jami bronlar',
                  value: summary.total,
                  color: 'text-slate-900',
                  bg: 'bg-slate-50',
                },
                {
                  label: 'Bugungi',
                  value: summary.today,
                  color: 'text-[#1A62F5]',
                  bg: 'bg-blue-50',
                },
                {
                  label: 'Tasdiqlangan',
                  value: summary.confirmed,
                  color: 'text-indigo-600',
                  bg: 'bg-indigo-50',
                },
                {
                  label: 'Yakunlangan',
                  value: summary.completed,
                  color: 'text-emerald-600',
                  bg: 'bg-emerald-50',
                },
                {
                  label: 'Bekor qilingan',
                  value: summary.cancelled,
                  color: 'text-rose-600',
                  bg: 'bg-rose-50',
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs"
                >
                  <div className="text-xs font-medium text-slate-500">
                    {stat.label}
                  </div>
                  <div
                    className={`text-2xl font-extrabold mt-1 ${stat.color}`}
                  >
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Filter Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                loadAppointments()
              }}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
            >
              <div className="lg:col-span-4">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Qidirish
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={filterSearch}
                    onChange={(e) => setFilterSearch(e.target.value)}
                    placeholder="Ism, telefon yoki talon kodi..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#1A62F5]"
                  />
                </div>
              </div>

              <div className="lg:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Sana
                </label>
                <CustomDatePicker
                  value={filterDate}
                  onChange={setFilterDate}
                  variant="field"
                  align="left"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Klinika
                </label>
                <select
                  value={filterClinicId}
                  onChange={(e) => setFilterClinicId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:border-[#1A62F5]"
                >
                  <option value="">Barcha klinikalar</option>
                  {clinics.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Holat
                </label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:border-[#1A62F5]"
                >
                  <option value="">Barcha holatlar</option>
                  <option value="confirmed">Tasdiqlangan</option>
                  <option value="pending">Kutilmoqda</option>
                  <option value="completed">Yakunlangan</option>
                  <option value="cancelled">Bekor qilingan</option>
                </select>
              </div>

              <div className="lg:col-span-2 flex items-center gap-2">
                <button
                  type="submit"
                  disabled={apptsLoading}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${apptsLoading ? 'animate-spin' : ''
                      }`}
                  />
                  Yangilash
                </button>
                {(filterSearch ||
                  filterDate ||
                  filterClinicId ||
                  filterStatus) && (
                    <button
                      type="button"
                      onClick={() => {
                        setFilterSearch('')
                        setFilterDate('')
                        setFilterClinicId('')
                        setFilterStatus('')
                        loadAppointments({
                          search: '',
                          date: '',
                          clinic_id: '',
                          status: '',
                        })
                      }}
                      className="py-2.5 px-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                    >
                      Tozalash
                    </button>
                  )}
              </div>
            </form>

            {apptsError && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {apptsError}
              </div>
            )}

            {/* Appointments Table */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[860px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-4">Talon kodi</th>
                      <th className="py-3.5 px-4">Bemor</th>
                      <th className="py-3.5 px-4">Shifokor va klinika</th>
                      <th className="py-3.5 px-4">Sana va vaqt</th>
                      <th className="py-3.5 px-4">Holat</th>
                      <th className="py-3.5 px-4 text-right">Tezkor amallar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    {apptsLoading && appointments.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center">
                          <Loader2 className="w-6 h-6 animate-spin text-[#1A62F5] mx-auto mb-2" />
                          <span className="text-xs text-slate-500">
                            Bronlar yuklanmoqda...
                          </span>
                        </td>
                      </tr>
                    ) : appointments.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-10 text-center text-xs text-slate-500"
                        >
                          Tanlangan filtrlar bo‘yicha bronlar topilmadi.
                        </td>
                      </tr>
                    ) : (
                      appointments.map((appt) => {
                        const badgeClass =
                          STATUS_BADGES[appt.status] || STATUS_BADGES.pending
                        const isBusy = updatingApptId === appt.id

                        return (
                          <tr
                            key={appt.id}
                            className="hover:bg-slate-50/70 transition-colors"
                          >
                            <td className="py-3.5 px-4 font-mono font-bold text-[#1A62F5] text-xs">
                              {appt.qr_code_token}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-slate-900">
                                {appt.patient_name}
                              </div>
                              <div className="text-xs text-slate-500">
                                {appt.patient_phone}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-slate-800">
                                {appt.doctor_name}{' '}
                                <span className="text-[#1A62F5]">
                                  ({appt.specialty})
                                </span>
                              </div>
                              <div className="text-xs text-slate-500">
                                {appt.clinic_name} · {appt.clinic_city}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="font-semibold text-slate-800">
                                {formatDisplayDate(appt.appointment_date)}
                              </div>
                              <div className="text-xs font-bold text-[#1A62F5]">
                                {appt.appointment_time}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold border ${badgeClass}`}
                              >
                                {STATUS_LABELS[appt.status] || appt.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                {appt.status !== 'completed' &&
                                  appt.status !== 'cancelled' && (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        handleStatusChange(appt.id, 'completed')
                                      }
                                      className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-semibold cursor-pointer"
                                    >
                                      Yakunlash
                                    </button>
                                  )}
                                {appt.status === 'pending' && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      handleStatusChange(appt.id, 'confirmed')
                                    }
                                    className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1A62F5] text-[11px] font-semibold cursor-pointer"
                                  >
                                    Tasdiqlash
                                  </button>
                                )}
                                {appt.status !== 'cancelled' &&
                                  appt.status !== 'completed' && (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        handleStatusChange(appt.id, 'cancelled')
                                      }
                                      className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold cursor-pointer"
                                    >
                                      Bekor qilish
                                    </button>
                                  )}
                              </div>
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: QR VERIFICATION DESK */}
        {activeTab === 'verify' && (
          <div className="max-w-3xl space-y-5">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#1A62F5] flex items-center justify-center">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    QR Talon tekshirish stoli
                  </h2>
                  <p className="text-xs text-slate-500">
                    Bemorning elektron talon kodini kiriting va qabulni
                    tasdiqlang
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleVerifySubmit}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="text"
                  value={verifyTokenInput}
                  onChange={(e) =>
                    setVerifyTokenInput(e.target.value.toUpperCase())
                  }
                  placeholder="Masalan: MEDBRON-47D3B31F"
                  className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-[#1A62F5]"
                />
                <button
                  type="submit"
                  disabled={verifyLoading}
                  className="px-6 py-3 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {verifyLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  Tekshirish
                </button>
              </form>
            </div>

            {verifyError && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-sm font-semibold text-rose-700 flex items-center gap-2">
                <XCircle className="w-5 h-5 shrink-0" />
                <span>{verifyError}</span>
              </div>
            )}

            {verifiedAppt && (
              <div className="bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden">
                <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-base font-extrabold text-[#1A62F5]">
                      {verifiedAppt.qr_code_token}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${STATUS_BADGES[verifiedAppt.status] ||
                        STATUS_BADGES.pending
                        }`}
                    >
                      {STATUS_LABELS[verifiedAppt.status] || verifiedAppt.status}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    Navbatda oldinda: {verifiedAppt.queueAhead} kishi
                  </span>
                </div>

                <div className="p-6 flex flex-col sm:flex-row items-start justify-between gap-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 text-sm">
                    <div>
                      <div className="text-xs text-slate-400">Bemor</div>
                      <div className="font-bold text-slate-900 mt-0.5">
                        {verifiedAppt.patientName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {verifiedAppt.patientPhone}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Klinika</div>
                      <div className="font-bold text-slate-900 mt-0.5">
                        {verifiedAppt.clinicName}
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        {verifiedAppt.clinicAddress}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Shifokor</div>
                      <div className="font-bold text-slate-900 mt-0.5">
                        {verifiedAppt.doctorName}
                      </div>
                      <div className="text-xs text-[#1A62F5] font-semibold">
                        {verifiedAppt.specialty}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">
                        Sana, vaqt va narx
                      </div>
                      <div className="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#1A62F5]" />
                        {formatDisplayDate(verifiedAppt.date)}
                        <Clock className="w-3.5 h-3.5 text-[#1A62F5] ml-1" />
                        {verifiedAppt.time}
                      </div>
                      <div className="text-xs text-slate-600 font-semibold">
                        {formatPrice(verifiedAppt.price)} so'm
                      </div>
                    </div>
                  </div>

                  <QrCodeSvg
                    value={`${window.location.origin}/verify/${verifiedAppt.qr_code_token}`}
                    size={90}
                  />
                </div>

                {verifiedAppt.status !== 'cancelled' &&
                  verifiedAppt.status !== 'completed' && (
                    <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2.5">
                      <button
                        type="button"
                        disabled={verifyActionLoading}
                        onClick={() => handleVerifyAction('cancelled')}
                        className="px-4 py-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-xs sm:text-sm font-semibold cursor-pointer"
                      >
                        Bekor qilish
                      </button>
                      <button
                        type="button"
                        disabled={verifyActionLoading}
                        onClick={() => handleVerifyAction('completed')}
                        className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Qabulga kirdi / Yakunlash
                      </button>
                    </div>
                  )}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: DOCTORS MANAGEMENT */}
        {activeTab === 'doctors' && (
          <div className="space-y-6">
            {/* Add Doctor Form */}
            <form
              onSubmit={handleCreateDoctor}
              className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#1A62F5]" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Yangi shifokor qo‘shish
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Klinika *
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <select
                      value={docForm.clinic_id}
                      onChange={(e) =>
                        setDocForm((p) => ({ ...p, clinic_id: e.target.value }))
                      }
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:border-[#1A62F5]"
                    >
                      {clinics.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.city})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Shifokor F.I.Sh. *
                  </label>
                  <input
                    type="text"
                    value={docForm.full_name}
                    onChange={(e) =>
                      setDocForm((p) => ({ ...p, full_name: e.target.value }))
                    }
                    placeholder="Masalan: Dr. Akmaljon Nazarov"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#1A62F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Mutaxassislik *
                  </label>
                  <select
                    value={docForm.specialty}
                    onChange={(e) =>
                      setDocForm((p) => ({ ...p, specialty: e.target.value }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:border-[#1A62F5]"
                  >
                    {SPECIALTIES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tajriba (yil) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={docForm.experience_years}
                    onChange={(e) =>
                      setDocForm((p) => ({
                        ...p,
                        experience_years: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#1A62F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Konsultatsiya narxi (so'm) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="5000"
                    value={docForm.price_uzs}
                    onChange={(e) =>
                      setDocForm((p) => ({ ...p, price_uzs: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#1A62F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Ish boshlanishi
                  </label>
                  <input
                    type="time"
                    value={docForm.work_start_time}
                    onChange={(e) =>
                      setDocForm((p) => ({
                        ...p,
                        work_start_time: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#1A62F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Ish tugashi
                  </label>
                  <input
                    type="time"
                    value={docForm.work_end_time}
                    onChange={(e) =>
                      setDocForm((p) => ({
                        ...p,
                        work_end_time: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#1A62F5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Slot davomiyligi (daq)
                  </label>
                  <select
                    value={docForm.slot_duration_minutes}
                    onChange={(e) =>
                      setDocForm((p) => ({
                        ...p,
                        slot_duration_minutes: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:border-[#1A62F5]"
                  >
                    <option value="15">15 daqiqa</option>
                    <option value="20">20 daqiqa</option>
                    <option value="30">30 daqiqa</option>
                    <option value="45">45 daqiqa</option>
                    <option value="60">60 daqiqa</option>
                  </select>
                </div>
              </div>

              {createDocMsg.text && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold border ${createDocMsg.type === 'error'
                    ? 'bg-rose-50 border-rose-200 text-rose-700'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    }`}
                >
                  {createDocMsg.text}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={creatingDoc}
                  className="px-5 py-2.5 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] disabled:opacity-50 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  {creatingDoc ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  Shifokor qo‘shish
                </button>
              </div>
            </form>

            {doctorsError && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {doctorsError}
              </div>
            )}

            {/* Doctors List Table */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#1A62F5]" />
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    Barcha shifokorlar ({doctors.length})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={loadDoctors}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A62F5] cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${doctorsLoading ? 'animate-spin' : ''
                      }`}
                  />
                  Yangilash
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">Shifokor</th>
                      <th className="py-3 px-4">Mutaxassislik</th>
                      <th className="py-3 px-4">Klinika</th>
                      <th className="py-3 px-4">Ish vaqti</th>
                      <th className="py-3 px-4">Narx</th>
                      <th className="py-3 px-4">Holat</th>
                      <th className="py-3 px-4 text-right">Boshqarish</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    {doctorsLoading ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center">
                          <Loader2 className="w-6 h-6 animate-spin text-[#1A62F5] mx-auto" />
                        </td>
                      </tr>
                    ) : (
                      doctors.map((doc) => (
                        <tr key={doc.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900">
                              {doc.full_name}
                            </div>
                            <div className="text-xs text-slate-500">
                              {doc.experience_years} yil tajriba
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-[#1A62F5] text-xs font-semibold">
                              {doc.specialty}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-700 font-medium">
                            {doc.clinic_name} ({doc.clinic_city})
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600">
                            {doc.work_start_time} – {doc.work_end_time} (
                            {doc.slot_duration_minutes} daq)
                          </td>
                          <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                            {formatPrice(doc.price_uzs)} so'm
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${doc.is_active
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                                }`}
                            >
                              {doc.is_active ? 'Faol' : 'Nofaol'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              disabled={togglingDocId === doc.id}
                              onClick={() => handleToggleDoctor(doc.id)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${doc.is_active
                                ? 'border-rose-200 bg-white hover:bg-rose-50 text-rose-600'
                                : 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                                }`}
                            >
                              <Power className="w-3.5 h-3.5" />
                              {doc.is_active ? 'O‘chirish' : 'Faollashtirish'}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
