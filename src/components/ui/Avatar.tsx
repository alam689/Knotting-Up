import type { Profile } from '../../types'

interface Props {
  profile: Pick<Profile, 'fullName' | 'photos' | 'avatarHue'>
  /** Whether the viewer may see photos (privacy). Defaults to true. */
  showPhoto?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Fill the parent box instead of a fixed circle (for cards and galleries) */
  fill?: boolean
  online?: boolean
  className?: string
}

const sizes = { xs: 'h-8 w-8 text-xs', sm: 'h-10 w-10 text-sm', md: 'h-14 w-14 text-lg', lg: 'h-20 w-20 text-2xl', xl: 'h-32 w-32 text-4xl' }

function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

/** Profile picture, or a coloured initials placeholder when there is no (visible) photo. */
export default function Avatar({ profile, showPhoto = true, size = 'md', fill, online, className = '' }: Props) {
  const photo = showPhoto ? profile.photos[0]?.url : undefined
  const hidden = !showPhoto && profile.photos.length > 0
  const bg = `linear-gradient(135deg, hsl(${profile.avatarHue} 70% 62%), hsl(${(profile.avatarHue + 40) % 360} 65% 45%))`
  const box = fill ? 'h-full w-full' : `${sizes[size]} rounded-full`

  return (
    <div className={`relative shrink-0 ${fill ? 'h-full w-full' : ''} ${className}`}>
      <div className={`${box} flex items-center justify-center overflow-hidden font-semibold text-white`} style={photo ? undefined : { background: bg }}>
        {photo ? (
          <img src={photo} alt={profile.fullName} className="h-full w-full object-cover" />
        ) : (
          <span className={fill ? 'text-5xl' : ''} aria-hidden="true">
            {initials(profile.fullName)}
          </span>
        )}
        {hidden && (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/25 text-[10px] font-medium text-white backdrop-blur-[1px]" title="Photo visible to connections only">
            <svg className={fill ? 'h-8 w-8' : 'h-4 w-4'} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path d="M12 15v2m-6 4h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2Zm10-10V7a4 4 0 0 0-8 0v4h8Z" />
            </svg>
            {fill && <span className="text-xs">Photo visible after connecting</span>}
          </span>
        )}
      </div>
      {online && (
        <span className={`absolute rounded-full bg-green-500 ring-2 ring-white ${fill ? 'top-3 right-3 h-3 w-3' : 'right-0 bottom-0 h-3 w-3'}`} title="Online now" />
      )}
    </div>
  )
}
