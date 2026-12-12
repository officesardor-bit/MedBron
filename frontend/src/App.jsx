import {
  MapPin,
  RefreshCw,
  SearchX,
  SlidersHorizontal,
  WifiOff,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import AiAssistantModal from './components/AiAssistantModal'
import AdminPanel from './components/AdminPanel'
import BlogSection from './components/BlogSection'
import BookingModal from './components/BookingModal'
import ClinicCard from './components/ClinicCard'
import DoctorsSection from './components/DoctorsSection'
import FilterSidebar from './components/FilterSidebar'
import Header from './components/Header'
import Hero from './components/Hero'
import { AuthModal, SimpleInfoModal } from './components/InfoModals'
import LabSection from './components/LabSection'
import MyBookingsDrawer from './components/MyBookingsDrawer'
import SpecialtyStrip from './components/SpecialtyStrip'
import TrustAndFooter from './components/TrustAndFooter'
import VerifyTicketView from './components/VerifyTicketView'
import {
  getAppointmentsByPhone,
  getClinics,
  getDoctors,
  updateAppointmentStatus,
} from './services/api'
import {
  adaptAppointment,
  adaptClinicsWithDoctors,
} from './utils/clinicAdapter'
import { formatDisplayDate, getOffsetIsoDate } from './utils/formatters'

const USER_STORAGE_KEY = 'medbron_user_v1'
const PHONE_STORAGE_KEY = 'medbron_user_phone_v1'

function getInitialUser() {
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function getInitialPhone(user) {
  try {
    const stored = window.localStorage.getItem(PHONE_STORAGE_KEY)
    if (stored) return stored
  } catch {
    // ignore storage errors
  }
  return user?.phone || '+998 '
}

function getVerifyTokenFromPath() {
  const match = window.location.pathname.match(/^\/verify\/([^/]+)\/?$/)
  return match ? decodeURIComponent(match[1]) : ''
}

function isAdminPath() {
  return (
    window.location.pathname === '/admin' ||
    window.location.pathname.startsWith('/admin/') ||
    window.location.hash === '#/admin'
  )
}

export default function App() {
  // Route checks for /verify/:token and /admin
  const [verifyRouteToken, setVerifyRouteToken] = useState(
    getVerifyTokenFromPath
  )
  const [isAdminRoute, setIsAdminRoute] = useState(isAdminPath)

  // Live API Clinics State
  const [clinics, setClinics] = useState([])
  const [clinicsLoading, setClinicsLoading] = useState(true)
  const [clinicsError, setClinicsError] = useState('')

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCity, setSelectedCity] = useState('')
  const [selectedDate, setSelectedDate] = useState(() => getOffsetIsoDate(0))
  const [selectedSpecialty, setSelectedSpecialty] = useState('')
  const [maxPrice, setMaxPrice] = useState(200000)
  const [selectedServices, setSelectedServices] = useState([])
  const [sortBy, setSortBy] = useState('rating') // 'rating' | 'price' | 'fast'
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  // Modals & User State
  const [activeNav, setActiveNav] = useState('klinikalar')
  const [bookingState, setBookingState] = useState({
    isOpen: false,
    clinic: null,
    specialty: '',
    doctorId: '',
    labTest: null,
  })
  const [aiOpen, setAiOpen] = useState(false)
  const [authModal, setAuthModal] = useState({ isOpen: false, mode: 'login' })
  const [myBookingsOpen, setMyBookingsOpen] = useState(false)
  const [infoTitle, setInfoTitle] = useState('')

  const [currentUser, setCurrentUser] = useState(getInitialUser)
  const [savedPhone, setSavedPhone] = useState(() =>
    getInitialPhone(getInitialUser())
  )

  // Live Appointments State
  const [bookings, setBookings] = useState([])
  const [bookingsLoading, setBookingsLoading] = useState(false)
  const [bookingsError, setBookingsError] = useState('')

  // Keep browser Back/Forward synced with /admin and /verify/:token
  useEffect(() => {
    const handlePopState = () => {
      setVerifyRouteToken(getVerifyTokenFromPath())
      setIsAdminRoute(isAdminPath())
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigateToAdmin = () => {
    window.history.pushState({}, '', '/admin')
    setVerifyRouteToken('')
    setIsAdminRoute(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const navigateToHome = () => {
    window.history.pushState({}, '', '/')
    setVerifyRouteToken('')
    setIsAdminRoute(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Fetch Clinics + Doctors from Backend API
  const loadClinicsAndDoctors = useCallback(async () => {
    setClinicsLoading(true)
    setClinicsError('')
    try {
      const [clinicsRes, doctorsRes] = await Promise.all([
        getClinics(),
        getDoctors(),
      ])
      const adapted = adaptClinicsWithDoctors(
        clinicsRes?.data || [],
        doctorsRes?.data || []
      )
      setClinics(adapted)
    } catch (err) {
      setClinicsError(
        err.message ||
          "Klinikalar ro'yxatini yuklab bo'lmadi. Serverni tekshiring."
      )
    } finally {
      setClinicsLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    Promise.resolve().then(() => {
      if (!cancelled) {
        loadClinicsAndDoctors()
      }
    })
    return () => {
      cancelled = true
    }
  }, [loadClinicsAndDoctors])

  // Fetch Appointments by Phone from Backend API
  const fetchBookingsForPhone = useCallback(async (phoneToQuery) => {
    const digits = String(phoneToQuery || '').replace(/\D/g, '')
    if (digits.length < 9) {
      setBookings([])
      return
    }

    setBookingsLoading(true)
    setBookingsError('')
    try {
      const res = await getAppointmentsByPhone(phoneToQuery)
      const list = Array.isArray(res?.data)
        ? res.data.map(adaptAppointment)
        : []
      setBookings(list)
      try {
        window.localStorage.setItem(PHONE_STORAGE_KEY, phoneToQuery)
      } catch {
        // ignore storage errors
      }
    } catch (err) {
      setBookingsError(
        err.message || "Bronlar ro'yxatini yuklashda xatolik yuz berdi."
      )
    } finally {
      setBookingsLoading(false)
    }
  }, [])

  useEffect(() => {
    const initialDigits = String(savedPhone || '').replace(/\D/g, '')
    if (initialDigits.length < 12) return
    let cancelled = false
    Promise.resolve().then(() => {
      if (!cancelled) {
        fetchBookingsForPhone(savedPhone)
      }
    })
    return () => {
      cancelled = true
    }
    // Load initial bookings once if a phone number is stored
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    try {
      if (currentUser) {
        window.localStorage.setItem(
          USER_STORAGE_KEY,
          JSON.stringify(currentUser)
        )
        if (currentUser.phone) {
          window.localStorage.setItem(PHONE_STORAGE_KEY, currentUser.phone)
        }
      } else {
        window.localStorage.removeItem(USER_STORAGE_KEY)
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [currentUser])

  const scrollToClinics = () => {
    const el = document.getElementById('klinikalar')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleToggleService = (service) => {
    setSelectedServices((prev) =>
      prev.includes(service)
        ? prev.filter((s) => s !== service)
        : [...prev, service]
    )
  }

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedCity('')
    setSelectedSpecialty('')
    setMaxPrice(200000)
    setSelectedServices([])
  }

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCity !== '' ||
    selectedSpecialty !== '' ||
    maxPrice < 200000 ||
    selectedServices.length > 0

  const filteredClinics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    const list = clinics.filter((clinic) => {
      if (selectedCity && clinic.city !== selectedCity) return false
      if (clinic.price > maxPrice) return false
      if (
        selectedSpecialty &&
        !clinic.specialties.includes(selectedSpecialty)
      ) {
        return false
      }
      if (
        selectedServices.length > 0 &&
        !selectedServices.every((srv) => clinic.services.includes(srv))
      ) {
        return false
      }
      if (q) {
        const searchable = [
          clinic.name,
          clinic.district,
          clinic.city,
          clinic.address,
          ...clinic.specialties,
          ...clinic.tags,
          ...clinic.services,
          ...clinic.doctors.map((d) => d.name),
        ]
          .join(' ')
          .toLowerCase()
        if (!searchable.includes(q)) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'price') {
        return a.price - b.price
      }
      if (sortBy === 'fast') {
        if (a.availabilityRank !== b.availabilityRank) {
          return a.availabilityRank - b.availabilityRank
        }
        return b.rating - a.rating
      }
      if (b.rating !== a.rating) return b.rating - a.rating
      return b.reviews - a.reviews
    })
  }, [
    clinics,
    searchQuery,
    selectedCity,
    maxPrice,
    selectedSpecialty,
    selectedServices,
    sortBy,
  ])

  const handleNavClick = (id) => {
    setActiveNav(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleOpenBooking = (
    clinic,
    specialty = '',
    doctorId = '',
    labTest = null
  ) => {
    setBookingState({
      isOpen: true,
      clinic,
      specialty: specialty || selectedSpecialty || '',
      doctorId,
      labTest,
    })
  }

  const handleBookFromAi = (clinic, specialty) => {
    setAiOpen(false)
    handleOpenBooking(clinic, specialty)
  }

  const handleBookingConfirmed = (ticket, phoneUsed) => {
    setBookings((prev) => {
      const filtered = prev.filter((b) => b.id !== ticket.id)
      return [ticket, ...filtered]
    })
    if (phoneUsed) {
      setSavedPhone(phoneUsed)
      try {
        window.localStorage.setItem(PHONE_STORAGE_KEY, phoneUsed)
      } catch {
        // ignore storage errors
      }
    }
  }

  const handleOpenMyBookings = () => {
    setMyBookingsOpen(true)
    const digits = String(savedPhone || '').replace(/\D/g, '')
    if (digits.length >= 12) {
      fetchBookingsForPhone(savedPhone)
    }
  }

  const handleCancelBooking = async (booking) => {
    await updateAppointmentStatus(booking.id, 'cancelled')
    setBookings((prev) =>
      prev.map((b) =>
        b.id === booking.id ? { ...b, status: 'cancelled' } : b
      )
    )
  }

  const activeBookingsCount = bookings.filter(
    (b) => b.status !== 'cancelled'
  ).length

  if (verifyRouteToken) {
    return (
      <VerifyTicketView
        initialToken={verifyRouteToken}
        onBackToSite={navigateToHome}
      />
    )
  }

  if (isAdminRoute) {
    return (
      <AdminPanel
        onBackToSite={navigateToHome}
        onDoctorsChanged={loadClinicsAndDoctors}
      />
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FB] overflow-x-clip">
      <Header
        activeNav={activeNav}
        onNavClick={handleNavClick}
        onOpenAuth={(mode) => setAuthModal({ isOpen: true, mode })}
        currentUser={currentUser}
        onLogout={() => setCurrentUser(null)}
        bookingsCount={activeBookingsCount}
        onOpenMyBookings={handleOpenMyBookings}
        onOpenClinicPortal={navigateToAdmin}
      />

      <main className="flex-1">
        {activeNav === 'shifokorlar' && (
          <DoctorsSection
            clinics={clinics}
            isLoading={clinicsLoading}
            onBookDoctor={(clinic, spec, docId) =>
              handleOpenBooking(clinic, spec, docId)
            }
          />
        )}

        {activeNav === 'laboratoriya' && (
          <LabSection
            clinics={clinics}
            onBookLab={(clinic, spec, labTest) =>
              handleOpenBooking(clinic, spec, '', labTest)
            }
          />
        )}

        {activeNav === 'blog' && (
          <BlogSection
            onGoToClinics={() => {
              setActiveNav('klinikalar')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        )}

        {activeNav === 'klinikalar' && (
          <>
            <Hero
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              selectedCity={selectedCity}
              onCityChange={setSelectedCity}
              selectedDate={selectedDate}
              onDateChange={setSelectedDate}
              onSearchSubmit={scrollToClinics}
              onOpenAi={() => setAiOpen(true)}
            />

            <SpecialtyStrip
              selectedSpecialty={selectedSpecialty}
              onSelectSpecialty={(spec) => {
                setSelectedSpecialty(spec)
              }}
              onViewAll={() => {
                setSelectedSpecialty('')
                scrollToClinics()
              }}
            />

            {/* Main Content: Left Filters + Right Clinic Grid */}
            <section
              id="klinikalar"
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10"
            >
              {/* Mobile Filter Trigger Button */}
              <div className="lg:hidden mb-4">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white border border-slate-200 text-sm font-bold text-slate-800 shadow-sm cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-[#1A62F5]" />
                    Filtrlar
                    {hasActiveFilters && (
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#1A62F5] text-[11px] font-bold">
                        Faol
                      </span>
                    )}
                  </span>
                  <span className="text-xs font-semibold text-[#1A62F5]">
                    Tanlash
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Desktop Left Sidebar */}
                <div className="hidden lg:block lg:col-span-3">
                  <FilterSidebar
                    selectedCity={selectedCity}
                    onCityChange={setSelectedCity}
                    maxPrice={maxPrice}
                    onMaxPriceChange={setMaxPrice}
                    selectedServices={selectedServices}
                    onToggleService={handleToggleService}
                    onResetFilters={handleResetFilters}
                    hasActiveFilters={hasActiveFilters}
                  />
                </div>

                {/* Mobile Filter Modal / Drawer */}
                {mobileFiltersOpen && (
                  <div className="fixed inset-0 z-50 flex justify-start lg:hidden bg-slate-950/55 backdrop-blur-xs">
                    <div className="relative w-full max-w-[92vw] sm:max-w-sm bg-[#F8FAFC] h-full shadow-2xl flex flex-col animate-dropdown">
                      <div className="px-5 h-14 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
                        <span className="font-bold text-base text-slate-900 inline-flex items-center gap-2">
                          <SlidersHorizontal className="w-4 h-4 text-[#1A62F5]" />
                          Filtrlar
                        </span>
                        <button
                          type="button"
                          onClick={() => setMobileFiltersOpen(false)}
                          className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
                          aria-label="Filtrlarni yopish"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
                        <FilterSidebar
                          selectedCity={selectedCity}
                          onCityChange={setSelectedCity}
                          maxPrice={maxPrice}
                          onMaxPriceChange={setMaxPrice}
                          selectedServices={selectedServices}
                          onToggleService={handleToggleService}
                          onResetFilters={handleResetFilters}
                          hasActiveFilters={hasActiveFilters}
                        />
                      </div>

                      <div className="p-4 bg-white border-t border-slate-200 shrink-0">
                        <button
                          type="button"
                          onClick={() => setMobileFiltersOpen(false)}
                          className="w-full py-3 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] text-white text-sm font-semibold shadow-sm cursor-pointer"
                        >
                          Natijalarni ko‘rish ({filteredClinics.length} ta)
                        </button>
                      </div>
                    </div>
                    <div
                      className="flex-1"
                      onClick={() => setMobileFiltersOpen(false)}
                    />
                  </div>
                )}

                {/* Right Results */}
                <div className="lg:col-span-9">
                  {/* Top Results Header & Sort */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                    <div>
                      <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                        {clinicsLoading
                          ? 'Klinikalar yuklanmoqda...'
                          : `${filteredClinics.length} ta klinika topildi`}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        {selectedCity || 'Barcha shaharlar'}
                        {selectedDate
                          ? ` · ${formatDisplayDate(selectedDate)}`
                          : ''}
                        {selectedSpecialty ? ` · ${selectedSpecialty}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs sm:text-sm text-slate-500 mr-1">
                        Saralash:
                      </span>
                      {[
                        { id: 'rating', label: 'Reyting' },
                        { id: 'price', label: 'Narx' },
                        { id: 'fast', label: 'Tez qabul' },
                      ].map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setSortBy(option.id)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            sortBy === option.id
                              ? 'bg-[#1A62F5] text-white shadow-sm shadow-blue-600/20'
                              : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Clinic Cards Grid / Loading / Error */}
                  {clinicsLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {[...Array(4)].map((_, idx) => (
                        <div
                          key={idx}
                          className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm animate-pulse"
                        >
                          <div className="h-44 bg-slate-200" />
                          <div className="p-5 space-y-3">
                            <div className="h-4 w-1/2 bg-slate-200 rounded" />
                            <div className="h-3 w-3/4 bg-slate-100 rounded" />
                            <div className="h-8 w-full bg-slate-100 rounded-xl mt-4" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : clinicsError ? (
                    <div className="bg-white rounded-3xl border border-rose-200 p-10 text-center shadow-sm">
                      <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-3">
                        <WifiOff className="w-7 h-7" />
                      </div>
                      <h3 className="text-base font-bold text-slate-900">
                        Klinikalarni yuklab bo‘lmadi
                      </h3>
                      <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                        {clinicsError}
                      </p>
                      <button
                        type="button"
                        onClick={loadClinicsAndDoctors}
                        className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] text-white text-sm font-semibold cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4" />
                        Qayta urinish
                      </button>
                    </div>
                  ) : filteredClinics.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {filteredClinics.map((clinic) => (
                        <ClinicCard
                          key={clinic.id}
                          clinic={clinic}
                          highlightSpecialty={selectedSpecialty}
                          onOpenBooking={handleOpenBooking}
                        />
                      ))}
                    </div>
                  ) : selectedCity &&
                    !clinics.some((c) => c.city === selectedCity) ? (
                    <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center shadow-sm">
                      <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#1A62F5] flex items-center justify-center mx-auto mb-4">
                        <MapPin className="w-8 h-8" />
                      </div>
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 text-[#1A62F5] text-xs font-semibold mb-2">
                        {selectedCity}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900">
                        Bu shaharda klinikalar tez kunda qo‘shiladi
                      </h3>
                      <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
                        Hozirda {selectedCity} shahridagi yetakchi tibbiyot
                        markazlari MedBron tizimiga ulanmoqda. Ungacha boshqa
                        shaharlardagi klinikalarni ko‘rishingiz mumkin.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedCity('')}
                        className="mt-5 px-6 py-2.5 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] text-white text-sm font-semibold shadow-sm shadow-blue-600/20 transition-all cursor-pointer"
                      >
                        Barcha shaharlarni ko‘rish
                      </button>
                    </div>
                  ) : (
                    <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center shadow-sm">
                      <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                        <SearchX className="w-7 h-7" />
                      </div>
                      <h3 className="text-base font-bold text-slate-900">
                        Mos klinikalar topilmadi
                      </h3>
                      <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                        Tanlangan filtrlar bo‘yicha natija chiqmadi. Filtrlarni
                        yumshatib yoki tozalab qayta urinib ko‘ring.
                      </p>
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="mt-4 px-5 py-2.5 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] text-white text-sm font-semibold cursor-pointer"
                      >
                        Barcha filtrlarni tozalash
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <TrustAndFooter
        onOpenInfo={(title) => setInfoTitle(title)}
        onOpenAdmin={navigateToAdmin}
      />

      {/* Booking Modal + Electronic Ticket */}
      <BookingModal
        key={`${bookingState.clinic?.id || 'none'}-${bookingState.specialty}-${bookingState.doctorId}-${bookingState.labTest?.id || ''}-${bookingState.isOpen}`}
        isOpen={bookingState.isOpen}
        clinic={bookingState.clinic}
        initialSpecialty={bookingState.specialty}
        initialDoctorId={bookingState.doctorId}
        initialLabTest={bookingState.labTest}
        defaultDate={selectedDate}
        currentUser={currentUser}
        savedPhone={savedPhone}
        onClose={() =>
          setBookingState({
            isOpen: false,
            clinic: null,
            specialty: '',
            doctorId: '',
            labTest: null,
          })
        }
        onBookingConfirmed={handleBookingConfirmed}
      />

      {/* MedBron AI Assistant */}
      <AiAssistantModal
        isOpen={aiOpen}
        onOpen={() => setAiOpen(true)}
        onClose={() => setAiOpen(false)}
        clinics={clinics}
        onBookFromAi={handleBookFromAi}
      />

      {/* Header Utility Modals */}
      <AuthModal
        key={`${authModal.mode}-${authModal.isOpen}`}
        isOpen={authModal.isOpen}
        mode={authModal.mode}
        currentUser={currentUser}
        onClose={() => setAuthModal({ isOpen: false, mode: 'login' })}
        onLogin={(user) => {
          setCurrentUser(user)
          if (user?.phone) {
            setSavedPhone(user.phone)
            fetchBookingsForPhone(user.phone)
          }
        }}
        onLogout={() => setCurrentUser(null)}
      />

      <MyBookingsDrawer
        isOpen={myBookingsOpen}
        bookings={bookings}
        isLoading={bookingsLoading}
        error={bookingsError}
        searchPhone={savedPhone}
        onSearchPhoneChange={setSavedPhone}
        onFetchBookings={fetchBookingsForPhone}
        onClose={() => setMyBookingsOpen(false)}
        onCancelBooking={handleCancelBooking}
      />

      <SimpleInfoModal title={infoTitle} onClose={() => setInfoTitle('')} />
    </div>
  )
}
