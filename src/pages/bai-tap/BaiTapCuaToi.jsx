// Tab "Bài tập" của trang Học tập của tôi (/hoc-tap?tab=bai-tap) – UC10 Làm bài tập.
// 25/10/2026: không còn trang "Bài tập của tôi" riêng – gộp vào trang Học tập của tôi (TrangHocTap.jsx), chỉ bài của lớp đang chọn.
// Chỉ bài ĐÃ GIAO cho chính mình; bấm bài -> trang làm bài /hoc-tap/bai-tap/:id.
// 26/10/2026: bài Cần làm có nút "Bắt đầu làm bài" ngay trên dòng: bấm là vào làm luôn
//   (trắc nghiệm có thời gian: bắt đầu tính giờ ngay, như bấm "Bắt đầu làm bài" trong trang làm bài).
// Props: memberships: [{ classItem, profile }] (lớp đang chọn)
import { useNavigate } from 'react-router-dom'
import { useData } from '../../context/DataContext'
import { getStudentAssignments, getAttempt, createAttempt } from '../../utils/assignments'
import StudentAssignmentList from './DanhSachBaiTapHocSinh'

export default function MyAssignmentsTab({ memberships }) {
  const { db, setDb } = useData()
  const navigate = useNavigate()
  const items = getStudentAssignments(db, memberships)

  function handleStart({ assignment, profile }) {
    // Bài có giới hạn thời gian (trắc nghiệm hoặc tự luận): ghi giờ bắt đầu (nếu chưa bắt đầu)
    if (assignment.timeLimit) {
      setDb((old) =>
        getAttempt(old, assignment.id, profile.id)
          ? old
          : { ...old, quizAttempts: [...(old.quizAttempts || []), createAttempt(assignment, profile.id)] }
      )
    }
    navigate(`/hoc-tap/bai-tap/${assignment.id}`)
  }

  return <StudentAssignmentList items={items} linkTo={(a) => `/hoc-tap/bai-tap/${a.id}`} onStart={handleStart} />
}
