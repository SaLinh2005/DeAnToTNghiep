// Khung "Công nợ học sinh" – tab "Công nợ" của trang Học phí (UC11 – 11.1, 09/10/2026; tách tab 15/10/2026: hiện đủ mọi học sinh)
// MỖI HỌC SINH 1 DÒNG: tổng nợ cộng mọi lớp, gộp MỌI KỲ ĐÃ CHỐT (tháng / đợt; kỳ tạm tính chưa tính là nợ).
// Bấm ▸ để mở từng lớp: số nợ, các tháng nợ, nhãn "Lớp đã kết thúc" / "Đã gỡ khỏi lớp"
// (gỡ / kết thúc chỉ dừng phát sinh học phí mới, nợ cũ vẫn phải thu). Bấm 1 lớp -> Chi tiết học phí, mở sẵn tháng nợ cũ nhất.
// 30/10/2026: có lọc theo lớp (chỉ tính nợ ở lớp đó) và ô tìm theo tên học sinh (không phân biệt dấu).
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { formatMoney, normalizeText } from '../../utils/format'
import { tutorDebtsByStudent } from '../../utils/fee'
import Card from '../../components/common/Card'
import Select from '../../components/common/Select'
import TextInput from '../../components/common/TextInput'

// Tên ngắn của kỳ nợ: tháng '2026-07' -> 'tháng 07'; đợt lớp theo buổi -> 'đợt 15/09–10/11'
function shortLabel(fee) {
  if (fee.perSession) return `đợt ${fee.fromDate.slice(8, 10)}/${fee.fromDate.slice(5, 7)}–${fee.toDate.slice(8, 10)}/${fee.toDate.slice(5, 7)}`
  if (fee.course) return 'cả khóa'
  return fee.label.toLowerCase() // theo tháng: "tháng 09/2026" / "tháng 09/2026 – 10/2026"
}

export default function DebtSummary() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const [openIds, setOpenIds] = useState([]) // học sinh đang mở xem từng lớp
  const [classId, setClassId] = useState('') // lọc lớp: '' = tất cả lớp
  const [keyword, setKeyword] = useState('') // tìm theo tên học sinh

  const classes = db.classes.filter((c) => c.tutorId === currentUser.id)
  const allGroups = tutorDebtsByStudent(db, currentUser.id)
  const searchText = normalizeText(keyword.trim())
  // Lọc lớp: chỉ giữ nợ ở lớp đó (tính lại tổng); tìm tên: không phân biệt dấu, hoa thường
  const groups = allGroups
    .map((g) => {
      const items = classId ? g.items.filter((it) => it.classItem.id === classId) : g.items
      return { ...g, items, total: items.reduce((sum, it) => sum + it.total, 0) }
    })
    .filter((g) => g.items.length > 0 && normalizeText(g.profile.fullName).includes(searchText))
    .sort((a, b) => b.total - a.total) // nợ nhiều lên trước
  const total = groups.reduce((sum, g) => sum + g.total, 0)

  function toggle(id) {
    setOpenIds(openIds.includes(id) ? openIds.filter((x) => x !== id) : [...openIds, id])
  }

  return (
    <Card title="Công nợ học sinh" className="mb-4">
      {allGroups.length > 0 && (
        <div className="mb-3 grid gap-2 sm:grid-cols-2 lg:w-[28rem]">
          <Select value={classId} onChange={(e) => setClassId(e.target.value)} aria-label="Lọc theo lớp">
            <option value="">Tất cả lớp</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
          <TextInput value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Tìm theo tên học sinh" aria-label="Tìm theo tên học sinh" />
        </div>
      )}
      {allGroups.length === 0 ? (
        <p className="text-sm text-slate-500">Không có học sinh nào còn nợ học phí.</p>
      ) : groups.length === 0 ? (
        <p className="text-sm text-slate-500">Không có học sinh nào phù hợp.</p>
      ) : (
        <>
          <p className="mb-3 text-sm">
            Tổng còn nợ: <strong className="text-red-600">{formatMoney(total)}</strong> · {groups.length} học sinh
          </p>
          <div className="overflow-hidden rounded-lg border border-slate-200 text-sm">
            {/* Dòng tiêu đề */}
            <div className="grid grid-cols-[1fr_8rem] gap-2 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500 sm:grid-cols-[14rem_8rem_1fr]">
              <span>Học sinh</span>
              <span className="text-right sm:text-left">Tổng còn nợ</span>
            </div>
            {groups.map(({ profile, total: studentTotal, items }) => {
              const open = openIds.includes(profile.id)
              return (
                <div key={profile.id} className="border-t border-slate-100">
                  {/* Dòng học sinh: bấm để mở / đóng từng lớp */}
                  <button
                    onClick={() => toggle(profile.id)}
                    aria-expanded={open}
                    className="grid w-full grid-cols-[1fr_8rem] items-center gap-2 px-3 py-2 text-left hover:bg-slate-50 sm:grid-cols-[14rem_8rem_1fr]"
                  >
                    <span className="flex items-center gap-1 font-medium">
                      {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />} {profile.fullName}
                    </span>
                    <span className="text-right font-semibold text-red-600 sm:text-left">{formatMoney(studentTotal)}</span>
                    <span className="hidden text-xs text-slate-500 sm:block">{items.length > 1 ? `${items.length} lớp` : ''}</span>
                  </button>
                  {/* Từng lớp của học sinh */}
                  {open &&
                    items.map(({ classItem, member, total: classTotal, months }) => (
                      <Link
                        key={member.id}
                        to={`/day-hoc/hoc-phi/${classItem.id}/${profile.id}?thang=${months[0].key}`}
                        className="grid grid-cols-[1fr_8rem] gap-2 bg-slate-50/50 py-2 pr-3 pl-8 hover:bg-slate-100 sm:grid-cols-[14rem_8rem_1fr]"
                      >
                        <span className="text-slate-700">{classItem.name}</span>
                        <span className="text-right sm:text-left">{formatMoney(classTotal)}</span>
                        <span className="col-span-2 text-xs text-slate-500 sm:col-span-1 sm:text-sm">
                          {months.map(shortLabel).join(', ')}
                          {classItem.status === 'ended' && <em> · Lớp đã kết thúc</em>}
                          {member.status === 'removed' && <em> · Đã xóa khỏi lớp</em>}
                        </span>
                      </Link>
                    ))}
                </div>
              )
            })}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Bấm tên học sinh để xem từng lớp, bấm lớp để mở chi tiết học phí. Chỉ tính các kỳ đã chốt; kỳ chưa chốt (tạm tính) xem ở tab
            Học phí.
          </p>
        </>
      )}
    </Card>
  )
}
