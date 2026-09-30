// UC2 – Xác nhận liên kết: trang mở link /lien-ket/:code
// Chưa đăng nhập -> đã được chuyển tới Đăng nhập trước (RequireLogin), xong quay lại đây.
// 3 loại link: lớp (tham gia lớp), hồ sơ (gắn tài khoản vào hồ sơ), phụ huynh (theo dõi con).
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { School, UserCheck, HeartHandshake, Link2Off } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { formatSchedule } from '../../utils/format'
import { getRelations } from '../../utils/relations'
import { findLinkInfo, checkCanConfirm, confirmLink } from '../../utils/inviteLinks'
import Button from '../../components/common/Button'
import Alert from '../../components/common/Alert'

export default function JoinLinkPage() {
  const { code } = useParams()
  const { db, setDb } = useData()
  const { currentUser, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const homePath = currentUser.isAdmin ? '/admin' : '/'
  const info = findLinkInfo(db, code)

  // "Không phải bạn?" -> đăng xuất, đăng nhập tài khoản khác rồi quay lại link này
  function handleSwitchAccount() {
    logout()
    navigate('/dang-nhap', { replace: true, state: { from: `/lien-ket/${code}` } })
  }

  // ----- Link không hợp lệ -----
  if (info.error) {
    return (
      <div className="text-center">
        <Link2Off size={40} className="mx-auto text-slate-400" />
        <h1 className="mt-4 text-xl font-semibold">Không mở được link</h1>
        <Alert type="error" className="mt-4 text-left">{info.error}</Alert>
        <p className="mt-3 text-sm text-slate-500">Vui lòng liên hệ gia sư để được gửi lại link đúng.</p>
        <Button className="mt-6" onClick={() => navigate(homePath)}>Về trang chủ</Button>
      </div>
    )
  }

  const { link, classItem, profile, tutor } = info

  // Nội dung lời mời theo từng loại link
  let icon = School
  let title = ''
  let details = null
  if (link.type === 'class') {
    title = `${tutor?.fullName} mời bạn tham gia lớp ${classItem.name}`
    details = (
      <>
        <p><span className="text-slate-500">Môn: </span>{classItem.subject || 'Chưa cập nhật'}</p>
        <p><span className="text-slate-500">Lịch: </span>{formatSchedule(classItem.schedule)}</p>
      </>
    )
  } else if (link.type === 'profile') {
    icon = UserCheck
    title = `${tutor?.fullName} mời bạn liên kết tài khoản với hồ sơ học sinh ${profile.fullName}`
    const classNames = db.classMembers
      .filter((m) => m.studentId === profile.id && m.status === 'active')
      .map((m) => db.classes.find((c) => c.id === m.classId))
      .filter((c) => c && c.status === 'active')
      .map((c) => c.name)
    details = (
      <p>
        <span className="text-slate-500">Các lớp đang học: </span>
        {classNames.length > 0 ? classNames.join(', ') : 'Chưa có'}
      </p>
    )
  } else {
    icon = HeartHandshake
    title = `Liên kết để theo dõi việc học của ${profile.fullName} (gia sư ${tutor?.fullName})`
    details = <p className="text-slate-500">Sau khi liên kết, bạn xem được lịch học, bài tập, học phí của học sinh này.</p>
  }
  const Icon = icon

  const blockedMessage = checkCanConfirm(db, info, currentUser)

  async function handleConfirm() {
    setLoading(true)
    await wait()
    const nextDb = confirmLink(db, info, currentUser)
    setDb(nextDb)
    setLoading(false)

    if (link.type === 'class') {
      showToast(`Đã tham gia lớp ${classItem.name}`)
      navigate('/hoc-tap/lop', { replace: true })
    } else if (link.type === 'profile') {
      showToast(`Đã liên kết tài khoản với hồ sơ học sinh ${profile.fullName}`)
      // Hồ sơ đang học lớp nào thì vào "Lớp tôi học", không thì về Trang chủ
      navigate(getRelations(nextDb, currentUser.id).student ? '/hoc-tap/lop' : '/', { replace: true })
    } else {
      showToast(`Đã liên kết với học sinh ${profile.fullName}`)
      navigate('/', { replace: true })
    }
  }

  return (
    <div>
      <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
        <Icon size={24} />
      </span>
      <h1 className="mt-4 text-xl font-semibold leading-snug">{title}</h1>
      <div className="mt-3 space-y-1 text-sm">{details}</div>

      <p className="mt-6 text-sm text-slate-500">
        Bạn đang đăng nhập bằng tài khoản <strong className="text-ink">@{currentUser.username}</strong>.{' '}
        <button onClick={handleSwitchAccount} className="font-medium text-brand-600 hover:underline">
          Không phải bạn?
        </button>
      </p>

      {blockedMessage ? (
        <>
          <Alert type="warning" className="mt-4">{blockedMessage}</Alert>
          <Button className="mt-6 w-full" onClick={() => navigate(homePath)}>Về trang chủ</Button>
        </>
      ) : (
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row">
          <Button variant="secondary" className="flex-1" onClick={() => navigate(homePath)} disabled={loading}>
            Hủy
          </Button>
          <Button className="flex-1" onClick={handleConfirm} loading={loading}>
            {link.type === 'class' ? 'Xác nhận tham gia' : 'Xác nhận'}
          </Button>
        </div>
      )}
    </div>
  )
}
