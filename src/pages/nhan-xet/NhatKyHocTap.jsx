// Nhật ký học tập (tab đầu của trang Nhận xét – /day-hoc/nhan-xet, 01/10/2026)
// Bảng theo từng buổi của 1 học sinh trong 1 lớp, 1 tháng:
//   STT (buổi, giờ, học phí/buổi) | Ngày | Nội dung (đã dạy + BTVN) | BTVN (Đã làm / Chưa làm) | Điểm | Ý thức | Nhận xét (bỏ cột Ghi chú – 22/10/2026)
// - Cột trái: danh sách học sinh theo lớp, tìm theo tên, lọc theo lớp.
// - Hàng trên: chọn tháng, Tải nhận xét (20/11/2026: mở hộp chọn TỪ NGÀY – ĐẾN NGÀY rồi tải ảnh PNG – HopTaiNhanXet.jsx).
// - 17/11/2026: nút "+ Thêm nhận xét" (tháng chưa có nhận xét) / "Sửa nhận xét" -> mở ô nhập trong bảng (Ý thức = 4 nút bấm 1 lần,
//   Nhận xét = ô chữ); ô đã đổi tô nền vàng; khung "Lưu" dính dưới màn hình. Không có xóa nhận xét.
// - (Cũ) 22/10/2026 (thay hộp bút chì): nút "Sửa nhật ký" -> CHẾ ĐỘ SỬA ngay trong bảng: các buổi đã tới ngày học (lớp đang dạy) có ô
//   Ý thức / Nhận xét; bấm "Lưu" mới ghi (không có thay đổi thì chỉ thoát chế độ sửa) – giống tab Nhận xét của buổi học.
//   Còn thay đổi chưa lưu thì không chuyển học sinh / tháng được. Buổi học sinh VẮNG: vẫn nhận xét, không đánh giá ý thức (22/11/2026).
// - Dưới bảng (20/11/2026 – thay ô Tổng kết tháng): khung "Nhận xét giai đoạn" (NhanXetGiaiDoan.jsx) – các giai đoạn
//   từ ngày – đến ngày của học sinh đó ở lớp đó, thêm / sửa riêng ngay trong khung; có trong ảnh "Tải nhận xét".
//   Học sinh / phụ huynh xem ở tab Tổng quan của trang Học tập của tôi / Học tập của con.
import { useState } from 'react'
import { ChevronLeft, ChevronRight, ChevronDown, Search, Pencil, Download, NotebookPen, PanelLeftClose, PanelLeftOpen, Sparkles } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { normalizeText } from '../../utils/format'
import { formatDayDate } from '../../utils/dates'
import { currentMonth, shiftMonth, monthLabel } from '../../utils/fee'
import MonthAttendance from './ChuyenCanThang'
import ShortContent from './NoiDungRutGon'
import { studentJournal } from '../../utils/comments'
import PeriodComments from './NhanXetGiaiDoan'
import DownloadCommentsModal from './HopTaiNhanXet'
import { ATTITUDES, COMMENT_MAX, saveSessionLog } from '../../utils/sessions'
import Button from '../../components/common/Button'
import Select from '../../components/common/Select'
import TextArea from '../../components/common/TextArea'
import TextInput from '../../components/common/TextInput'
import EmptyState from '../../components/common/EmptyState'
import Alert from '../../components/common/Alert'

// 'Nguyễn Gia Bảo' -> 'GB' (2 chữ cái đầu của 2 từ cuối)
function initials(name) {
  const words = name.trim().split(/\s+/)
  return words.slice(-2).map((w) => w[0]).join('').toUpperCase()
}

// Màu ô BTVN (Đã làm / Chưa làm) và ô Điểm (dùng cả ở bảng chỉ xem của học sinh / phụ huynh – hoc-tap/NhatKyXem.jsx)
export function homeworkDoneStyle(hw) {
  if (hw.total === 0) return 'bg-slate-100 text-slate-500'
  if (hw.done === hw.total) return 'bg-green-100 text-green-800'
  if (hw.done > 0) return 'bg-chalk-100 text-amber-800'
  return hw.overdue ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600' // chưa làm: quá hạn tô đỏ
}
export function homeworkScoreStyle(score) {
  if (score === null) return 'bg-slate-100 text-slate-500'
  if (score >= 8) return 'bg-green-100 text-green-800'
  if (score >= 5) return 'bg-chalk-100 text-amber-800'
  return 'bg-red-100 text-red-700'
}

// AI gợi ý câu nhận xét cho 1 buổi dựa trên: chuyên cần, nội dung dạy, BTVN, điểm, nút ý thức đang chọn và từ khóa gõ nháp
function buildSessionAiComment(r, currentVal, studentName) {
  const shortName = studentName.trim().split(/\s+/).pop()
  const keyword = (currentVal.content || '').trim().replace(/\.$/, '')
  const attLabel = (ATTITUDES[currentVal.attitude] || '').toLowerCase()
  const parts = []

  // 1. Trường hợp học sinh vắng mặt
  if (r.absent) {
    parts.push(`Buổi này ${shortName} vắng học.`)
    if (r.content) {
      parts.push(`Em cần xem lại nội dung "${r.content.replace(/\.$/, '')}" và hoàn thành bài tập bù trước buổi tới.`)
    } else {
      parts.push('Em chú ý chép bài và ôn lại kiến thức buổi học trước khi đến lớp buổi sau.')
    }
    if (keyword) {
      const formattedKw = keyword.charAt(0).toUpperCase() + keyword.slice(1)
      parts.push(`${formattedKw}.`)
    }
    return parts.join(' ').slice(0, COMMENT_MAX)
  }

  // 2. Câu nhận xét theo mức Ý thức gia sư vừa bấm chọn
  if (attLabel.includes('tốt')) {
    parts.push('Tập trung nghe giảng tốt, tiếp thu bài nhanh và chủ động tương tác trong giờ học.')
  } else if (attLabel.includes('khá')) {
    parts.push('Có ý thức học tập ổn định, nắm được các ý chính của bài học.')
  } else if (attLabel.includes('trung bình')) {
    parts.push('Tiếp thu bài ở mức cơ bản, cần tập trung hơn ở phần luyện tập vận dụng.')
  } else if (attLabel.includes('cố gắng') || attLabel.includes('yếu') || attLabel.includes('kém')) {
    parts.push('Còn mất tập trung trong giờ học, cần cố gắng rèn luyện thêm để theo kịp tiến độ.')
  } else if (r.content) {
    parts.push(`Tham gia tích cực buổi học về nội dung "${r.content.replace(/\.$/, '')}".`)
  } else {
    parts.push('Thái độ học tập nghiêm túc, hoàn thành các yêu cầu luyện tập trên lớp.')
  }

  // 3. Nếu gia sư có gõ sẵn vài từ khóa nháp -> ghép thành câu tự nhiên
  if (keyword) {
    const formattedKw = keyword.charAt(0).toUpperCase() + keyword.slice(1)
    parts.push(`${formattedKw}.`)
  }

  // 4. Kết hợp dữ liệu BTVN & Điểm số của buổi đó
  if (r.homework?.total > 0) {
    if (r.homework.done === r.homework.total) {
      if (r.homework.score !== null && r.homework.score >= 8) {
        parts.push(`Hoàn thành đầy đủ BTVN với kết quả tốt (${r.homework.score} điểm).`)
      } else if (r.homework.score !== null) {
        parts.push(`Hoàn thành đầy đủ BTVN (đạt ${r.homework.score} điểm), cần rà soát kỹ lỗi sai.`)
      } else {
        parts.push('Bài tập về nhà hoàn thành đầy đủ.')
      }
    } else if (r.homework.done > 0) {
      parts.push(`Mới hoàn thành ${r.homework.done}/${r.homework.total} BTVN, cần làm nốt phần còn lại.`)
    } else if (r.homework.overdue) {
      parts.push('Chưa hoàn thành BTVN đúng hạn, cần nghiêm túc khắc phục.')
    }
  }

  return parts.join(' ').slice(0, COMMENT_MAX)
}

export default function LearningJournal() {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  // Các lớp của gia sư (đang dạy trước) và học sinh từng ở trong lớp
  const classes = db.classes
    .filter((c) => c.tutorId === currentUser.id)
    .sort((a, b) => (a.status === b.status ? a.name.localeCompare(b.name) : a.status === 'active' ? -1 : 1))
  const groups = classes.map((classItem) => ({
    classItem,
    members: db.classMembers
      .filter((m) => m.classId === classItem.id)
      .map((member) => ({ member, profile: db.studentProfiles.find((p) => p.id === member.studentId) }))
      .filter((x) => x.profile)
      .sort((a, b) => a.profile.fullName.localeCompare(b.profile.fullName)),
  }))

  // Mặc định chọn học sinh đầu tiên của lớp đầu tiên có học sinh
  const firstGroup = groups.find((g) => g.members.length > 0)
  const [selected, setSelected] = useState(
    firstGroup ? { classId: firstGroup.classItem.id, studentId: firstGroup.members[0].profile.id } : null
  )
  const [month, setMonth] = useState(currentMonth())
  const [keyword, setKeyword] = useState('')
  const [classFilter, setClassFilter] = useState('')
  const [closedGroups, setClosedGroups] = useState([]) // các lớp đang thu gọn
  const [showList, setShowList] = useState(true) // hiện cột danh sách học sinh (ẩn đi để bảng nhận xét rộng hết màn hình)
  // 17/11/2026: bấm "+ Thêm nhận xét" (tháng chưa có nhận xét) / "Sửa nhận xét" mới mở ô nhập trong bảng; bấm "Lưu" để lưu.
  const [editing, setEditing] = useState(false) // đang mở ô nhập
  const [draft, setDraft] = useState({}) // { [sessionId]: { attitude, content } } – CHỈ các buổi đã gõ / chọn mà chưa lưu
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [downloadOpen, setDownloadOpen] = useState(false) // hộp Tải nhận xét (chọn từ ngày – đến ngày – 20/11/2026)

  if (classes.length === 0) {
    return <EmptyState icon={NotebookPen} title="Bạn chưa có lớp nào" description="Tạo lớp và thêm học sinh để nhận xét." />
  }

  // Lọc danh sách học sinh bên trái
  const search = normalizeText(keyword.trim())
  const shownGroups = groups
    .filter((g) => !classFilter || g.classItem.id === classFilter)
    .map((g) => ({ ...g, members: g.members.filter((x) => !search || normalizeText(x.profile.fullName).includes(search)) }))
    .filter((g) => g.members.length > 0 || !search)

  const currentGroup = selected && groups.find((g) => g.classItem.id === selected.classId)
  const current = currentGroup?.members.find((x) => x.profile.id === selected.studentId)
  const listShown = showList || !current // chưa chọn học sinh thì luôn hiện danh sách
  const classItem = currentGroup?.classItem
  const rows = current ? studentJournal(db, classItem, current.member, month) : []
  const canEdit = classItem?.status === 'active'
  // Chỉ buổi đã tới ngày học (học sinh vắng vẫn nhận xét được, chỉ không có ý thức)
  const editableRows = canEdit ? rows.filter((r) => r.started) : []
  const [year, mm] = month.split('-')
  // Ô nhập chỉ hiện khi đã bấm Thêm / Sửa nhận xét (lớp đang dạy)
  const inputMode = canEdit && editing

  // ----- Nhập / sửa nhận xét ngay trong bảng -----
  const savedForm = (r) => ({ attitude: r.comment?.attitude || '', content: r.comment?.content || '' })
  const valueOf = (r) => draft[r.session.id] || savedForm(r) // đang gõ thì lấy bản đang gõ, chưa thì lấy bản đã lưu
  const changedOf = (r) => {
    const d = draft[r.session.id]
    const old = savedForm(r)
    return !!d && (d.attitude !== old.attitude || d.content.trim() !== old.content)
  }
  const dirty = editableRows.some(changedOf)

  function changeField(r, name, value) {
    // Dùng hàm cập nhật để bấm ý thức rồi gõ ngay cũng không mất lựa chọn vừa bấm
    setDraft((old) => ({ ...old, [r.session.id]: { ...(old[r.session.id] || savedForm(r)), [name]: value } }))
    setSaveError('')
  }

  // Bấm "Gợi ý AI" trên từng buổi
  function handleAiSessionSuggest(r) {
    const suggested = buildSessionAiComment(r, valueOf(r), current.profile.fullName)
    changeField(r, 'content', suggested)
  }

  // Bỏ các thay đổi chưa lưu (khi đã lưu xong hoặc chuyển học sinh / tháng)
  function clearDraft() {
    setDraft({})
    setSaveError('')
  }

  // Bấm "Thêm nhận xét" / "Sửa nhận xét" -> mở ô nhập
  function startEdit() {
    clearDraft()
    setEditing(true)
  }

  async function handleSave() {
    // Không có thay đổi -> chỉ đóng ô nhập
    if (!dirty) {
      clearDraft()
      setEditing(false)
      return
    }
    // Không có chức năng xóa nhận xét: nhận xét đã lưu không được để trống
    const cleared = editableRows.filter((r) => r.comment?.content && !valueOf(r).content.trim())
    if (cleared.length > 0) {
      setSaveError(
        `Không xóa được nhận xét đã lưu (${cleared.map((r) => formatDayDate(r.session.date)).join('; ')}). Hãy sửa nội dung thay vì để trống.`
      )
      return
    }
    setSaveError('')
    setSaving(true)
    await wait(300)
    let next = db
    editableRows.filter(changedOf).forEach((r) => {
      const result = saveSessionLog(next, r.session, current.profile.id, valueOf(r))
      if (!result.error) next = result.db
    })
    setDb(next)
    setSaving(false)
    clearDraft()
    setEditing(false)
  }

  // Còn thay đổi chưa lưu thì không cho chuyển học sinh / tháng
  function canLeave() {
    if (dirty) {
      showToast('Bấm “Lưu” trước khi chuyển học sinh hoặc tháng.', 'error')
      return false
    }
    clearDraft()
    setEditing(false)
    return true
  }

  function choose(classId, studentId) {
    if (!canLeave()) return
    setSelected({ classId, studentId })
  }
  function changeMonth(step) {
    if (!canLeave()) return
    setMonth(shiftMonth(month, step))
  }
  function toggleGroup(classId) {
    setClosedGroups(closedGroups.includes(classId) ? closedGroups.filter((x) => x !== classId) : [...closedGroups, classId])
  }

  return (
    <div className={`grid gap-4 ${listShown ? 'xl:grid-cols-[15rem_1fr]' : ''}`}>
      {/* ----- Cột trái: học sinh theo lớp (ẩn được bằng nút ở thanh trên) ----- */}
      {listShown && (
        <aside className="rounded-xl border border-slate-200 bg-white p-3 xl:self-start">
          <p className="mb-2 text-sm font-semibold tracking-wide uppercase">Học sinh</p>
          <div className="relative mb-2">
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
            <TextInput value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Tìm học sinh..." className="pl-9" aria-label="Tìm học sinh" />
          </div>
          <Select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="mb-3" aria-label="Lọc theo lớp">
            <option value="">Tất cả lớp</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
          <div className="max-h-72 space-y-2 overflow-y-auto xl:max-h-[32rem]">
            {shownGroups.map((g) => {
              const open = !closedGroups.includes(g.classItem.id) || !!search
              return (
                <div key={g.classItem.id} className="rounded-lg border border-slate-100">
                  <button
                    type="button"
                    onClick={() => toggleGroup(g.classItem.id)}
                    className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-medium hover:bg-slate-50"
                  >
                    <span className="min-w-0 truncate">
                      {g.classItem.name}
                      {g.classItem.status !== 'active' && <span className="ml-1 text-xs font-normal text-slate-400">(đã kết thúc)</span>}
                    </span>
                    <span className="flex shrink-0 items-center gap-1 text-xs text-slate-500">
                      {g.members.length}
                      <ChevronDown size={14} className={open ? '' : '-rotate-90'} />
                    </span>
                  </button>
                  {open && (
                    <ul className="pb-1">
                      {g.members.length === 0 && <li className="px-3 py-1.5 text-xs text-slate-400">Lớp chưa có học sinh.</li>}
                      {g.members.map(({ profile, member }) => {
                        const active = selected?.classId === g.classItem.id && selected?.studentId === profile.id
                        return (
                          <li key={profile.id}>
                            <button
                              type="button"
                              onClick={() => choose(g.classItem.id, profile.id)}
                              className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm ${
                                active ? 'border-l-4 border-brand-600 bg-brand-50 font-medium' : 'border-l-4 border-transparent hover:bg-slate-50'
                              }`}
                            >
                              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-100 text-[11px] font-semibold text-slate-600">
                                {initials(profile.fullName)}
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate">{profile.fullName}</span>
                                <span className="block text-xs text-slate-500">
                                  {member.status === 'active' ? 'Đang học' : 'Đã rời lớp'}
                                </span>
                              </span>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              )
            })}
            {shownGroups.length === 0 && <p className="py-3 text-center text-sm text-slate-500">Không tìm thấy học sinh.</p>}
          </div>
        </aside>
      )}

      {/* ----- Bên phải: bảng nhật ký ----- */}
      <section className="min-w-0 space-y-3">
        {!current ? (
          <EmptyState icon={NotebookPen} title="Chọn học sinh để xem nhận xét" />
        ) : (
          <>
            {/* Thanh trên: nút ẩn / hiện danh sách học sinh, tháng, tải nhận xét, sửa
                (14/11/2026: bỏ dải chọn học sinh cùng lớp + nút học sinh trước / sau – chọn ở danh sách bên trái) */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2">
              <button
                type="button"
                onClick={() => setShowList(!showList)}
                className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
                title={showList ? 'Ẩn danh sách học sinh' : 'Hiện danh sách học sinh'}
              >
                {showList ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
                {showList ? 'Ẩn danh sách' : 'Danh sách học sinh'}
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center rounded-lg border border-slate-200">
                  <button type="button" onClick={() => changeMonth(-1)} className="p-1.5 hover:bg-slate-50" aria-label="Tháng trước">
                    <ChevronLeft size={16} />
                  </button>
                  <span className="px-2 text-sm font-medium">{monthLabel(month)}</span>
                  <button type="button" onClick={() => changeMonth(1)} className="p-1.5 hover:bg-slate-50" aria-label="Tháng sau">
                    <ChevronRight size={16} />
                  </button>
                </div>
                {!editing && (
                  <>
                    <Button variant="secondary" className="px-3 py-1.5" onClick={() => setDownloadOpen(true)}>
                      <Download size={16} /> Tải nhận xét
                    </Button>
                    {canEdit && rows.length > 0 && (
                      // UC 13.2 / 13.3: 20/11/2026 – nút LUÔN ghi "Viết nhận xét" (trước: "Thêm nhận xét" / "Sửa nhận xét"); không có xóa
                      <Button className="px-3 py-1.5" onClick={startEdit}>
                        <Pencil size={16} /> Viết nhận xét
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Bảng nhận xét của tháng đang xem (Tải nhận xét: hộp chọn khoảng ngày – HopTaiNhanXet.jsx) */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <div className="min-w-[760px] bg-white">
                <div className="bg-brand-600 px-4 py-3 text-center text-white">
                  <span className="text-lg font-semibold uppercase">
                    {current.profile.fullName} – {classItem.name}
                  </span>
                  <span className="ml-3 text-xs tracking-wide uppercase opacity-80">| Tháng {mm}/{year}</span>
                </div>
                {/* Chuyên cần trong tháng (14/11/2026): số buổi đã học / cả tháng, có mặt, vắng, tỷ lệ có mặt */}
                {rows.length > 0 && <MonthAttendance rows={rows} />}
                {rows.length === 0 ? (
                  <p className="px-4 py-10 text-center text-sm text-slate-500">Tháng này học sinh không có buổi học nào.</p>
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
                            <p className="font-medium text-sm">{r.number ? `Buổi ${r.number}` : r.session.type === 'makeup' ? 'Buổi thêm' : '–'}</p>
                            <p className="text-slate-500">{r.session.start} - {r.session.end}</p>
                            {r.feeText && <p className="text-slate-500">{r.feeText}</p>}
                          </td>
                          <td className="border border-slate-200 px-2 py-2 text-center text-xs">
                            <p className="font-medium">{formatDayDate(r.session.date).split(',')[0]}</p>
                            <p className="text-slate-500">{r.session.date.slice(8, 10)}/{r.session.date.slice(5, 7)}</p>
                            {r.attendanceLabel && r.attendance !== 'present' && <p className="mt-1 text-red-600">{r.attendanceLabel}</p>}
                          </td>
                          <td className="border border-slate-200 px-2 py-2 text-xs">
                            {r.content ? (
                              <ShortContent text={r.content} />
                            ) : (
                              <p className="text-slate-400">{r.started ? 'Chưa ghi nội dung.' : 'Sắp tới'}</p>
                            )}
                            {r.assignments.length > 0 && (
                              <div className="mt-1.5">
                                <p className="font-semibold">BTVN:</p>
                                {r.assignments.map((a) => (
                                  <p key={a.id}>{a.title}</p>
                                ))}
                              </div>
                            )}
                          </td>
                          <td className="border border-slate-200 px-2 py-2 text-center align-middle">
                            <span className={`inline-block rounded-md px-2 py-1 text-xs font-semibold ${homeworkDoneStyle(r.homework)}`}>
                              {r.homework.doneLabel}
                            </span>
                          </td>
                          <td className="border border-slate-200 px-2 py-2 text-center align-middle">
                            <span className={`inline-block rounded-md px-2 py-1 text-xs font-semibold ${homeworkScoreStyle(r.homework.score)}`}>
                              {r.homework.scoreLabel}
                            </span>
                          </td>
                          {inputMode && r.started ? (
                            <>
                              {/* Ô nhập ngay trong bảng; Ý thức: 4 nút bấm 1 lần (bấm lại nút đang chọn để bỏ chọn). Vắng: không có ý thức */}
                              <td className={`border border-slate-200 px-1 py-1 align-top ${changedOf(r) ? 'bg-chalk-100' : ''}`}>
                                {r.absent ? (
                                  <p className="px-1 py-1 text-center text-xs text-slate-400">Vắng</p>
                                ) : (
                                  <div className="grid gap-1" role="group" aria-label={`Ý thức buổi ${formatDayDate(r.session.date)}`}>
                                    {Object.entries(ATTITUDES).map(([value, label]) => {
                                      const active = valueOf(r).attitude === value
                                      return (
                                        <button
                                          key={value}
                                          type="button"
                                          onClick={() => changeField(r, 'attitude', active ? '' : value)}
                                          className={`rounded-md border px-1.5 py-0.5 text-xs ${
                                            active ? 'border-brand-600 bg-brand-600 font-semibold text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                          }`}
                                          aria-pressed={active}
                                        >
                                          {label}
                                        </button>
                                      )
                                    })}
                                  </div>
                                )}
                              </td>
                              <td className={`border border-slate-200 px-1 py-1 align-top ${changedOf(r) ? 'bg-chalk-100' : ''}`}>
                                <TextArea
                                  rows={3}
                                  maxLength={COMMENT_MAX}
                                  value={valueOf(r).content}
                                  placeholder="Nhập nhận xét hoặc từ khóa..."
                                  onChange={(e) => changeField(r, 'content', e.target.value)}
                                  aria-label={`Nhận xét buổi ${formatDayDate(r.session.date)}`}
                                  className="px-2 py-1 text-xs"
                                />
                                <div className="mt-1 flex justify-end">
                                  <button
                                    type="button"
                                    onClick={() => handleAiSessionSuggest(r)}
                                    className="inline-flex items-center gap-1 rounded border border-brand-200 bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700 hover:bg-brand-100"
                                    title="Tạo nhận xét mẫu từ ý thức, BTVN và bài dạy buổi này"
                                  >
                                    <Sparkles size={11} /> Gợi ý AI
                                  </button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="border border-slate-200 px-2 py-2 text-center text-xs">
                                {r.absent ? <span className="text-slate-400">Vắng</span> : r.attitudeLabel || '-'}
                              </td>
                              <td className="border border-slate-200 px-2 py-2 text-xs whitespace-pre-line">
                                {r.comment?.content || <span className="text-slate-400">-</span>}
                              </td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {/* ----- Nhận xét giai đoạn (20/11/2026 – thay Tổng kết tháng) ----- */}
                <PeriodComments key={`${classItem.id}-${current.profile.id}`} classItem={classItem} member={current.member} month={month} />
              </div>
            </div>
            {/* Đang mở ô nhập: nút "Lưu" (dính dưới màn hình; không có thay đổi thì bấm là đóng ô nhập) */}
            {editing && (
              <>
                {saveError && <Alert type="error">{saveError}</Alert>}
                <div className="sticky bottom-2 z-10 flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-end">
                  <p className={`text-sm sm:mr-auto ${dirty ? 'text-amber-800' : 'text-slate-500'}`}>
                    {dirty ? 'Có thay đổi chưa lưu (ô nền vàng). Bấm “Lưu” trước khi rời trang.' : 'Bấm ý thức, gõ nhận xét (hoặc bấm Gợi ý AI) rồi bấm “Lưu”.'}
                  </p>
                  <Button onClick={handleSave} loading={saving}>Lưu</Button>
                </div>
              </>
            )}
            <p className="text-xs text-slate-500">
              BTVN: Đã làm / Chưa làm các bài tập gắn buổi (chưa làm mà quá hạn tô đỏ); Điểm: điểm trung bình các bài đã chấm (thang 10). Chỉ sửa được buổi đã tới ngày học của lớp đang dạy;
              nội dung đã dạy và bài tập sửa ở chi tiết buổi học.
            </p>
          </>
        )}
      </section>

      {downloadOpen && current && (
        <DownloadCommentsModal
          classItem={classItem}
          member={current.member}
          profile={current.profile}
          month={month}
          onClose={() => setDownloadOpen(false)}
        />
      )}
    </div>
  )
}