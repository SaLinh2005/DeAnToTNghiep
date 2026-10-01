// Dạy học – Nhận xét (/day-hoc/nhan-xet) – UC13, 2 tab:
//   - "Nhật ký học tập" (mặc định, 01/10/2026): bảng theo buổi của từng học sinh – xem LearningJournal.jsx
//   - "Danh sách nhận xét": nhận xét theo buổi và theo giai đoạn của các lớp gia sư dạy
// Lọc theo lớp, học sinh, loại. Mỗi dòng: học sinh, lớp, loại, thời gian, trích nội dung, "Đã sửa lúc..." nếu có.
// Nhận xét theo buổi -> mở chi tiết buổi để sửa; nhận xét giai đoạn -> mở chi tiết nhận xét.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, MessageSquareText } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { listTutorComments, formatStamp, isEdited } from '../../utils/comments'
import PageHeader from '../../components/common/PageHeader'
import { LinkButton } from '../../components/common/Button'
import Select from '../../components/common/Select'
import Badge from '../../components/common/Badge'
import EmptyState from '../../components/common/EmptyState'
import Tabs from '../../components/common/Tabs'
import LearningJournal from './LearningJournal'

const KINDS = {
  session: { label: 'Theo buổi', color: 'blue' },
  period: { label: 'Theo giai đoạn', color: 'green' },
}

// Cắt ngắn nội dung dài
function excerpt(text, max = 140) {
  return text.length > max ? `${text.slice(0, max).trim()}...` : text
}

export default function CommentListPage() {
  const [tab, setTab] = useState('journal')
  return (
    <>
      <PageHeader
        title="Nhận xét"
        description="Nhật ký học tập theo từng buổi, nhận xét theo buổi và nhận xét giai đoạn của học sinh các lớp bạn dạy."
        actions={
          <LinkButton to="/day-hoc/nhan-xet/moi">
            <Plus size={16} /> Thêm nhận xét giai đoạn
          </LinkButton>
        }
      />
      <Tabs
        className="mb-4"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'journal', label: 'Nhật ký học tập' },
          { value: 'list', label: 'Danh sách nhận xét' },
        ]}
      />
      {tab === 'journal' ? <LearningJournal /> : <CommentList />}
    </>
  )
}

// Danh sách nhận xét theo buổi + giai đoạn, lọc lớp / học sinh / loại
function CommentList() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const [classId, setClassId] = useState('')
  const [studentId, setStudentId] = useState('')
  const [kind, setKind] = useState('')

  const classes = db.classes.filter((c) => c.tutorId === currentUser.id)
  const all = listTutorComments(db, currentUser.id)
  // Học sinh có nhận xét (theo lớp đang lọc)
  const studentOptions = [
    ...new Map(all.filter((r) => !classId || r.classItem.id === classId).map((r) => [r.profile.id, r.profile])).values(),
  ].sort((a, b) => a.fullName.localeCompare(b.fullName))

  const rows = all.filter(
    (r) => (!classId || r.classItem.id === classId) && (!studentId || r.profile.id === studentId) && (!kind || r.kind === kind)
  )

  return (
    <>
      <div className="mb-4 grid gap-2 sm:grid-cols-3">
        <Select
          value={classId}
          onChange={(e) => {
            setClassId(e.target.value)
            setStudentId('')
          }}
          aria-label="Lọc theo lớp"
        >
          <option value="">Tất cả lớp</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </Select>
        <Select value={studentId} onChange={(e) => setStudentId(e.target.value)} aria-label="Lọc theo học sinh">
          <option value="">Tất cả học sinh</option>
          {studentOptions.map((p) => (
            <option key={p.id} value={p.id}>{p.fullName}</option>
          ))}
        </Select>
        <Select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Lọc theo loại">
          <option value="">Tất cả loại</option>
          {Object.entries(KINDS).map(([value, k]) => (
            <option key={value} value={value}>{k.label}</option>
          ))}
        </Select>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={MessageSquareText} title="Chưa có nhận xét nào." />
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {rows.map((r) => (
            <li key={r.key}>
              <Link to={r.link} className="block px-4 py-3 hover:bg-slate-50">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-medium">{r.profile.fullName}</span>
                  <Badge color={KINDS[r.kind].color}>{KINDS[r.kind].label}</Badge>
                  <span className="text-xs text-slate-500">{r.classItem.name} · {r.timeLabel}</span>
                </div>
                <p className="mt-1 text-sm break-words text-slate-700">{excerpt(r.comment.content)}</p>
                {isEdited(r.comment) && <p className="mt-0.5 text-xs text-slate-400">Đã sửa lúc {formatStamp(r.comment.updatedAt)}</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
