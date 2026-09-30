// Các hộp thoại của Chi tiết học phí (UC11 Quản lý học phí):
// - CustomFeeModal: Đặt mức phí riêng (số nguyên >= 0; để trống = dùng mức lớp)
// - AdjustmentModal: Thêm điều chỉnh cộng / trừ cho 1 tháng chưa chốt (lý do bắt buộc)
// - PaymentModal: Ghi nhận thanh toán cho 1 tháng đã chốt (số tiền > 0 và <= còn nợ)
import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { wait } from '../../utils/auth'
import { todayISO, formatMoney, formatFee } from '../../utils/format'
import {
  PAYMENT_METHODS, REASON_MAX, PAYMENT_NOTE_MAX, monthLabel, parseMoney, validateCustomFee, validateAdjustment,
  validatePayment, makeAdjustment, makePayment,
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
          <Button variant="secondary" onClick={onClose} disabled={saving}>Hủy</Button>
          <Button type="submit" form={formId} loading={saving}>{submitText}</Button>
        </>
      }
    >
      {children}
    </Modal>
  )
}

// ----- Đặt mức phí riêng -----
export function CustomFeeModal({ classItem, member, profile, onClose }) {
  const { setDb } = useData()
  const { showToast } = useToast()
  const [value, setValue] = useState(member.customFee === null ? '' : String(member.customFee))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSave(e) {
    e.preventDefault()
    const message = validateCustomFee(value)
    if (message) {
      setError(message)
      return
    }
    setSaving(true)
    await wait(400)
    const customFee = value.trim() ? parseMoney(value) : null
    setDb((old) => ({
      ...old,
      classMembers: old.classMembers.map((m) => (m.id === member.id ? { ...m, customFee } : m)),
    }))
    setSaving(false)
    showToast(customFee === null ? 'Đã bỏ mức phí riêng, dùng mức phí của lớp' : 'Đã lưu mức phí riêng')
    onClose()
  }

  return (
    <FormModal title={`Mức phí riêng – ${profile.fullName}`} formId="custom-fee-form" saving={saving} onClose={onClose}>
      <form id="custom-fee-form" onSubmit={handleSave} noValidate className="space-y-3">
        <p className="text-sm text-slate-600">Mức phí của lớp: {formatFee(classItem.feeType, classItem.feeAmount)}</p>
        <FormField
          label="Mức phí riêng (đồng)"
          htmlFor="customFee"
          error={error}
          hint="Để trống = dùng mức phí của lớp. Chỉ ảnh hưởng các tháng chưa chốt."
        >
          <TextInput
            id="customFee"
            inputMode="numeric"
            maxLength={MONEY_INPUT_MAX}
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              setError('')
            }}
            error={error}
            placeholder={`vd: ${classItem.feeAmount ?? 150000}`}
            autoFocus
          />
        </FormField>
      </form>
    </FormModal>
  )
}

// ----- Thêm điều chỉnh -----
export function AdjustmentModal({ classItem, member, month, fee, onClose }) {
  const { setDb } = useData()
  const { showToast } = useToast()
  const [form, setForm] = useState({ amount: '', reason: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
  }

  async function handleSave(e) {
    e.preventDefault()
    const newErrors = validateAdjustment(form, fee.totalAmount)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return
    setSaving(true)
    await wait(400)
    const adjustment = makeAdjustment(classItem, member, month, form)
    setDb((old) => ({ ...old, feeAdjustments: [...old.feeAdjustments, adjustment] }))
    setSaving(false)
    showToast('Đã thêm điều chỉnh')
    onClose()
  }

  return (
    <FormModal title={`Thêm điều chỉnh – ${monthLabel(month)}`} formId="adjust-form" saving={saving} onClose={onClose}>
      <form id="adjust-form" onSubmit={handleSave} noValidate className="space-y-4">
        <FormField
          label="Số tiền (đồng)"
          htmlFor="adjust-amount"
          required
          error={errors.amount}
          hint="Số dương là khoản cộng, số âm là khoản trừ (vd -100000)."
        >
          <TextInput
            id="adjust-amount"
            name="amount"
            inputMode="numeric"
            maxLength={MONEY_INPUT_MAX}
            value={form.amount}
            onChange={handleChange}
            error={errors.amount}
            placeholder="vd: 50000 hoặc -100000"
            autoFocus
          />
        </FormField>
        <FormField label="Lý do" htmlFor="adjust-reason" required error={errors.reason}>
          <TextInput
            id="adjust-reason"
            name="reason"
            maxLength={REASON_MAX}
            value={form.reason}
            onChange={handleChange}
            error={errors.reason}
            placeholder="vd: Tiền photo tài liệu / Giảm vì gia sư nghỉ 1 buổi"
          />
        </FormField>
      </form>
    </FormModal>
  )
}

// ----- Ghi nhận thanh toán -----
export function PaymentModal({ classItem, member, month, fee, onClose }) {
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
    const payment = makePayment(classItem, member, month, form)
    setDb((old) => ({ ...old, payments: [...old.payments, payment] }))
    setSaving(false)
    showToast('Đã ghi nhận thanh toán')
    onClose()
  }

  return (
    <FormModal title={`Ghi nhận thanh toán – ${monthLabel(month)}`} formId="payment-form" saving={saving} onClose={onClose}>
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
