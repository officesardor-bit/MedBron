import 'dotenv/config'
import bcrypt from 'bcryptjs'
import pool from '../config/db.js'

const SEED_CLINICS = [
  {
    name: 'MedPrime International',
    city: 'Toshkent',
    address: 'Chilonzor tumani, Bunyodkor shoh ko‘chasi, 42-uy',
    phone: '+998 71 200 11 22',
    description:
      'Zamonaviy ko‘p tarmoqli xususiy klinika: MRT, KT, UZI, laboratoriya va xalqaro toifadagi shifokorlar.',
    logo_url: '/clinics/medprime.jpg',
    is_verified: true,
    doctors: [
      {
        full_name: 'Dr. Sardorbek Alimov',
        specialty: 'Kardiolog',
        experience_years: 14,
        price_uzs: 150000,
      },
      {
        full_name: 'Dr. Malika Karimova',
        specialty: 'Nevrolog',
        experience_years: 11,
        price_uzs: 160000,
      },
      {
        full_name: 'Dr. Jasur Tursunov',
        specialty: 'Terapevt',
        experience_years: 9,
        price_uzs: 150000,
      },
      {
        full_name: 'Dr. Dilnoza Rustamova',
        specialty: 'Ginekolog',
        experience_years: 12,
        price_uzs: 170000,
      },
      {
        full_name: 'Dr. Bekzod Qodirov',
        specialty: 'Urolog',
        experience_years: 10,
        price_uzs: 155000,
      },
      {
        full_name: 'Dr. Nodira Saidova',
        specialty: 'Endokrinolog',
        experience_years: 13,
        price_uzs: 160000,
      },
    ],
  },
  {
    name: 'Akfa Medline',
    city: 'Toshkent',
    address: 'Shayxontohur tumani, Kichik halqa yo‘li, 5A',
    phone: '+998 71 203 30 03',
    description:
      'Markaziy Osiyodagi yirik xususiy tibbiyot markazi: kardiologiya, nevrologiya, ortopediya va to‘liq diagnostika.',
    logo_url: '/clinics/akfa.jpg',
    is_verified: true,
    doctors: [
      {
        full_name: 'Dr. Azizbek Rahimov',
        specialty: 'Kardiolog',
        experience_years: 16,
        price_uzs: 110000,
      },
      {
        full_name: 'Dr. Gulnora Umarova',
        specialty: 'Terapevt',
        experience_years: 10,
        price_uzs: 80000,
      },
      {
        full_name: 'Dr. Farrux Xolmatov',
        specialty: 'Nevrolog',
        experience_years: 12,
        price_uzs: 95000,
      },
      {
        full_name: 'Dr. Rustam Yo‘ldoshev',
        specialty: 'Ortoped',
        experience_years: 15,
        price_uzs: 100000,
      },
      {
        full_name: 'Dr. Shahnoza Ergasheva',
        specialty: 'Endokrinolog',
        experience_years: 8,
        price_uzs: 85000,
      },
      {
        full_name: 'Dr. Sevara Nazarova',
        specialty: 'Ginekolog',
        experience_years: 11,
        price_uzs: 95000,
      },
    ],
  },
  {
    name: 'UMID Med Center',
    city: 'Toshkent',
    address: 'Yunusobod tumani, Amir Temur shoh ko‘chasi, 108',
    phone: '+998 71 234 55 88',
    description:
      'Yunusobod tumanidagi oilaviy klinika: UZI, laboratoriya va tajribali mutaxassislar qabuli.',
    logo_url: '/clinics/umid.jpg',
    is_verified: true,
    doctors: [
      {
        full_name: 'Dr. Bobur Mirzayev',
        specialty: 'Urolog',
        experience_years: 11,
        price_uzs: 70000,
      },
      {
        full_name: 'Dr. Nigora Toshmatova',
        specialty: 'Terapevt',
        experience_years: 9,
        price_uzs: 60000,
      },
      {
        full_name: 'Dr. Alisher Sobirov',
        specialty: 'Kardiolog',
        experience_years: 13,
        price_uzs: 75000,
      },
      {
        full_name: 'Dr. Kamola Abdullayeva',
        specialty: 'Psixolog',
        experience_years: 7,
        price_uzs: 80000,
      },
      {
        full_name: 'Dr. Zafarbek Ismoilov',
        specialty: 'Endokrinolog',
        experience_years: 10,
        price_uzs: 70000,
      },
    ],
  },
  {
    name: 'Nano Medical Clinic',
    city: 'Toshkent',
    address: 'Yakkasaroy tumani, Shota Rustaveli ko‘chasi, 65',
    phone: '+998 71 255 90 10',
    description:
      'Yuqori aniqlikdagi MRT, KT diagnostikasi, nevrologiya va ortopediya markazi.',
    logo_url: '/clinics/nano.jpg',
    is_verified: true,
    doctors: [
      {
        full_name: 'Dr. Timur Valiyev',
        specialty: 'Ortoped',
        experience_years: 12,
        price_uzs: 65000,
      },
      {
        full_name: 'Dr. Feruza Hakimova',
        specialty: 'Nevrolog',
        experience_years: 10,
        price_uzs: 60000,
      },
      {
        full_name: 'Dr. Madina Axmedova',
        specialty: 'Psixolog',
        experience_years: 8,
        price_uzs: 70000,
      },
      {
        full_name: 'Dr. Ulug‘bek Jo‘rayev',
        specialty: 'Terapevt',
        experience_years: 7,
        price_uzs: 55000,
      },
      {
        full_name: 'Dr. Dilshod Raxmonov',
        specialty: 'Kardiolog',
        experience_years: 11,
        price_uzs: 75000,
      },
    ],
  },
  {
    name: 'Shifobaxsh Klinikasi',
    city: 'Toshkent',
    address: "Mirzo Ulug'bek tumani, Buyuk Ipak Yo'li, 114",
    phone: '+998 71 267 44 20',
    description:
      'Oftalmologiya, zamonaviy stomatologiya va oilaviy terapiya bo‘limlari.',
    logo_url: '/clinics/shifobaxsh.jpg',
    is_verified: true,
    doctors: [
      {
        full_name: 'Dr. Otabek Shukurov',
        specialty: 'Oftalmolog',
        experience_years: 14,
        price_uzs: 55000,
      },
      {
        full_name: 'Dr. Jahongir Normatov',
        specialty: 'Stomatolog',
        experience_years: 9,
        price_uzs: 50000,
      },
      {
        full_name: 'Dr. Zulxumor Qosimova',
        specialty: 'Terapevt',
        experience_years: 11,
        price_uzs: 45000,
      },
      {
        full_name: 'Dr. Nilufar Xasanova',
        specialty: 'Ginekolog',
        experience_years: 10,
        price_uzs: 55000,
      },
    ],
  },
  {
    name: 'Samarqand Tibbiyot Klinikasi',
    city: 'Samarqand',
    address: 'Samarqand shahri, Universitet xiyoboni, 28',
    phone: '+998 66 233 77 11',
    description:
      'Samarqand markazidagi zamonaviy diagnostika va poliklinika xizmatlari.',
    logo_url: '/clinics/samarkand.jpg',
    is_verified: true,
    doctors: [
      {
        full_name: 'Dr. Munira Raximova',
        specialty: 'Ginekolog',
        experience_years: 12,
        price_uzs: 45000,
      },
      {
        full_name: 'Dr. Sherzod Bahromov',
        specialty: 'Stomatolog',
        experience_years: 8,
        price_uzs: 40000,
      },
      {
        full_name: 'Dr. Barno Ortiqova',
        specialty: 'Terapevt',
        experience_years: 10,
        price_uzs: 35000,
      },
      {
        full_name: 'Dr. Samandar Islomov',
        specialty: 'Oftalmolog',
        experience_years: 7,
        price_uzs: 45000,
      },
      {
        full_name: 'Dr. Davron Mansurov',
        specialty: 'Urolog',
        experience_years: 9,
        price_uzs: 45000,
      },
    ],
  },
  {
    name: 'Buxoro Shifo Klinikasi',
    city: 'Buxoro',
    address: 'Buxoro shahri, Bahouddin Naqshband ko‘chasi, 74',
    phone: '+998 65 224 19 00',
    description:
      'Buxorodagi ko‘p tarmoqli tibbiyot markazi: kardiologiya, endokrinologiya va KT.',
    logo_url: '/clinics/buxoro.jpg',
    is_verified: true,
    doctors: [
      {
        full_name: 'Dr. Shuhrat Fayziyev',
        specialty: 'Kardiolog',
        experience_years: 13,
        price_uzs: 55000,
      },
      {
        full_name: 'Dr. Nargiza Saidova',
        specialty: 'Endokrinolog',
        experience_years: 10,
        price_uzs: 50000,
      },
      {
        full_name: 'Dr. Akbarjon Zokirov',
        specialty: 'Stomatolog',
        experience_years: 7,
        price_uzs: 50000,
      },
      {
        full_name: 'Dr. Dilfuza Haydarova',
        specialty: 'Terapevt',
        experience_years: 11,
        price_uzs: 50000,
      },
      {
        full_name: 'Dr. Sanjar Hamroyev',
        specialty: 'Ortoped',
        experience_years: 9,
        price_uzs: 60000,
      },
    ],
  },
  {
    name: 'Namangan Med Plaza',
    city: 'Namangan',
    address: 'Namangan shahri, Alisher Navoiy ko‘chasi, 31',
    phone: '+998 69 227 88 99',
    description:
      'Namangan shahridagi zamonaviy klinika: laboratoriya, UZI va mutaxassislar qabuli.',
    logo_url: '/clinics/namangan.jpg',
    is_verified: true,
    doctors: [
      {
        full_name: 'Dr. Muhiddin Mamajonov',
        specialty: 'Nevrolog',
        experience_years: 12,
        price_uzs: 45000,
      },
      {
        full_name: 'Dr. Umida Nishonova',
        specialty: 'Oftalmolog',
        experience_years: 8,
        price_uzs: 45000,
      },
      {
        full_name: 'Dr. Dostonbek Yuldashev',
        specialty: 'Terapevt',
        experience_years: 9,
        price_uzs: 40000,
      },
      {
        full_name: 'Dr. Laylo G‘aniyeva',
        specialty: 'Psixolog',
        experience_years: 6,
        price_uzs: 50000,
      },
      {
        full_name: 'Dr. Baxtiyor Komilov',
        specialty: 'Urolog',
        experience_years: 10,
        price_uzs: 45000,
      },
    ],
  },
]

async function seed() {
  if (!pool) {
    console.error(
      'Database pool is not initialized. Check DATABASE_URL in backend/.env'
    )
    process.exit(1)
  }

  const client = await pool.connect()
  let clinicsInserted = 0
  let clinicsSkipped = 0
  let doctorsInserted = 0
  let doctorsSkipped = 0

  try {
    await client.query('BEGIN')

    for (const clinicData of SEED_CLINICS) {
      const existingClinic = await client.query(
        'SELECT id FROM clinics WHERE name = $1 LIMIT 1',
        [clinicData.name]
      )

      let clinicId
      if (existingClinic.rows.length > 0) {
        clinicId = existingClinic.rows[0].id
        clinicsSkipped += 1
      } else {
        const insertedClinic = await client.query(
          `INSERT INTO clinics (name, city, address, phone, description, logo_url, is_verified)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           RETURNING id`,
          [
            clinicData.name,
            clinicData.city,
            clinicData.address,
            clinicData.phone,
            clinicData.description,
            clinicData.logo_url,
            clinicData.is_verified,
          ]
        )
        clinicId = insertedClinic.rows[0].id
        clinicsInserted += 1
      }

      for (const doctor of clinicData.doctors) {
        const existingDoctor = await client.query(
          'SELECT id FROM doctors WHERE clinic_id = $1 AND full_name = $2 LIMIT 1',
          [clinicId, doctor.full_name]
        )

        if (existingDoctor.rows.length > 0) {
          doctorsSkipped += 1
        } else {
          await client.query(
            `INSERT INTO doctors (
              clinic_id,
              full_name,
              specialty,
              experience_years,
              price_uzs,
              working_days,
              work_start_time,
              work_end_time,
              slot_duration_minutes,
              is_active
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, true)`,
            [
              clinicId,
              doctor.full_name,
              doctor.specialty,
              doctor.experience_years,
              doctor.price_uzs,
              'Mon,Tue,Wed,Thu,Fri,Sat',
              '09:00',
              '17:00',
              30,
            ]
          )
          doctorsInserted += 1
        }
      }
    }

    // Ensure users_role_check allows 'admin'
    await client.query(`
      ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
      ALTER TABLE users ADD CONSTRAINT users_role_check
        CHECK (role IN ('patient', 'admin', 'clinic_admin', 'super_admin'));
    `)

    // Seed default admin account idempotently
    const adminPhone = '+998901234567'
    const existingAdmin = await client.query(
      'SELECT id FROM users WHERE phone = $1 LIMIT 1',
      [adminPhone]
    )
    let adminStatus = 'skipped (already exists)'
    if (existingAdmin.rows.length === 0) {
      const passwordHash = await bcrypt.hash('admin123', 10)
      await client.query(
        `INSERT INTO users (full_name, phone, password_hash, role)
         VALUES ($1, $2, $3, $4)`,
        ['MedBron Admin', adminPhone, passwordHash, 'admin']
      )
      adminStatus = 'inserted'
    }

    await client.query('COMMIT')
    console.log(
      `Seed complete: clinics (+${clinicsInserted} inserted, ${clinicsSkipped} skipped), doctors (+${doctorsInserted} inserted, ${doctorsSkipped} skipped), admin (${adminStatus}).`
    )
  } catch (error) {
    await client.query('ROLLBACK')
    console.error('Seed failed:', error)
    process.exitCode = 1
  } finally {
    client.release()
    await pool.end()
  }
}

seed()
