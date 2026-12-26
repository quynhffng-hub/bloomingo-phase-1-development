import { TieuAi } from '@/components/mascot/TieuAi'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { usePageTitle } from '@/hooks/usePageTitle'

interface NotFoundPageProps {
  message?: string
  backTo?: string
  backLabel?: string
}

export function NotFoundPage({ message = 'Trang bạn tìm không tồn tại hoặc đã được chuyển đi.', backTo = '/', backLabel = 'Về Trang chủ' }: NotFoundPageProps) {
  usePageTitle('Không tìm thấy')
  return (
    <Card padding="lg" className="mx-auto flex max-w-lg flex-col items-center text-center">
      <TieuAi mood="sleepy" className="size-40" label="Tiểu Ái đang ngái ngủ" />
      <h1 className="mt-4 text-2xl font-black">Ôi, lạc đường rồi!</h1>
      <p className="mt-2 text-ink-muted">{message}</p>
      <ButtonLink to={backTo} className="mt-6">
        {backLabel}
      </ButtonLink>
    </Card>
  )
}
