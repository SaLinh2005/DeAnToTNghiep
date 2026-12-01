// Khung "Nhận xét giai đoạn" (20/11/2026 – thay ô Tổng kết tháng) dưới bảng nhận xét buổi ở trang Nhận xét của gia sư.
// - Liệt kê các giai đoạn CÓ NGÀY NẰM TRONG THÁNG ĐANG XEM (20/11/2026 – trước liệt kê mọi giai đoạn nên xem tháng 11 lại thấy giai đoạn tháng 10),
//   mới nhất trước: "Từ ngày – Đến ngày" + nội dung.
// - "+ Thêm nhận xét giai đoạn" / "Sửa" mở form ngay trong khung: Từ ngày, Đến ngày, Nhận xét -> "Lưu".
//   Từ ngày gợi ý = ngay sau giai đoạn gần nhất (chưa có thì ngày vào lớp), Đến ngày gợi ý = hôm nay.
//   Các giai đoạn không được trùng ngày nhau; Đến ngày không sau hôm nay. KHÔNG có xóa (chỉ sửa, không để trống).
// - Lớp đã kết thúc: chỉ xem. Ảnh "Tải nhận xét" vẽ riêng ở HopTaiNhanXet.jsx (không chụp khung này).
import { useState } from 'react'
import { Pencil, Plus, Sparkles, Loader2 } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { todayISO, formatDate } from '../../utils/format'
import {
  getPeriodCommentsInMonth, periodLabel, nextPeriodStart, validatePeriodComment, savePeriodComment,
  PERIOD_COMMENT_MAX, isEdited, formatStamp,
} from '../../utils/comments'
import Button from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import TextArea from '../../components/common/TextArea'

// Hàm AI tổng hợp dữ liệu học tập của học sinh trong khoảng [fromDate, toDate]
function generateAiPeriodDraft(db, classItem, member, fromDate, toDate) {
  const profile = (db.studentProfiles || []).find((p) => p.id === member.studentId)
  const fullName = profile?.fullName || 'Em'
  const shortName = fullName.trim().split(/\s+/).pop()

  // 1. Lấy các buổi học của lớp trong khoảng ngày đang chọn (không tính buổi tương lai)
  const today = todayISO()
  const sessions = (db.sessions || [])
    .filter((s) => s.classId === classItem.id && s.date >= fromDate && s.date <= toDate && s.date <= today)
    .sort((a, b) => a.date.localeCompare(b.date))

  const sessionIds = new Set(sessions.map((s) => s.id))

  // 2. Thống kê chuyên cần
  const attendances = (db.attendances || db.attendance || []).filter(
    (a) => a.studentId === member.studentId && sessionIds.has(a.sessionId)
  )
  const totalHeld = sessions.length
  const absentCount = attendances.filter((a) => ['absent', 'vang', 'vắng'].includes(String(a.status || '').toLowerCase())).length
  const presentCount = attendances.length > 0 ? Math.max(0, attendances.length - absentCount) : totalHeld

  // 3. Gom nhận xét từng buổi & đánh giá ý thức trong giai đoạn
  const rawComments = (db.sessionComments || db.comments || db.lessonComments || []).filter(
    (c) => c.studentId === member.studentId && (!c.sessionId || sessionIds.has(c.sessionId)) && (!c.classId || c.classId === classItem.id)
  )
  const notes = rawComments
    .map((c) => String(c.content || c.comment || c.note || '').trim())
    .filter((txt) => txt && txt !== '-')

  const attitudes = rawComments
    .map((c) => String(c.attitude || c.behavior || '').toLowerCase())
    .filter(Boolean)
  const goodAttitudeCount = attitudes.filter((a) => a.includes('tốt') || a.includes('tot') || a.includes('good')).length

  // 4. Thống kê điểm số / bài tập nếu có trong giai đoạn
  const submissions = (db.submissions || db.assignmentSubmissions || []).filter(
    (sub) => sub.studentId === member.studentId && sub.score !== undefined && sub.score !== null && sub.score !== ''
  )
  const validScores = submissions.map((s) => Number(s.score)).filter((n) => !Number.isNaN(n))
  const avgScore = validScores.length > 0 ? Math.round((validScores.reduce((a, b) => a + b, 0) / validScores.length) * 10) / 10 : null

  // 5. Ghép thành đoạn nhận xét mạch lạc gửi phụ huynh
  const rangeText = fromDate && toDate ? `từ ngày ${formatDate(fromDate)} đến ${formatDate(toDate)}` : 'trong giai đoạn vừa qua'
  const parts = []

  if (totalHeld > 0) {
    const rate = Math.round((presentCount / totalHeld) * 100)
    if (absentCount === 0) {
      parts.push(`Trong giai đoạn ${rangeText} ở lớp ${classItem.name}, em ${fullName} tham gia đầy đủ ${presentCount}/${totalHeld} buổi học (chuyên cần 100%).`)
    } else {
      parts.push(`Trong giai đoạn ${rangeText} ở lớp ${classItem.name}, em ${fullName} tham gia ${presentCount}/${totalHeld} buổi học (tỷ lệ chuyên cần ${rate}%, vắng ${absentCount} buổi).`)
    }
  } else {
    parts.push(`Trong giai đoạn ${rangeText} ở lớp ${classItem.name}, em ${fullName} duy trì nề nếp học tập ổn định và bám sát tiến độ chung của lớp.`)
  }

  if (notes.length > 0) {
    const sampleNotes = notes.slice(0, 2).map((n) => n.replace(/\.$/, '').toLowerCase()).join('; ')
    parts.push(`Qua theo dõi các buổi học, ${shortName} được ghi nhận ${sampleNotes}.`)
  } else if (goodAttitudeCount > 0) {
    parts.push(`Trên lớp ${shortName} có ý thức học tập tốt, tập trung nghe giảng và chủ động trao đổi bài với gia sư.`)
  } else {
    parts.push(`Trên lớp ${shortName} tiếp thu bài tương đối tốt, có ý thức lắng nghe và thực hành các dạng bài tập theo hướng dẫn.`)
  }

  if (avgScore !== null) {
    parts.push(`Điểm trung bình các bài kiểm tra/bài tập đã chấm đạt ${avgScore}/10.`)
  }

  if (absentCount > 0 || (avgScore !== null && avgScore < 7)) {
    parts.push(`Giai đoạn tới, ${shortName} cần chú ý đi học đều đặn và hoàn thành đầy đủ bài tập về nhà trước mỗi buổi để nắm chắc kiến thức nền tảng hơn.`)
  } else {
    parts.push(`Em cần tiếp tục giữ vững tinh thần chủ động và duy trì thói quen ôn luyện bài tập về nhà để đạt kết quả cao hơn trong giai đoạn tiếp theo.`)
  }

  return parts.join(' ').slice(0, PERIOD_COMMENT_MAX)
}

// Form Thêm / Sửa 1 giai đoạn
function PeriodForm({ initial, onSave, onCancel, errors, saving, db, classItem, member }) {
  const [form, setForm] = useState(initial)
  const [generating, setGenerating] = useState(false)
  const set = (name, value) => setForm({ ...form, [name]: value })

  function handleAiSuggest() {
    setGenerating(true)
    setTimeout(() => {
      const draft = generateAiPeriodDraft(db, classItem, member, form.fromDate, form.toDate)
      setForm((prev) => ({ ...prev, content: draft }))
      setGenerating(false)
    }, 450)
  }

  return (
    <div className="space-y-3 rounded-lg border border-chalk-500/40 bg-chalk-100/50 p-3" data-noexport="true">
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Từ ngày" htmlFor="pc-from" required error={errors.fromDate}>
          <TextInput id="pc-from" type="date" value={form.fromDate} max={todayISO()} onChange={(e) => set('fromDate', e.target.value)} error={errors.fromDate} />
        </FormField>
        <FormField label="Đến ngày" htmlFor="pc-to" required error={errors.toDate}>
          <TextInput id="pc-to" type="date" value={form.toDate} max={todayISO()} onChange={(e) => set('toDate', e.target.value)} error={errors.toDate} />
        </FormField>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between gap-2">
          <label htmlFor="pc-content" className="block text-sm font-medium text-slate-700">
            Nhận xét <span className="text-red-500">*</span>
          </label>
          <button
            type="button"
            onClick={handleAiSuggest}
            disabled={generating || !form.fromDate || !form.toDate}
            className="inline-flex items-center gap-1 rounded-md border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 transition hover:bg-brand-100 disabled:opacity-50"
          >
            {generating ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
            {generating ? 'Đang tổng hợp...' : 'Gợi ý bằng AI'}
          </button>
        </div>
        <TextArea
          id="pc-content"
          rows={4}
          maxLength={PERIOD_COMMENT_MAX}
          value={form.content}
          onChange={(e) => set('content', e.target.value)}
          error={errors.content}
          placeholder="Nhận xét chung cả giai đoạn: tiến bộ, điểm mạnh, cần cải thiện... (hoặc bấm 'Gợi ý bằng AI')"
        />
        {errors.content && <p className="mt-1 text-xs text-red-600">{errors.content}</p>}
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>Hủy</Button>
        <Button onClick={() => onSave(form)} loading={saving}>Lưu</Button>
      </div>
    </div>
  )
}

export default function PeriodComments({ classItem, member, month }) {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const [editingId, setEditingId] = useState(null) // id giai đoạn đang sửa | 'new' | null
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const list = getPeriodCommentsInMonth(db, classItem.id, member.studentId, month) // chỉ giai đoạn thuộc tháng đang xem
  const canEdit = classItem.status === 'active'

  function open(id) {
    setErrors({})
    setEditingId(id)
  }

  function handleSave(form) {
    const id = editingId === 'new' ? null : editingId
    const newErrors = validatePeriodComment(db, classItem.id, member.studentId, form, id)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return
    setSaving(true)
    setDb((old) => savePeriodComment(old, currentUser.id, classItem.id, member.studentId, form, id))
    setSaving(false)
    setEditingId(null)
  }

  const emptyForm = { fromDate: nextPeriodStart(db, classItem.id, member), toDate: todayISO(), content: '' }

  return (
    <div className="border-t border-slate-200 px-4 py-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold tracking-wide text-brand-700 uppercase">Nhận xét giai đoạn</p>
        {canEdit && editingId === null && (
          <button
            type="button"
            onClick={() => open('new')}
            data-noexport="true"
            className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline"
          >
            <Plus size={14} /> Thêm nhận xét giai đoạn
          </button>
        )}
      </div>

      {editingId === 'new' && (
        <div className="mb-3">
          <PeriodForm
            initial={emptyForm}
            errors={errors}
            saving={saving}
            onSave={handleSave}
            onCancel={() => setEditingId(null)}
            db={db}
            classItem={classItem}
            member={member}
          />
        </div>
      )}

      {list.length === 0 && editingId !== 'new' && <p className="text-sm text-slate-400">Tháng này chưa có nhận xét giai đoạn.</p>}

      <ul className="space-y-3">
        {list.map((c) =>
          editingId === c.id ? (
            <li key={c.id}>
              <PeriodForm
                initial={{ fromDate: c.fromDate, toDate: c.toDate, content: c.content }}
                errors={errors}
                saving={saving}
                onSave={handleSave}
                onCancel={() => setEditingId(null)}
                db={db}
                classItem={classItem}
                member={member}
              />
            </li>
          ) : (
            <li key={c.id} className="rounded-lg bg-slate-50 px-3 py-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold">{periodLabel(c)}</p>
                {canEdit && editingId === null && (
                  <button
                    type="button"
                    onClick={() => open(c.id)}
                    data-noexport="true"
                    className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-brand-700"
                  >
                    <Pencil size={14} /> Sửa
                  </button>
                )}
              </div>
              <p className="mt-1 text-sm whitespace-pre-line">{c.content}</p>
              {isEdited(c) && <p className="mt-1 text-xs text-slate-400" data-noexport="true">Đã sửa lúc {formatStamp(c.updatedAt)}</p>}
            </li>
          )
        )}
      </ul>
    </div>
  )
}