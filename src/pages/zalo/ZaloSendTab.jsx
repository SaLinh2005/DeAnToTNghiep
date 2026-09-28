// Tab "Gửi thông báo" của trang Gửi qua Zalo (UC16) – 3 bước, chỉ gửi MỘT CHIỀU theo mẫu, không chat:
//   Bước 1: chọn mẫu, lớp, đối tượng (buổi đã dời/hủy/bù, bài tập, tháng học phí, nhận xét, loại link)
//   Bước 2: chọn người nhận (Học sinh / Phụ huynh)      } dùng ZaloComposer (chung với hộp thoại ZaloSendModal)
//   Bước 3: ghi chú thêm, xem trước, Gửi qua Zalo      }
import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { ZALO_TEMPLATES, targetOptions } from '../../utils/zalo'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import FormField from '../../components/common/FormField'
import Select from '../../components/common/Select'
import ZaloComposer from '../../components/common/ZaloComposer'

const STEPS = ['Chọn mẫu', 'Chọn người nhận', 'Xem trước và gửi']

// Nhãn ô chọn đối tượng theo mẫu
const TARGET_LABELS = {
  schedule: 'Buổi học đã dời / hủy / học bù',
  assignment: 'Bài tập',
  assignment_reminder: 'Bài tập còn học sinh chưa nộp',
  fee_reminder: 'Tháng học phí (đã chốt, còn nợ)',
  comment: 'Nhận xét',
  link: 'Loại link',
}

function StepBar({ current }) {
  return (
    <ol className="mb-5 grid grid-cols-3 gap-2">
      {STEPS.map((label, index) => (
        <li key={label}>
          <div className={`h-1.5 rounded-full ${index + 1 <= current ? 'bg-brand-600' : 'bg-slate-200'}`} />
          <p className={`mt-1.5 text-xs ${index + 1 === current ? 'font-medium text-brand-700' : 'text-slate-400'}`}>
            {index + 1}. {label}
          </p>
        </li>
      ))}
    </ol>
  )
}

export default function ZaloSendTab() {
  const { db } = useData()
  const { currentUser } = useAuth()
  const classes = db.classes.filter((c) => c.tutorId === currentUser.id)

  const [step, setStep] = useState(1)
  const [template, setTemplate] = useState('')
  const [classId, setClassId] = useState('')
  const [targetKey, setTargetKey] = useState('')
  const [errors, setErrors] = useState({})
  const [round, setRound] = useState(0) // tăng sau mỗi lần gửi để soạn tin mới từ đầu

  const classItem = classes.find((c) => c.id === classId) || null
  const options = template && classItem ? targetOptions(db, template, classItem) : []
  const option = options.find((o) => o.key === targetKey)

  function goNext() {
    const newErrors = {}
    if (!template) newErrors.template = 'Vui lòng chọn mẫu thông báo.'
    if (!classId) newErrors.classId = 'Vui lòng chọn lớp.'
    else if (template && !option) newErrors.target = 'Vui lòng chọn đối tượng.'
    setErrors(newErrors)
    if (Object.keys(newErrors).length === 0) setStep(2)
  }

  function handleSent() {
    // Gửi xong: quay về bước 1, giữ mẫu và lớp để gửi tiếp
    setStep(1)
    setTargetKey('')
    setRound(round + 1)
  }

  return (
    <Card>
      <StepBar current={step} />

      {step === 1 ? (
        <div className="space-y-4">
          <FormField label="Mẫu thông báo" htmlFor="tpl-schedule" required error={errors.template}>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {Object.entries(ZALO_TEMPLATES).map(([value, label]) => (
                <label
                  key={value}
                  className={`flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2 text-center text-sm font-medium ${
                    template === value ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <input
                    id={`tpl-${value}`}
                    type="radio"
                    name="template"
                    className="sr-only"
                    checked={template === value}
                    onChange={() => {
                      setTemplate(value)
                      setTargetKey('')
                      setErrors({})
                    }}
                  />
                  {label}
                </label>
              ))}
            </div>
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Lớp" htmlFor="zalo-class" required error={errors.classId}>
              <Select
                id="zalo-class"
                value={classId}
                onChange={(e) => {
                  setClassId(e.target.value)
                  setTargetKey('')
                  setErrors({})
                }}
                error={errors.classId}
              >
                <option value="">-- Chọn lớp --</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}{c.status === 'ended' ? ' (đã kết thúc)' : ''}</option>
                ))}
              </Select>
            </FormField>

            {template && classItem && (
              <FormField label={TARGET_LABELS[template]} htmlFor="zalo-target" required error={errors.target}>
                {options.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-500">
                    Lớp này chưa có đối tượng phù hợp với mẫu đã chọn.
                  </p>
                ) : (
                  <Select id="zalo-target" value={targetKey} onChange={(e) => setTargetKey(e.target.value)} error={errors.target}>
                    <option value="">-- Chọn --</option>
                    {options.map((o) => (
                      <option key={o.key} value={o.key}>{o.label}</option>
                    ))}
                  </Select>
                )}
              </FormField>
            )}
          </div>

          <p className="text-xs text-slate-500">Thông báo chỉ gửi một chiều theo mẫu, người nhận không trả lời được trên hệ thống.</p>
          <div className="flex justify-end border-t border-slate-100 pt-4">
            <Button onClick={goNext}>Tiếp tục</Button>
          </div>
        </div>
      ) : (
        <>
          <p className="mb-4 text-sm text-slate-600">
            Mẫu: <strong className="text-ink">{ZALO_TEMPLATES[template]}</strong> · Lớp {classItem.name} · {option.label}
          </p>
          <ZaloComposer
            key={`${round}-${template}-${classId}-${targetKey}`}
            mode="page"
            template={template}
            classItem={classItem}
            target={option.target}
            allowManual={template === 'link' && option.target.linkType === 'class'}
            onStepChange={setStep}
            onBack={() => setStep(1)}
            onSent={handleSent}
          />
        </>
      )}
    </Card>
  )
}
