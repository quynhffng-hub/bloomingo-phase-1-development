import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { Card } from '@/components/ui/Card'
import { Notice } from '@/components/ui/Notice'
import { PageHeader, SectionHeading } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { learnModules, type LearnModule } from '@/data/learn/modules'
import { usePageTitle } from '@/hooks/usePageTitle'
import { accentClasses } from '@/utils/accent'
import { cn } from '@/utils/cn'
import { moduleIcons } from './moduleIcons'

function ModuleCard({ module, featured = false }: { module: LearnModule; featured?: boolean }) {
  const Icon = moduleIcons[module.icon]
  const accent = accentClasses[module.accent]
  return (
    <Link
      to={paths.learnModule(module.id)}
      className={cn(
        'group flex h-full flex-col rounded-3xl bg-surface p-5 shadow-soft ring-1 ring-line/70 transition hover:-translate-y-0.5 hover:shadow-lift',
        featured && 'sm:p-6',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className={cn('grid shrink-0 place-items-center rounded-2xl', accent.icon, featured ? 'size-14' : 'size-12')}>
          <Icon className={featured ? 'size-7' : 'size-6'} aria-hidden="true" />
        </span>
        <StatusBadge status={module.status} />
      </div>
      <h3 className="mt-4 flex items-baseline gap-2 text-lg font-extrabold">
        {module.title}
        {module.termZh && (
          <span lang="zh-CN" className={cn('font-hanzi text-base font-medium', accent.text)}>
            {module.termZh}
          </span>
        )}
      </h3>
      <p className="mt-1 flex-1 text-sm leading-relaxed text-ink-muted">{module.summary}</p>
      <span className={cn('mt-4 inline-flex items-center gap-1 text-sm font-semibold', accent.text)}>
        Xem chi tiết
        <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </Link>
  )
}

function PinyinVsHanzi() {
  return (
    <Card as="section" aria-labelledby="intro-heading" className="bg-gradient-to-br from-surface to-blossom-50">
      <SectionHeading id="intro-heading" title="Trước khi bắt đầu: Pinyin và chữ Hán" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-surface p-4 ring-1 ring-blossom-200">
          <p className="flex items-baseline gap-2">
            <span lang="zh-CN" className="font-hanzi text-3xl text-blossom-700">
              汉字
            </span>
            <span className="text-sm font-semibold text-ink-muted">hànzì · chữ Hán</span>
          </p>
          <p className="mt-2 text-sm leading-relaxed">
            Chữ viết của tiếng Trung. Mỗi chữ thường ứng với một âm tiết và mang nghĩa — chữ Hán không phải là các chữ cái để ghép vần.
          </p>
        </div>
        <div className="rounded-2xl bg-surface p-4 ring-1 ring-lilac-200">
          <p className="flex items-baseline gap-2">
            <span lang="zh-CN" className="font-hanzi text-3xl text-lilac-700">
              拼音
            </span>
            <span className="text-sm font-semibold text-ink-muted">pīnyīn · phiên âm</span>
          </p>
          <p className="mt-2 text-sm leading-relaxed">
            Hệ thống dùng chữ cái Latinh để ghi cách phát âm tiếng Phổ thông, gồm thanh mẫu, vận mẫu và thanh điệu. Pinyin giúp bạn đọc đúng, không thay thế chữ Hán.
          </p>
        </div>
      </div>
    </Card>
  )
}

export function LearnPage() {
  usePageTitle('Học tập')
  const foundations = learnModules.filter((m) => m.group === 'foundations')
  const skills = learnModules.filter((m) => m.group === 'skills')

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Học tập"
        title="Bắt đầu từ con số 0"
        description="Nền tảng phát âm và chữ viết trước, kỹ năng nghe – nói – đọc – viết sau. Các mô-đun đang được xây dựng theo từng giai đoạn."
      />
      <Notice title="Giai đoạn hiện tại">
        Chặng 0 đã học được: Pinyin, Thanh điệu, Số đếm, Chữ Hán và Từ vựng — có bài học, quiz, flashcard và lưu tiến độ. Các mô-đun kỹ năng khác ghi rõ trạng thái.{' '}
        <Link to={paths.placement} className="font-semibold text-blossom-700 underline">
          Đã biết một ít? Làm bài kiểm tra xếp lớp
        </Link>
      </Notice>
      <PinyinVsHanzi />
      <section aria-labelledby="foundations-heading">
        <SectionHeading id="foundations-heading" title="Nền tảng cho người mới" description="Pinyin, số đếm, chữ Hán đầu tiên và câu giao tiếp sinh tồn." />
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {foundations.map((module) => (
            <li key={module.id}>
              <ModuleCard module={module} featured />
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="skills-heading">
        <SectionHeading id="skills-heading" title="Luyện kỹ năng" description="Mở dần khi bạn đã có nền tảng." />
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {skills.map((module) => (
            <li key={module.id}>
              <ModuleCard module={module} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
