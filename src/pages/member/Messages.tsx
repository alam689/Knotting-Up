import { useMemo, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import ChatView from '../../components/inbox/ChatView'
import ConversationList, { type ConversationItem } from '../../components/inbox/ConversationList'
import { InterestButton } from '../../components/ProfileActions'
import Avatar from '../../components/ui/Avatar'
import EmptyState from '../../components/ui/EmptyState'
import { displayName, firstName, isOnline } from '../../lib/format'
import { canViewPhotos, conversationWith, interestBetween, isBlockedEitherWay, isConnected, settingsOf, unreadCount } from '../../store/store'
import { useMe } from '../../store/useMe'

const chatIcon = (
  <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 0 1-.825-.242m9.345-8.334a2.126 2.126 0 0 0-.476-.095 48.64 48.64 0 0 0-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0 0 11.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155"
    />
  </svg>
)

const browseLink = (
  <Link to="/matches" className="inline-flex items-center rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
    Browse matches
  </Link>
)

export default function Messages() {
  const { id } = useParams<{ id: string }>()
  const { me, data } = useMe()

  const items = useMemo<ConversationItem[]>(() => {
    const seen = new Set<string>()
    const out: (ConversationItem & { sortKey: string })[] = []
    for (const i of data.interests) {
      if (i.status !== 'accepted' || (i.fromId !== me.id && i.toId !== me.id)) continue
      const otherId = i.fromId === me.id ? i.toId : i.fromId
      const profile = data.profiles[otherId]
      if (!profile || seen.has(otherId) || isBlockedEitherWay(data, me.id, otherId)) continue
      seen.add(otherId)
      const conv = conversationWith(data, me.id, otherId)
      const last = conv?.messages[conv.messages.length - 1]
      out.push({
        profile,
        last,
        unread: conv ? unreadCount(conv, me.id) : 0,
        online: settingsOf(data, otherId).showOnlineStatus && isOnline(profile),
        showPhoto: canViewPhotos(data, me.id, otherId),
        sortKey: i.respondedAt ?? i.createdAt,
      })
    }
    // Conversations by latest message; connections without messages at the bottom, newest first.
    return out.sort((a, b) => {
      if (a.last && b.last) return b.last.at.localeCompare(a.last.at)
      if (a.last) return -1
      if (b.last) return 1
      return b.sortKey.localeCompare(a.sortKey)
    })
  }, [data, me.id])

  const other = id ? data.profiles[id] : undefined

  let right: ReactNode
  if (!id) {
    right = (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">{chatIcon}</div>
        <p className="mt-4 font-semibold text-slate-900">Select a conversation</p>
        <p className="mt-1 max-w-xs text-sm text-slate-600">Choose a connection on the left to read and send messages.</p>
      </div>
    )
  } else if (!other || other.id === me.id) {
    right = <Centered><EmptyState title="Member not found" text="This profile is no longer available." icon={chatIcon} action={<BackLink />} /></Centered>
  } else if (isBlockedEitherWay(data, me.id, other.id)) {
    right = <Centered><EmptyState title="Conversation unavailable" text="You can't message this member." icon={chatIcon} action={<BackLink />} /></Centered>
  } else if (!isConnected(data, me.id, other.id)) {
    const pending = interestBetween(data, me.id, other.id)
    right = (
      <Centered>
        <EmptyState
          icon={<Avatar profile={other} showPhoto={canViewPhotos(data, me.id, other.id)} size="md" />}
          title={`You're not connected with ${displayName(other)} yet`}
          text={
            pending?.status === 'pending'
              ? pending.fromId === me.id
                ? `Your interest is waiting for ${firstName(other)}'s response. You can chat as soon as it's accepted.`
                : `${firstName(other)} sent you an interest. Accept it to start chatting.`
              : 'You can chat once one of you accepts the other’s interest.'
          }
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <InterestButton profile={other} />
              <Link to={`/profile/${other.id}`} className="inline-flex items-center rounded-lg px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50">
                View profile
              </Link>
            </div>
          }
        />
      </Centered>
    )
  } else {
    right = <ChatView me={me} other={other} data={data} />
  }

  if (items.length === 0 && !id) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-6 font-display text-2xl font-bold text-slate-900 sm:text-3xl">Messages</h1>
        <EmptyState
          icon={chatIcon}
          title="No conversations yet"
          text="When you and another member accept each other's interest, you can chat here. Send interests to people you like to get started."
          action={browseLink}
        />
      </div>
    )
  }

  return (
    <div>
      <h1 className={`mb-4 font-display text-2xl font-bold text-slate-900 sm:text-3xl ${id ? 'sr-only md:not-sr-only md:block' : ''}`}>Messages</h1>
      <div className={`flex ${id ? 'h-[calc(100dvh-11.5rem)]' : 'h-[calc(100dvh-14.5rem)]'} min-h-[420px] overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 md:h-[calc(100dvh-12rem)]`}>
        <aside className={`w-full shrink-0 border-r border-slate-200 md:block md:w-80 ${id ? 'hidden' : 'block'}`} aria-label="Conversation list">
          {items.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">
              No conversations yet.{' '}
              <Link to="/matches" className="font-semibold text-brand-700 hover:underline">
                Browse matches
              </Link>
            </div>
          ) : (
            <ConversationList items={items} meId={me.id} activeId={id} />
          )}
        </aside>
        <section className={`min-w-0 flex-1 ${id ? 'flex' : 'hidden md:flex'} flex-col`}>{right}</section>
      </div>
    </div>
  )
}

function Centered({ children }: { children: ReactNode }) {
  return <div className="flex h-full items-center justify-center overflow-y-auto p-4 [&>div]:w-full [&>div]:max-w-md [&>div]:border-0">{children}</div>
}

function BackLink() {
  return (
    <Link to="/messages" className="inline-flex items-center rounded-lg border border-brand-600 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50">
      Back to messages
    </Link>
  )
}
