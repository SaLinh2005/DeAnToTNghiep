// Soạn và gửi thông báo Zalo theo mẫu (GĐ5g – UC16, mô phỏng một chiều, không chat).
// Dùng chung cho hộp thoại ZaloSendModal và trang "Gửi qua Zalo" (bước 2, 3).
// - Chọn người nhận: mỗi học sinh có ô "Học sinh" và "Phụ huynh" (SĐT đã che; không có SĐT -> "Không có SĐT", không tick được),
//   nút chọn tất cả. allowManual: cho nhập thêm "SĐT khác" (link lớp cho học sinh mới, link của 1 hồ sơ).
// - Ô "Ghi chú thêm" (không bắt buộc, tối đa 200 ký tự), xem trước nội dung đã điền thông tin thật.
// - Gửi: lưu mỗi người nhận 1 dòng zaloMessages, toast "Đã gửi X thông báo qua Zalo".
// Props:
//   template, classItem, target  : mẫu, lớp, đối tượng (xem utils/zalo.js)
//   profileIds                   : chỉ gửi cho các hồ sơ này (không truyền -> theo mẫu)
//   allowManual, manualProfile   : cho nhập SĐT khác; manualProfile = học sinh liên quan (null với link lớp)
//   mode: 'modal' (1 màn hình) | 'page' (bước 2 chọn người nhận -> bước 3 xem trước)
//   onStepChange(step)           : báo bước hiện tại cho trang (2 | 3)
//   onBack                       : bước 2 của trang bấm "Quay lại"
//   onCancel, cancelText, onSent
import { useState } from 'react'
import { Send, CheckSquare } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { maskPhone, wait } from '../../utils/auth'
import { PHONE_REGEX } from '../../utils/validation'
import {
  NOTE_MAX, candidateProfiles, studentContact, parentContact, prefersParent, buildTemplateMessage, makeZaloRecord,
} from '../../utils/zalo'
import Button from './Button'
import FormField from './FormField'
import TextInput from './TextInput'
import TextArea from './TextArea'
import Select from './Select'
import Alert from './Alert'

// Ô chọn 1 người nhận (học sinh hoặc phụ huynh)
function RecipientCheck({ label, contact, checked, onChange }) {
  const disabled = !contact.phone
  return (
    <label className={`flex items-center gap-2 text-sm ${disabled ? 'text-slate-400' : 'cursor-pointer'}`}>
      <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} className="h-4 w-4 shrink-0 accent-brand-600" />
      <span>
        {label}: {contact.phone ? maskPhone(contact.phone) : 'Không có SĐT'}
      </span>
    </label>
  )
}

export default function ZaloComposer({
  template, classItem, target, profileIds, allowManual = false, manualProfile = null,
  mode = 'modal', onStepChange, onBack, onCancel, cancelText = 'Hủy', onSent,
}) {
  const { db, setDb } = useData()
  const { currentUser } = useAuth()
  const { showToast } = useToast()

  const candidates = profileIds
    ? db.studentProfiles.filter((p) => profileIds.includes(p.id))
    : candidateProfiles(db, template, classItem, target)
  const parentFirst = prefersParent(template, target)

  // Mặc định tick: người nhận ưu tiên theo mẫu (có SĐT), không có thì người còn lại
  const [selected, setSelected] = useState(() => {
    const map = {}
    candidates.forEach((p) => {
      const hasStudent = !!studentContact(db, p).phone
      const hasParent = !!parentContact(db, p).phone
      const useParent = parentFirst ? hasParent : !hasStudent && hasParent
      map[p.id] = { student: !useParent && hasStudent, parent: useParent }
    })
    return map
  })
  const [manualPhone, setManualPhone] = useState('')
  const [note, setNote] = useState('')
  const [step, setStep] = useState(2) // chỉ dùng khi mode = 'page'
  const [previewKey, setPreviewKey] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  // ----- Danh sách người nhận đã chọn -----
  const recipients = []
  candidates.forEach((p) => {
    ;['student', 'parent'].forEach((type) => {
      if (!selected[p.id]?.[type]) return
      const contact = type === 'student' ? studentContact(db, p) : parentContact(db, p)
      if (contact.phone) recipients.push({ key: `${p.id}-${type}`, profile: p, recipientType: type, name: contact.name, phone: contact.phone })
    })
  })
  const manualValue = manualPhone.trim()
  if (allowManual && PHONE_REGEX.test(manualValue) && !recipients.some((r) => r.phone === manualValue)) {
    recipients.push({
      key: 'manual',
      profile: manualProfile,
      recipientType: parentFirst ? 'parent' : 'student',
      name: null,
      phone: manualValue,
    })
  }
  // Học sinh không có SĐT nào (không gửi được)
  const noPhoneNames = candidates
    .filter((p) => !studentContact(db, p).phone && !parentContact(db, p).phone)
    .map((p) => p.fullName)

  function contentFor(recipient) {
    return buildTemplateMessage(db, {
      template,
      classItem,
      target,
      profile: recipient.profile,
      recipientType: recipient.recipientType,
      note,
      tutorName: currentUser.fullName,
    })
  }

  function toggle(profileId, type) {
    setSelected({ ...selected, [profileId]: { ...selected[profileId], [type]: !selected[profileId]?.[type] } })
    setError('')
  }

  // Chọn tất cả / bỏ chọn tất cả (chỉ những ô có SĐT)
  const allChecked = candidates.every(
    (p) =>
      (!studentContact(db, p).phone || selected[p.id]?.student) && (!parentContact(db, p).phone || selected[p.id]?.parent)
  )
  function toggleAll() {
    const map = {}
    candidates.forEach((p) => {
      map[p.id] = {
        student: !allChecked && !!studentContact(db, p).phone,
        parent: !allChecked && !!parentContact(db, p).phone,
      }
    })
    setSelected(map)
    setError('')
  }

  // Kiểm tra trước khi sang bước xem trước / gửi
  function validate() {
    if (allowManual && manualValue && !PHONE_REGEX.test(manualValue)) {
      setError('Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0.')
      return false
    }
    if (recipients.length === 0) {
      setError('Vui lòng chọn ít nhất 1 người nhận.')
      return false
    }
    setError('')
    return true
  }

  function goToPreview() {
    if (!validate()) return
    setStep(3)
    if (onStepChange) onStepChange(3)
  }

  function backToRecipients() {
    setStep(2)
    if (onStepChange) onStepChange(2)
  }

  async function handleSend() {
    if (!validate()) return
    setSending(true)
    await wait(500)
    const records = recipients.map((r) =>
      makeZaloRecord({
        tutorId: currentUser.id,
        classId: classItem?.id,
        template,
        toName: r.name,
        toPhone: r.phone,
        recipientType: r.recipientType,
        content: contentFor(r),
      })
    )
    setDb((old) => ({ ...old, zaloMessages: [...(old.zaloMessages || []), ...records] }))
    setSending(false)
    showToast(`Đã gửi ${records.length} thông báo qua Zalo`)
    if (noPhoneNames.length > 0) showToast(`Không gửi được cho: ${noPhoneNames.join(', ')} (không có SĐT).`, 'error')
    if (onSent) onSent(records)
  }

  const showRecipients = mode === 'modal' || step === 2
  const showPreview = mode === 'modal' || step === 3
  const previewRecipient = recipients.find((r) => r.key === previewKey) || recipients[0]

  return (
    <div className="space-y-4">
      {/* ----- Chọn người nhận ----- */}
      {showRecipients && (
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium">Người nhận</p>
            {candidates.length > 1 && (
              <Button variant="ghost" className="px-2 py-1 text-xs" onClick={toggleAll}>
                <CheckSquare size={14} /> {allChecked ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
              </Button>
            )}
          </div>
          {candidates.length === 0 ? (
            !allowManual && <p className="text-sm text-slate-500">Không có học sinh phù hợp để gửi.</p>
          ) : (
            <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {candidates.map((p) => (
                <li key={p.id} className="flex flex-col gap-1.5 px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-sm font-medium">{p.fullName}</span>
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    <RecipientCheck label="Học sinh" contact={studentContact(db, p)} checked={!!selected[p.id]?.student} onChange={() => toggle(p.id, 'student')} />
                    <RecipientCheck label="Phụ huynh" contact={parentContact(db, p)} checked={!!selected[p.id]?.parent} onChange={() => toggle(p.id, 'parent')} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          {allowManual && (
            <div className="mt-3">
              <FormField label="SĐT khác (không bắt buộc)" htmlFor="zalo-manual" hint="Dùng khi người nhận chưa có trong danh sách, vd học sinh mới.">
                <TextInput
                  id="zalo-manual"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={manualPhone}
                  onChange={(e) => {
                    setManualPhone(e.target.value.replace(/\D/g, ''))
                    setError('')
                  }}
                  placeholder="vd: 0905123456"
                  className="sm:max-w-xs"
                />
              </FormField>
            </div>
          )}
          <p className="mt-2 text-xs text-slate-500">Đã chọn {recipients.length} người nhận.</p>
        </div>
      )}

      {/* ----- Ghi chú + xem trước ----- */}
      {showPreview && (
        <>
          <FormField label="Ghi chú thêm" htmlFor="zalo-note" hint={`Không bắt buộc, tối đa ${NOTE_MAX} ký tự.`}>
            <TextArea id="zalo-note" rows={2} maxLength={NOTE_MAX} value={note} onChange={(e) => setNote(e.target.value)} placeholder="vd: Các em nhớ mang máy tính cầm tay." />
          </FormField>
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium">Xem trước nội dung</p>
              {recipients.length > 1 && (
                <div className="w-full sm:w-64">
                  <Select value={previewRecipient?.key} onChange={(e) => setPreviewKey(e.target.value)} aria-label="Xem trước tin gửi cho">
                    {recipients.map((r) => (
                      <option key={r.key} value={r.key}>
                        {r.name || 'SĐT khác'} – {maskPhone(r.phone)}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm break-words whitespace-pre-line text-slate-700">
              {previewRecipient ? contentFor(previewRecipient) : 'Chọn người nhận để xem trước nội dung.'}
            </div>
            <p className="mt-1 text-xs text-slate-500">Mỗi người nhận có nội dung riêng theo tên học sinh. Tin chỉ gửi một chiều, không có phản hồi.</p>
          </div>
        </>
      )}

      {error && <Alert type="error">{error}</Alert>}

      {/* ----- Nút ----- */}
      <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
        {mode === 'modal' && <Button variant="secondary" onClick={onCancel} disabled={sending}>{cancelText}</Button>}
        {mode === 'page' && step === 2 && (
          <>
            <Button variant="secondary" onClick={onBack}>Quay lại</Button>
            <Button onClick={goToPreview}>Tiếp tục</Button>
          </>
        )}
        {mode === 'page' && step === 3 && <Button variant="secondary" onClick={backToRecipients} disabled={sending}>Quay lại</Button>}
        {showPreview && (
          <Button onClick={handleSend} loading={sending}>
            <Send size={16} /> Gửi qua Zalo
          </Button>
        )}
      </div>
    </div>
  )
}
