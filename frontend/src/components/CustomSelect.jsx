import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

export default function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Tanlang...',
  icon: Icon = null,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const selectedOption = useMemo(
    () => options.find((opt) => String(opt.value) === String(value)) || null,
    [options, value]
  )

  const handleSelect = (optValue) => {
    onChange(String(optValue))
    setIsOpen(false)
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border bg-white text-xs font-semibold text-left transition-all cursor-pointer focus:outline-none ${
          isOpen
            ? 'border-[#1A62F5] ring-2 ring-[#1A62F5]/15'
            : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          {Icon && (
            <Icon
              className={`w-4 h-4 shrink-0 transition-colors ${
                isOpen ? 'text-[#1A62F5]' : 'text-slate-400'
              }`}
            />
          )}
          <span
            className={`truncate ${
              selectedOption ? 'text-slate-800' : 'text-slate-400 font-medium'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#1A62F5]' : 'text-slate-400'
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="animate-dropdown absolute left-0 right-0 top-[calc(100%+6px)] z-50 bg-white rounded-xl shadow-lg shadow-slate-900/10 border border-slate-200 overflow-hidden"
        >
          <div className="max-h-60 overflow-y-auto custom-scrollbar p-1.5 space-y-0.5">
            {options.length === 0 ? (
              <div className="px-3 py-3 text-center text-xs text-slate-400">
                Variantlar topilmadi
              </div>
            ) : (
              options.map((opt) => {
                const isSelected = String(opt.value) === String(value)
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer text-left ${
                      isSelected
                        ? 'bg-blue-50 text-[#1A62F5] font-semibold'
                        : 'text-slate-700 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-[#1A62F5] shrink-0" />
                    )}
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
