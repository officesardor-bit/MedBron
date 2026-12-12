const MINI_APP_URL = 'https://med-bron.vercel.app'

function getBotToken() {
    return process.env.TELEGRAM_BOT_TOKEN?.trim()
}

function escapeHtml(value) {
    return String(value ?? '—')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
}

export async function sendTelegramMessage(chatId, text, replyMarkup = null) {
    const token = getBotToken()
    if (!token || !chatId) return

    const payload = {
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
    }

    if (replyMarkup) {
        payload.reply_markup = replyMarkup
    }

    try {
        const response = await fetch(
            `https://api.telegram.org/bot${token}/sendMessage`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            }
        )

        if (!response.ok) {
            const errorText = await response.text()
            console.error('Telegram sendMessage xatosi:', errorText)
        }
    } catch (error) {
        console.error('Telegram ulanish xatosi:', error.message)
    }
}

export async function notifyAdminNewAppointment(details) {
    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim()
    if (!adminChatId) return

    const lines = [
        '🆕 <b>Yangi bron tushdi!</b>',
        '',
        `👤 <b>Bemor:</b> ${escapeHtml(details.patientName)}`,
        `📞 <b>Telefon:</b> ${escapeHtml(details.phone)}`,
    ]

    if (details.clinicName) {
        lines.push(`🏥 <b>Klinika:</b> ${escapeHtml(details.clinicName)}`)
    }
    if (details.doctorName) {
        lines.push(`👨‍⚕️ <b>Shifokor:</b> ${escapeHtml(details.doctorName)}`)
    }
    if (details.date || details.time) {
        const dateTime = [details.date, details.time].filter(Boolean).join(' ')
        lines.push(`📅 <b>Vaqt:</b> ${escapeHtml(dateTime)}`)
    }
    if (details.notes) {
        lines.push(`📝 <b>Izoh:</b> ${escapeHtml(details.notes)}`)
    }

    await sendTelegramMessage(adminChatId, lines.join('\n'))
}

export async function handleTelegramWebhook(req, res) {
    try {
        const message = req.body?.message
        if (message?.chat?.id) {
            const chatId = message.chat.id
            const text = (message.text || '').trim()
            const firstName = escapeHtml(message.from?.first_name || 'Foydalanuvchi')

            if (text.startsWith('/start')) {
                await sendTelegramMessage(
                    chatId,
                    `Assalomu alaykum, <b>${firstName}</b>! 👋\n\n<b>MedBron</b> orqali klinika va shifokor qabuliga bir necha soniyada onlayn yozilishingiz mumkin.\n\nQuyidagi tugmani bosib ilovani oching:`,
                    {
                        inline_keyboard: [
                            [
                                {
                                    text: '🏥 Shifokorga yozilish',
                                    web_app: { url: MINI_APP_URL },
                                },
                            ],
                        ],
                    }
                )
            } else {
                await sendTelegramMessage(
                    chatId,
                    'Shifokorga onlayn yozilish uchun quyidagi tugmani bosing 👇',
                    {
                        inline_keyboard: [
                            [
                                {
                                    text: '🏥 MedBron ilovasini ochish',
                                    web_app: { url: MINI_APP_URL },
                                },
                            ],
                        ],
                    }
                )
            }
        }
    } catch (error) {
        console.error('Telegram webhook xatosi:', error.message)
    }

    res.sendStatus(200)
}

export async function setupTelegramWebhook() {
    const token = getBotToken()
    const baseUrl =
        process.env.RENDER_EXTERNAL_URL ||
        (process.env.RENDER ? 'https://medbron.onrender.com' : '')

    if (!token || !baseUrl) return

    const webhookUrl = `${baseUrl.replace(/\/+$/, '')}/api/telegram/webhook`

    try {
        const response = await fetch(
            `https://api.telegram.org/bot${token}/setWebhook`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: webhookUrl }),
            }
        )
        const data = await response.json()
        if (data.ok) {
            console.log(`Telegram webhook ulandi: ${webhookUrl}`)
        } else {
            console.error('Telegram setWebhook xatosi:', data.description)
        }
    } catch (error) {
        console.error('Telegram webhook ulashda xato:', error.message)
    }
}