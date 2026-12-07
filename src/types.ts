import type { Gender, ProfileFor } from './services/authApi'

export type { Gender, ProfileFor }

export type PlanId = 'free' | 'gold' | 'platinum'
export type Visibility = 'everyone' | 'members' | 'connections'
export type ContactVisibility = 'premium' | 'connections' | 'hidden'
export type HeightUnit = 'cm' | 'ft'

export interface Photo {
  id: string
  /** data: URL (uploaded) */
  url: string
}

export interface PartnerPreferences {
  ageMin: number
  ageMax: number
  heightMin: number // cm
  heightMax: number // cm
  maritalStatus: string[] // empty = any
  religions: string[]
  motherTongues: string[]
  countries: string[] // ISO codes
  education: string[]
  diet: string[]
  smoking: string[]
  drinking: string[]
  notes: string
}

export interface Profile {
  id: string
  /** Public reference shown to members, e.g. "KU4F2A9C" */
  code: string
  isSample: boolean
  profileFor: ProfileFor
  fullName: string
  gender: Gender
  dob: string // YYYY-MM-DD
  // Basic
  maritalStatus: string
  hasChildren: string
  heightCm: number | null
  country: string // ISO
  city: string
  citizenship: string // ISO
  residencyStatus: string
  // Background
  religion: string
  community: string
  motherTongue: string
  languages: string[]
  // Education & career
  education: string
  educationField: string
  institution: string
  occupation: string
  employer: string
  income: string
  // Family
  familyType: string
  familyValues: string
  fatherOccupation: string
  motherOccupation: string
  siblings: string
  familyLocation: string
  // Lifestyle
  diet: string
  smoking: string
  drinking: string
  hobbies: string[]
  // About
  about: string
  // Media
  photos: Photo[]
  /** Hue (0-359) for the generated avatar when there is no photo */
  avatarHue: number
  // Status
  mobileVerified: boolean
  emailVerified: boolean
  idVerified: boolean
  plan: PlanId
  createdAt: string
  lastActiveAt: string
  partner: PartnerPreferences
}

export type InterestStatus = 'pending' | 'accepted' | 'declined' | 'withdrawn'

export interface Interest {
  id: string
  fromId: string
  toId: string
  status: InterestStatus
  message: string
  createdAt: string
  respondedAt?: string
}

export interface Message {
  id: string
  fromId: string
  text: string
  at: string
}

export interface Conversation {
  id: string
  /** Always two profile ids, sorted */
  participants: [string, string]
  messages: Message[]
  /** profileId -> ISO time they last read the conversation */
  readAt: Record<string, string>
}

export type NotificationType = 'interest_received' | 'interest_accepted' | 'interest_declined' | 'message' | 'profile_view' | 'shortlisted' | 'system'

export interface AppNotification {
  id: string
  userId: string
  type: NotificationType
  text: string
  link?: string
  /** Profile the notification is about, for the avatar */
  actorId?: string
  at: string
  read: boolean
}

export interface ProfileView {
  viewerId: string
  viewedId: string
  at: string
}

export interface Report {
  id: string
  reporterId: string
  reportedId: string
  reason: string
  details: string
  at: string
}

export interface Settings {
  photoVisibility: Visibility
  contactVisibility: ContactVisibility
  profileHidden: boolean
  showOnlineStatus: boolean
  heightUnit: HeightUnit
  notify: {
    interests: boolean
    messages: boolean
    matches: boolean
    profileViews: boolean
    email: boolean
    sms: boolean
  }
}

export interface SavedSearch {
  id: string
  name: string
  filters: Record<string, unknown>
  createdAt: string
}

export interface AppData {
  version: number
  profiles: Record<string, Profile>
  interests: Interest[]
  conversations: Conversation[]
  /** ownerId -> profile ids */
  shortlists: Record<string, string[]>
  /** ownerId -> blocked profile ids */
  blocks: Record<string, string[]>
  reports: Report[]
  views: ProfileView[]
  notifications: AppNotification[]
  settings: Record<string, Settings>
  savedSearches: Record<string, SavedSearch[]>
}
