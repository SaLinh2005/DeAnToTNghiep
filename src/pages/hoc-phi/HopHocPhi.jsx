// Các hộp thoại của Chi tiết học phí (UC11 Quản lý học phí):
// - AdjustmentForm: khung Điều chỉnh (1 khoản / kỳ – số tiền cộng / trừ + lý do; lưu bằng nút "Lưu" của khung chốt / sửa học phí)
// - PaymentModal: Ghi nhận thanh toán cho 1 kỳ đã chốt (số tiền > 0 và <= còn nợ)
// fee: kết quả calcFee của kỳ (tháng / đợt) – dùng fee.key để lưu, fee.label để hiện tên kỳ
import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { todayISO, formatMoney } from '../../utils/format'
import {
  PAYMENT_METHODS, PAYMENT_NOTE_MAX, ADJUST_REASON_MAX,
  validatePayment, makePayment,
} from '../../utils/fee'
import { MONEY_INPUT_MAX } from '../../utils/validation'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import Select from '../../components/common/Select'

// Khung chung: nút Hủy + nút Lưu gắn với form
function FormModal({ title, formId, saving, onClose, children, submitText = 'Lưu' }) {
  return (
    <Modal
      open
      title={title}
      onClose={() => !saving && onClose()}
      footer={
        <>
          <Button type="submit" form={formId} loading={saving}>{submitText}</Button>
        </>
      }
    >
      {children}
    </Modal>
  )
}

// ----- Điều chỉnh: khung nhập NGAY TRÊN TRANG Chi tiết học phí / hộp chốt cả lớp -----
// Mỗi kỳ CHỈ 1 điều chỉnh: Số tiền (số âm là trừ) + Lý do. KHÔNG có nút Lưu riêng (29/10/2026): trang cha giữ form,
// bấm "Lưu" của khung chốt / sửa học phí mới kiểm tra (fee.js validateAdjustment) và lưu cùng lúc.
// Props: fee (kỳ), value { amount, reason }, errors { amount, reason }, onChange(form mới)

// Form ban đầu = điều chỉnh đã lưu của kỳ (chưa có thì để trống)
export function savedAdjustmentForm(fee) {
  const saved = fee.adjustments[0]
  return { amount: saved ? String(saved.amount) : '', reason: saved?.reason || '' }
}

export function AdjustmentForm({ fee, value, errors = {}, onChange }) {
  function handleChange(e) {
    onChange({ ...value, [e.target.name]: e.target.value })
  }

  return (
    <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <p className="text-sm font-medium text-slate-700">Điều chỉnh – {fee.label}</p>
      <div className="grid gap-3 sm:grid-cols-[12rem_1fr]">
        <FormField label="Số tiền (đồng)" htmlFor={`adjust-amount-${fee.key}`} error={errors.amount} hint="Số âm là trừ. Để trống = không điều chỉnh.">
          <TextInput
            id={`adjust-amount-${fee.key}`}
            name="amount"
            inputMode="numeric"
            maxLength={MONEY_INPUT_MAX}
            value={value.amount}
            onChange={handleChange}
            error={errors.amount}
            placeholder="vd: -100000"
          />
        </FormField>
        <FormField label="Lý do" htmlFor={`adjust-reason-${fee.key}`} error={errors.reason}>
          <TextInput
            id={`adjust-reason-${fee.key}`}
            name="reason"
            maxLength={ADJUST_REASON_MAX}
            value={value.reason}
            onChange={handleChange}
            error={errors.reason}
            placeholder="vd: Giảm vì vào lớp giữa tháng"
          />
        </FormField>
      </div>
    </div>
  )
}

// ----- Ghi nhận thanh toán -----
export function PaymentModal({ classItem, member, fee, onClose }) {
  const { setDb } = useData()
  const { showToast } = useToast()
  const [form, setForm] = useState({ amount: String(fee.remaining), paidAt: todayISO(), method: '', note: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
  }

  async function handleSave(e) {
    e.preventDefault()
    const newErrors = validatePayment(form, fee.remaining)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return
    setSaving(true)
    await wait(400)
    const payment = makePayment(classItem, member, fee, form)
    // Lưu khoản thu
    setDb((old) => ({ ...old, payments: [...old.payments, payment] }))
    setSaving(false)
    showToast('Đã ghi nhận thanh toán')
    onClose()
  }

  return (
    <FormModal title={`Ghi nhận thanh toán – ${fee.label}`} formId="payment-form" saving={saving} onClose={onClose}>
      <form id="payment-form" onSubmit={handleSave} noValidate className="space-y-4">
        <p className="text-sm text-slate-600">
          Còn nợ: <strong className="text-red-600">{formatMoney(fee.remaining)}</strong>
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Số tiền (đồng)" htmlFor="pay-amount" required error={errors.amount}>
            <TextInput id="pay-amount" name="amount" inputMode="numeric"
            maxLength={MONEY_INPUT_MAX} value={form.amount} onChange={handleChange} error={errors.amount} autoFocus />
          </FormField>
          <FormField label="Ngày đóng" htmlFor="pay-date" required error={errors.paidAt}>
            <TextInput id="pay-date" name="paidAt" type="date" max={todayISO()} value={form.paidAt} onChange={handleChange} error={errors.paidAt} />
          </FormField>
        </div>
        <FormField label="Hình thức" htmlFor="pay-method" hint="Không bắt buộc.">
          <Select id="pay-method" name="method" value={form.method} onChange={handleChange}>
            <option value="">-- Không ghi --</option>
            {Object.entries(PAYMENT_METHODS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </Select>
        </FormField>
        <FormField label="Ghi chú" htmlFor="pay-note" hint="Không bắt buộc.">
          <TextInput id="pay-note" name="note" maxLength={PAYMENT_NOTE_MAX} value={form.note} onChange={handleChange} placeholder="vd: Phụ huynh chuyển khoản" />
        </FormField>
      </form>
    </FormModal>
  )
}
