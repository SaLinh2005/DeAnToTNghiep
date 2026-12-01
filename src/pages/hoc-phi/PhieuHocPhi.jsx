// Nút "Phiếu học phí" (22/10/2026): bấm là TẢI NGAY ảnh PNG phiếu học phí của 1 học sinh trong 1 kỳ (html-to-image), không mở hộp xem trước.
// Phiếu được vẽ sẵn ở ngoài màn hình (người dùng không thấy) để chụp thành ảnh.
// Lớp theo buổi: đợt từ ngày – đến ngày, từng buổi (ngày, giờ, điểm danh, tính tiền), số buổi × mức phí.
// Lớp theo tháng / khóa: tháng, mức phí, các buổi đã học trong tháng (chỉ để xem).
// Sau đó: điều chỉnh, phải thu, đã đóng, còn lại, mã QR + tài khoản ngân hàng của gia sư (nếu có – 25/10/2026).
// Props: classItem, profile, fee (kết quả calcFee)
import { useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import { Receipt } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatMoney, formatDate, todayISO, normalizeText, FEE_TYPES } from '../../utils/format'
import { formatDayDate } from '../../utils/dates'
import { attendanceOption } from '../../utils/sessions'
import { formatSignedMoney } from '../../utils/fee'
import Button from '../../components/common/Button'
import { BankQrImage, BankInfo } from './MaQrNhanHocPhi'

// 1 dòng tiền ở phần tổng
function MoneyRow({ label, children, strong = false }) {
  return (
    <div className={`flex justify-between gap-4 py-1 ${strong ? 'font-semibold' : ''}`}>
      <span className={strong ? '' : 'text-slate-600'}>{label}</span>
      <span className="text-right">{children}</span>
    </div>
  )
}

export default function FeeReceiptButton({ classItem, profile, fee }) {
  const { db } = useData()
  const { showToast } = useToast()
  const receiptRef = useRef(null)
  const [exporting, setExporting] = useState(false)

  const tutor = db.users.find((u) => u.id === classItem.tutorId)
  const bank = tutor?.bankAccount || null // tài khoản ngân hàng nhận học phí của gia sư
  const rows = fee.rows

  // Tên tệp: Phieu-hoc-phi-nguyen-van-an-2026-09-15.png
  const fileName = `Phieu-hoc-phi-${normalizeText(profile.fullName).replace(/\s+/g, '-')}-${fee.key}`

  // Chụp khung phiếu thành ảnh PNG rồi tải về máy
  async function exportImage() {
    setExporting(true)
    try {
      const node = receiptRef.current
      const dataUrl = await toPng(node, { backgroundColor: '#ffffff', pixelRatio: 2, width: node.scrollWidth, height: node.scrollHeight })
      const link = document.createElement('a')
      link.href = dataUrl
      link.download = `${fileName}.png`
      link.click()
      showToast('Đã tải phiếu học phí')
    } catch {
      showToast('Không xuất được ảnh. Vui lòng thử lại.', 'error')
    }
    setExporting(false)
  }

  return (
    <>
      <Button variant="secondary" onClick={exportImage} loading={exporting}>
        <Receipt size={16} /> Tải phiếu học phí
      </Button>
      {/* Phiếu vẽ ngoài màn hình, chỉ dùng để chụp ảnh */}
      <div aria-hidden="true" className="pointer-events-none fixed top-0 -left-[10000px]">
        <div ref={receiptRef} className="w-[600px] bg-white p-6 text-sm text-ink">
          {/* ----- Đầu phiếu ----- */}
          <div className="mb-4 border-b-2 border-brand-700 pb-3 text-center">
            <p className="text-xs tracking-widest text-slate-500 uppercase">Sổ Gia Sư</p>
            <h2 className="mt-1 text-xl font-bold text-brand-700">PHIẾU HỌC PHÍ</h2>
            <p className="mt-1 font-medium">{fee.label}</p>
            {!fee.closed && <p className="mt-1 text-xs text-amber-700">Tạm tính – chưa chốt, số tiền có thể thay đổi</p>}
          </div>

          <div className="mb-4 grid grid-cols-2 gap-x-4 gap-y-1">
            <p><span className="text-slate-500">Gia sư:</span> {tutor?.fullName}</p>
            <p><span className="text-slate-500">Lớp:</span> {classItem.name}</p>
            <p><span className="text-slate-500">Học sinh:</span> <strong>{profile.fullName}</strong></p>
            <p><span className="text-slate-500">Hình thức:</span> {FEE_TYPES[classItem.feeType].label}</p>
          </div>

          {/* ----- Bảng buổi học ----- */}
          {rows.length > 0 && (
            <table className="mb-4 w-full border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-left">
                  <th className="border border-slate-200 px-2 py-1.5 text-center">STT</th>
                  <th className="border border-slate-200 px-2 py-1.5">Ngày</th>
                  <th className="border border-slate-200 px-2 py-1.5">Giờ</th>
                  <th className="border border-slate-200 px-2 py-1.5">Điểm danh</th>
                  {fee.perSession && <th className="border border-slate-200 px-2 py-1.5 text-right">Tính tiền</th>}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, index) => (
                  <tr key={r.session.id}>
                    <td className="border border-slate-200 px-2 py-1 text-center">{index + 1}</td>
                    <td className="border border-slate-200 px-2 py-1">
                      {formatDayDate(r.session.date)}
                      {r.session.type === 'makeup' && <span className="text-slate-500"> (buổi thêm)</span>}
                    </td>
                    <td className="border border-slate-200 px-2 py-1">{r.session.start} – {r.session.end}</td>
                    <td className="border border-slate-200 px-2 py-1">{r.status ? attendanceOption(r.status).label : 'Chưa điểm danh'}</td>
                    {fee.perSession && (
                      <td className="border border-slate-200 px-2 py-1 text-right">
                        {r.charged ? formatMoney(r.price ?? 0) : <span className="text-slate-400">Không tính</span>}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* ----- Tổng tiền ----- */}
          <div className="ml-auto max-w-xs">
            {fee.perSession ? (
              <MoneyRow label="Số buổi tính tiền">{fee.sessionCount} buổi × {fee.priceText}</MoneyRow>
            ) : fee.monthly ? (
              <>
                <MoneyRow label="Số tháng">{fee.monthCount} tháng × {fee.priceText}</MoneyRow>
                <MoneyRow label="Số buổi đã học">{fee.counts.present} buổi</MoneyRow>
              </>
            ) : (
              <MoneyRow label="Mức phí">{fee.priceText}/{FEE_TYPES[classItem.feeType].unit}</MoneyRow>
            )}
            <MoneyRow label="Tiền gốc">{formatMoney(fee.baseAmount)}</MoneyRow>
            {fee.adjustments.map((a) => (
              <MoneyRow key={a.id} label={a.reason ? `Điều chỉnh (${a.reason})` : 'Điều chỉnh'}>{formatSignedMoney(a.amount)}</MoneyRow>
            ))}
            <div className="mt-1 border-t border-slate-300 pt-1">
              <MoneyRow label="Phải thu" strong>{formatMoney(fee.totalAmount)}</MoneyRow>
              <MoneyRow label="Đã đóng">{formatMoney(fee.paidAmount)}</MoneyRow>
              <MoneyRow label="Còn lại" strong>
                <span className={fee.remaining > 0 ? 'text-red-600' : 'text-brand-700'}>{formatMoney(fee.remaining)}</span>
              </MoneyRow>
            </div>
          </div>

          {/* ----- Mã QR + tài khoản ngân hàng + ngày lập ----- */}
          <div className="mt-5 flex items-end justify-between gap-4 border-t border-slate-200 pt-4">
            {bank ? (
              <div className="flex items-center gap-3">
                <BankQrImage bank={bank} alt="Mã QR nhận học phí" className="h-28 w-28" />
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase text-brand-700">Chuyển khoản học phí</p>
                  <BankInfo bank={bank} className="text-xs" />
                  <p className="mt-1 text-xs text-slate-500">Quét mã QR hoặc chuyển theo số tài khoản.</p>
                </div>
              </div>
            ) : (
              <span />
            )}
            <p className="text-xs text-slate-500">Ngày lập phiếu: {formatDate(todayISO())}</p>
          </div>
        </div>
      </div>
    </>
  )
}
