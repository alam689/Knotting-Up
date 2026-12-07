/**
 * Fictional sample members so the demo has people to browse. Generated from a
 * fixed seed so everyone sees the same profiles. Remove once a backend exists.
 */
import { defaultPreferences } from '../lib/match'
import { profileCode } from '../lib/profile'
import { DIET, DRINKING, EDUCATION, EDUCATION_FIELDS, FAMILY_TYPE, FAMILY_VALUES, HOBBIES, INCOME, OCCUPATIONS, RELIGIOUS_PRACTICE, SMOKING } from '../lib/options'
import type { Gender, Profile } from '../types'

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Region {
  countries: { iso: string; cities: string[] }[]
  male: string[]
  female: string[]
  last: string[]
  religions: string[]
  languages: string[]
}

const REGIONS: Region[] = [
  {
    countries: [{ iso: 'IN', cities: ['Mumbai', 'Bengaluru', 'Delhi', 'Pune', 'Chennai'] }, { iso: 'GB', cities: ['London', 'Leicester'] }, { iso: 'US', cities: ['New Jersey', 'San Jose'] }],
    male: ['Arjun', 'Rohan', 'Vikram', 'Karan', 'Aditya', 'Nikhil'],
    female: ['Ananya', 'Meera', 'Kavya', 'Riya', 'Ishita', 'Diya'],
    last: ['Mehta', 'Iyer', 'Kapoor', 'Nair', 'Reddy', 'Joshi'],
    religions: ['Hindu', 'Hindu', 'Sikh', 'Jain'],
    languages: ['Hindi', 'Tamil', 'Gujarati', 'Punjabi', 'Marathi', 'Telugu'],
  },
  {
    countries: [{ iso: 'BD', cities: ['Dhaka', 'Chattogram', 'Sylhet'] }, { iso: 'AE', cities: ['Dubai', 'Abu Dhabi'] }, { iso: 'GB', cities: ['Birmingham', 'London'] }],
    male: ['Rafiq', 'Tanvir', 'Imran', 'Sabbir', 'Farhan'],
    female: ['Nusrat', 'Tahmina', 'Farzana', 'Sadia', 'Ayesha'],
    last: ['Rahman', 'Hossain', 'Chowdhury', 'Islam', 'Karim'],
    religions: ['Muslim', 'Muslim', 'Hindu'],
    languages: ['Bengali'],
  },
  {
    countries: [{ iso: 'PK', cities: ['Lahore', 'Karachi', 'Islamabad'] }, { iso: 'SA', cities: ['Riyadh', 'Jeddah'] }, { iso: 'CA', cities: ['Toronto', 'Mississauga'] }],
    male: ['Hamza', 'Bilal', 'Usman', 'Zain', 'Omar'],
    female: ['Hira', 'Zara', 'Mahnoor', 'Amna', 'Sana'],
    last: ['Malik', 'Qureshi', 'Siddiqui', 'Sheikh', 'Butt'],
    religions: ['Muslim'],
    languages: ['Urdu', 'Punjabi'],
  },
  {
    countries: [{ iso: 'NG', cities: ['Lagos', 'Abuja'] }, { iso: 'GH', cities: ['Accra', 'Kumasi'] }, { iso: 'KE', cities: ['Nairobi', 'Mombasa'] }],
    male: ['Chinedu', 'Kwame', 'Tunde', 'Daniel', 'Emeka'],
    female: ['Adaeze', 'Ama', 'Funmi', 'Grace', 'Wanjiru'],
    last: ['Okafor', 'Mensah', 'Adeyemi', 'Mwangi', 'Boateng'],
    religions: ['Christian', 'Christian', 'Muslim'],
    languages: ['English', 'Yoruba', 'Swahili'],
  },
  {
    countries: [{ iso: 'US', cities: ['New York', 'Chicago', 'Austin', 'Seattle'] }, { iso: 'CA', cities: ['Vancouver', 'Ottawa'] }, { iso: 'AU', cities: ['Sydney', 'Melbourne'] }],
    male: ['James', 'Michael', 'Ethan', 'Lucas', 'Noah'],
    female: ['Emily', 'Olivia', 'Sophie', 'Hannah', 'Grace'],
    last: ['Walker', 'Bennett', 'Hughes', 'Carter', 'Morgan'],
    religions: ['Christian', 'No religion', 'Spiritual', 'Jewish'],
    languages: ['English'],
  },
  {
    countries: [{ iso: 'PH', cities: ['Manila', 'Cebu'] }, { iso: 'MY', cities: ['Kuala Lumpur', 'Penang'] }, { iso: 'SG', cities: ['Singapore'] }],
    male: ['Miguel', 'Adrian', 'Hafiz', 'Wei Jie', 'Paolo'],
    female: ['Maria', 'Nur', 'Mei Ling', 'Bianca', 'Aisyah'],
    last: ['Santos', 'Reyes', 'Tan', 'Lim', 'Abdullah'],
    religions: ['Christian', 'Muslim', 'Buddhist'],
    languages: ['Filipino', 'Malay', 'Chinese (Mandarin)', 'English'],
  },
  {
    countries: [{ iso: 'DE', cities: ['Berlin', 'Munich'] }, { iso: 'FR', cities: ['Paris', 'Lyon'] }, { iso: 'ES', cities: ['Madrid', 'Barcelona'] }],
    male: ['Lukas', 'Julien', 'Mateo', 'Felix', 'Antoine'],
    female: ['Lena', 'Camille', 'Lucía', 'Sophie', 'Elena'],
    last: ['Fischer', 'Dubois', 'García', 'Weber', 'Martin'],
    religions: ['Christian', 'No religion', 'Spiritual'],
    languages: ['German', 'French', 'Spanish'],
  },
  {
    countries: [{ iso: 'LK', cities: ['Colombo', 'Kandy'] }, { iso: 'NP', cities: ['Kathmandu', 'Pokhara'] }],
    male: ['Kasun', 'Suraj', 'Dinesh', 'Prakash'],
    female: ['Nimali', 'Sita', 'Anjali', 'Tharushi'],
    last: ['Perera', 'Shrestha', 'Fernando', 'Gurung'],
    religions: ['Buddhist', 'Hindu', 'Christian'],
    languages: ['Sinhala', 'Nepali', 'Tamil'],
  },
]

const ABOUT_TEMPLATES = [
  'I am a {occ} based in {city}. Family means a lot to me and I value honesty, kindness and a good sense of humour. In my free time I enjoy {h1} and {h2}.',
  'Grounded, curious and close to my family. I work as a {occ} and love {h1}. Looking for a partner who is respectful, ambitious and ready to build a life together.',
  'Born and raised with strong values, now living in {city}. Weekends are for {h1}, {h2} and time with loved ones. I hope to meet someone warm, thoughtful and family-oriented.',
  'My friends describe me as calm and caring. As a {occ}, I enjoy solving problems and learning new things. I am looking for a lifelong companion to share adventures with.',
]

const SAMPLE_COUNT = 64
export const SEED_VERSION = 1

export function generateSampleProfiles(now = Date.now()): Profile[] {
  const rand = mulberry32(20261207)
  const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)]
  const pickMany = <T,>(arr: readonly T[], n: number) => [...arr].sort(() => rand() - 0.5).slice(0, n)
  const profiles: Profile[] = []

  for (let i = 0; i < SAMPLE_COUNT; i++) {
    const region = REGIONS[i % REGIONS.length]
    const gender: Gender = i % 2 === 0 ? 'Female' : 'Male'
    const place = pick(region.countries)
    const city = pick(place.cities)
    const first = pick(gender === 'Male' ? region.male : region.female)
    const last = pick(region.last)
    const age = 22 + Math.floor(rand() * 16) // 22-37
    const dobDate = new Date(now - (age * 365.25 + rand() * 300) * 86400000)
    const occupation = pick(OCCUPATIONS.filter((o) => o !== 'Not working'))
    const hobbies = pickMany(HOBBIES, 3 + Math.floor(rand() * 3))
    const id = `sample-${String(i + 1).padStart(3, '0')}-${Math.floor(rand() * 1e8).toString(16)}`
    const heightCm = gender === 'Male' ? 165 + Math.floor(rand() * 25) : 152 + Math.floor(rand() * 22)
    const minutesAgo = rand() < 0.25 ? Math.floor(rand() * 8) : Math.floor(rand() * 60 * 24 * 6)
    const about = pick(ABOUT_TEMPLATES)
      .replace('{occ}', occupation.toLowerCase())
      .replace('{city}', city)
      .replace('{h1}', hobbies[0].toLowerCase())
      .replace('{h2}', hobbies[1].toLowerCase())

    profiles.push({
      id,
      code: profileCode(id.replace('sample-', '')),
      isSample: true,
      profileFor: rand() < 0.75 ? 'Myself' : gender === 'Male' ? pick(['Son', 'Brother'] as const) : pick(['Daughter', 'Sister'] as const),
      fullName: `${first} ${last}`,
      gender,
      dob: dobDate.toISOString().slice(0, 10),
      maritalStatus: rand() < 0.88 ? 'Never married' : pick(['Divorced', 'Widowed']),
      hasChildren: 'No',
      heightCm,
      country: place.iso,
      city,
      citizenship: place.iso,
      residencyStatus: 'Citizen',
      religion: pick(region.religions),
      community: '',
      motherTongue: pick(region.languages),
      languages: ['English'],
      education: pick(EDUCATION.slice(3, 7)),
      educationField: pick(EDUCATION_FIELDS),
      institution: '',
      occupation,
      employer: '',
      income: pick(INCOME.slice(2)),
      familyType: pick(FAMILY_TYPE.slice(0, 2)),
      familyValues: pick(FAMILY_VALUES),
      fatherOccupation: pick(['Business owner', 'Retired', 'Engineer', 'Teacher', 'Doctor', 'Government service']),
      motherOccupation: pick(['Homemaker', 'Teacher', 'Nurse', 'Business owner', 'Retired']),
      siblings: pick(['1 brother', '1 sister', '1 brother, 1 sister', '2 sisters', 'None']),
      familyLocation: city,
      diet: pick(DIET.slice(0, 6)),
      smoking: rand() < 0.85 ? 'No' : pick(SMOKING),
      drinking: rand() < 0.6 ? 'No' : pick(DRINKING),
      hobbies,
      about,
      photos: [],
      avatarHue: Math.floor(rand() * 360),
      mobileVerified: true,
      emailVerified: true,
      idVerified: rand() < 0.45,
      plan: rand() < 0.2 ? 'gold' : rand() < 0.1 ? 'platinum' : 'free',
      createdAt: new Date(now - Math.floor(rand() * 90) * 86400000).toISOString(),
      lastActiveAt: new Date(now - minutesAgo * 60000).toISOString(),
      partner: { ...defaultPreferences(gender, age), maritalStatus: [] },
      // Filled in below so the earlier random values stay the same
      religiousPractice: '',
      fatherName: '',
      motherName: '',
      brothers: '',
      sisters: '',
      idStatus: 'none',
      idDocument: null,
      familyIdDocument: null,
      termsAcceptedAt: '',
      boostUntil: '',
    })
    const p = profiles[profiles.length - 1]
    const count = (word: string) => {
      const m = p.siblings.match(new RegExp(`(\\d+) ${word}`))
      return m ? m[1] : '0'
    }
    Object.assign(p, {
      religiousPractice: pick(RELIGIOUS_PRACTICE.slice(0, 4)),
      fatherName: `${pick(region.male)} ${last}`,
      motherName: `${pick(region.female)} ${last}`,
      brothers: count('brother'),
      sisters: count('sister'),
      idStatus: p.idVerified ? 'verified' : 'none',
      termsAcceptedAt: p.createdAt,
    })
  }
  return profiles
}
