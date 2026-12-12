const CLINIC_UI_META = {
  'MedPrime International': {
    district: 'Chilonzor',
    rating: 4.9,
    reviews: 589,
    badge: 'Premium',
    badgeType: 'purple',
    languages: ['UZ', 'RU', 'EN', 'TR'],
    services: ['MRT', 'UZI', 'Laboratoriya', 'KT'],
    availability: "Bugun bo'sh",
    availabilityRank: 1,
    availabilityType: 'today',
    fallbackGradient: 'from-slate-800 via-blue-900 to-cyan-800',
  },
  'Akfa Medline': {
    district: 'Shayhontohur',
    rating: 4.8,
    reviews: 3241,
    badge: 'Eng mashhur',
    badgeType: 'blue',
    languages: ['UZ', 'RU', 'EN'],
    services: ['MRT', 'UZI', 'Laboratoriya', 'KT'],
    availability: "Bugun bo'sh",
    availabilityRank: 1,
    availabilityType: 'today',
    fallbackGradient: 'from-blue-900 via-sky-800 to-teal-700',
  },
  'UMID Med Center': {
    district: 'Yunusobod',
    rating: 4.7,
    reviews: 1145,
    badge: null,
    badgeType: null,
    languages: ['UZ', 'RU'],
    services: ['UZI', 'Laboratoriya'],
    availability: 'Ertaga mavjud',
    availabilityRank: 2,
    availabilityType: 'tomorrow',
    fallbackGradient: 'from-indigo-900 via-blue-800 to-sky-700',
  },
  'Nano Medical Clinic': {
    district: 'Yakkasaroy',
    rating: 4.7,
    reviews: 840,
    badge: null,
    badgeType: null,
    languages: ['UZ', 'RU', 'EN'],
    services: ['MRT', 'UZI', 'KT'],
    availability: "Bugun bo'sh",
    availabilityRank: 1,
    availabilityType: 'today',
    fallbackGradient: 'from-cyan-900 via-blue-800 to-indigo-800',
  },
  'Shifobaxsh Klinikasi': {
    district: "Mirzo Ulug'bek",
    rating: 4.5,
    reviews: 922,
    badge: null,
    badgeType: null,
    languages: ['UZ', 'RU'],
    services: ['UZI', 'Laboratoriya'],
    availability: '2 kundan keyin',
    availabilityRank: 3,
    availabilityType: 'later',
    fallbackGradient: 'from-slate-700 via-slate-800 to-blue-900',
  },
  'Samarqand Tibbiyot Klinikasi': {
    district: 'Markaz',
    rating: 4.4,
    reviews: 678,
    badge: null,
    badgeType: null,
    languages: ['UZ', 'RU'],
    services: ['UZI', 'Laboratoriya', 'MRT'],
    availability: 'Ertaga mavjud',
    availabilityRank: 2,
    availabilityType: 'tomorrow',
    fallbackGradient: 'from-sky-800 via-blue-900 to-slate-900',
  },
  'Buxoro Shifo Klinikasi': {
    district: "Kogon yo'li",
    rating: 4.6,
    reviews: 412,
    badge: null,
    badgeType: null,
    languages: ['UZ', 'RU'],
    services: ['UZI', 'Laboratoriya', 'KT'],
    availability: "Bugun bo'sh",
    availabilityRank: 1,
    availabilityType: 'today',
    fallbackGradient: 'from-blue-800 via-cyan-800 to-slate-800',
  },
  'Namangan Med Plaza': {
    district: 'Chorsu',
    rating: 4.5,
    reviews: 365,
    badge: null,
    badgeType: null,
    languages: ['UZ', 'RU'],
    services: ['UZI', 'Laboratoriya'],
    availability: "Bugun bo'sh",
    availabilityRank: 1,
    availabilityType: 'today',
    fallbackGradient: 'from-teal-800 via-blue-900 to-indigo-900',
  },
}

const DEFAULT_GRADIENTS = [
  'from-slate-800 via-blue-900 to-cyan-800',
  'from-blue-900 via-sky-800 to-teal-700',
  'from-indigo-900 via-blue-800 to-sky-700',
]

export function adaptDoctor(apiDoctor) {
  return {
    id: apiDoctor.id,
    clinicId: apiDoctor.clinic_id,
    name: apiDoctor.full_name,
    full_name: apiDoctor.full_name,
    specialty: apiDoctor.specialty,
    experience_years: apiDoctor.experience_years ?? 0,
    experience: `${apiDoctor.experience_years ?? 0} yil tajriba`,
    degree: 'Oliy toifali shifokor',
    rating: 4.8,
    price: apiDoctor.price_uzs ?? 0,
    price_uzs: apiDoctor.price_uzs ?? 0,
    photo_url: apiDoctor.photo_url,
    working_days: apiDoctor.working_days,
    work_start_time: apiDoctor.work_start_time || '09:00',
    work_end_time: apiDoctor.work_end_time || '17:00',
    slot_duration_minutes: apiDoctor.slot_duration_minutes || 30,
    clinic_name: apiDoctor.clinic_name,
    clinic_address: apiDoctor.clinic_address,
    city: apiDoctor.city,
  }
}

export function adaptClinicsWithDoctors(apiClinics = [], apiDoctors = []) {
  const adaptedDoctors = apiDoctors.map(adaptDoctor)

  return apiClinics.map((clinic, idx) => {
    const meta = CLINIC_UI_META[clinic.name] || {}
    const clinicDoctors = adaptedDoctors.filter(
      (doc) => doc.clinicId === clinic.id
    )
    const specialties =
      Array.isArray(clinic.specialties) && clinic.specialties.length > 0
        ? clinic.specialties
        : [...new Set(clinicDoctors.map((d) => d.specialty))]

    const services = meta.services || ['UZI', 'Laboratoriya']
    const tags = [...new Set([...specialties, ...services])]

    return {
      id: clinic.id,
      name: clinic.name,
      city: clinic.city,
      district:
        meta.district ||
        (clinic.address ? clinic.address.split(',')[0].trim() : clinic.city),
      address: clinic.address,
      phone: clinic.phone || '',
      description: clinic.description || '',
      rating: meta.rating || 4.7,
      reviews: meta.reviews || 250 + clinic.id * 45,
      badge: meta.badge || null,
      badgeType: meta.badgeType || null,
      verified: Boolean(clinic.is_verified),
      languages: meta.languages || ['UZ', 'RU'],
      tags,
      specialties,
      services,
      price: clinic.min_price_uzs || clinicDoctors[0]?.price || 50000,
      availability: meta.availability || "Bugun bo'sh",
      availabilityRank: meta.availabilityRank || 1,
      availabilityType: meta.availabilityType || 'today',
      image: clinic.logo_url || '/clinics/akfa.jpg',
      fallbackGradient:
        meta.fallbackGradient ||
        DEFAULT_GRADIENTS[idx % DEFAULT_GRADIENTS.length],
      doctorCount: clinic.doctor_count ?? clinicDoctors.length,
      doctors: clinicDoctors,
    }
  })
}

export function adaptAppointment(apiAppointment) {
  return {
    id: apiAppointment.id,
    code: apiAppointment.qr_code_token,
    qr_code_token: apiAppointment.qr_code_token,
    clinicId: apiAppointment.clinic_id,
    clinicName: apiAppointment.clinic_name,
    clinicAddress: apiAppointment.clinic_address,
    clinicCity: apiAppointment.clinic_city,
    clinicPhone: apiAppointment.clinic_phone,
    doctorId: apiAppointment.doctor_id,
    doctorName: apiAppointment.doctor_name,
    specialty: apiAppointment.specialty,
    date: apiAppointment.appointment_date,
    time: apiAppointment.appointment_time,
    price: apiAppointment.price_uzs || 0,
    patientName: apiAppointment.patient_name,
    patientPhone: apiAppointment.patient_phone,
    notes: apiAppointment.notes || '',
    status: apiAppointment.status || 'confirmed',
    queueAhead:
      typeof apiAppointment.queue_ahead === 'number'
        ? apiAppointment.queue_ahead
        : 0,
    createdAt: apiAppointment.created_at,
  }
}
