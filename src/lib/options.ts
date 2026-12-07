/** Option lists shared by the profile builder, search filters and partner preferences. */

export const PROFILE_FOR = ['Myself', 'Son', 'Daughter', 'Brother', 'Sister', 'Relative', 'Friend'] as const

export const MARITAL_STATUS = ['Never married', 'Divorced', 'Widowed', 'Separated', 'Annulled']
export const HAS_CHILDREN = ['No', 'Yes, living with me', 'Yes, not living with me']

export const RELIGIONS = [
  'Christian', 'Muslim', 'Hindu', 'Buddhist', 'Jewish', 'Sikh', 'Jain', 'Bahá’í', 'Zoroastrian / Parsi', 'Spiritual',
  'No religion', 'Other',
]

export const LANGUAGES = [
  'Arabic', 'Bengali', 'Chinese (Mandarin)', 'Chinese (Cantonese)', 'Dutch', 'English', 'Filipino', 'French', 'German',
  'Greek', 'Gujarati', 'Hindi', 'Indonesian', 'Italian', 'Japanese', 'Korean', 'Malay', 'Malayalam', 'Marathi', 'Nepali',
  'Persian', 'Polish', 'Portuguese', 'Punjabi', 'Russian', 'Sinhala', 'Somali', 'Spanish', 'Swahili', 'Tamil', 'Telugu',
  'Thai', 'Turkish', 'Ukrainian', 'Urdu', 'Vietnamese', 'Yoruba', 'Other',
]

export const RESIDENCY_STATUS = ['Citizen', 'Permanent resident', 'Work permit', 'Student visa', 'Temporary visa', 'Other']

export const EDUCATION = [
  'High school', 'Diploma / Vocational', 'Associate degree', "Bachelor's degree", "Master's degree", 'Doctorate (PhD)',
  'Professional degree (MD, JD, etc.)', 'Other',
]

export const EDUCATION_FIELDS = [
  'Arts & Humanities', 'Business & Management', 'Computer Science & IT', 'Engineering', 'Finance & Accounting', 'Law',
  'Medicine & Health', 'Science', 'Social Sciences', 'Education', 'Architecture & Design', 'Other',
]

export const OCCUPATIONS = [
  'Software / IT professional', 'Engineer', 'Doctor', 'Nurse / Healthcare', 'Teacher / Academic', 'Business owner',
  'Manager / Executive', 'Finance professional', 'Lawyer / Legal', 'Architect / Designer', 'Government / Public service',
  'Sales / Marketing', 'Scientist / Researcher', 'Media / Creative', 'Hospitality', 'Student', 'Not working', 'Other',
]

/** Annual income, shown in USD equivalent so it works across currencies */
export const INCOME = [
  'Prefer not to say', 'Under $15k', '$15k – $30k', '$30k – $50k', '$50k – $75k', '$75k – $100k', '$100k – $150k',
  '$150k – $250k', 'Over $250k',
]

export const RELIGIOUS_PRACTICE = ['Very religious', 'Practising', 'Moderate', 'Cultural', 'Not religious']
export const SIBLING_COUNT = ['0', '1', '2', '3', '4', '5+']
export const ID_DOC_TYPES = [
  { value: 'passport', label: 'Passport', needsBack: false },
  { value: 'national-id', label: 'National ID card', needsBack: true },
  { value: 'driving-licence', label: 'Driving licence', needsBack: true },
] as const
export const FAMILY_ID_RELATIONS = ['Father', 'Mother', 'Guardian', 'Brother', 'Sister', 'Other relative']

export const FAMILY_TYPE =['Nuclear', 'Joint / Extended', 'Other']
export const FAMILY_VALUES = ['Traditional', 'Moderate', 'Liberal']
export const DIET = ['No restrictions', 'Vegetarian', 'Vegan', 'Eggetarian', 'Pescatarian', 'Halal', 'Kosher', 'Other']
export const SMOKING = ['No', 'Occasionally', 'Yes']
export const DRINKING = ['No', 'Socially', 'Yes']

export const HOBBIES = [
  'Travel', 'Reading', 'Music', 'Cooking', 'Fitness', 'Yoga', 'Hiking', 'Photography', 'Movies', 'Art', 'Dancing',
  'Sports', 'Gaming', 'Gardening', 'Volunteering', 'Writing', 'Technology', 'Fashion', 'Food', 'Pets',
]

export const REPORT_REASONS = [
  'Fake profile', 'Inappropriate photos', 'Harassment or abusive messages', 'Asking for money', 'Already married',
  'Underage', 'Spam or advertising', 'Other',
]

/** Height range in cm for pickers: 4'6" (137cm) to 7'0" (213cm) */
export const HEIGHTS_CM = Array.from({ length: 213 - 137 + 1 }, (_, i) => 137 + i)

export const AGE_RANGE = { min: 18, max: 80 }
