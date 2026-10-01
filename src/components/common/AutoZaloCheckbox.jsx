// Ô tick "Tự động gửi thông báo qua Zalo" (mặc định đã tick) – dùng ở các form có gửi Zalo tự động:
// dời / hủy buổi, thêm buổi bù, sửa lịch cố định của lớp, giao bài tập.
// Bỏ tick thì lưu xong không gửi gì.
export default function AutoZaloCheckbox({ checked, onChange, hint, className = '' }) {
  return (
    <label className={`flex items-start gap-2 text-sm ${className}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
      />
      <span>
        Tự động gửi thông báo qua Zalo
        <span className="block text-xs text-slate-500">
          {hint || 'Gửi cho học sinh đang trong lớp và phụ huynh của các em khi lưu.'}
        </span>
      </span>
    </label>
  )
}
