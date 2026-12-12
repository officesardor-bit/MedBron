const ALLOWED_SPECIALTIES = [
  'Terapevt',
  'Kardiolog',
  'Nevrolog',
  'Oftalmolog',
  'Stomatolog',
  'Ginekolog',
  'Urolog',
  'Endokrinolog',
  'Ortoped',
  'Psixolog',
]

function normalizeUzbekText(text) {
  return text
    .toLowerCase()
    .replace(/[‘’`ʻ´']/g, "'")
    .replace(/ў/g, "o'")
    .replace(/ғ/g, "g'")
    .replace(/ш/g, 'sh')
    .replace(/ч/g, 'ch')
    .replace(/қ/g, 'q')
    .replace(/ҳ/g, 'h')
    .trim()
}

const SYMPTOM_RULES = [
  {
    id: 'dental',
    specialty: 'Stomatolog',
    keywords: [
      'tish',
      'milk',
      'jag',
      'plomba',
      'kariyes',
      'sovuq suv',
      'issiqqa',
      'tishim',
      'ogiz',
      "og'iz",
      'stomatolog',
    ],
    reason:
      "Tish yoki milkdagi og‘riq, sovuq-issiqqa sezgirlik ko‘pincha kariyes, emal yeyilishi yoki tish nervi yallig‘lanishi (pulpit) bilan bog‘liq bo‘ladi.",
    advice:
      'Qabulgacha juda sovuq yoki issiq ichimliklardan saqlaning, iliq suv bilan chaying va og‘riq kuchaysa stomatolog ko‘rigini kechiktirmang.',
    urgency: 'Tez orada ko‘rik tavsiya etiladi',
  },
  {
    id: 'cardio',
    specialty: 'Kardiolog',
    keywords: [
      'yurak',
      'yurag',
      'sanch',
      'tez ur',
      'bosim',
      'davleniye',
      'davleniya',
      'qon bosim',
      "ko'krak",
      'kokrak',
      'nafas qis',
      'puls',
      'aritmiya',
      'kardiolog',
    ],
    reason:
      'Yurakning tez urishi, chap ko‘krak sohasida sanchiq yoki qon bosimi o‘zgarishi yurak-qon tomir tizimi faoliyatini tekshirishni talab qiladi.',
    advice:
      'Hozircha tinch o‘tirib dam oling, og‘ir jismoniy harakat va kofeinli ichimliklardan tiyiling. EKG va kardiolog konsultatsiyasidan o‘tish maqsadga muvofiq.',
    urgency: "Bugun ko'rikdan o'tish tavsiya etiladi",
  },
  {
    id: 'neuro',
    specialty: 'Nevrolog',
    keywords: [
      'bosh',
      'migren',
      'bosh aylan',
      'uvish',
      'xotira',
      'hush',
      'asab',
      "bo'yin",
      'boyin',
      'charchoq',
      'qaltira',
      'nevrolog',
    ],
    reason:
      'Tez-tez takrorlanadigan bosh og‘rig‘i, bosh aylanishi yoki qo‘l-oyoq uvishishi asab tizimi va qon aylanishi bilan bog‘liq bo‘lishi mumkin.',
    advice:
      'Toza havoda nafas oling, ekran qarshisida uzoq o‘tirmang va yetarli suv iching. Aniq sababni aniqlash uchun nevrolog ko‘rigi zarur.',
    urgency: 'Rejali ko‘rik tavsiya etiladi',
  },
  {
    id: 'eye',
    specialty: 'Oftalmolog',
    keywords: [
      "ko'z",
      'koz',
      'xira',
      'qizar',
      'yoshlan',
      "ko'rish",
      'korish',
      'achish',
      'kiprik',
      'oftalmolog',
    ],
    reason:
      'Ko‘rishning xiralashishi, ko‘z qizarishi yoki achishishi ko‘z charchoqi, infeksiya yoki ko‘rish o‘tkirligining pasayishi belgisi bo‘lishi mumkin.',
    advice:
      'Ko‘zlarni qo‘l bilan ishqalamang, kompyuter va telefon ekranidan tanaffus qiling va oftalmologda ko‘z tubi hamda ko‘rish darajasini tekshirtiring.',
    urgency: 'Tez orada ko‘rik tavsiya etiladi',
  },
  {
    id: 'ortho',
    specialty: 'Ortoped',
    keywords: [
      'bel',
      "bo'g'im",
      'bogim',
      'tizza',
      'suyak',
      'umurtqa',
      'yelka',
      'oyoq',
      'oyog',
      "qo'l",
      'qol',
      'lat',
      'sinish',
      'chiqish',
      'mushak',
      'ortoped',
      'grija',
    ],
    reason:
      'Bel, tizza yoki bo‘g‘imlardagi og‘riq umurtqa pog‘onasi, tog‘ay to‘qimasi yoki mushak-paylarning zo‘riqishi bilan bog‘liq bo‘lishi mumkin.',
    advice:
      'Og‘ir yuk ko‘tarmang va keskin harakatlardan saqlaning. Zarur bo‘lsa, ortoped ko‘rigidan so‘ng MRT yoki rentgen tekshiruvi tavsiya qilinadi.',
    urgency: 'Rejali ko‘rik tavsiya etiladi',
  },
  {
    id: 'endo',
    specialty: 'Endokrinolog',
    keywords: [
      'qand',
      'diabet',
      'shakar',
      'chanqa',
      'qalqonsimon',
      "bo'qoq",
      'boqoq',
      'tomoq bez',
      'gormon',
      'vazn',
      'semir',
      'ozib',
      'terlash',
      'endokrinolog',
    ],
    reason:
      'Kuchli chanqash, vaznning keskin o‘zgarishi, bo‘yin sohasida noqulaylik yoki qand miqdori o‘zgarishi endokrin tizim bilan bog‘liq bo‘lishi mumkin.',
    advice:
      'Qonda glyukoza va gormonlar tahlilini topshirish uchun endokrinolog qabuliga yoziling; tekshiruvga och qoringa borish foydali bo‘lishi mumkin.',
    urgency: 'Rejali ko‘rik tavsiya etiladi',
  },
  {
    id: 'uro',
    specialty: 'Urolog',
    keywords: [
      'buyrak',
      'buyrag',
      'siydik',
      'siydig',
      'qovuq',
      'qovug',
      'achish',
      'peshob',
      'prostata',
      'tosh',
      'urolog',
    ],
    reason:
      'Buyrak sohasidagi og‘riq yoki siyish paytidagi noqulaylik siydik yo‘llari yallig‘lanishi yoki buyrakdagi o‘zgarishlardan darak berishi mumkin.',
    advice:
      'Sovuqdan ehtiyot bo‘ling, yetarli miqdorda toza suv iching va urolog ko‘rigi hamda UZI tekshiruvidan o‘ting.',
    urgency: 'Tez orada ko‘rik tavsiya etiladi',
  },
  {
    id: 'gyneco',
    specialty: 'Ginekolog',
    keywords: [
      'ayol',
      'hayz',
      'homila',
      'bachadon',
      'tuxumdon',
      'ginekolog',
      'qiz',
    ],
    reason:
      'Ayollar salomatligi, hayz sikli o‘zgarishlari yoki homiladorlik bilan bog‘liq savollar ginekolog shifokorning maxsus ko‘rigini talab qiladi.',
    advice:
      'Ginekolog qabuliga yozilib, kerakli UZI va laboratoriya tahlillarini rejalashtirish tavsiya etiladi.',
    urgency: 'Rejali ko‘rik tavsiya etiladi',
  },
  {
    id: 'psych',
    specialty: 'Psixolog',
    keywords: [
      'stress',
      'uyqu',
      'uxla',
      'xavotir',
      'vahima',
      'depressiya',
      'tushkun',
      'asabiy',
      'qo‘rquv',
      'qorquv',
      'ruhiy',
      'psixolog',
    ],
    reason:
      'Doimiy stress, uyqu buzilishi, xavotir yoki tushkunlik holati ruhiy salomatlikka e’tibor berish kerakligini ko‘rsatadi.',
    advice:
      'Kun tartibi va uyqu rejimini normallashtirishga harakat qiling. Tajribali psixolog bilan suhbat sizga yengillik va aniq yechim topishga yordam beradi.',
    urgency: 'Qulay vaqtda konsultatsiya tavsiya etiladi',
  },
  {
    id: 'fever_throat',
    specialty: 'Terapevt',
    keywords: [
      'tomoq',
      'tomog',
      'harorat',
      'isitma',
      "yo'tal",
      'yotal',
      'shamollash',
      'gripp',
      'burun',
      'holsiz',
      'titra',
      'aksir',
      'quloq',
      'qulog',
    ],
    reason:
      'Tomoq og‘rig‘i, tana haroratining ko‘tarilishi, yo‘tal va holsizlik ko‘pincha mavsumiy virusli yoki bakterial shamollash belgilaridir.',
    advice:
      'Iliq suyuqlik ko‘proq iching, dam oling va o‘zboshimchalik bilan antibiotik qabul qilmang. Terapevt o‘pka va tomoqni tekshirib to‘g‘ri davolashni belgilaydi.',
    urgency: "Bugun ko'rikdan o'tish tavsiya etiladi",
  },
  {
    id: 'stomach',
    specialty: 'Terapevt',
    keywords: [
      'oshqozon',
      'qorin',
      'qorn',
      "ko'ngil ayn",
      'kongil ayn',
      'qus',
      "jig'ildon",
      'jigildon',
      'ich ket',
      'qabziyat',
      'hazm',
      'gastrit',
      'jigar',
    ],
    reason:
      'Qorin yoki oshqozon sohasidagi og‘riq, ko‘ngil aynishi va hazm buzilishi ovqat hazm qilish tizimi tekshiruvini talab qiladi.',
    advice:
      'Yog‘li, achchiq va gazli taomlardan vaqtincha tiyiling, iliq suv iching. Birlamchi ko‘rik uchun terapevtga murojaat qiling.',
    urgency: 'Tez orada ko‘rik tavsiya etiladi',
  },
  {
    id: 'skin_allergy',
    specialty: 'Terapevt',
    keywords: [
      'teri',
      'toshma',
      'qichish',
      'allergiya',
      'qizarish',
      'shish',
      'terapevt',
    ],
    reason:
      'Teridagi toshma, qichishish yoki allergik belgilar organizmning tashqi omillar yoki oziq-ovqatga reaksiyasi bo‘lishi mumkin.',
    advice:
      'Yangi kosmetika yoki allergiya chaqiruvchi mahsulotlardan tiyiling. Terapevt birlamchi tekshiruv o‘tkazib, zarur tahlillarni yo‘naltiradi.',
    urgency: 'Rejali ko‘rik tavsiya etiladi',
  },
]

export function analyzeSymptomsLocal(userMessage) {
  const normalized = normalizeUzbekText(userMessage)

  let bestRule = null
  let bestScore = 0

  for (const rule of SYMPTOM_RULES) {
    let score = 0
    for (const kw of rule.keywords) {
      if (normalized.includes(kw)) {
        score += kw.length > 4 ? 2 : 1
      }
    }
    if (score > bestScore) {
      bestScore = score
      bestRule = rule
    }
  }

  if (!bestRule || bestScore === 0) {
    return {
      specialty: 'Terapevt',
      reason:
        "Shikoyatingiz umumiy tibbiy ko‘rikdan boshlashni talab qiladi. Terapevt barcha asosiy belgilaringizni baholab, aniq yo‘nalish va kerakli tahlillarni belgilab beradi.",
      advice:
        'Shifokor qabuliga borishda o‘zingizda sezayotgan barcha belgilarni va qachon boshlanganini aytib bering.',
      urgency: 'Birlamchi ko‘rik tavsiya etiladi',
      source: 'local',
    }
  }

  return {
    specialty: bestRule.specialty,
    reason: bestRule.reason,
    advice: bestRule.advice,
    urgency: bestRule.urgency,
    source: 'local',
  }
}

export async function analyzeSymptoms(userMessage) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY
  if (!apiKey || typeof apiKey !== 'string' || apiKey.trim() === '') {
    return analyzeSymptomsLocal(userMessage)
  }

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 7000)

    const systemPrompt = `Siz MedBron (O'zbekiston) platformasining aqlli tibbiy yordamchisisiz.
Foydalanuvchi o'z shikoyatini o'zbek tilida yozadi. Siz quyidagi 10 ta mutaxassislikdan FAQAT BITTASINI tanlashingiz kerak:
${ALLOWED_SPECIALTIES.join(', ')}.

Faqat JSON formatida javob bering (hech qanday markdown blokisiz):
{
  "specialty": "Yuqoridagi ro'yxatdan bitta aniq nom",
  "reason": "O'zbek tilida 1-2 gaplik tushunarli izoh",
  "advice": "O'zbek tilida 1-2 gaplik xavfsiz birlamchi maslahat",
  "urgency": "Masalan: Bugun ko'rikdan o'tish tavsiya etiladi"
}`

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey.trim()
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `${systemPrompt}\n\nBemor shikoyati: "${userMessage}"`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json',
          },
        }),
      }
    )

    clearTimeout(timeout)

    if (!response.ok) {
      return analyzeSymptomsLocal(userMessage)
    }

    const data = await response.json()
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text
    if (!rawText) {
      return analyzeSymptomsLocal(userMessage)
    }

    const cleaned = rawText.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(cleaned)

    const validSpecialty = ALLOWED_SPECIALTIES.find(
      (s) => s.toLowerCase() === String(parsed.specialty || '').toLowerCase()
    )

    if (!validSpecialty) {
      return analyzeSymptomsLocal(userMessage)
    }

    return {
      specialty: validSpecialty,
      reason: parsed.reason || analyzeSymptomsLocal(userMessage).reason,
      advice: parsed.advice || analyzeSymptomsLocal(userMessage).advice,
      urgency: parsed.urgency || 'Shifokor ko‘rigi tavsiya etiladi',
      source: 'gemini',
    }
  } catch {
    return analyzeSymptomsLocal(userMessage)
  }
}
