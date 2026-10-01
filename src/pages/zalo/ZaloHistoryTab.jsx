// Tab "Lịch sử gửi" của trang Gửi qua Zalo (UC16): các tin đã gửi (tự động và thủ công), mới nhất trước.
// Bảng: Thời gian, Lớp, Mẫu, Cách gửi (Tự động / Thủ công), Người nhận, SĐT đã che, Trạng thái (Đã gửi / Không có SĐT),
// Nội dung (bấm "Xem" để đọc đầy đủ). Lọc theo lớp, mẫu, cách gửi, khoảng ngày.
import { useState } from 'react'
import { History } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { maskPhone } from '../../utils/auth'
import { ALL_TEMPLATES, SEND_MODES, SEND_STATUSES, templateOf, modeOf, statusOf, formatSentAt } from '../../utils/zalo'
import Select from '../../components/common/Select'
import TextInput from '../../components/common/TextInput'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import Badge from '../../components/common/Badge'

const RECIPIENT_TYPES = { student: 'Học sinh', parent: 'Phụ huynh' }

// SĐT đã che; không có SĐT -> "—"
const phoneText = (phone) => (phone ? maskPhone(phone) : '—')

export default function ZaloHistoryTab() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const [classId, setClassId] = useState('')
  const [template, setTemplate] = useState('')
  const [mode, setMode] = useState('') // '' | 'auto' | 'manual'
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [viewing, setViewing] = useState(null)

  const classes = db.classes.filter((c) => c.tutorId === currentUser.id)
  const className = (id) => classes.find((c) => c.id === id)?.name || '—'
  const dateError = fromDate && toDate && toDate < fromDate ? 'Đến ngày phải bằng hoặc sau Từ ngày.' : ''

  const messages = (db.zaloMessages || [])
    .filter((m) => m.tutorId === currentUser.id)
    .filter((m) => !classId || m.classId === classId)
    .filter((m) => !template || templateOf(m) === template)
    .filter((m) => !mode || modeOf(m) === mode)
    .filter((m) => !fromDate || m.sentAt.slice(0, 10) >= fromDate)
    .filter((m) => !toDate || m.sentAt.slice(0, 10) <= toDate)
    .sort((a, b) => b.sentAt.localeCompare(a.sentAt))

  return (
    <div>
      {/* ----- Bộ lọc ----- */}
      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <Select value={classId} onChange={(e) => setClassId(e.target.value)} aria-label="Lọc theo lớp">
          <option value="">Tất cả lớp</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </Select>
        <Select value={template} onChange={(e) => setTemplate(e.target.value)} aria-label="Lọc theo mẫu">
          <option value="">Tất cả mẫu</option>
          {Object.entries(ALL_TEMPLATES).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </Select>
        <Select value={mode} onChange={(e) => setMode(e.target.value)} aria-label="Lọc theo cách gửi">
          <option value="">Tất cả cách gửi</option>
          {Object.entries(SEND_MODES).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </Select>
        <TextInput type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} aria-label="Từ ngày" title="Từ ngày" />
        <TextInput type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} aria-label="Đến ngày" title="Đến ngày" error={dateError} />
      </div>
      {dateError && <p className="mb-4 text-sm text-red-600">{dateError}</p>}

      {messages.length === 0 || dateError ? (
        <EmptyState icon={History} title="Chưa có tin nào đã gửi." />
      ) : (
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {/* Dòng tiêu đề (chỉ máy tính) */}
          <div className="hidden grid-cols-12 gap-3 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-500 lg:grid">
            <span className="col-span-1">Thời gian</span>
            <span className="col-span-2">Lớp</span>
            <span className="col-span-2">Mẫu</span>
            <span className="col-span-1">Cách gửi</span>
            <span className="col-span-2">Người nhận</span>
            <span className="col-span-1">SĐT</span>
            <span className="col-span-1">Trạng thái</span>
            <span className="col-span-2">Nội dung</span>
          </div>
          {messages.map((m) => (
            <div key={m.id} className="grid gap-1 px-4 py-3 text-sm lg:grid-cols-12 lg:items-center lg:gap-3">
              <span className="text-slate-500 lg:col-span-1">{formatSentAt(m.sentAt)}</span>
              <span className="lg:col-span-2">{className(m.classId)}</span>
              <span className="font-medium lg:col-span-2">{ALL_TEMPLATES[templateOf(m)] || templateOf(m)}</span>
              <span className="lg:col-span-1">
                <Badge color={modeOf(m) === 'auto' ? 'blue' : 'gray'}>{SEND_MODES[modeOf(m)]}</Badge>
              </span>
              <span className="lg:col-span-2">
                {m.toName || 'Không rõ tên'}
                {m.recipientType && <span className="text-xs text-slate-500"> ({RECIPIENT_TYPES[m.recipientType]})</span>}
              </span>
              <span className="text-slate-600 lg:col-span-1">{phoneText(m.toPhone)}</span>
              <span className="lg:col-span-1">
                <Badge color={statusOf(m) === 'sent' ? 'green' : 'yellow'}>{SEND_STATUSES[statusOf(m)]}</Badge>
              </span>
              <div className="flex items-start gap-2 lg:col-span-2">
                <p className="line-clamp-2 flex-1 break-words text-slate-600">{m.content}</p>
                <Button variant="ghost" className="shrink-0 px-2 py-1 text-xs" onClick={() => setViewing(m)}>Xem</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!viewing} title="Nội dung đã gửi" onClose={() => setViewing(null)}>
        {viewing && (
          <div className="space-y-2 text-sm">
            <p className="text-slate-500">
              {formatSentAt(viewing.sentAt)} · {ALL_TEMPLATES[templateOf(viewing)] || templateOf(viewing)} · {SEND_MODES[modeOf(viewing)]} · {viewing.toName || 'Không rõ tên'} – {phoneText(viewing.toPhone)} · {SEND_STATUSES[statusOf(viewing)]}
            </p>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 break-words whitespace-pre-line">{viewing.content}</div>
          </div>
        )}
      </Modal>
    </div>
  )
}
