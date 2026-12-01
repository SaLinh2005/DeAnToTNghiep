// Dạy học – Nhận xét (/day-hoc/nhan-xet) – UC13.
// Trang chỉ có Nhật ký học tập (NhatKyHocTap.jsx): bảng theo buổi của từng học sinh (ý thức, nhận xét)
// + khung "Nhận xét giai đoạn" dưới bảng (20/11/2026 – thay Tổng kết tháng).
import PageHeader from '../../components/common/PageHeader'
import LearningJournal from './NhatKyHocTap'

export default function CommentListPage() {
  return (
    <>
      <PageHeader
        title="Nhận xét"
        description="Nhận xét theo từng buổi và theo giai đoạn của học sinh các lớp bạn dạy."
      />
      <LearningJournal />
    </>
  )
}
