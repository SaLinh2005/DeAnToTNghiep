// Thanh chuyển kỳ xem: ‹ Tuần trước | Hôm nay | Tuần sau ›  (dùng cho tuần hoặc tháng)
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Button from '../../components/common/Button'

export default function PeriodNav({ label, onPrev, onNext, onToday, todayLabel = 'Hôm nay' }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center rounded-lg border border-slate-300 bg-white">
        <button onClick={onPrev} className="rounded-l-lg p-2 hover:bg-slate-50" aria-label="Kỳ trước">
          <ChevronLeft size={18} />
        </button>
        <span className="min-w-[10.5rem] px-2 text-center text-sm font-medium">{label}</span>
        <button onClick={onNext} className="rounded-r-lg p-2 hover:bg-slate-50" aria-label="Kỳ sau">
          <ChevronRight size={18} />
        </button>
      </div>
      <Button variant="secondary" className="px-3 py-2" onClick={onToday}>{todayLabel}</Button>
    </div>
  )
}
