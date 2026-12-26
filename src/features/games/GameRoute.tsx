import { useParams } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { NotFoundPage } from '@/features/not-found/NotFoundPage'
import { DetectiveBloom, PinyinLab, SentenceBuilder } from './BuildGames'
import { CharacterMatchPage } from './CharacterMatchPage'
import { DialogueCafe, NumberDash, ToneGarden } from './ChoiceGames'

const GAMES: Record<string, () => React.ReactNode> = {
  'tone-garden': () => <ToneGarden />,
  'character-match': () => <CharacterMatchPage />,
  'sentence-builder': () => <SentenceBuilder />,
  'number-dash': () => <NumberDash />,
  'pinyin-lab': () => <PinyinLab />,
  'detective-bloom': () => <DetectiveBloom />,
  'dialogue-cafe': () => <DialogueCafe />,
}

/** /tro-choi/:gameId — keyed by id so switching games always starts fresh. */
export function GameRoute() {
  const { gameId = '' } = useParams()
  const render = GAMES[gameId]
  if (!render) return <NotFoundPage message="Không tìm thấy trò chơi này." backTo={paths.games} backLabel="Về Trò chơi" />
  return <div key={gameId}>{render()}</div>
}
