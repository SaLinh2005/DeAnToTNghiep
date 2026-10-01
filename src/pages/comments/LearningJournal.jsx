// Nhật ký học tập (tab đầu của trang Nhận xét – /day-hoc/nhan-xet, 01/10/2026)
// Bảng theo từng buổi của 1 học sinh trong 1 lớp, 1 tháng:
//   STT (buổi, giờ, học phí/buổi) | Ngày | Nội dung (đã dạy + BTVN) | BTVN % | Ý thức | Nhận xét | Ghi chú | Sửa
// - Cột trái: danh sách học sinh theo lớp, tìm theo tên, lọc theo lớp.
// - Hàng trên: các học sinh cùng lớp (bấm để chuyển nhanh), chọn tháng, Xuất ảnh (PNG), Xuất Excel (CSV).
// - Bút chì: sửa Ý thức, Nhận xét, Ghi chú của học sinh trong buổi đó (chỉ khi đã tới ngày học, lớp đang dạy).
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { toPng } from 'html-to-image'
import { ChevronLeft, ChevronRight, ChevronDown, Search, Pencil, Image, FileSpreadsheet, NotebookPen } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { normalizeText } from '../../utils/format'
import { formatDayDate } from '../../utils/dates'
import { currentMonth, shiftMonth, monthLabel } from '../../utils/fee'
import { studentJournal, journalCsv } from '../../utils/comments'
import { ATTITUDES, COMMENT_MAX, LOG_NOTE_MAX, saveSessionLog } from '../../utils/sessions'
import { downloadText } from '../../utils/download'
import Button from '../../components/common/Button'
import Modal from '../../components/common/Modal'
import FormField from '../../components/common/FormField'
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

// Màu ô BTVN theo %
function homeworkStyle(percent) {
  if (percent === null) return 'bg-slate-100 text-slate-500'
  if (percent >= 80) return 'bg-green-100 text-green-800'
  if (percent >= 50) return 'bg-chalk-100 text-amber-800'
  return 'bg-red-100 text-red-700'
}

// Hộp thoại sửa 1 dòng nhật ký: Ý thức, Nhận xét, Ghi chú
function JournalEditModal({ row, profile, onClose }) {
  const { db, setDb } = useData()
  const { showToast } = useToast()
  const [form, setForm] = useState({
    attitude: row.comment?.attitude || '',
    content: row.comment?.content || '',
    note: row.comment?.note || '',
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  async function handleSave(e) {
    e.preventDefault()
    const result = saveSessionLog(db, row.session, profile.id, form)
    if (result.error) {
      setError(result.error)
      return
    }
    setSaving(true)
    await wait(300)
    setDb(result.db)
    setSaving(false)
    showToast('Đã lưu nhật ký buổi học')
    onClose()
  }

  return (
    <Modal
      open
      title={`${profile.fullName} – ${row.number ? `Buổi ${row.number} · ` : ''}${formatDayDate(row.session.date)}`}
      onClose={() => !saving && onClose()}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Hủy</Button>
          <Button type="submit" form="journal-form" loading={saving}>Lưu</Button>
        </>
      }
    >
      <form id="journal-form" onSubmit={handleSave} noValidate className="space-y-4">
        <FormField label="Ý thức" htmlFor="attitude">
          <Select id="attitude" name="attitude" value={form.attitude} onChange={handleChange}>
            <option value="">-- Chưa đánh giá --</option>
            {Object.entries(ATTITUDES).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </Select>
        </FormField>
        <FormField label="Nhận xét" htmlFor="content" hint="Nhận xét đã lưu chỉ sửa được, không xóa được.">
          <TextArea id="content" name="content" rows={4} maxLength={COMMENT_MAX} value={form.content} onChange={handleChange} />
        </FormField>
        <FormField label="Ghi chú" htmlFor="note">
          <TextArea id="note" name="note" rows={2} maxLength={LOG_NOTE_MAX} value={form.note} onChange={handleChange} />
        </FormField>
        {error && <Alert type="error">{error}</Alert>}
        <p className="text-xs text-slate-500">
          Nội dung đã dạy và bài tập sửa ở{' '}
          <Link to={`/day-hoc/buoi/${row.session.id}`} className="font-medium text-brand-600 hover:underline">
            chi tiết buổi học
          </Link>
          .
        </p>
      </form>
    </Modal>
  )
}

export default function LearningJournal() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()
  const tableRef = useRef(null)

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
  const [editingRow, setEditingRow] = useState(null)
  const [exporting, setExporting] = useState(false)

  if (classes.length === 0) {
    return <EmptyState icon={NotebookPen} title="Bạn chưa có lớp nào" description="Tạo lớp và thêm học sinh để ghi nhật ký học tập." />
  }

  // Lọc danh sách học sinh bên trái
  const search = normalizeText(keyword.trim())
  const shownGroups = groups
    .filter((g) => !classFilter || g.classItem.id === classFilter)
    .map((g) => ({ ...g, members: g.members.filter((x) => !search || normalizeText(x.profile.fullName).includes(search)) }))
    .filter((g) => g.members.length > 0 || !search)

  const currentGroup = selected && groups.find((g) => g.classItem.id === selected.classId)
  const current = currentGroup?.members.find((x) => x.profile.id === selected.studentId)
  const classItem = currentGroup?.classItem
  const rows = current ? studentJournal(db, classItem, current.member, month) : []
  const canEdit = classItem?.status === 'active'
  const [year, mm] = month.split('-')

  function choose(classId, studentId) {
    setSelected({ classId, studentId })
  }
  function toggleGroup(classId) {
    setClosedGroups(closedGroups.includes(classId) ? closedGroups.filter((x) => x !== classId) : [...closedGroups, classId])
  }
  // Chuyển sang học sinh trước / sau trong cùng lớp
  function moveStudent(step) {
    const list = currentGroup.members
    const index = list.findIndex((x) => x.profile.id === selected.studentId)
    const next = list[(index + step + list.length) % list.length]
    choose(currentGroup.classItem.id, next.profile.id)
  }

  const fileName = current ? `Nhat-ky-${normalizeText(current.profile.fullName).replace(/\s+/g, '-')}-${mm}-${year}` : ''

  // Xuất ảnh: chụp khung bảng (bỏ cột Sửa) thành PNG
  async function exportImage() {
    setExporting(true)
    try {
      const node = tableRef.current
      const dataUrl = await toPng(node, {
        backgroundColor: '#ffffff',
        pixelRatio: 2,
        width: node.scrollWidth,
        height: node.scrollHeight,
        filter: (el) => !(el.dataset && el.dataset.noexport),
      })
      const link = document.createElement('a')
      link.href = dataUrl
      link.download = `${fileName}.png`
      link.click()
      showToast('Đã xuất ảnh nhật ký')
    } catch {
      showToast('Không xuất được ảnh. Vui lòng thử lại.', 'error')
    }
    setExporting(false)
  }

  // Xuất Excel: tệp CSV (Excel mở được, giữ tiếng Việt)
  function exportExcel() {
    downloadText(`${fileName}.csv`, journalCsv({ profile: current.profile, classItem, month, rows }))
    showToast('Đã xuất file Excel')
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
      {/* ----- Cột trái: học sinh theo lớp ----- */}
      <aside className="rounded-xl border border-slate-200 bg-white p-3 lg:self-start">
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
        <div className="max-h-72 space-y-2 overflow-y-auto lg:max-h-[32rem]">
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
                                {member.status === 'active' ? g.classItem.subject || 'Đang học' : 'Đã rời lớp'}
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

      {/* ----- Bên phải: bảng nhật ký ----- */}
      <section className="min-w-0 space-y-3">
        {!current ? (
          <EmptyState icon={NotebookPen} title="Chọn học sinh để xem nhật ký học tập" />
        ) : (
          <>
            {/* Thanh trên: học sinh cùng lớp, tháng, xuất file */}
            <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-2 xl:flex-row xl:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-1">
                <button type="button" onClick={() => moveStudent(-1)} className="rounded-lg p-1.5 hover:bg-slate-100" aria-label="Học sinh trước">
                  <ChevronLeft size={16} />
                </button>
                <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
                  {currentGroup.members.map(({ profile }) => (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => choose(classItem.id, profile.id)}
                      className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-sm ${
                        profile.id === current.profile.id ? 'bg-brand-50 font-medium text-brand-700 ring-1 ring-brand-200' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600">
                        {initials(profile.fullName)}
                      </span>
                      {profile.fullName}
                    </button>
                  ))}
                </div>
                <button type="button" onClick={() => moveStudent(1)} className="rounded-lg p-1.5 hover:bg-slate-100" aria-label="Học sinh sau">
                  <ChevronRight size={16} />
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center rounded-lg border border-slate-200">
                  <button type="button" onClick={() => setMonth(shiftMonth(month, -1))} className="p-1.5 hover:bg-slate-50" aria-label="Tháng trước">
                    <ChevronLeft size={16} />
                  </button>
                  <span className="px-2 text-sm font-medium">Tháng {monthLabel(month)}</span>
                  <button type="button" onClick={() => setMonth(shiftMonth(month, 1))} className="p-1.5 hover:bg-slate-50" aria-label="Tháng sau">
                    <ChevronRight size={16} />
                  </button>
                </div>
                <Button variant="secondary" className="px-3 py-1.5" onClick={exportImage} loading={exporting} disabled={rows.length === 0}>
                  <Image size={16} /> Xuất ảnh
                </Button>
                <Button variant="secondary" className="px-3 py-1.5" onClick={exportExcel} disabled={rows.length === 0}>
                  <FileSpreadsheet size={16} /> Xuất Excel
                </Button>
              </div>
            </div>

            {/* Bảng (khung này được chụp khi Xuất ảnh) */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <div ref={tableRef} className="min-w-[960px] bg-white">
                <div className="bg-brand-600 px-4 py-3 text-center text-white">
                  <span className="text-lg font-semibold uppercase">
                    {current.profile.fullName} – {classItem.name}
                  </span>
                  <span className="ml-3 text-xs tracking-wide uppercase opacity-80">| Tháng {mm}/{year}</span>
                </div>
                {rows.length === 0 ? (
                  <p className="px-4 py-10 text-center text-sm text-slate-500">Tháng này học sinh không có buổi học nào.</p>
                ) : (
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="bg-brand-700 text-xs text-white uppercase">
                        <th className="w-24 border border-brand-600 px-2 py-2">STT</th>
                        <th className="w-20 border border-brand-600 px-2 py-2">Ngày</th>
                        <th className="border border-brand-600 px-2 py-2">Nội dung</th>
                        <th className="w-20 border border-brand-600 px-2 py-2">BTVN</th>
                        <th className="w-24 border border-brand-600 px-2 py-2">Ý thức</th>
                        <th className="w-64 border border-brand-600 px-2 py-2">Nhận xét</th>
                        <th className="w-36 border border-brand-600 px-2 py-2">Ghi chú</th>
                        <th className="w-14 border border-brand-600 px-2 py-2" data-noexport="1">Sửa</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.session.id} className="align-top">
                          <td className="border border-slate-200 px-2 py-2 text-center text-xs">
                            <p className="font-medium text-sm">{r.number ? `Buổi ${r.number}` : r.session.type === 'makeup' ? 'Học bù' : '–'}</p>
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
                              <p className="font-medium whitespace-pre-line uppercase">{r.content}</p>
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
                            <span className={`inline-block rounded-md px-2 py-1 text-xs font-semibold ${homeworkStyle(r.homework.percent)}`}>
                              {r.homework.label}
                            </span>
                          </td>
                          <td className="border border-slate-200 px-2 py-2 text-center text-xs">{r.attitudeLabel || '-'}</td>
                          <td className="border border-slate-200 px-2 py-2 text-xs whitespace-pre-line">
                            {r.comment?.content || <span className="text-slate-400">-</span>}
                          </td>
                          <td className="border border-slate-200 px-2 py-2 text-xs whitespace-pre-line">
                            {r.comment?.note || <span className="text-slate-400">-</span>}
                          </td>
                          <td className="border border-slate-200 px-2 py-2 text-center" data-noexport="1">
                            {canEdit && r.started ? (
                              <button
                                type="button"
                                onClick={() => setEditingRow(r)}
                                className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-50"
                                aria-label={`Sửa nhật ký buổi ${formatDayDate(r.session.date)}`}
                              >
                                <Pencil size={14} />
                              </button>
                            ) : (
                              <span className="text-xs text-slate-300" title={canEdit ? 'Buổi học chưa diễn ra' : 'Lớp đã kết thúc'}>–</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
            <p className="text-xs text-slate-500">
              BTVN: điểm trung bình các bài tập gắn buổi quy ra % (flashcard tính % thẻ đã thuộc, quá hạn chưa nộp = 0%). Chỉ sửa được
              buổi đã tới ngày học của lớp đang dạy.
            </p>
          </>
        )}
      </section>

      {editingRow && <JournalEditModal row={editingRow} profile={current.profile} onClose={() => setEditingRow(null)} />}
    </div>
  )
}
