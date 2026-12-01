// Tab "Học sinh" trong trang chi tiết lớp (UC4 – 4.4 Thêm học sinh, 4.5 Xóa học sinh khỏi lớp)
// - "Thêm học sinh": chọn hồ sơ có sẵn hoặc tạo hồ sơ mới (học sinh không tự vào lớp được).
// - 31/10/2026: bỏ nút "Link liên kết tài khoản" ở đây – link xem ở Chi tiết học sinh.
// Lớp đã kết thúc: chỉ xem, ẩn Thêm / Xóa / Thêm lại.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { UserPlus, UserMinus, RotateCcw, Users, ChevronDown } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { todayISO } from '../../utils/format'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import AddStudentsModal from './HopThemHocSinh'
import { ProfileAccountBadge } from '../hoc-sinh/DanhSachHocSinh'

export default function ClassStudentsTab({ classItem }) {
  const { db, setDb } = useData()
  const { showToast } = useToast()

  const [addOpen, setAddOpen] = useState(false)
  const [removeTarget, setRemoveTarget] = useState(null) // { member, profile }
  const [showRemoved, setShowRemoved] = useState(false)

  const isActive = classItem.status === 'active'

  // Ghép thông tin thành viên lớp với hồ sơ học sinh
  const members = db.classMembers
    .filter((m) => m.classId === classItem.id)
    .map((m) => ({ member: m, profile: db.studentProfiles.find((p) => p.id === m.studentId) }))
    .filter((x) => x.profile)
  const activeMembers = members.filter((x) => x.member.status === 'active')
  const removedMembers = members.filter((x) => x.member.status === 'removed')

  // Xóa khỏi lớp (nút "Xóa", trước 21/10/2026 là "Gỡ"): chỉ đổi status, không xóa dữ liệu
  function handleRemove() {
    const { member, profile } = removeTarget
    setDb({
      ...db,
      classMembers: db.classMembers.map((m) => (m.id === member.id ? { ...m, status: 'removed', removedAt: todayISO() } : m)),
    })
    setRemoveTarget(null)
    showToast(`Đã xóa ${profile.fullName} khỏi lớp`)
  }

  function handleReAdd(member, profile) {
    setDb({
      ...db,
      classMembers: db.classMembers.map((m) => (m.id === member.id ? { ...m, status: 'active', removedAt: null } : m)),
    })
    showToast(`Đã thêm lại ${profile.fullName} vào lớp`)
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-500">{activeMembers.length} học sinh trong lớp</p>
        {isActive && (
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setAddOpen(true)}>
              <UserPlus size={16} /> Thêm học sinh
            </Button>
          </div>
        )}
      </div>

      {activeMembers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Lớp chưa có học sinh"
          description={isActive ? 'Bấm "Thêm học sinh".' : undefined}
        />
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {activeMembers.map(({ member, profile }) => (
            <li key={member.id} className="flex flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link to={`/day-hoc/hoc-sinh/${profile.id}`} className="font-medium text-brand-700 hover:underline">
                    {profile.fullName}
                  </Link>
                  <ProfileAccountBadge profile={profile} />
                </div>
                <p className="text-xs text-slate-500">{profile.grade || 'Chưa cập nhật lớp/khối'}</p>
              </div>
              {isActive && (
                <div className="flex flex-wrap justify-end gap-1">
                  <Button
                    variant="ghost"
                    className="px-2.5 py-1.5 text-red-600 hover:bg-red-50"
                    onClick={() => setRemoveTarget({ member, profile })}
                  >
                    <UserMinus size={16} /> Xóa khỏi lớp
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {/* ----- Đã xóa khỏi lớp (thu gọn được) ----- */}
      {removedMembers.length > 0 && (
        <div className="mt-6">
          <button
            onClick={() => setShowRemoved(!showRemoved)}
            className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-ink"
            aria-expanded={showRemoved}
          >
            <ChevronDown size={16} className={`transition-transform ${showRemoved ? 'rotate-180' : ''}`} />
            Đã xóa khỏi lớp ({removedMembers.length})
          </button>
          {showRemoved && (
            <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-dashed border-slate-300 bg-white">
              {removedMembers.map(({ member, profile }) => (
                <li key={member.id} className="flex items-center justify-between gap-2 px-4 py-3">
                  <Link to={`/day-hoc/hoc-sinh/${profile.id}`} className="text-sm text-slate-500 hover:underline">
                    {profile.fullName}
                  </Link>
                  {isActive && (
                    <Button variant="ghost" className="px-2.5 py-1.5" onClick={() => handleReAdd(member, profile)}>
                      <RotateCcw size={16} /> Thêm lại
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {addOpen && <AddStudentsModal classItem={classItem} onClose={() => setAddOpen(false)} />}


      <ConfirmDialog
        open={!!removeTarget}
        title="Xóa học sinh khỏi lớp"
        message={
          removeTarget
            ? `Xóa ${removeTarget.profile.fullName} khỏi lớp ${classItem.name}?`
            : ''
        }
        confirmText="Xóa khỏi lớp"
        danger
        onConfirm={handleRemove}
        onCancel={() => setRemoveTarget(null)}
      />
    </>
  )
}
