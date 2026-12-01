// Chi tiết tiền của 1 kỳ (tháng / đợt): số buổi tính tiền / mức phí, tiền gốc, điều chỉnh (kèm lý do), phải thu,
// đã thu, còn nợ, lịch sử thanh toán. Dùng chung cho gia sư (có nút Xóa) và học sinh / phụ huynh (chỉ xem).
// Props: classItem, fee (kết quả calcFee), paidLabel ('Đã thu' | 'Đã đóng'),
//        onDeleteAdjustment, onDeletePayment (không truyền -> không có nút Xóa)
import { Trash2 } from 'lucide-react'
import { formatMoney, formatDate, FEE_TYPES } from '../../utils/format'
import { PAYMENT_METHODS, formatSignedMoney } from '../../utils/fee'

function Row({ label, children, strong = false }) {
  return (
    <div className={`flex items-start justify-between gap-3 py-2 text-sm ${strong ? 'font-semibold' : ''}`}>
      <dt className={strong ? '' : 'text-slate-500'}>{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  )
}

export default function FeeMonthBreakdown({ classItem, fee, paidLabel = 'Đã thu', onDeleteAdjustment, onDeletePayment }) {
  return (
    <div className="space-y-4">
      <dl className="divide-y divide-slate-100">
        {classItem.feeType === 'per_session' ? (
          <Row label="Số buổi tính tiền">
            {fee.sessionCount} buổi × {fee.priceText}
          </Row>
        ) : fee.monthly ? (
          <>
            {/* Theo tháng: phí tháng × số tháng của kỳ; số buổi đã học chỉ để tham khảo */}
            <Row label="Số tháng">
              {fee.monthCount} tháng × {fee.priceText}
            </Row>
            <Row label="Số buổi đã học">{fee.counts.present} buổi</Row>
          </>
        ) : (
          <Row label="Mức phí">{fee.priceText}/{FEE_TYPES[classItem.feeType].unit}</Row>
        )}
        <Row label="Tiền gốc">{formatMoney(fee.baseAmount)}</Row>
        <Row label="Điều chỉnh">
          {fee.adjustments.length === 0 ? (
            <span className="text-slate-400">Không có</span>
          ) : (
            <ul className="space-y-1">
              {fee.adjustments.map((a) => (
                <li key={a.id} className="flex items-start justify-end gap-2">
                  <span>
                    <strong className={a.amount < 0 ? 'text-red-600' : 'text-brand-700'}>{formatSignedMoney(a.amount)}</strong>
                    {a.reason && <span className="block text-xs text-slate-500">{a.reason}</span>}
                  </span>
                  {onDeleteAdjustment && !fee.closed && (
                    <button
                      type="button"
                      onClick={() => onDeleteAdjustment(a)}
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Xóa điều chỉnh"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Row>
        <Row label="Phải thu" strong>{formatMoney(fee.totalAmount)}</Row>
        <Row label={paidLabel}><span className="text-brand-700">{formatMoney(fee.paidAmount)}</span></Row>
        <Row label="Còn nợ" strong>
          <span className={fee.remaining > 0 ? 'text-red-600' : ''}>{formatMoney(fee.remaining)}</span>
        </Row>
      </dl>

      <div>
        <p className="mb-1.5 text-sm font-medium">Lịch sử thanh toán</p>
        {fee.payments.length === 0 ? (
          <p className="text-sm text-slate-500">Chưa có khoản thu nào.</p>
        ) : (
          <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
            {fee.payments.map((p) => (
              <li key={p.id} className="flex items-start justify-between gap-2 px-3 py-2 text-sm">
                <div className="min-w-0">
                  <p>
                    <strong>{formatMoney(p.amount)}</strong> · {formatDate(p.paidAt)}
                    {p.method && <span className="text-slate-500"> · {PAYMENT_METHODS[p.method]}</span>}
                  </p>
                  {p.note && <p className="text-xs break-words text-slate-500">{p.note}</p>}
                </div>
                {onDeletePayment && (
                  <button
                    type="button"
                    onClick={() => onDeletePayment(p)}
                    className="inline-flex shrink-0 items-center gap-1 rounded px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={14} /> Xóa
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
