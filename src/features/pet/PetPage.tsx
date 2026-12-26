import { Coins, Flower2, Heart, Medal, Shirt, type LucideIcon } from 'lucide-react'
import { MascotCompanion } from '@/components/mascot/MascotCompanion'
import { Card } from '@/components/ui/Card'
import { PageHeader, SectionHeading } from '@/components/ui/PageHeader'
import { StatusBadge, Tag } from '@/components/ui/StatusBadge'
import { tieuAi } from '@/data/mascot/tieuAi'
import { usePageTitle } from '@/hooks/usePageTitle'
import type { Accent } from '@/types/common'
import { accentClasses } from '@/utils/accent'
import { cn } from '@/utils/cn'

const plannedFeatures: Array<{ title: string; description: string; icon: LucideIcon; accent: Accent }> = [
  { title: 'Tủ đồ', description: 'Phụ kiện theo mùa cho Tiểu Ái — chỉ mang tính trang trí.', icon: Shirt, accent: 'blossom' },
  { title: 'Khu vườn', description: 'Trang trí khu vườn bằng phần thưởng từ việc học.', icon: Flower2, accent: 'mint' },
  { title: 'Huy hiệu', description: 'Ghi dấu các cột mốc học tập của bạn.', icon: Medal, accent: 'butter' },
  { title: 'Bloom Coins', description: 'Đồng xu nhận được khi học, dùng cho vật phẩm trang trí. Không có hộp quà ngẫu nhiên trả phí.', icon: Coins, accent: 'lilac' },
]

export function PetPage() {
  usePageTitle('Thú cưng')
  return (
    <div className="flex flex-col gap-8">
      <PageHeader eyebrow="Thú cưng" title={`Gặp ${tieuAi.name}`} description="Bạn đồng hành nhỏ luôn cổ vũ bạn trên hành trình học tiếng Trung." />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card padding="lg" className="flex items-center justify-center bg-gradient-to-b from-blossom-100 via-surface to-mint-100 lg:col-span-2">
          <MascotCompanion size="lg" initialMessage={`Chào bạn! Mình là ${tieuAi.name} 🌸`} />
        </Card>

        <Card as="section" aria-labelledby="about-heading" padding="lg" className="lg:col-span-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="about-heading" className="text-2xl font-extrabold">
              {tieuAi.name}
            </h2>
            <Tag className="bg-blossom-100 text-blossom-700">{tieuAi.species}</Tag>
          </div>
          <p className="mt-3 text-[15px] leading-relaxed text-ink">{tieuAi.bio}</p>
          <p className="mt-5 text-sm font-semibold text-ink-muted">Tính cách</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {tieuAi.traits.map((trait) => (
              <li key={trait}>
                <Tag className="bg-lilac-100 text-lilac-700">{trait}</Tag>
              </li>
            ))}
          </ul>
          <p className="mt-6 flex gap-3 rounded-2xl bg-mint-100 p-4 text-sm leading-relaxed text-ink ring-1 ring-mint-200">
            <Heart className="mt-0.5 size-5 shrink-0 text-mint-700" aria-hidden="true" />
            {tieuAi.promise}
          </p>
          <p className="mt-4 text-xs text-ink-muted">
            Nhấn “Vuốt ve {tieuAi.name}” để xem các biểu cảm. Tương tác này chỉ để vui, không cộng điểm hay phần thưởng.
          </p>
        </Card>
      </div>

      <section aria-labelledby="planned-pet-heading">
        <SectionHeading id="planned-pet-heading" title="Sắp ra mắt" description="Sẽ có khi hệ thống phần thưởng hoạt động. Phần thưởng chỉ để trang trí, không ảnh hưởng việc học." />
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {plannedFeatures.map(({ title, description, icon: Icon, accent }) => (
            <li key={title}>
              <Card className="h-full">
                <div className="flex items-start justify-between gap-2">
                  <span className={cn('grid size-11 place-items-center rounded-2xl', accentClasses[accent].icon)}>
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <StatusBadge status="coming-soon" />
                </div>
                <h3 className="mt-3 text-lg font-extrabold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">{description}</p>
              </Card>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
