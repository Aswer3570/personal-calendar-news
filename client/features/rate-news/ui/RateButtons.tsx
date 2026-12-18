import { IconButton } from '@/client/shared/ui'

interface RateButtonsProps {
  isLiked: boolean
  onLike: () => void
  onDislike: () => void
}

export function RateButtons({ isLiked, onLike, onDislike }: RateButtonsProps) {
  return (
    <>
      <IconButton icon="like" label="Интересно" aria-pressed={isLiked} onClick={onLike} />
      <IconButton icon="dislike" label="Не интересно" onClick={onDislike} />
    </>
  )
}
