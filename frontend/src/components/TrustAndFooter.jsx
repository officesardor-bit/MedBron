import { Lock, ShieldCheck, Smartphone, Zap } from 'lucide-react'
import MedBronLogo from './MedBronLogo'

export default function TrustAndFooter({ onOpenInfo, onOpenAdmin }) {
  const benefits = [
    {
      icon: Lock,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      title: "Xavfsiz to'lov",
      subtitle: 'SSL shifrlash',
    },
    {
      icon: Zap,
      color: 'text-orange-500',
      bg: 'bg-orange-50',
      title: 'Tezkor bron',
      subtitle: '3 daqiqada tasdiqlash',
    },
    {
      icon: Smartphone,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
      title: 'SMS bildirishnoma',
      subtitle: 'Eslatma yuboriladi',
    },
    {
      icon: ShieldCheck,
      color: 'text-[#1A62F5]',
      bg: 'bg-blue-50',
      title: 'Bepul xizmat',
      subtitle: "Qo'shimcha to'lovsiz",
    },
  ]

  return (
    <>
      {/* Trust / Benefits Bar */}
      <section className="bg-white border-t border-slate-100 py-10 sm:py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {benefits.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="flex flex-col items-center">
                  <div
                    className={`w-11 h-11 rounded-2xl ${item.bg} flex items-center justify-center mb-3`}
                  >
                    <Icon className={`w-5 h-5 ${item.color}`} />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">{item.subtitle}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Dark Navy Footer */}
      <footer className="bg-[#0B132B] text-slate-400 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <MedBronLogo variant="dark" size="sm" />

          <p className="text-xs text-slate-400 text-center">
            © 2026 MedBron. O'zbekiston bo'ylab tibbiy xizmatlarni bron qilish platformasi.
          </p>

          <div className="flex items-center gap-5 text-xs font-medium">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-sky-400 hover:text-sky-300 transition-colors cursor-pointer"
            >
              Klinika kirish
            </button>
            <button
              type="button"
              onClick={() => onOpenInfo('Maxfiylik siyosati')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Maxfiylik
            </button>
            <button
              type="button"
              onClick={() => onOpenInfo('Foydalanish shartlari')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Shartlar
            </button>
            <button
              type="button"
              onClick={() => onOpenInfo('Aloqa')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Aloqa
            </button>
          </div>
        </div>
      </footer>
    </>
  )
}
