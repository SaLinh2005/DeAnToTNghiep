// Các ô nhập của hồ sơ học sinh – dùng chung cho:
//   - Trang Thêm / Sửa hồ sơ (đầy đủ)
//   - Modal "Thêm học sinh" của lớp (rút gọn: compact = true)
// Chỉ bắt buộc Họ tên. Trường bỏ trống lưu null.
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
  parentName: '',
  parentPhone: '',
  note: '',
}

// Hồ sơ có sẵn -> giá trị form
export function formFromProfile(profile) {
  return {
    fullName: profile.fullName,
    birthYear: profile.birthYear ? String(profile.birthYear) : '',
    school: profile.school || '',
    grade: profile.grade || '',
    phone: profile.phone || '',
    parentName: profile.parentName || '',
    parentPhone: profile.parentPhone || '',
    note: profile.note || '',
  }
}

// Kiểm tra form, trả về object lỗi
export function validateProfileForm(form) {
  return {
    fullName: validateFullName(form.fullName),
    birthYear: validateBirthYear(form.birthYear),
    phone: validatePhoneFormat(form.phone),
    parentPhone: validatePhoneFormat(form.parentPhone),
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
    parentName: clean(form.parentName),
    parentPhone: clean(form.parentPhone),
    note: clean(form.note),
  }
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
        <FormField label="Lớp/khối" htmlFor="sp-grade">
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
        <FormField label="Tên phụ huynh" htmlFor="sp-parentName">
          <TextInput id="sp-parentName" name="parentName" maxLength={FULL_NAME_MAX} value={form.parentName} onChange={onChange} placeholder="vd: Nguyễn Văn Tâm" />
        </FormField>
        <FormField label="SĐT phụ huynh" htmlFor="sp-parentPhone" error={errors.parentPhone}>
          <TextInput
            id="sp-parentPhone"
            name="parentPhone"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={form.parentPhone}
            onChange={onChange}
            error={errors.parentPhone}
            placeholder="vd: 0905999000"
          />
        </FormField>
      </div>

      {!compact && (
        <FormField label="Ghi chú" htmlFor="sp-note">
          <TextArea id="sp-note" name="note" maxLength={NOTE_MAX} value={form.note} onChange={onChange} placeholder="vd: Hơi yếu phần hình học" />
        </FormField>
      )}
    </div>
  )
}
