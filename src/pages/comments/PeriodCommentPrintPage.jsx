// Trang in phiếu nhận xét giai đoạn (UC13 – 13.4 Tải nhận xét) – /day-hoc/nhan-xet/:id/in
// Mở trang là tự gọi window.print(); người dùng chọn "Lưu dưới dạng PDF" để tải về máy.
// Khi in: CSS @media print (src/index.css) ẩn menu, header và các nút có class print-hide, chỉ còn phiếu nhận xét.
import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Printer, SearchX } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { formatDate } from '../../utils/format'
import { periodLabel, periodSummary } from '../../utils/comments'
import Button, { LinkButton } from '../../components/common/Button'
import Alert from '../../components/common/Alert'
import EmptyState from '../../components/common/EmptyState'

export default function PeriodCommentPrintPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { db } = useData()
  const { currentUser } = useAuth()

  const comment = db.periodComments.find((c) => c.id === id && c.tutorId === currentUser.id)
  const classItem = comment && db.classes.find((c) => c.id === comment.classId && c.tutorId === currentUser.id)
  const profile = comment && db.studentProfiles.find((p) => p.id === comment.studentId)
  const found = !!(comment && classItem && profile)

  // Mở trang -> tự mở hộp thoại in (chờ trang vẽ xong)
  useEffect(() => {
    if (!found) return
    const timer = setTimeout(() => window.print(), 500)
    return () => clearTimeout(timer)
  }, [found])

  if (!found) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy nhận xét"
        description="Nhận xét không tồn tại hoặc không thuộc lớp của bạn."
        action={<LinkButton to="/day-hoc/nhan-xet" variant="secondary">Về danh sách nhận xét</LinkButton>}
      />
    )
  }

  const s = periodSummary(db, comment.classId, comment.studentId, comment.fromDate, comment.toDate)

  return (
    <>
      {/* Phần điều khiển – không in */}
      <div className="print-hide mb-4 space-y-3">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-ink">
          <ArrowLeft size={16} /> Quay lại
        </button>
        <Alert type="info">Chọn "Lưu dưới dạng PDF" để tải về máy.</Alert>
        <Button onClick={() => window.print()}>
          <Printer size={16} /> In / Lưu PDF
        </Button>
      </div>

      {/* Phiếu nhận xét */}
      <article className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6 text-sm text-ink print:border-0 print:p-0">
        <header className="border-b border-slate-200 pb-3 text-center">
          <p className="text-xs tracking-wide text-slate-500 uppercase">Sổ Gia Sư</p>
          <h1 className="mt-1 text-xl font-semibold">PHIẾU NHẬN XÉT GIAI ĐOẠN</h1>
        </header>

        <dl className="mt-4 grid gap-x-6 gap-y-1 sm:grid-cols-2">
          <div><dt className="inline text-slate-500">Gia sư: </dt><dd className="inline font-medium">{currentUser.fullName}</dd></div>
          <div><dt className="inline text-slate-500">Lớp: </dt><dd className="inline font-medium">{classItem.name}</dd></div>
          <div><dt className="inline text-slate-500">Học sinh: </dt><dd className="inline font-medium">{profile.fullName}</dd></div>
          <div><dt className="inline text-slate-500">Giai đoạn: </dt><dd className="inline font-medium">{periodLabel(comment)}</dd></div>
        </dl>

        <section className="mt-5">
          <h2 className="font-semibold">Tóm tắt giai đoạn</h2>
          <ul className="mt-1 list-disc pl-5">
            <li>Điểm danh: Có mặt {s.present} · Vắng có phép {s.excused} · Vắng không phép {s.unexcused}</li>
            <li>Bài tập: đã nộp {s.submitted}/{s.assigned} bài được giao</li>
            <li>Điểm trung bình các bài đã chấm: {s.average === null ? 'Chưa có' : `${s.average}/10`}</li>
          </ul>
        </section>

        <section className="mt-5">
          <h2 className="font-semibold">Nhận xét</h2>
          <p className="mt-1 whitespace-pre-line">{comment.content}</p>
        </section>
        <section className="mt-4">
          <h2 className="font-semibold">Điểm mạnh</h2>
          <p className="mt-1 whitespace-pre-line">{comment.strengths || '—'}</p>
        </section>
        <section className="mt-4">
          <h2 className="font-semibold">Cần cải thiện</h2>
          <p className="mt-1 whitespace-pre-line">{comment.improvements || '—'}</p>
        </section>

        <footer className="mt-8 text-right">
          <p>Ngày lập: {formatDate(comment.createdAt.slice(0, 10))}</p>
          <p className="mt-1 font-medium">Gia sư {currentUser.fullName}</p>
        </footer>
      </article>
    </>
  )
}
