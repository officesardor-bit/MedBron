import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  HeartPulse,
  Moon,
  Smile,
  TestTube2,
  X,
} from 'lucide-react'
import { useState } from 'react'

const BLOG_POSTS = [
  {
    id: 'kardiolog',
    category: 'Kardiologiya',
    readTime: '4 daqiqa',
    date: '28.11.2026',
    author: 'Dr. Azizbek Rahimov, Kardiolog',
    icon: HeartPulse,
    iconBg: 'bg-rose-50 text-rose-600',
    title: 'Qachon kardiologga ko‘rinish kerak?',
    excerpt:
      'Yurak tez urishi, nafas qisishi va qon bosimining o‘zgarishi qaysi hollarda shoshilinch ko‘rikni talab qilishini bilib oling.',
    paragraphs: [
      'Ko‘pchilik bemorlar yurak sohasidagi kichik noqulayliklarni charchoqqa yo‘yib, shifokorga murojaat qilishni kechiktiradi. Vaholanki, erta tashxis jiddiy asoratlarning oldini olishda hal qiluvchi ahamiyatga ega.',
      'Agar sizda zinadan chiqqanda nafas qisishi, yurakning sababsiz tez urib ketishi (taxikardiya), bosh aylanishi yoki ko‘krak qafasida bosim sezilsa, kardiolog ko‘rigidan o‘tish zarur.',
      '35 yoshdan oshgan har bir inson yiliga kamida bir marta profilaktik EKG va qon bosimi nazoratidan o‘tishi tavsiya etiladi.',
    ],
    tips: [
      'Kuniga kamida 30 daqiqa tez yurish odatini shakllantiring',
      'Tuz va trans-yog‘lar iste’molini me’yorda saqlang',
      'Qon bosimi 140/90 dan oshsa shifokor bilan maslahatlashing',
    ],
  },
  {
    id: 'qon-tahlili',
    category: 'Laboratoriya',
    readTime: '3 daqiqa',
    date: '25.11.2026',
    author: 'Dr. Gulnora Umarova, Terapevt',
    icon: TestTube2,
    iconBg: 'bg-blue-50 text-[#1A62F5]',
    title: 'Qon tahliliga to‘g‘ri tayyorlanish',
    excerpt:
      'Tahlil natijalari aniq chiqishi uchun qancha vaqt och qolish kerak va qaysi odatlardan tiyilish lozim?',
    paragraphs: [
      'Laboratoriya tahlillarining aniqligi nafaqat zamonaviy uskunalarga, balki bemorning tahlildan oldingi tayyorgarligiga ham bevosita bog‘liq.',
      'Biokimyoviy qon tahlili, glyukoza va gormonlar tekshiruvidan oldin 8–12 soat davomida ovqat yemaslik (faqat oddiy gazsiz suv ichish mumkin) eng muhim qoidadir.',
      'Tahlildan bir kun avval yog‘li taomlar, kuchli jismoniy mashqlar va kofeinli ichimliklardan saqlanish ko‘rsatkichlarning buzilmasligini ta’minlaydi.',
    ],
    tips: [
      'Tahlilni ertalab soat 08:00–10:30 oralig‘ida topshirish maqsadga muvofiq',
      'Qon topshirishdan 15 daqiqa oldin tinch o‘tirib dam oling',
      'Doimiy dorilarni ichishdan oldin shifokor bilan maslahatlashing',
    ],
  },
  {
    id: 'uyqu',
    category: 'Nevrologiya',
    readTime: '5 daqiqa',
    date: '21.11.2026',
    author: 'Dr. Malika Karimova, Nevrolog',
    icon: Moon,
    iconBg: 'bg-indigo-50 text-indigo-600',
    title: 'Sog‘lom uyqu sirlari',
    excerpt:
      'Tungi uyqusizlik va ertalabki charchoqdan qutulish uchun nevrologlar tavsiya qiladigan samarali kun tartibi.',
    paragraphs: [
      'Sifatli uyqu asab tizimining tiklanishi, xotira mustahkamlanishi va immunitet barqarorligi uchun eng asosiy tabiiy mexanizmdir.',
      'Smartfon va noutbuk ekranlaridan taraladigan ko‘k nur melatonin (uyqu gormoni) ishlab chiqarilishini sekinlashtiradi. Shu sababli uxlashdan kamida 45 daqiqa oldin gadjetlardan uzoqlashish lozim.',
      'Agar uyqusizlik 2 haftadan ortiq davom etsa va kunduzgi ish qobiliyatiga ta’sir qilsa, nevrolog yoki psixolog konsultatsiyasi tavsiya etiladi.',
    ],
    tips: [
      'Har kuni bir xil vaqtda uxlash va uyg‘onishga odatlaning',
      'Yotoqxona haroratini salqin (18–20°C) va qorong‘i saqlang',
      'Kechki soat 17:00 dan keyin kofe va achchiq choy ichmang',
    ],
  },
  {
    id: 'tishlar',
    category: 'Stomatologiya',
    readTime: '4 daqiqa',
    date: '18.11.2026',
    author: 'Dr. Jahongir Normatov, Stomatolog',
    icon: Smile,
    iconBg: 'bg-emerald-50 text-emerald-600',
    title: 'Tishlarni qanday asrash kerak?',
    excerpt:
      'Kariyes va milk kasalliklarining oldini olish uchun kunlik parvarish va professional gigiyena qoidalari.',
    paragraphs: [
      'Tish og‘rig‘i ko‘pincha muammo chuqurlashganda paydo bo‘ladi. Dastlabki bosqichdagi kariyes esa og‘riqsiz kechadi va faqat stomatolog ko‘rigida aniqlanadi.',
      'Kuniga ikki marta 2 daqiqa davomida tish yuvish bilan birga, tish ipi (floss) va irrigatordan foydalanish tishlar orasidagi blyashkani to‘liq tozalaydi.',
      'Har 6 oyda bir marta professional tozalash (AirFlow / ultratovush) protsedurasidan o‘tish tishlarni uzoq yillar sog‘lom saqlaydi.',
    ],
    tips: [
      'Tish cho‘tkasini har 3 oyda yangilab turing',
      'Shirin va gazli ichimliklardan so‘ng og‘zingizni suv bilan chaying',
      'Sovuq-issiqqa sezgirlik sezilsa darhol stomatologga murojaat qiling',
    ],
  },
]

export default function BlogSection({ onGoToClinics }) {
  const [selectedPost, setSelectedPost] = useState(null)

  return (
    <section className="animate-dropdown">
      {/* Banner */}
      <div className="bg-gradient-to-br from-[#0F3299] via-[#1658E0] to-[#0A9FD8] text-white py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-semibold text-sky-100 mb-3">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Foydali tibbiy maqolalar</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            MedBron Salomatlik Blogi
          </h1>
          <p className="text-sm sm:text-base text-blue-100 mt-1.5 max-w-2xl">
            Shifokorlardan amaliy maslahatlar, kasalliklar profilaktikasi va
            sog‘lom turmush tarzi bo‘yicha ishonchli qo‘llanmalar.
          </p>
        </div>
      </div>

      {/* Articles Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {BLOG_POSTS.map((post) => {
            const Icon = post.icon
            return (
              <article
                key={post.id}
                onClick={() => setSelectedPost(post)}
                className="group bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-10 h-10 rounded-xl ${post.iconBg} flex items-center justify-center`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#1A62F5] text-xs font-semibold">
                        {post.category}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      {post.readTime} o‘qish
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-[#1A62F5] transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-500">
                    {post.author}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#1A62F5] group-hover:translate-x-0.5 transition-transform">
                    <span>O‘qish</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </article>
            )
          })}
        </div>
      </div>

      {/* Full Article Reader Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-[95vw] sm:max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[88dvh] flex flex-col animate-dropdown">
            <div className="px-6 py-4 bg-gradient-to-r from-[#0F359E] to-[#1A62F5] text-white flex items-start justify-between gap-4 shrink-0">
              <div>
                <div className="flex items-center gap-2 text-xs text-sky-200 mb-1">
                  <span>{selectedPost.category}</span>
                  <span>•</span>
                  <span>{selectedPost.readTime} o‘qish</span>
                  <span>•</span>
                  <span>{selectedPost.date}</span>
                </div>
                <h3 className="font-bold text-lg sm:text-xl leading-snug">
                  {selectedPost.title}
                </h3>
                <p className="text-xs text-blue-100 mt-1">
                  {selectedPost.author}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer shrink-0"
                aria-label="Yopish"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar space-y-4">
              {selectedPost.paragraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="text-sm sm:text-[15px] text-slate-700 leading-relaxed"
                >
                  {para}
                </p>
              ))}

              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A62F5]">
                  Shifokor tavsiyalari
                </h4>
                <ul className="space-y-1.5">
                  {selectedPost.tips.map((tip, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setSelectedPost(null)
                  onGoToClinics()
                }}
                className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1A62F5] text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Klinika va shifokor tanlash
              </button>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="px-5 py-2 rounded-xl bg-[#1A62F5] hover:bg-[#1554D6] text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Yopish
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
