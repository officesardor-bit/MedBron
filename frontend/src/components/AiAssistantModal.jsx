import {
  AlertTriangle,
  Bot,
  MapPin,
  Send,
  Sparkles,
  Star,
  Stethoscope,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { analyzeSymptoms } from '../utils/aiAnalyzer'
import { formatPrice } from '../utils/formatters'

const QUICK_PROMPTS = [
  "🦷 Tishim og'riyapti",
  '❤️ Yuragim sanchyapti',
  "🤕 Boshim og'riyapti",
  "👁️ Ko'zim xiralashyapti",
  "🌡️ Tomog'im og'riyapti va haroratim bor",
]

export default function AiAssistantModal({
  isOpen,
  onOpen,
  onClose,
  clinics,
  onBookFromAi,
}) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: "Assalomu alaykum! Men MedBron AI tibbiy yordamchisiman. O‘zingizdagi bezovtalik yoki simptomlarni o‘zbek tilida yozing — sizga qaysi shifokorga uchrashish kerakligini va mos klinikalarni darhol topib beraman.",
    },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)

  const hasGeminiKey = Boolean(
    import.meta.env.VITE_GEMINI_API_KEY &&
      import.meta.env.VITE_GEMINI_API_KEY.trim()
  )

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isTyping, isOpen])

  const handleSend = async (customText) => {
    const query = (customText ?? input).trim()
    if (!query || isTyping) return

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: query,
    }
    setMessages((prev) => [...prev, userMsg])
    if (!customText) setInput('')
    setIsTyping(true)

    // Brief natural delay so user sees AI thinking feedback cleanly
    const [result] = await Promise.all([
      analyzeSymptoms(query),
      new Promise((resolve) => setTimeout(resolve, 450)),
    ])

    const matchingClinics = clinics
      .filter((c) => c.specialties.includes(result.specialty))
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3)

    const aiMsg = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      analysis: result,
      recommendedClinics: matchingClinics,
    }

    setMessages((prev) => [...prev, aiMsg])
    setIsTyping(false)
  }

  return (
    <>
      {/* Floating Bottom-Right MedBron AI Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={onOpen}
          className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 pl-4 pr-5 py-3.5 rounded-full bg-gradient-to-r from-[#1034A6] to-[#1A62F5] hover:from-[#0D2B8A] hover:to-[#1554D6] text-white shadow-xl shadow-blue-900/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#1A62F5]" />
          </span>
          <div className="text-left leading-tight">
            <div className="text-sm font-bold">MedBron AI</div>
            <div className="text-[10px] text-blue-100">Shifokor tanlash</div>
          </div>
        </button>
      )}

      {/* AI Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-3 inset-x-2.5 sm:inset-x-auto sm:right-4 sm:bottom-4 w-auto max-w-[95vw] sm:w-[440px] mx-auto sm:mx-0 z-50 bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85dvh]">
          {/* Header */}
          <div className="px-5 py-4 bg-gradient-to-r from-[#0F359E] via-[#1658E0] to-[#0A9FD8] text-white flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-base">MedBron AI</h3>
                  <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-semibold">
                    {hasGeminiKey ? 'Gemini AI' : 'Smart Tahlil'}
                  </span>
                </div>
                <p className="text-xs text-blue-100">
                  Simptomlar bo‘yicha shifokor tavsiyasi
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
              aria-label="AI chatni yopish"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4 bg-[#F8FAFC]">
            {messages.map((msg) =>
              msg.role === 'user' ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[82%] px-4 py-2.5 rounded-2xl rounded-tr-sm bg-[#1A62F5] text-white text-sm shadow-sm">
                    {msg.text}
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex flex-col gap-2.5 items-start">
                  {msg.text && (
                    <div className="max-w-[90%] px-4 py-3 rounded-2xl rounded-tl-sm bg-white border border-slate-200/80 text-slate-700 text-sm shadow-sm leading-relaxed">
                      {msg.text}
                    </div>
                  )}

                  {msg.analysis && (
                    <div className="w-full bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm space-y-3">
                      {/* Recommended Specialty */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 text-[#1A62F5] text-xs font-bold">
                          <Stethoscope className="w-4 h-4" />
                          <span>Tavsiya: {msg.analysis.specialty}</span>
                        </div>
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                          {msg.analysis.urgency}
                        </span>
                      </div>

                      {/* Explanation & Advice */}
                      <div className="text-xs sm:text-[13px] text-slate-700 space-y-1.5 leading-relaxed">
                        <p>{msg.analysis.reason}</p>
                        <p className="text-slate-600">
                          <strong className="text-slate-800">Maslahat:</strong>{' '}
                          {msg.analysis.advice}
                        </p>
                      </div>

                      {/* Mandatory Disclaimer */}
                      <div className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-900">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Eslatma:</strong> Bu yakuniy tashxis emas,
                          aniq tashxisni shifokor qo‘yadi.
                        </span>
                      </div>

                      {/* Matching Clinics inside chat */}
                      {msg.recommendedClinics?.length > 0 && (
                        <div className="pt-1 space-y-2">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            {msg.analysis.specialty} mavjud klinikalar:
                          </div>
                          {msg.recommendedClinics.map((clinic) => (
                            <div
                              key={clinic.id}
                              className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-blue-50/40 transition-colors"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 truncate">
                                  {clinic.name}
                                </div>
                                <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                                  <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                    {clinic.rating}
                                  </span>
                                  <span>•</span>
                                  <span className="inline-flex items-center gap-0.5 truncate">
                                    <MapPin className="w-3 h-3" />
                                    {clinic.city}
                                  </span>
                                  <span>•</span>
                                  <span className="font-semibold text-slate-700">
                                    {formatPrice(clinic.price)} so'm
                                  </span>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  onBookFromAi(clinic, msg.analysis.specialty)
                                }
                                className="px-3 py-1.5 rounded-lg bg-[#1A62F5] hover:bg-[#1554D6] text-white text-xs font-semibold shrink-0 transition-colors cursor-pointer"
                              >
                                Bron qilish
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            )}

            {isTyping && (
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 w-fit text-xs text-slate-500 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-[#1A62F5] animate-pulse" />
                <span>Simptomlar tahlil qilinmoqda...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Example Symptom Chips */}
          <div className="px-3.5 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto custom-scrollbar shrink-0">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                className="px-2.5 py-1.5 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-[#1A62F5] text-slate-700 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            className="p-3 bg-white border-t border-slate-100 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Shikoyatingizni yozing (masalan: boshim og'riyapti)..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-100 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1A62F5]/30 focus:bg-white transition-all"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="p-2.5 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] disabled:opacity-50 text-white transition-colors cursor-pointer shrink-0"
              aria-label="Yuborish"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  )
}
