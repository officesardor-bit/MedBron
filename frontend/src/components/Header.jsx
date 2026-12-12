import { Building2, LogOut, Menu, Ticket, User, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import MedBronLogo from './MedBronLogo'

export default function Header({
  activeNav,
  onNavClick,
  onOpenAuth,
  currentUser,
  onLogout,
  bookingsCount,
  onOpenMyBookings,
  onOpenClinicPortal,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navItems = [
    { id: 'klinikalar', label: 'Klinikalar' },
    { id: 'shifokorlar', label: 'Shifokorlar' },
    { id: 'laboratoriya', label: 'Laboratoriya' },
    { id: 'blog', label: 'Blog' },
  ]

  useEffect(() => {
    if (!mobileMenuOpen) return
    const handleEsc = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    document.addEventListener('keydown', handleEsc)
    return () => document.removeEventListener('keydown', handleEsc)
  }, [mobileMenuOpen])

  const handleNav = (id) => {
    setMobileMenuOpen(false)
    onNavClick(id)
  }

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Logo */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault()
              onNavClick('klinikalar')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className="flex items-center gap-2 shrink-0 group"
          >
            <MedBronLogo variant="light" size="md" />
            <span className="text-[11px] font-semibold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md">
              UZ
            </span>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6">
            {navItems.map((item) => {
              const isActive = activeNav === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`relative py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#1A62F5]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[#1A62F5]" />
                  )}
                </button>
              )
            })}
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden lg:flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenClinicPortal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5 text-sky-300" />
              <span>Klinika kabineti</span>
            </button>

            <button
              type="button"
              onClick={onOpenMyBookings}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-slate-800 text-xs font-semibold border border-blue-100 transition-colors cursor-pointer"
            >
              <Ticket className="w-3.5 h-3.5 text-[#1A62F5]" />
              <span>Mening bronlarim</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#1A62F5] text-white text-[11px] font-bold">
                {bookingsCount}
              </span>
            </button>

            {currentUser ? (
              <div className="flex items-center gap-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold">
                  <User className="w-3.5 h-3.5 text-[#1A62F5]" />
                  <span>{currentUser.name}</span>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Chiqish
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="px-3.5 py-2 text-sm font-semibold text-[#1A62F5] hover:text-[#1554D6] transition-colors cursor-pointer"
                >
                  Kirish
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="px-4 py-2 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] text-white text-sm font-semibold shadow-sm shadow-blue-600/20 transition-all cursor-pointer"
                >
                  Ro'yxatdan o'tish
                </button>
              </>
            )}
          </div>

          {/* Mobile & Tablet Right Actions: My Bookings icon + Hamburger */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenMyBookings}
              aria-label="Mening bronlarim"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-blue-50 text-slate-800 text-xs font-semibold border border-blue-100 cursor-pointer"
            >
              <Ticket className="w-4 h-4 text-[#1A62F5]" />
              <span className="hidden sm:inline">Mening bronlarim</span>
              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#1A62F5] text-white text-[10px] font-bold">
                {bookingsCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 border border-slate-200/80 cursor-pointer"
              aria-label="Menyuni ochish"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden bg-slate-950/55 backdrop-blur-xs">
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />

          <aside className="w-full max-w-[310px] bg-white h-full shadow-2xl flex flex-col animate-dropdown">
            {/* Drawer Header */}
            <div className="px-5 h-16 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <MedBronLogo variant="light" size="sm" />
                <span className="text-[10px] font-semibold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                  UZ
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Menyuni yopish"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Links */}
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              <div className="space-y-1">
                <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Bo‘limlar
                </div>
                {navItems.map((item) => {
                  const isActive = activeNav === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-blue-50 text-[#1A62F5]'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="w-2 h-2 rounded-full bg-[#1A62F5]" />
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2.5">
                <div className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Tezkor kirish
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    onOpenMyBookings()
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl bg-blue-50 text-slate-800 text-sm font-semibold border border-blue-100 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Ticket className="w-4 h-4 text-[#1A62F5]" />
                    <span>Mening bronlarim</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#1A62F5] text-white text-xs font-bold">
                    {bookingsCount}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    onOpenClinicPortal()
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold cursor-pointer"
                >
                  <Building2 className="w-4 h-4 text-sky-300" />
                  <span>Klinika kabineti (B2B)</span>
                </button>
              </div>
            </div>

            {/* Drawer Footer Auth */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/70 shrink-0">
              {currentUser ? (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 text-sm font-bold">
                    <User className="w-4 h-4 text-[#1A62F5] shrink-0" />
                    <span className="truncate">{currentUser.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false)
                      onLogout()
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-rose-200 bg-white text-rose-600 text-sm font-semibold cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Chiqish</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false)
                      onOpenAuth('login')
                    }}
                    className="py-2.5 rounded-xl border border-slate-200 bg-white text-[#1A62F5] text-sm font-semibold cursor-pointer"
                  >
                    Kirish
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false)
                      onOpenAuth('register')
                    }}
                    className="py-2.5 rounded-xl bg-[#1A62F5] text-white text-sm font-semibold cursor-pointer"
                  >
                    Ro'yxatdan o'tish
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
