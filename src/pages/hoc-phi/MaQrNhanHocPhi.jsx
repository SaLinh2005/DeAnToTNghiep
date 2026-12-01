// Tài khoản ngân hàng + mã QR nhận học phí của gia sư (mỗi gia sư 1 tài khoản, dùng chung mọi lớp).
// 25/10/2026: gia sư NHẬP tài khoản ngân hàng (users[].bankAccount = { bankBin, accountNumber, accountName } | null),
// hệ thống TỰ TẠO mã QR VietQR từ tài khoản đó (utils/bankQr.js) – thay cho cách tải ảnh QR lên trước đây.
// - BankAccountView, BankAccountFields: gia sư xem / sửa ở trang Thông tin cá nhân (/tai-khoan) – 31/10/2026 gộp vào form "Chỉnh sửa" chung.
// - PaymentQrView: học sinh / phụ huynh xem mã QR + số tài khoản của gia sư các lớp mình học (chỉ xem).
// - BankQrImage, BankInfo: dùng lại ở Phiếu học phí.
// KHÔNG có thanh toán online: chuyển khoản xong gia sư tự ghi nhận thanh toán.
import { useEffect, useState } from 'react'
import { QrCode } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { BANKS, bankName, bankQrDataUrl, ACCOUNT_NAME_MAX } from '../../utils/bankQr'
import Card from '../../components/common/Card'
import FormField from '../../components/common/FormField'
import TextInput from '../../components/common/TextInput'
import Select from '../../components/common/Select'

// Ảnh mã QR tạo từ tài khoản ngân hàng. className: cỡ ảnh (mặc định khung 44)
export function BankQrImage({ bank, alt, className = 'h-44 w-44 rounded-lg border border-slate-200 p-2' }) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    let alive = true
    bankQrDataUrl(bank).then((url) => alive && setSrc(url))
    return () => {
      alive = false
    }
  }, [bank.bankBin, bank.accountNumber])
  if (!src) return <div className={`${className} bg-slate-50`} />
  return <img src={src} alt={alt} className={`${className} bg-white object-contain`} />
}

// 3 dòng: Ngân hàng / Số tài khoản / Chủ tài khoản
export function BankInfo({ bank, className = 'text-sm' }) {
  return (
    <dl className={`space-y-0.5 ${className}`}>
      <div><dt className="inline text-slate-500">Ngân hàng: </dt><dd className="inline font-medium">{bankName(bank.bankBin)}</dd></div>
      <div><dt className="inline text-slate-500">Số tài khoản: </dt><dd className="inline font-medium">{bank.accountNumber}</dd></div>
      <div><dt className="inline text-slate-500">Chủ tài khoản: </dt><dd className="inline font-medium">{bank.accountName}</dd></div>
    </dl>
  )
}

// Form trống của tài khoản ngân hàng
export const emptyBankForm = { bankBin: '', accountNumber: '', accountName: '' }

// ----- Gia sư – CHẾ ĐỘ XEM ở trang Thông tin cá nhân: mã QR + thông tin tài khoản (không có nút Sửa / Xóa riêng) -----
// 31/10/2026: sửa tài khoản bằng nút "Chỉnh sửa" chung của trang, lưu cùng nút "Lưu" (bỏ nút Sửa / Xóa / Thêm tài khoản riêng).
export function BankAccountView({ bank }) {
  if (!bank) {
    return (
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="grid h-32 w-32 place-items-center rounded-lg border border-dashed border-slate-300 text-slate-400">
          <QrCode size={32} />
        </div>
        <p className="text-sm text-slate-500">
          Chưa có tài khoản. Bấm "Chỉnh sửa" để thêm, hệ thống tự tạo mã QR để học sinh, phụ huynh quét chuyển khoản học phí.
        </p>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
      <BankQrImage bank={bank} alt="Mã QR nhận học phí của bạn" />
      <div className="space-y-3">
        <BankInfo bank={bank} />
      </div>
    </div>
  )
}

// ----- Gia sư – CHẾ ĐỘ SỬA: 3 ô Ngân hàng / Số tài khoản / Chủ tài khoản nằm trong form Thông tin cá nhân -----
// Để trống cả 3 ô = không có tài khoản nhận học phí (thay cho nút Xóa cũ).
export function BankAccountFields({ form, errors, onChange }) {
  return (
    <>
      <FormField label="Ngân hàng" htmlFor="bank-bin" error={errors.bankBin}>
        <Select id="bank-bin" value={form.bankBin} onChange={(e) => onChange('bankBin', e.target.value)} error={errors.bankBin}>
          <option value="">-- Chọn ngân hàng --</option>
          {BANKS.map((b) => (
            <option key={b.bin} value={b.bin}>{b.name}</option>
          ))}
        </Select>
      </FormField>
      <FormField label="Số tài khoản" htmlFor="bank-number" error={errors.accountNumber}>
        <TextInput
          id="bank-number"
          inputMode="numeric"
          maxLength={24}
          value={form.accountNumber}
          onChange={(e) => onChange('accountNumber', e.target.value)}
          error={errors.accountNumber}
          placeholder="vd: 0123456789"
        />
      </FormField>
      <FormField label="Chủ tài khoản" htmlFor="bank-name" error={errors.accountName} hint="Tự đổi thành chữ in hoa không dấu như trên thẻ.">
        <TextInput
          id="bank-name"
          maxLength={ACCOUNT_NAME_MAX}
          value={form.accountName}
          onChange={(e) => onChange('accountName', e.target.value)}
          error={errors.accountName}
          placeholder="vd: NGUYEN THI LAN"
        />
      </FormField>
    </>
  )
}

// ----- Học sinh / phụ huynh: xem tài khoản + mã QR của gia sư các lớp đang học -----
// memberships: [{ classItem, profile }]
export function PaymentQrView({ memberships }) {
  const { db } = useData()
  const tutorIds = [...new Set(memberships.map((m) => m.classItem.tutorId))]
  const tutors = db.users.filter((u) => tutorIds.includes(u.id) && u.bankAccount)
  if (tutors.length === 0) return null

  return (
    <Card title="Chuyển khoản học phí">
      <div className="flex flex-wrap gap-6">
        {tutors.map((tutor) => (
          <div key={tutor.id} className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <BankQrImage bank={tutor.bankAccount} alt={`Mã QR của gia sư ${tutor.fullName}`} />
            <div>
              <p className="mb-1 text-sm font-semibold">Gia sư {tutor.fullName}</p>
              <BankInfo bank={tutor.bankAccount} />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-slate-500">Quét mã hoặc chuyển khoản theo số tài khoản. Chuyển xong gia sư sẽ ghi nhận khoản đã đóng.</p>
    </Card>
  )
}
