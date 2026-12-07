/**
 * Client-side data store (mock backend).
 *
 * Holds every member-facing record in one immutable `AppData` object that is
 * persisted to localStorage. Components read it with `useData()` and change it
 * only through the exported actions, which is where real API calls go later.
 *
 * Sample members "respond" on timers (accepting interests, replying to chats)
 * so the demo feels alive; see `simulate*` below.
 */
import { useSyncExternalStore } from 'react'
import { defaultPreferences } from '../lib/match'
import { DAILY_INTEREST_LIMIT } from '../lib/plans'
import { profileCode } from '../lib/profile'
import { ageFromDob } from '../lib/validation'
import type { User } from '../services/authApi'
import type {
  AppData,
  AppNotification,
  Conversation,
  IdDocument,
  Interest,
  NotificationType,
  Order,
  PlanId,
  Profile,
  SavedSearch,
  Settings,
  Wallet,
} from '../types'
import { BOOST_MINUTES, findGiftCard, findGiftItem } from '../lib/shop'
import { generateSampleProfiles, SEED_VERSION } from './seed'

const STORAGE_KEY = 'knottingup.data'
const DATA_VERSION = SEED_VERSION

export class StoreError extends Error {}

// ---------------------------------------------------------------------------
// Core state
// ---------------------------------------------------------------------------

function emptyData(): AppData {
  const profiles: Record<string, Profile> = {}
  for (const p of generateSampleProfiles()) profiles[p.id] = p
  return {
    version: DATA_VERSION,
    profiles,
    interests: [],
    conversations: [],
    shortlists: {},
    blocks: {},
    reports: [],
    views: [],
    notifications: [],
    settings: {},
    savedSearches: {},
    wallets: {},
    orders: [],
    skipped: {},
  }
}

/** Fields added after a member's data was first saved; filled in so older saved data keeps working. */
const PROFILE_DEFAULTS: Pick<
  Profile,
  'religiousPractice' | 'fatherName' | 'motherName' | 'brothers' | 'sisters' | 'idStatus' | 'idDocument' | 'familyIdDocument' | 'termsAcceptedAt' | 'boostUntil'
> = {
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
}

function withProfileDefaults(loaded: AppData): AppData {
  // Collections added after the first release
  // Demo: gift orders "ship" 15 seconds after purchase, even if the page was reloaded in between
  const shipBefore = new Date(Date.now() - SHIP_AFTER_MS).toISOString()
  const orders = (loaded.orders ?? []).map((o) => (o.status === 'processing' && o.createdAt < shipBefore ? { ...o, status: 'shipped' as const } : o))
  const data: AppData = { ...loaded, wallets: loaded.wallets ?? {}, orders, skipped: loaded.skipped ?? {} }
  const all = Object.values(data.profiles)
  if (all.every((p) => 'boostUntil' in p)) return data
  // Sample members saved before these fields existed get them from the (deterministic) seed
  const seeded = new Map(generateSampleProfiles().map((p) => [p.id, p]))
  const profiles: Record<string, Profile> = {}
  for (const [id, p] of Object.entries(data.profiles)) {
    const seed = p.isSample ? seeded.get(id) : undefined
    const extra = seed
      ? { religiousPractice: seed.religiousPractice, fatherName: seed.fatherName, motherName: seed.motherName, brothers: seed.brothers, sisters: seed.sisters, termsAcceptedAt: seed.termsAcceptedAt }
      : {}
    const filled = { ...PROFILE_DEFAULTS, ...extra, ...p }
    // Sample members that were already ID-verified count as reviewed
    if (filled.idVerified && filled.idStatus === 'none') filled.idStatus = 'verified'
    profiles[id] = filled
  }
  return { ...data, profiles }
}

const SHIP_AFTER_MS = 15000

function load(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AppData
      if (parsed.version === DATA_VERSION) return withProfileDefaults(parsed)
    }
  } catch {
    /* fall through to a fresh store */
  }
  return emptyData()
}

let state: AppData = load()
const listeners = new Set<() => void>()

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (e) {
    console.error('[store] could not save (storage full?)', e)
    throw new StoreError('Your browser storage is full. Try removing some photos.')
  }
}

function setState(next: AppData) {
  state = next
  persist()
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Keep tabs in sync
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEY && e.newValue) {
    state = withProfileDefaults(JSON.parse(e.newValue) as AppData)
    listeners.forEach((l) => l())
  }
})

/** Whole store snapshot. Derive what you need with useMemo. */
export function useData(): AppData {
  return useSyncExternalStore(subscribe, () => state)
}

export const getData = () => state

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const uid = () => crypto.randomUUID()
const nowIso = () => new Date().toISOString()
const pairKey = (a: string, b: string) => [a, b].sort() as [string, string]

export const DEFAULT_SETTINGS: Settings = {
  photoVisibility: 'members',
  contactVisibility: 'connections',
  profileHidden: false,
  showOnlineStatus: true,
  heightUnit: 'cm',
  notify: { interests: true, messages: true, matches: true, profileViews: true, email: true, sms: false },
}

export const settingsOf = (data: AppData, id: string): Settings => ({ ...DEFAULT_SETTINGS, ...data.settings[id] })

function notify(data: AppData, userId: string, type: NotificationType, text: string, extra: Partial<AppNotification> = {}): AppData {
  const target = data.profiles[userId]
  if (!target || target.isSample) return data
  const n: AppNotification = { id: uid(), userId, type, text, at: nowIso(), read: false, ...extra }
  return { ...data, notifications: [n, ...data.notifications].slice(0, 200) }
}

function patchProfile(data: AppData, id: string, patch: Partial<Profile>): AppData {
  const p = data.profiles[id]
  if (!p) return data
  return { ...data, profiles: { ...data.profiles, [id]: { ...p, ...patch } } }
}

// ---------------------------------------------------------------------------
// Selectors (pure; use inside useMemo)
// ---------------------------------------------------------------------------

export const isBlockedEitherWay = (data: AppData, a: string, b: string) =>
  !!data.blocks[a]?.includes(b) || !!data.blocks[b]?.includes(a)

/** Profiles `me` may see: opposite gender, not hidden, not blocked, not deleted. */
export function visibleProfiles(data: AppData, meId: string, opts: { includeSkipped?: boolean } = {}): Profile[] {
  const me = data.profiles[meId]
  if (!me) return []
  const skipped = opts.includeSkipped ? [] : (data.skipped[meId] ?? [])
  return Object.values(data.profiles).filter(
    (p) =>
      p.id !== meId &&
      p.gender !== me.gender &&
      !settingsOf(data, p.id).profileHidden &&
      !isBlockedEitherWay(data, meId, p.id) &&
      !skipped.includes(p.id),
  )
}

export const EMPTY_WALLET: Wallet = { priorityInterests: 0, boosts: 0, boostsUsed: 0, lastBoostAt: '' }
export const walletOf = (data: AppData, id: string): Wallet => ({ ...EMPTY_WALLET, ...data.wallets[id] })
export const isBoosted = (p: Profile, now = Date.now()) => !!p.boostUntil && new Date(p.boostUntil).getTime() > now
export const ordersOf = (data: AppData, id: string) => data.orders.filter((o) => o.userId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))

/** Latest interest between two people in either direction (withdrawn ones ignored). */
export function interestBetween(data: AppData, a: string, b: string): Interest | undefined {
  return data.interests.find(
    (i) => i.status !== 'withdrawn' && ((i.fromId === a && i.toId === b) || (i.fromId === b && i.toId === a)),
  )
}

export const isConnected = (data: AppData, a: string, b: string) => interestBetween(data, a, b)?.status === 'accepted'

export function conversationWith(data: AppData, a: string, b: string): Conversation | undefined {
  const [x, y] = pairKey(a, b)
  return data.conversations.find((c) => c.participants[0] === x && c.participants[1] === y)
}

export function unreadCount(conv: Conversation, meId: string): number {
  const readAt = conv.readAt[meId] ?? ''
  return conv.messages.filter((m) => m.fromId !== meId && m.at > readAt).length
}

export function totalUnreadMessages(data: AppData, meId: string): number {
  return data.conversations
    .filter((c) => c.participants.includes(meId))
    .reduce((sum, c) => sum + unreadCount(c, meId), 0)
}

export const unreadNotifications = (data: AppData, meId: string) =>
  data.notifications.filter((n) => n.userId === meId && !n.read).length

export const pendingReceivedCount = (data: AppData, meId: string) =>
  data.interests.filter((i) => i.toId === meId && i.status === 'pending' && !isBlockedEitherWay(data, meId, i.fromId)).length

export const isShortlisted = (data: AppData, meId: string, id: string) => !!data.shortlists[meId]?.includes(id)

export function interestsSentToday(data: AppData, meId: string): number {
  const today = new Date().toDateString()
  return data.interests.filter((i) => i.fromId === meId && new Date(i.createdAt).toDateString() === today).length
}

// ---------------------------------------------------------------------------
// Account / profile
// ---------------------------------------------------------------------------

/** Creates the member's profile on first visit after sign-up, plus some welcome activity. */
export function ensureProfile(user: User) {
  if (state.profiles[user.id]) return
  const age = ageFromDob(user.dob)
  const now = nowIso()
  const profile: Profile = {
    id: user.id,
    code: profileCode(user.id),
    isSample: false,
    profileFor: user.profileFor,
    fullName: user.fullName,
    gender: user.gender,
    dob: user.dob,
    maritalStatus: '',
    hasChildren: '',
    heightCm: null,
    country: '',
    city: '',
    citizenship: '',
    residencyStatus: '',
    religion: '',
    community: '',
    motherTongue: '',
    languages: [],
    education: '',
    educationField: '',
    institution: '',
    occupation: '',
    employer: '',
    income: '',
    familyType: '',
    familyValues: '',
    fatherOccupation: '',
    motherOccupation: '',
    siblings: '',
    familyLocation: '',
    diet: '',
    smoking: '',
    drinking: '',
    hobbies: [],
    about: '',
    photos: [],
    avatarHue: Math.floor(Math.random() * 360),
    mobileVerified: user.mobileVerified,
    emailVerified: user.emailVerified,
    idVerified: false,
    ...PROFILE_DEFAULTS,
    plan: 'free',
    createdAt: user.createdAt ?? now,
    lastActiveAt: now,
    partner: defaultPreferences(user.gender, age),
  }
  let data: AppData = { ...state, profiles: { ...state.profiles, [user.id]: profile } }

  // Welcome activity from sample members of the opposite gender
  const others = Object.values(data.profiles).filter((p) => p.isSample && p.gender !== user.gender)
  const shuffled = [...others].sort(() => Math.random() - 0.5)
  const minsAgo = (m: number) => new Date(Date.now() - m * 60000).toISOString()

  shuffled.slice(0, 2).forEach((p, idx) => {
    data = {
      ...data,
      interests: [
        ...data.interests,
        { id: uid(), fromId: p.id, toId: user.id, status: 'pending', message: 'Hi! I liked your profile and would love to connect.', createdAt: minsAgo(30 + idx * 50) },
      ],
    }
    data = notify(data, user.id, 'interest_received', `${p.fullName.split(' ')[0]} sent you an interest`, { link: '/interests', actorId: p.id, at: minsAgo(30 + idx * 50) })
  })

  const friend = shuffled[2]
  if (friend) {
    const [a, b] = pairKey(friend.id, user.id)
    data = {
      ...data,
      interests: [...data.interests, { id: uid(), fromId: friend.id, toId: user.id, status: 'accepted', message: '', createdAt: minsAgo(300), respondedAt: minsAgo(240) }],
      conversations: [
        ...data.conversations,
        {
          id: uid(),
          participants: [a, b],
          messages: [
            { id: uid(), fromId: friend.id, text: `Hello! Thanks for accepting my interest. How are you?`, at: minsAgo(200) },
            { id: uid(), fromId: friend.id, text: 'I saw we have a few things in common. Would love to chat more.', at: minsAgo(199) },
          ],
          readAt: {},
        },
      ],
    }
    data = notify(data, user.id, 'message', `New message from ${friend.fullName.split(' ')[0]}`, { link: `/messages/${friend.id}`, actorId: friend.id, at: minsAgo(199) })
  }

  shuffled.slice(3, 9).forEach((p, idx) => {
    data = { ...data, views: [...data.views, { viewerId: p.id, viewedId: user.id, at: minsAgo(20 + idx * 90) }] }
  })
  if (shuffled[9]) {
    data = notify(data, user.id, 'shortlisted', `${shuffled[9].fullName.split(' ')[0]} shortlisted your profile`, { link: `/profile/${shuffled[9].id}`, actorId: shuffled[9].id })
  }
  data = notify(data, user.id, 'system', 'Welcome to Knotting Up! Complete your profile to get better matches.', { link: '/profile/edit' })
  setState(data)
}

export function updateProfile(id: string, patch: Partial<Profile>) {
  setState(patchProfile(state, id, patch))
}

/**
 * Saves the member's identity documents and sends them for review.
 * Demo only: the "verification team" approves a new ID document after a short delay.
 */
export function submitIdDocuments(id: string, idDocument: IdDocument | null, familyIdDocument: IdDocument | null) {
  const p = state.profiles[id]
  if (!p) throw new StoreError('Profile not found')
  const idChanged = idDocument?.submittedAt !== p.idDocument?.submittedAt
  const patch: Partial<Profile> = { idDocument, familyIdDocument }
  if (!idDocument) Object.assign(patch, { idStatus: 'none', idVerified: false })
  else if (idChanged) Object.assign(patch, { idStatus: 'pending', idVerified: false })
  setState(patchProfile(state, id, patch))
  if (idDocument && idChanged) {
    const submittedAt = idDocument.submittedAt
    setTimeout(() => {
      const cur = state.profiles[id]
      if (!cur || cur.idStatus !== 'pending' || cur.idDocument?.submittedAt !== submittedAt) return
      let data = patchProfile(state, id, { idStatus: 'verified', idVerified: true })
      data = notify(data, id, 'system', 'Your ID has been verified. Your profile now shows the verified badge.', { link: '/profile/me' })
      setState(data)
    }, 12000)
  }
}

export function touchActive(id: string) {
  if (state.profiles[id]) setState(patchProfile(state, id, { lastActiveAt: nowIso() }))
}

export function addPhoto(id: string, url: string) {
  const p = state.profiles[id]
  if (!p) return
  if (p.photos.length >= 6) throw new StoreError('You can add up to 6 photos.')
  setState(patchProfile(state, id, { photos: [...p.photos, { id: uid(), url }] }))
}

export function removePhoto(id: string, photoId: string) {
  const p = state.profiles[id]
  if (p) setState(patchProfile(state, id, { photos: p.photos.filter((ph) => ph.id !== photoId) }))
}

/** Moves a photo to the front, which makes it the profile picture. */
export function setPrimaryPhoto(id: string, photoId: string) {
  const p = state.profiles[id]
  if (!p) return
  const photo = p.photos.find((ph) => ph.id === photoId)
  if (photo) setState(patchProfile(state, id, { photos: [photo, ...p.photos.filter((ph) => ph.id !== photoId)] }))
}

export function updateSettings(id: string, patch: Partial<Settings>) {
  setState({ ...state, settings: { ...state.settings, [id]: { ...settingsOf(state, id), ...patch } } })
}

export function setPlan(id: string, plan: PlanId) {
  let data = patchProfile(state, id, { plan })
  if (plan !== 'free') data = notify(data, id, 'system', `Your ${plan === 'gold' ? 'Gold' : 'Platinum'} membership is active. Enjoy!`, { link: '/plans' })
  setState(data)
}

/** Removes the member and everything that refers to them. */
export function deleteAccountData(id: string) {
  const { [id]: _removed, ...profiles } = state.profiles
  void _removed
  const strip = (m: Record<string, string[]>) =>
    Object.fromEntries(Object.entries(m).filter(([k]) => k !== id).map(([k, v]) => [k, v.filter((x) => x !== id)]))
  const { [id]: _s, ...settings } = state.settings
  const { [id]: _ss, ...savedSearches } = state.savedSearches
  void _s
  void _ss
  setState({
    ...state,
    profiles,
    interests: state.interests.filter((i) => i.fromId !== id && i.toId !== id),
    conversations: state.conversations.filter((c) => !c.participants.includes(id)),
    shortlists: strip(state.shortlists),
    blocks: strip(state.blocks),
    views: state.views.filter((v) => v.viewerId !== id && v.viewedId !== id),
    notifications: state.notifications.filter((n) => n.userId !== id && n.actorId !== id),
    settings,
    savedSearches,
  })
}

// ---------------------------------------------------------------------------
// Interests
// ---------------------------------------------------------------------------

export function sendInterest(fromId: string, toId: string, message = '', opts: { priority?: boolean } = {}) {
  const me = state.profiles[fromId]
  if (!me) throw new StoreError('Profile not found.')
  if (isBlockedEitherWay(state, fromId, toId)) throw new StoreError('You cannot contact this member.')
  if (interestBetween(state, fromId, toId)) throw new StoreError('You are already in touch with this member.')
  const wallet = walletOf(state, fromId)
  if (opts.priority) {
    if (wallet.priorityInterests < 1) throw new StoreError('You have no priority interests left. Get more in the gift shop.')
  } else {
    const limit = DAILY_INTEREST_LIMIT[me.plan]
    if (interestsSentToday(state, fromId) >= limit) {
      throw new StoreError(`You've reached today's limit of ${limit} interests. Upgrade your plan or send a priority interest.`)
    }
  }
  const interest: Interest = { id: uid(), fromId, toId, status: 'pending', message: message.trim(), createdAt: nowIso(), ...(opts.priority ? { priority: true } : {}) }
  let data: AppData = { ...state, interests: [...state.interests, interest] }
  if (opts.priority) data = { ...data, wallets: { ...data.wallets, [fromId]: { ...wallet, priorityInterests: wallet.priorityInterests - 1 } } }
  data = notify(data, toId, 'interest_received', `${me.fullName.split(' ')[0]} sent you ${opts.priority ? 'a priority' : 'an'} interest`, { link: '/interests', actorId: fromId })
  setState(data)
  if (state.profiles[toId]?.isSample) simulateInterestResponse(interest.id)
  return interest
}

export function respondInterest(interestId: string, accept: boolean) {
  const i = state.interests.find((x) => x.id === interestId)
  if (!i) throw new StoreError('This interest no longer exists.')
  if (i.status !== 'pending') throw new StoreError(i.status === 'withdrawn' ? 'This interest was withdrawn.' : 'This interest has already been answered.')
  const updated: Interest = { ...i, status: accept ? 'accepted' : 'declined', respondedAt: nowIso() }
  let data: AppData = { ...state, interests: state.interests.map((x) => (x.id === interestId ? updated : x)) }
  const responder = data.profiles[i.toId]
  if (responder) {
    data = notify(
      data,
      i.fromId,
      accept ? 'interest_accepted' : 'interest_declined',
      accept ? `${responder.fullName.split(' ')[0]} accepted your interest. You can now chat!` : `${responder.fullName.split(' ')[0]} declined your interest`,
      { link: accept ? `/messages/${i.toId}` : '/interests', actorId: i.toId },
    )
  }
  setState(data)
}

export function withdrawInterest(interestId: string) {
  const i = state.interests.find((x) => x.id === interestId)
  if (!i || i.status !== 'pending') throw new StoreError(i?.status === 'accepted' ? 'They already accepted your interest.' : 'This interest can no longer be withdrawn.')
  setState({ ...state, interests: state.interests.map((x) => (x.id === interestId && x.status === 'pending' ? { ...x, status: 'withdrawn' } : x)) })
}

// ---------------------------------------------------------------------------
// Shortlist, views, block, report
// ---------------------------------------------------------------------------

export function toggleShortlist(meId: string, id: string) {
  const list = state.shortlists[meId] ?? []
  const next = list.includes(id) ? list.filter((x) => x !== id) : [id, ...list]
  setState({ ...state, shortlists: { ...state.shortlists, [meId]: next } })
}

/** Records a profile view (at most one per viewer/profile per hour). */
export function recordView(viewerId: string, viewedId: string) {
  if (viewerId === viewedId) return
  const hourAgo = new Date(Date.now() - 3600000).toISOString()
  if (state.views.some((v) => v.viewerId === viewerId && v.viewedId === viewedId && v.at > hourAgo)) return
  setState({ ...state, views: [{ viewerId, viewedId, at: nowIso() }, ...state.views].slice(0, 1000) })
}

export function blockMember(meId: string, id: string) {
  const list = state.blocks[meId] ?? []
  if (list.includes(id)) return
  setState({
    ...state,
    blocks: { ...state.blocks, [meId]: [...list, id] },
    shortlists: { ...state.shortlists, [meId]: (state.shortlists[meId] ?? []).filter((x) => x !== id) },
  })
}

export function unblockMember(meId: string, id: string) {
  setState({ ...state, blocks: { ...state.blocks, [meId]: (state.blocks[meId] ?? []).filter((x) => x !== id) } })
}

export function reportMember(reporterId: string, reportedId: string, reason: string, details: string) {
  setState({ ...state, reports: [...state.reports, { id: uid(), reporterId, reportedId, reason, details: details.trim(), at: nowIso() }] })
}

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

export function sendMessage(fromId: string, toId: string, text: string) {
  const body = text.trim()
  if (!body) return
  if (!isConnected(state, fromId, toId)) throw new StoreError('You can message a member once one of you accepts an interest.')
  if (isBlockedEitherWay(state, fromId, toId)) throw new StoreError('You cannot message this member.')
  const msg = { id: uid(), fromId, text: body.slice(0, 2000), at: nowIso() }
  const existing = conversationWith(state, fromId, toId)
  let conversations: Conversation[]
  if (existing) {
    conversations = state.conversations.map((c) =>
      c.id === existing.id ? { ...c, messages: [...c.messages, msg], readAt: { ...c.readAt, [fromId]: msg.at } } : c,
    )
  } else {
    conversations = [...state.conversations, { id: uid(), participants: pairKey(fromId, toId), messages: [msg], readAt: { [fromId]: msg.at } }]
  }
  let data: AppData = { ...state, conversations }
  const sender = data.profiles[fromId]
  if (sender) data = notify(data, toId, 'message', `New message from ${sender.fullName.split(' ')[0]}`, { link: `/messages/${fromId}`, actorId: fromId })
  setState(data)
  if (state.profiles[toId]?.isSample) simulateReply(toId, fromId)
}

export function markConversationRead(meId: string, otherId: string) {
  const conv = conversationWith(state, meId, otherId)
  if (!conv || unreadCount(conv, meId) === 0) return
  const last = conv.messages[conv.messages.length - 1]?.at ?? nowIso()
  setState({
    ...state,
    conversations: state.conversations.map((c) => (c.id === conv.id ? { ...c, readAt: { ...c.readAt, [meId]: last } } : c)),
    notifications: state.notifications.map((n) =>
      n.userId === meId && n.type === 'message' && n.actorId === otherId ? { ...n, read: true } : n,
    ),
  })
}

// ---------------------------------------------------------------------------
// Notifications & saved searches
// ---------------------------------------------------------------------------

export function markNotificationRead(id: string) {
  setState({ ...state, notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })
}

export function markAllNotificationsRead(meId: string) {
  setState({ ...state, notifications: state.notifications.map((n) => (n.userId === meId ? { ...n, read: true } : n)) })
}

export function clearNotifications(meId: string) {
  setState({ ...state, notifications: state.notifications.filter((n) => n.userId !== meId) })
}

export function saveSearch(meId: string, name: string, filters: Record<string, unknown>) {
  const list = state.savedSearches[meId] ?? []
  const entry: SavedSearch = { id: uid(), name: name.trim() || 'My search', filters, createdAt: nowIso() }
  setState({ ...state, savedSearches: { ...state.savedSearches, [meId]: [entry, ...list].slice(0, 10) } })
}

export function deleteSavedSearch(meId: string, id: string) {
  setState({ ...state, savedSearches: { ...state.savedSearches, [meId]: (state.savedSearches[meId] ?? []).filter((s) => s.id !== id) } })
}

// ---------------------------------------------------------------------------
// Demo simulation of sample members
// ---------------------------------------------------------------------------

const REPLIES = [
  'That sounds lovely! Tell me more about yourself.',
  'Haha, I agree completely 😊',
  'What do you usually do on weekends?',
  'My family is very important to me too. How about yours?',
  'I would love to know what you are looking for in a partner.',
  'Thanks for the message! I have been busy with work, but happy to chat.',
  'Have you travelled much? I am always looking for new places to visit.',
]

function simulateInterestResponse(interestId: string) {
  setTimeout(() => {
    const i = state.interests.find((x) => x.id === interestId)
    if (!i || i.status !== 'pending') return
    const accept = Math.random() < (i.priority ? 0.9 : 0.7)
    respondInterest(interestId, accept)
    if (accept) {
      setTimeout(() => {
        if (!isConnected(state, i.fromId, i.toId) || isBlockedEitherWay(state, i.fromId, i.toId)) return
        sendMessageAs(i.toId, i.fromId, 'Hi! Thank you for your interest. Nice to connect with you 🙂')
      }, 4000)
    }
  }, 3000 + Math.random() * 3000)
}

function simulateReply(sampleId: string, toId: string) {
  setTimeout(() => {
    if (!isConnected(state, sampleId, toId) || isBlockedEitherWay(state, sampleId, toId)) return
    sendMessageAs(sampleId, toId, REPLIES[Math.floor(Math.random() * REPLIES.length)])
  }, 2500 + Math.random() * 3000)
}

/** Sends without triggering another simulated reply. */
function sendMessageAs(fromId: string, toId: string, text: string) {
  const msg = { id: uid(), fromId, text, at: nowIso() }
  const existing = conversationWith(state, fromId, toId)
  const conversations = existing
    ? state.conversations.map((c) => (c.id === existing.id ? { ...c, messages: [...c.messages, msg] } : c))
    : [...state.conversations, { id: uid(), participants: pairKey(fromId, toId), messages: [msg], readAt: {} }]
  let data: AppData = { ...patchProfile(state, fromId, { lastActiveAt: msg.at }), conversations }
  const sender = data.profiles[fromId]
  if (sender) data = notify(data, toId, 'message', `New message from ${sender.fullName.split(' ')[0]}`, { link: `/messages/${fromId}`, actorId: fromId })
  setState(data)
}

/** Resets sample members and all activity (used by Settings → Reset demo data). Real members keep their profile and settings. */
export function resetDemoData() {
  const fresh = emptyData()
  const own = Object.values(state.profiles).filter((p) => !p.isSample)
  for (const p of own) fresh.profiles[p.id] = p
  setState({ ...fresh, settings: state.settings, wallets: state.wallets, orders: state.orders })
}

/** Whether `viewerId` may see `owner`'s photos under the owner's privacy setting. */
export function canViewPhotos(data: AppData, viewerId: string, ownerId: string): boolean {
  if (viewerId === ownerId) return true
  const v = settingsOf(data, ownerId).photoVisibility
  return v === 'everyone' || v === 'members' || isConnected(data, viewerId, ownerId)
}

/** Contact details are shown to connections (and, if allowed, premium members). */
export function canViewContact(data: AppData, viewerId: string, ownerId: string): boolean {
  if (viewerId === ownerId) return true
  const viewer = data.profiles[viewerId]
  const v = settingsOf(data, ownerId).contactVisibility
  if (v === 'hidden') return false
  const connected = isConnected(data, viewerId, ownerId)
  const premium = !!viewer && viewer.plan !== 'free'
  return v === 'premium' ? premium : connected && premium
}

// ---------------------------------------------------------------------------
// Skip ("not for me")
// ---------------------------------------------------------------------------

export function skipProfile(meId: string, id: string) {
  const list = state.skipped[meId] ?? []
  if (list.includes(id)) return
  setState({
    ...state,
    skipped: { ...state.skipped, [meId]: [...list, id] },
    shortlists: { ...state.shortlists, [meId]: (state.shortlists[meId] ?? []).filter((x) => x !== id) },
  })
}

export function unskipProfile(meId: string, id: string) {
  setState({ ...state, skipped: { ...state.skipped, [meId]: (state.skipped[meId] ?? []).filter((x) => x !== id) } })
}

// ---------------------------------------------------------------------------
// Gift shop, credits and boosts (demo: no real payment is taken)
// ---------------------------------------------------------------------------

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

function addCredits(data: AppData, userId: string, priorityInterests: number, boosts: number): AppData {
  const w = walletOf(data, userId)
  return { ...data, wallets: { ...data.wallets, [userId]: { ...w, priorityInterests: w.priorityInterests + priorityInterests, boosts: w.boosts + boosts } } }
}

function giftCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const part = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  return `KU-${part()}-${part()}-${part()}`
}

export function buyGiftCard(userId: string, cardId: string, paymentMethod: string, giftFor?: string): Order {
  const card = findGiftCard(cardId)
  if (!card) throw new StoreError('That gift card is no longer available.')
  const forSomeone = !!giftFor?.trim()
  const order: Order = {
    id: uid(),
    userId,
    kind: 'gift-card',
    itemId: card.id,
    name: `${card.name} gift card`,
    quantity: 1,
    total: card.price,
    paymentMethod,
    status: 'paid',
    createdAt: nowIso(),
    ...(forSomeone ? { giftCode: giftCode(), giftFor: giftFor!.trim() } : {}),
  }
  let data: AppData = { ...state, orders: [order, ...state.orders] }
  if (!forSomeone) {
    data = addCredits(data, userId, card.priorityInterests, card.boosts)
    data = notify(data, userId, 'system', `${card.name} gift card added: ${plural(card.priorityInterests, 'priority interest')} and ${plural(card.boosts, 'boost')}.`, { link: '/wallet' })
  }
  setState(data)
  return order
}

export function buyGiftItem(userId: string, itemId: string, quantity: number, paymentMethod: string, delivery: NonNullable<Order['delivery']>): Order {
  const item = findGiftItem(itemId)
  if (!item) throw new StoreError('That item is no longer available.')
  const qty = Math.max(1, Math.min(5, Math.floor(quantity)))
  const order: Order = { id: uid(), userId, kind: 'gift-item', itemId, name: item.name, quantity: qty, total: item.price * qty, paymentMethod, delivery, status: 'processing', createdAt: nowIso() }
  let data: AppData = { ...state, orders: [order, ...state.orders] }
  data = notify(data, userId, 'system', `Order placed: ${item.name}. We'll let you know when it ships.`, { link: '/wallet#purchases' })
  setState(data)
  // Demo: the order "ships" shortly after
  setTimeout(() => {
    if (!state.orders.some((o) => o.id === order.id)) return
    let d: AppData = { ...state, orders: state.orders.map((o) => (o.id === order.id ? { ...o, status: 'shipped' as const } : o)) }
    d = notify(d, userId, 'system', `Your ${item.name} has shipped.`, { link: '/wallet#purchases' })
    setState(d)
  }, SHIP_AFTER_MS)
  return order
}

export function redeemGiftCode(userId: string, code: string) {
  const clean = code.trim().toUpperCase()
  const order = state.orders.find((o) => o.giftCode === clean)
  if (!order) throw new StoreError('That code was not found. Check it and try again.')
  if (order.redeemedBy) throw new StoreError('That code has already been redeemed.')
  const card = findGiftCard(order.itemId)
  if (!card) throw new StoreError('That gift card is no longer valid.')
  let data: AppData = { ...state, orders: state.orders.map((o) => (o.id === order.id ? { ...o, redeemedBy: userId } : o)) }
  data = addCredits(data, userId, card.priorityInterests, card.boosts)
  data = notify(data, userId, 'system', `Gift card redeemed: ${plural(card.priorityInterests, 'priority interest')} and ${plural(card.boosts, 'boost')} added.`, { link: '/wallet' })
  setState(data)
  return card
}

export function startBoost(userId: string) {
  const p = state.profiles[userId]
  if (!p) throw new StoreError('Profile not found.')
  if (isBoosted(p)) throw new StoreError('Your profile is already boosted.')
  const w = walletOf(state, userId)
  if (w.boosts < 1) throw new StoreError('You have no boosts left. Get more in the gift shop.')
  const now = nowIso()
  const until = new Date(Date.now() + BOOST_MINUTES * 60000).toISOString()
  let data = patchProfile(state, userId, { boostUntil: until })
  data = { ...data, wallets: { ...data.wallets, [userId]: { ...w, boosts: w.boosts - 1, boostsUsed: w.boostsUsed + 1, lastBoostAt: now } } }
  setState(data)
  simulateBoostViews(userId, until)
}

/** Demo: while boosted, a few sample members visit the profile. */
function simulateBoostViews(userId: string, until: string) {
  const me = state.profiles[userId]
  if (!me) return
  const visitors = Object.values(state.profiles)
    .filter((p) => p.isSample && p.gender !== me.gender && !isBlockedEitherWay(state, userId, p.id))
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)
  visitors.forEach((v, i) => {
    setTimeout(() => {
      const cur = state.profiles[userId]
      if (!cur || cur.boostUntil !== until) return
      recordView(v.id, userId)
      if (settingsOf(state, userId).notify.profileViews) {
        setState(notify(state, userId, 'profile_view', `${v.fullName.split(' ')[0]} viewed your profile`, { link: `/profile/${v.id}`, actorId: v.id }))
      }
    }, 4000 + i * 5000)
  })
}
