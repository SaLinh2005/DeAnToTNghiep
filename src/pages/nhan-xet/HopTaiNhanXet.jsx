// Hộp "Tải nhận xét" (20/11/2026): gia sư chọn TỪ NGÀY – ĐẾN NGÀY rồi tải 1 ảnh PNG gồm:
//   tiêu đề (học sinh – lớp | khoảng ngày) + dòng Chuyên cần + bảng các buổi trong khoảng đó (chỉ xem)
//   + các nhận xét giai đoạn có ngày nằm trong khoảng đó.
// Mặc định là trọn tháng đang xem. Ảnh được vẽ ở một khung ẩn ngoài màn hình rồi chụp bằng html-to-image.
import { useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import { Download } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDate, normalizeText } from '../../utils/format'
import { formatDayDate, monthRange } from '../../utils/dates'
import { studentJournalRange, getPeriodCommentsInRange, periodLabel } from '../../utils/comments'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import MonthAttendance from './ChuyenCanThang'
import { homeworkDoneStyle, homeworkScoreStyle } from './NhatKyHocTap'

// Ảnh nhận xét (chỉ xem, không có ô nhập / nút bấm)
function CommentSheet({ profile, classItem, fromDate, toDate, rows, periods }) {
  return (
    <div className="w-[900px] bg-white">
      <div className="bg-brand-600 px-4 py-3 text-center text-white">
        <span className="text-lg font-semibold uppercase">{profile.fullName} – {classItem.name}</span>
        <span className="ml-3 text-xs tracking-wide opacity-80">| {formatDate(fromDate)} – {formatDate(toDate)}</span>
      </div>
      {rows.length > 0 && <MonthAttendance rows={rows} />}
      {rows.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-slate-500">Không có buổi học nào trong khoảng ngày này.</p>
      ) : (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-brand-700 text-xs text-white uppercase">
              <th className="w-20 border border-brand-600 px-2 py-2">STT</th>
              <th className="w-16 border border-brand-600 px-2 py-2">Ngày</th>
              <th className="border border-brand-600 px-2 py-2">Nội dung</th>
              <th className="w-24 border border-brand-600 px-2 py-2">BTVN</th>
              <th className="w-16 border border-brand-600 px-2 py-2">Điểm</th>
              <th className="w-24 border border-brand-600 px-2 py-2">Ý thức</th>
              <th className="w-[30%] border border-brand-600 px-2 py-2">Nhận xét</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.session.id} className="align-top">
                <td className="border border-slate-200 px-2 py-2 text-center text-xs">
                  <p className="text-sm font-medium">{r.number ? `Buổi ${r.number}` : r.session.type === 'makeup' ? 'Buổi thêm' : '–'}</p>
                  <p className="text-slate-500">{r.session.start} - {r.session.end}</p>
                  {r.feeText && <p className="text-slate-500">{r.feeText}</p>}
                </td>
                <td className="border border-slate-200 px-2 py-2 text-center text-xs">
                  <p className="font-medium">{formatDayDate(r.session.date).split(',')[0]}</p>
                  <p className="text-slate-500">{r.session.date.slice(8, 10)}/{r.session.date.slice(5, 7)}</p>
                  {r.attendanceLabel && r.attendance !== 'present' && <p className="mt-1 text-red-600">{r.attendanceLabel}</p>}
                </td>
                <td className="border border-slate-200 px-2 py-2 text-xs whitespace-pre-line">
                  {r.content || <span className="text-slate-400">{r.started ? 'Chưa ghi nội dung.' : 'Sắp tới'}</span>}
                  {r.assignments.length > 0 && (
                    <div className="mt-1.5">
                      <p className="font-semibold">BTVN:</p>
                      {r.assignments.map((a) => <p key={a.id}>{a.title}</p>)}
                    </div>
                  )}
                </td>
                <td className="border border-slate-200 px-2 py-2 text-center align-middle">
                  <span className={`inline-block rounded-md px-2 py-1 text-xs font-semibold ${homeworkDoneStyle(r.homework)}`}>{r.homework.doneLabel}</span>
                </td>
                <td className="border border-slate-200 px-2 py-2 text-center align-middle">
                  <span className={`inline-block rounded-md px-2 py-1 text-xs font-semibold ${homeworkScoreStyle(r.homework.score)}`}>{r.homework.scoreLabel}</span>
                </td>
                <td className="border border-slate-200 px-2 py-2 text-center text-xs">{r.absent ? 'Vắng' : r.attitudeLabel || '-'}</td>
                <td className="border border-slate-200 px-2 py-2 text-xs whitespace-pre-line">
                  {r.comment?.content || <span className="text-slate-400">-</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {periods.length > 0 && (
        <div className="border-t border-slate-200 px-4 py-3">
          <p className="mb-2 text-xs font-semibold tracking-wide text-brand-700 uppercase">Nhận xét giai đoạn</p>
          {periods.map((c) => (
            <div key={c.id} className="mb-2">
              <p className="text-sm font-semibold">{periodLabel(c)}</p>
              <p className="text-sm whitespace-pre-line">{c.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function DownloadCommentsModal({ classItem, member, profile, month, onClose }) {
  const { db } = useData()
  const { showToast } = useToast()
  const sheetRef = useRef(null)
  const monthDays = monthRange(`${month}-01`)
  const [form, setForm] = useState({ fromDate: monthDays.from, toDate: monthDays.to }) // mặc định: trọn tháng đang xem
  const [errors, setErrors] = useState({})
  const [sheet, setSheet] = useState(null) // dữ liệu đang vẽ để chụp ảnh (null = chưa tải)
  const [loading, setLoading] = useState(false)

  function set(name, value) {
    setForm({ ...form, [name]: value })
    setErrors({ ...errors, [name]: '' })
  }

  async function handleDownload() {
    const newErrors = {}
    if (!form.fromDate) newErrors.fromDate = 'Vui lòng chọn từ ngày.'
    if (!form.toDate) newErrors.toDate = 'Vui lòng chọn đến ngày.'
    else if (form.fromDate && form.toDate < form.fromDate) newErrors.toDate = 'Đến ngày phải sau hoặc bằng từ ngày.'
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setLoading(true)
    // 1. Vẽ ảnh ở khung ẩn
    setSheet({
      fromDate: form.fromDate,
      toDate: form.toDate,
      rows: studentJournalRange(db, classItem, member, form.fromDate, form.toDate),
      periods: getPeriodCommentsInRange(db, classItem.id, profile.id, form.fromDate, form.toDate),
    })
    await new Promise((resolve) => setTimeout(resolve, 100)) // chờ khung ẩn vẽ xong
    // 2. Chụp thành PNG và tải về
    try {
      const node = sheetRef.current
      const dataUrl = await toPng(node, { backgroundColor: '#ffffff', pixelRatio: 2, width: node.scrollWidth, height: node.scrollHeight })
      const link = document.createElement('a')
      const name = normalizeText(profile.fullName).replace(/\s+/g, '-')
      link.href = dataUrl
      link.download = `Nhan-xet-${name}-${form.fromDate}-den-${form.toDate}.png`
      link.click()
      showToast('Đã tải nhận xét')
      onClose()
    } catch {
      showToast('Không xuất được ảnh. Vui lòng thử lại.', 'error')
    }
    setLoading(false)
  }

  return (
    <Modal
      open
      size="sm"
      title="Tải nhận xét"
      onClose={onClose}
      footer={
        <Button onClick={handleDownload} loading={loading}>
          <Download size={16} /> Tải
        </Button>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Từ ngày" htmlFor="dl-from" required error={errors.fromDate}>
          <TextInput id="dl-from" type="date" value={form.fromDate} onChange={(e) => set('fromDate', e.target.value)} error={errors.fromDate} />
        </FormField>
        <FormField label="Đến ngày" htmlFor="dl-to" required error={errors.toDate}>
          <TextInput id="dl-to" type="date" value={form.toDate} onChange={(e) => set('toDate', e.target.value)} error={errors.toDate} />
        </FormField>
      </div>

      {/* Khung ẩn ngoài màn hình để chụp ảnh */}
      {sheet && (
        <div style={{ position: 'fixed', left: -10000, top: 0 }} aria-hidden="true">
          <div ref={sheetRef}>
            <CommentSheet profile={profile} classItem={classItem} {...sheet} />
          </div>
        </div>
      )}
    </Modal>
  )
}
