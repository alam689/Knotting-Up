import type { Profile } from '../../types'
import Avatar from '../ui/Avatar'

/** Placeholder card for a profile the member cannot see yet (premium-only). Reveals no name. */
export default function LockedCard({ profile }: { profile: Profile }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200" aria-hidden="true">
      <div className="relative aspect-[4/5] overflow-hidden bg-slate-100">
        <div className="h-full w-full scale-110 blur-xl">
          <Avatar profile={{ ...profile, fullName: '? ?' }} fill showPhoto />
        </div>
      </div>
      <div className="space-y-2 p-4">
        <div className="h-4 w-2/3 rounded bg-slate-200" />
        <div className="h-3 w-1/2 rounded bg-slate-100" />
        <div className="h-3 w-1/3 rounded bg-slate-100" />
      </div>
    </div>
  )
}
