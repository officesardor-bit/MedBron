import pool from '../config/db.js'

const MINI_APP_URL = 'https://med-bron.vercel.app'

const STATUS_LABELS = {
    pending: '⏳ Kutilmoqda',
    confirmed: '✅ Tasdiqlandi',
    completed: '🏁 Qabul yakunlandi',
    cancelled: '❌ Bekor qilindi',
}

function getBotToken() {
    return process.env.TELEGRAM_BOT_TOKEN?.trim()
}

function escapeHtml(value) {
    return String(value ?? '—')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
}

async function telegramApi(method, payload) {
    const token = getBotToken()
    if (!token) return null

    try {
        const response = await fetch(
            `https://api.telegram.org/bot${token}/${method}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            }
        )

        const data = await response.json().catch(() => null)
        if (!response.ok || (data && !data.ok)) {
            console.error(
                `Telegram ${method} xatosi:`,
                data?.description || response.statusText
            )
        }
        return data
    } catch (error) {
        console.error(`Telegram ${method} ulanish xatosi:`, error.message)
        return null
    }
}

function buildAppointmentMessage(details, status = null) {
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
    if (status && STATUS_LABELS[status]) {
        lines.push('', `📌 <b>Holat:</b> ${STATUS_LABELS[status]}`)
    }

    return lines.join('\n')
}

function buildAdminKeyboard(appointmentId, stage = 'new') {
    if (!appointmentId) return null

    if (stage === 'new' || stage === 'pending') {
        return {
            inline_keyboard: [
                [
                    {
                        text: '✅ Tasdiqlash',
                        callback_data: `appt:confirmed:${appointmentId}`,
                    },
                    {
                        text: '❌ Bekor qilish',
                        callback_data: `appt:cancelled:${appointmentId}`,
                    },
                ],
            ],
        }
    }

    if (stage === 'confirmed') {
        return {
            inline_keyboard: [
                [
                    {
                        text: '🏁 Qabul yakunlandi',
                        callback_data: `appt:completed:${appointmentId}`,
                    },
                    {
                        text: '❌ Bekor qilish',
                        callback_data: `appt:cancelled:${appointmentId}`,
                    },
                ],
            ],
        }
    }

    return { inline_keyboard: [] }
}

export async function sendTelegramMessage(chatId, text, replyMarkup = null) {
    if (!chatId) return

    const payload = {
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
    }

    if (replyMarkup) {
        payload.reply_markup = replyMarkup
    }

    await telegramApi('sendMessage', payload)
}

export async function notifyAdminNewAppointment(details) {
    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim()
    const clinicChatId = details.clinicChatId
        ? String(details.clinicChatId).trim()
        : ''

    const targets = [...new Set([adminChatId, clinicChatId].filter(Boolean))]
    if (targets.length === 0) return

    const text = buildAppointmentMessage(details)
    const keyboard = buildAdminKeyboard(details.id, 'new')

    await Promise.all(
        targets.map((chatId) => sendTelegramMessage(chatId, text, keyboard))
    )
}

export async function notifyPatientAppointment(details) {
    const patientChatId = details.patientTelegramId
        ? String(details.patientTelegramId).trim()
        : ''
    if (!patientChatId) return

    const queueText =
        Number(details.queueAhead) > 0
            ? `Sizdan oldin ${details.queueAhead} kishi bor`
            : 'Siz birinchi navbatdasiz'

    const lines = [
        '🎟 <b>MedBron — Elektron qabul taloni</b>',
        '',
        `🏥 <b>Klinika:</b> ${escapeHtml(details.clinicName)}`,
        `👨‍⚕️ <b>Shifokor:</b> ${escapeHtml(details.doctorName)}`,
        `📅 <b>Sana va vaqt:</b> ${escapeHtml(`${details.date} ${details.time}`)}`,
        `👥 <b>Navbat:</b> ${escapeHtml(queueText)}`,
        `🔑 <b>QR-kod:</b> <code>${escapeHtml(details.qrToken)}</code>`,
        '',
        'Klinika qabulxonasida shu kodni ko‘rsating.',
    ]

    await sendTelegramMessage(patientChatId, lines.join('\n'))
}

async function handleAppointmentCallback(callbackQuery) {
    const data = String(callbackQuery.data || '')
    const match = data.match(/^appt:(confirmed|cancelled|completed):(\d+)$/)
    if (!match) {
        await telegramApi('answerCallbackQuery', {
            callback_query_id: callbackQuery.id,
        })
        return
    }

    if (!pool) {
        await telegramApi('answerCallbackQuery', {
            callback_query_id: callbackQuery.id,
            text: 'Baza ulanmagan',
            show_alert: true,
        })
        return
    }

    const [, nextStatus, rawId] = match
    const appointmentId = Number(rawId)
    const senderChatId = String(callbackQuery.message?.chat?.id || '')
    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim()

    const existingResult = await pool.query(
        `SELECT a.id, c.telegram_chat_id AS clinic_telegram_chat_id
     FROM appointments a
     INNER JOIN doctors d ON d.id = a.doctor_id
     INNER JOIN clinics c ON c.id = d.clinic_id
     WHERE a.id = $1`,
        [appointmentId]
    )

    if (existingResult.rows.length === 0) {
        await telegramApi('answerCallbackQuery', {
            callback_query_id: callbackQuery.id,
            text: 'Bron bazadan topilmadi',
            show_alert: true,
        })
        return
    }

    const clinicChatId = String(
        existingResult.rows[0].clinic_telegram_chat_id || ''
    ).trim()

    const isAuthorized =
        (adminChatId && senderChatId === adminChatId) ||
        (clinicChatId && senderChatId === clinicChatId)

    if (!isAuthorized) {
        await telegramApi('answerCallbackQuery', {
            callback_query_id: callbackQuery.id,
            text: 'Ruxsat etilmagan',
            show_alert: true,
        })
        return
    }

    const { rows } = await pool.query(
        `UPDATE appointments a
     SET status = $1
     FROM doctors d
     INNER JOIN clinics c ON c.id = d.clinic_id
     WHERE a.id = $2 AND d.id = a.doctor_id
     RETURNING
       a.id,
       a.patient_name,
       a.patient_phone,
       a.patient_telegram_id,
       TO_CHAR(a.appointment_date, 'YYYY-MM-DD') AS appointment_date,
       TO_CHAR(a.appointment_time, 'HH24:MI') AS appointment_time,
       a.status,
       a.qr_code_token,
       a.notes,
       d.full_name AS doctor_name,
       c.name AS clinic_name`,
        [nextStatus, appointmentId]
    )

    const updated = rows[0]
    const formattedNotes = [
        updated.notes,
        updated.qr_code_token ? `QR: ${updated.qr_code_token}` : null,
    ]
        .filter(Boolean)
        .join(' | ')

    const updatedText = buildAppointmentMessage(
        {
            id: updated.id,
            patientName: updated.patient_name,
            phone: updated.patient_phone,
            clinicName: updated.clinic_name,
            doctorName: updated.doctor_name,
            date: updated.appointment_date,
            time: updated.appointment_time,
            notes: formattedNotes,
        },
        updated.status
    )

    await telegramApi('editMessageText', {
        chat_id: callbackQuery.message.chat.id,
        message_id: callbackQuery.message.message_id,
        text: updatedText,
        parse_mode: 'HTML',
        reply_markup: buildAdminKeyboard(updated.id, updated.status),
    })

    if (updated.patient_telegram_id) {
        const statusLabel = STATUS_LABELS[updated.status] || updated.status
        await sendTelegramMessage(
            String(updated.patient_telegram_id).trim(),
            `📌 <b>Bron holati yangilandi:</b> ${statusLabel}\n\n🏥 <b>Klinika:</b> ${escapeHtml(updated.clinic_name)}\n👨‍⚕️ <b>Shifokor:</b> ${escapeHtml(updated.doctor_name)}\n📅 <b>Vaqt:</b> ${escapeHtml(`${updated.appointment_date} ${updated.appointment_time}`)}`
        )
    }

    await telegramApi('answerCallbackQuery', {
        callback_query_id: callbackQuery.id,
        text: STATUS_LABELS[updated.status] || 'Holat yangilandi',
    })
}

export async function handleTelegramWebhook(req, res) {
    try {
        if (req.body?.callback_query) {
            await handleAppointmentCallback(req.body.callback_query)
            return res.sendStatus(200)
        }

        const message = req.body?.message
        if (message?.chat?.id) {
            const chatId = message.chat.id
            const text = (message.text || '').trim()
            const firstName = escapeHtml(message.from?.first_name || 'Foydalanuvchi')

            if (text.startsWith('/id')) {
                await sendTelegramMessage(
                    chatId,
                    `🆔 Ushbu chat ID raqami:\n<code>${escapeHtml(chatId)}</code>`
                )
                return res.sendStatus(200)
            }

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

    return res.sendStatus(200)
}

export async function setupTelegramWebhook() {
    const token = getBotToken()
    const baseUrl =
        process.env.RENDER_EXTERNAL_URL ||
        (process.env.RENDER ? 'https://medbron.onrender.com' : '')

    if (!token || !baseUrl) return

    const webhookUrl = `${baseUrl.replace(/\/+$/, '')}/api/telegram/webhook`

    const data = await telegramApi('setWebhook', {
        url: webhookUrl,
        allowed_updates: ['message', 'callback_query'],
    })

    if (data?.ok) {
        console.log(`Telegram webhook ulandi: ${webhookUrl}`)
    }
}