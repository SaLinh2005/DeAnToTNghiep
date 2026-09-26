// Hiển thị thông tin dạng "Nhãn: Giá trị" (đặt trong thẻ <dl className="divide-y ...">)
// Giá trị trống (null / '') tự hiện "Chưa cập nhật".
// Cách dùng: <InfoRow label="Trường" value={profile.school} />
//        hoặc <InfoRow label="Trạng thái"><Badge>...</Badge></InfoRow>
export function EmptyText() {
  return <span className="font-normal text-slate-400">Chưa cập nhật</span>
}

export default function InfoRow({ label, value, children }) {
  const content = children !== undefined ? children : value
  const isEmpty = content === null || content === undefined || content === ''
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-sm font-medium break-words sm:col-span-2">{isEmpty ? <EmptyText /> : content}</dd>
    </div>
  )
}
