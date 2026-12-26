import { TieuAi } from '@/components/mascot/TieuAi'

/** Last-resort error screen if a page crashes. Uses plain links so it works outside the layout. */
export function RouteErrorPage() {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="max-w-md rounded-3xl bg-surface p-8 text-center shadow-soft ring-1 ring-line">
        <TieuAi mood="sleepy" className="mx-auto size-36" label="Tiểu Ái đang ngái ngủ" />
        <h1 className="mt-4 text-2xl font-black">Có lỗi xảy ra</h1>
        <p className="mt-2 text-ink-muted">Trang gặp sự cố ngoài ý muốn. Tiến độ của bạn vẫn được giữ nguyên.</p>
        <a href="/" className="mt-6 inline-flex h-11 items-center rounded-full bg-blossom-600 px-5 font-semibold text-white hover:bg-blossom-700">
          Tải lại Trang chủ
        </a>
      </div>
    </main>
  )
}
