// =====================================================================
// TÀI KHOẢN NGÂN HÀNG + MÃ QR NHẬN HỌC PHÍ (25/10/2026)
// - Gia sư nhập ở trang Thông tin cá nhân: users[].bankAccount = { bankBin, accountNumber, accountName } | null
// - Hệ thống TỰ TẠO mã QR theo chuẩn VietQR (NAPAS) từ tài khoản này -> app ngân hàng quét là ra đúng người nhận.
//   (Thay cho cách tải ảnh QR lên – users[].paymentQr cũ không dùng nữa.)
// - KHÔNG thanh toán online: chuyển khoản xong gia sư tự ghi nhận thanh toán.
// Thư viện vẽ mã QR: qrcode (npm).
// =====================================================================
import QRCode from 'qrcode'
import { normalizeText } from './format'

// Các ngân hàng hay dùng: mã BIN (6 số) theo NAPAS + tên ngắn
export const BANKS = [
  { bin: '970436', name: 'Vietcombank' },
  { bin: '970415', name: 'VietinBank' },
  { bin: '970418', name: 'BIDV' },
  { bin: '970405', name: 'Agribank' },
  { bin: '970407', name: 'Techcombank' },
  { bin: '970422', name: 'MB Bank' },
  { bin: '970416', name: 'ACB' },
  { bin: '970432', name: 'VPBank' },
  { bin: '970403', name: 'Sacombank' },
  { bin: '970423', name: 'TPBank' },
]

export function bankName(bin) {
  return BANKS.find((b) => b.bin === bin)?.name || ''
}

export const ACCOUNT_NAME_MAX = 50

// ----- Kiểm tra form tài khoản ngân hàng. Trả về object lỗi ({} = hợp lệ) -----
export function validateBankForm(form) {
  const errors = {}
  if (!form.bankBin) errors.bankBin = 'Vui lòng chọn ngân hàng.'
  const number = form.accountNumber.replace(/\s/g, '')
  if (!number) errors.accountNumber = 'Vui lòng nhập số tài khoản.'
  else if (!/^\d{6,19}$/.test(number)) errors.accountNumber = 'Số tài khoản gồm 6 đến 19 chữ số.'
  if (!form.accountName.trim()) errors.accountName = 'Vui lòng nhập tên chủ tài khoản.'
  return errors
}

// Dữ liệu lưu: bỏ khoảng trắng của số TK; tên chủ TK viết HOA không dấu như trên thẻ ngân hàng
export function bankFromForm(form) {
  return {
    bankBin: form.bankBin,
    accountNumber: form.accountNumber.replace(/\s/g, ''),
    accountName: normalizeText(form.accountName.trim()).toUpperCase(),
  }
}

// ----- Nội dung mã VietQR (chuẩn EMVCo) -----
// Mỗi trường = mã 2 số + độ dài 2 số + giá trị
function field(id, value) {
  return `${id}${String(value.length).padStart(2, '0')}${value}`
}

// Mã kiểm tra CRC16-CCITT (bắt buộc ở cuối mã QR)
function crc16(text) {
  let crc = 0xffff
  for (let i = 0; i < text.length; i += 1) {
    crc ^= text.charCodeAt(i) << 8
    for (let j = 0; j < 8; j += 1) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1
      crc &= 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

export function vietQrPayload(bank) {
  const receiver = field('00', bank.bankBin) + field('01', bank.accountNumber) // ngân hàng + số tài khoản
  const merchant = field('00', 'A000000727') + field('01', receiver) + field('02', 'QRIBFTTA') // NAPAS, chuyển tới tài khoản
  const body =
    field('00', '01') + // phiên bản
    field('01', '11') + // mã QR tĩnh (dùng nhiều lần, người chuyển tự nhập số tiền)
    field('38', merchant) +
    field('53', '704') + // tiền Việt Nam
    field('58', 'VN') +
    '6304'
  return body + crc16(body)
}

// Ảnh mã QR (dataUrl PNG) của 1 tài khoản ngân hàng
export function bankQrDataUrl(bank) {
  return QRCode.toDataURL(vietQrPayload(bank), { margin: 1, width: 320 })
}
