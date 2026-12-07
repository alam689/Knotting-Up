import type { Profile } from '../../types'
import { demoPortrait } from '../../lib/demoPortraits'

interface Props {
  profile: Pick<Profile, 'fullName' | 'photos' | 'avatarHue' | 'gender'> & { isSample?: boolean; motherTongue?: string }
  /** Whether the viewer may see photos (privacy). Defaults to true. */
  showPhoto?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Fill the parent box instead of a fixed circle (for cards and galleries) */
  fill?: boolean
  online?: boolean
  className?: string
}

const sizes = { xs: 'h-8 w-8 text-xs', sm: 'h-10 w-10 text-sm', md: 'h-14 w-14 text-lg', lg: 'h-20 w-20 text-2xl', xl: 'h-32 w-32 text-4xl' }

/** Neutral head-and-shoulders silhouette shown when there is no photo to show. */
function NoPhoto({ female, fill }: { female: boolean; fill?: boolean }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-end bg-gradient-to-b from-brand-50 to-brand-100">
      <svg viewBox="0 0 100 100" className={fill ? 'h-3/4 w-3/4' : 'h-[85%] w-[85%]'} aria-hidden="true">
        {female && <path d="M28 62c-6-22 2-46 22-46s28 24 22 46c-4-4-8-5-12-5H40c-4 0-8 1-12 5Z" fill="#e7b7c5" />}
        <circle cx="50" cy="40" r="17" fill="#d79aae" />
        <path d="M14 100c2-20 17-32 36-32s34 12 36 32Z" fill="#d79aae" />
      </svg>
      {fill && <span className="absolute bottom-3 text-xs font-medium text-brand-700/70">No photo yet</span>}
    </div>
  )
}

/** Profile picture, a demo photo for sample members, or a neutral placeholder. */
export default function Avatar({ profile, showPhoto = true, size = 'md', fill, online, className = '' }: Props) {
  const photo = showPhoto ? profile.photos[0]?.url : undefined
  const hidden = !showPhoto && profile.photos.length > 0
  // Fictional sample members can use an installed demo photo that fits their background
  const demo = !photo && !hidden && profile.isSample ? demoPortrait(profile.gender, profile.motherTongue ?? '', profile.avatarHue) : undefined
  const box = fill ? 'h-full w-full' : `${sizes[size]} rounded-full`

  return (
    <div className={`relative shrink-0 ${fill ? 'h-full w-full' : ''} ${className}`}>
      <div className={`${box} relative flex items-center justify-center overflow-hidden bg-brand-50 font-semibold text-white`}>
        {photo ? (
          <img src={photo} alt={profile.fullName} className="h-full w-full object-cover" />
        ) : demo ? (
          <img src={demo} alt={profile.fullName} className="h-full w-full object-cover object-top" />
        ) : (
          <NoPhoto female={profile.gender === 'Female'} fill={fill && !hidden} />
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
