// Các phần dùng chung của màn hình Học phí (GĐ5f)
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { maskPhone, wait } from '../../utils/auth'
import { formatMoney } from '../../utils/format'
import { createZaloMessage } from '../../utils/zalo'
import { FEE_STATUS, findFeeReminderPhone, buildFeeReminderMessage } from '../../utils/fee'
import Badge from '../../components/common/Badge'

// Nhãn trạng thái học phí: Tạm tính / Chưa đóng / Đóng một phần / Đã đóng đủ
export function FeeStatusBadge({ status }) {
  return <Badge color={FEE_STATUS[status].color}>{FEE_STATUS[status].label}</Badge>
}

// 4 thẻ số: Phải thu, Đã thu, Còn nợ, Số học sinh còn nợ
export function FeeStatCards({ summary }) {
  const items = [
    { label: 'Phải thu', value: formatMoney(summary.total) },
    { label: 'Đã thu', value: formatMoney(summary.paid), color: 'text-brand-700' },
    { label: 'Còn nợ', value: formatMoney(summary.remaining), color: summary.remaining > 0 ? 'text-red-600' : '' },
    { label: 'Số học sinh còn nợ', value: summary.debtorCount },
  ]
  return (
    <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">{item.label}</p>
          <p className={`mt-1 text-lg font-semibold break-words ${item.color || ''}`}>{item.value}</p>
        </div>
      ))}
    </div>
  )
}

// Gửi nhắc học phí qua Zalo (mô phỏng): gửi thẳng tới SĐT phụ huynh đã liên kết / SĐT phụ huynh trong hồ sơ /
// SĐT học sinh; không có SĐT nào thì báo lỗi. Lưu bảng zaloMessages (type 'fee_reminder').
// rows: [{ classItem, profile, fee }]
export function useFeeReminder() {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  return async function sendReminders(rows) {
    await wait(400)
    const messages = []
    const missing = []
    rows.forEach(({ classItem, profile, fee }, index) => {
      const receiver = findFeeReminderPhone(db, profile)
      if (!receiver) {
        missing.push(profile.fullName)
        return
      }
      const message = createZaloMessage({
        tutorId: currentUser.id,
        toPhone: receiver.phone,
        toName: receiver.name,
        type: 'fee_reminder',
        content: buildFeeReminderMessage(classItem, profile, fee.month, fee.remaining),
      })
      messages.push({ ...message, id: `${message.id}_${index}` }) // id riêng cho từng tin
    })
    setDb((old) => ({ ...old, zaloMessages: [...(old.zaloMessages || []), ...messages] }))

    if (rows.length === 1) {
      if (messages.length === 1) showToast(`Đã gửi nhắc học phí qua Zalo tới ${maskPhone(messages[0].toPhone)}`)
      else showToast(`Không gửi được: ${missing[0]} chưa có số điện thoại của phụ huynh hoặc học sinh.`, 'error')
      return
    }
    if (messages.length > 0) showToast(`Đã gửi nhắc học phí qua Zalo tới ${messages.length} học sinh.`)
    if (missing.length > 0) showToast(`Không gửi được cho: ${missing.join(', ')} (chưa có số điện thoại).`, 'error')
  }
}
