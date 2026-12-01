// Các ô nhập của hồ sơ học sinh – dùng chung cho:
//   - Trang Thêm / Sửa hồ sơ (đầy đủ)
//   - Modal "Thêm học sinh" của lớp (rút gọn: compact = true)
// Chỉ bắt buộc Họ tên. Trường bỏ trống lưu null.
// 20/11/2026: NHIỀU PHỤ HUYNH – mỗi dòng Tên phụ huynh + SĐT phụ huynh, nút "Thêm phụ huynh" / "Xóa";
//   dòng để trống cả 2 ô tự bỏ khi lưu. Lưu vào profile.parents = [{ id, name, phone }].
import { Plus, Trash2 } from 'lucide-react'
import {
  validateFullName, validatePhoneFormat, validateBirthYear, FULL_NAME_MAX, SHORT_TEXT_MAX, GRADE_MAX, NOTE_MAX,
} from '../../utils/validation'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import TextArea from '../../components/common/TextArea'

export const emptyProfileForm = {
  fullName: '',
  birthYear: '',
  school: '',
  grade: '',
  phone: '',
  address: '', // địa chỉ (22/11/2026 – không bắt buộc)
  parents: [], // phụ huynh: [{ id, name, phone }] – form trống thêm sẵn 1 dòng (newProfileForm)
  note: '',
}

export const PARENTS_MAX = 5 // tối đa 5 phụ huynh / hồ sơ
export const ADDRESS_MAX = 200 // địa chỉ học sinh

// 1 dòng phụ huynh trống
export function newParentRow() {
  return { id: `ph${Date.now()}${Math.floor(Math.random() * 1000)}`, name: '', phone: '' }
}

// Form trống để tạo hồ sơ mới: có sẵn 1 dòng phụ huynh
export function newProfileForm() {
  return { ...emptyProfileForm, parents: [newParentRow()] }
}

// Danh sách phụ huynh của 1 hồ sơ (đọc được cả dữ liệu cũ parentName / parentPhone)
export function profileParents(profile) {
  if (Array.isArray(profile.parents)) return profile.parents
  if (profile.parentName || profile.parentPhone) return [{ id: `ph_${profile.id}`, name: profile.parentName, phone: profile.parentPhone }]
  return []
}

// Hồ sơ có sẵn -> giá trị form
export function formFromProfile(profile) {
  return {
    fullName: profile.fullName,
    birthYear: profile.birthYear ? String(profile.birthYear) : '',
    school: profile.school || '',
    grade: profile.grade || '',
    phone: profile.phone || '',
    address: profile.address || '',
    // Chưa có phụ huynh nào thì để sẵn 1 dòng trống
    parents: profileParents(profile).length > 0
      ? profileParents(profile).map((x) => ({ id: x.id, name: x.name || '', phone: x.phone || '' }))
      : [newParentRow()],
    note: profile.note || '',
  }
}

// Kiểm tra form, trả về object lỗi. Lỗi SĐT phụ huynh: parents = câu lỗi của dòng đầu tiên sai ('' nếu không lỗi),
// parentRows = { idDòng: câu lỗi } để tô đỏ đúng dòng.
export function validateProfileForm(form) {
  const parentRows = {}
  form.parents.forEach((x) => {
    const message = validatePhoneFormat(x.phone)
    if (message) parentRows[x.id] = message
  })
  return {
    fullName: validateFullName(form.fullName),
    birthYear: validateBirthYear(form.birthYear),
    phone: validatePhoneFormat(form.phone),
    parents: Object.values(parentRows)[0] || '',
    // Chỉ gửi parentRows khi có lỗi (hasErrors coi object là có lỗi)
    ...(Object.keys(parentRows).length > 0 ? { parentRows } : {}),
  }
}

// Giá trị form -> dữ liệu hồ sơ để lưu (trống -> null)
export function profileDataFromForm(form) {
  const clean = (text) => text.trim() || null
  return {
    fullName: form.fullName.trim(),
    birthYear: form.birthYear.trim() ? Number(form.birthYear) : null,
    school: clean(form.school),
    grade: clean(form.grade),
    phone: clean(form.phone),
    address: clean(form.address || ''),
    // Bỏ dòng phụ huynh để trống cả tên và SĐT
    parents: form.parents
      .filter((x) => x.name.trim() || x.phone.trim())
      .map((x) => ({ id: x.id, name: clean(x.name), phone: clean(x.phone) })),
    note: clean(form.note),
  }
}

// Các dòng phụ huynh. Đổi danh sách -> gọi onChange như 1 ô nhập tên 'parents' (form cha xử lý chung)
function ParentRows({ parents, rowErrors = {}, onChange }) {
  function change(list) {
    onChange({ target: { name: 'parents', value: list } })
  }
  function update(id, field, value) {
    change(parents.map((x) => (x.id === id ? { ...x, [field]: value } : x)))
  }

  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">Phụ huynh</p>
      <div className="space-y-2">
        {parents.map((x, index) => (
          <div key={x.id}>
            <div className="flex items-start gap-2">
              <TextInput
                maxLength={FULL_NAME_MAX}
                value={x.name}
                onChange={(e) => update(x.id, 'name', e.target.value)}
                placeholder="Tên phụ huynh, vd: Nguyễn Văn Tâm"
                aria-label={`Tên phụ huynh ${index + 1}`}
              />
              <TextInput
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={x.phone}
                onChange={(e) => update(x.id, 'phone', e.target.value)}
                error={rowErrors[x.id]}
                placeholder="SĐT, vd: 0905999000"
                aria-label={`SĐT phụ huynh ${index + 1}`}
                className="sm:max-w-44"
              />
              {parents.length > 1 && (
                <button
                  type="button"
                  onClick={() => change(parents.filter((p) => p.id !== x.id))}
                  className="shrink-0 rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  aria-label={`Xóa phụ huynh ${index + 1}`}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
            {rowErrors[x.id] && <p className="mt-1 text-sm text-red-600">{rowErrors[x.id]}</p>}
          </div>
        ))}
      </div>
      {parents.length < PARENTS_MAX && (
        <button
          type="button"
          onClick={() => change([...parents, newParentRow()])}
          className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline"
        >
          <Plus size={14} /> Thêm phụ huynh
        </button>
      )}
    </div>
  )
}

export default function StudentProfileFields({ form, errors, onChange, compact = false }) {
  return (
    <div className="space-y-4">
      <FormField label="Họ tên học sinh" htmlFor="sp-fullName" required error={errors.fullName}>
        <TextInput
          id="sp-fullName"
          name="fullName"
          value={form.fullName}
          onChange={onChange}
          error={errors.fullName}
          maxLength={FULL_NAME_MAX}
          placeholder="vd: Nguyễn Hải Đăng"
          autoFocus
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        {!compact && (
          <FormField label="Năm sinh" htmlFor="sp-birthYear" error={errors.birthYear}>
            <TextInput
              id="sp-birthYear"
              name="birthYear"
              inputMode="numeric"
              maxLength={4}
              value={form.birthYear}
              onChange={onChange}
              error={errors.birthYear}
              placeholder="vd: 2011"
            />
          </FormField>
        )}
        {!compact && (
          <FormField label="Trường" htmlFor="sp-school">
            <TextInput id="sp-school" name="school" maxLength={SHORT_TEXT_MAX} value={form.school} onChange={onChange} placeholder="vd: THCS Nguyễn Huệ" />
          </FormField>
        )}
        <FormField label="Lớp" htmlFor="sp-grade">
          <TextInput id="sp-grade" name="grade" maxLength={GRADE_MAX} value={form.grade} onChange={onChange} placeholder="vd: Lớp 9" />
        </FormField>
        <FormField label="SĐT học sinh" htmlFor="sp-phone" error={errors.phone}>
          <TextInput
            id="sp-phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={form.phone}
            onChange={onChange}
            error={errors.phone}
            placeholder="vd: 0978333444"
          />
        </FormField>
      </div>

      {!compact && (
        <FormField label="Địa chỉ" htmlFor="sp-address">
          <TextInput id="sp-address" name="address" maxLength={ADDRESS_MAX} value={form.address} onChange={onChange} placeholder="vd: 12 Lê Lợi, Quận 1" />
        </FormField>
      )}

      <ParentRows parents={form.parents} rowErrors={errors.parentRows} onChange={onChange} />

      {!compact && (
        <FormField label="Ghi chú" htmlFor="sp-note">
          <TextArea id="sp-note" name="note" maxLength={NOTE_MAX} value={form.note} onChange={onChange} placeholder="vd: Hơi yếu phần hình học" />
        </FormField>
      )}
    </div>
  )
}
