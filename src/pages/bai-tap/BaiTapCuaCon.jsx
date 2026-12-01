// Tab "Bài tập" của trang Học tập của con (/con?tab=bai-tap) – phụ huynh CHỈ XEM (UC10 – 10.2)
// 25/10/2026: không còn trang "Bài tập của con" riêng – gộp vào TrangHocTap.jsx, chỉ bài của lớp đang chọn.
// Props: memberships: [{ classItem, profile }] (lớp đang chọn của con)
// 14/10/2026: bài con ĐÃ NỘP có nút "Xem bài làm" -> hộp xem bài làm của con (câu trả lời, file, đáp án đã chọn), chỉ xem.
// Trắc nghiệm còn lượt làm lại thì chưa hiện đáp án (giống phía học sinh – BR-BT-42).
import { useState } from 'react'
import { useData } from '../../context/DataContext'
import { ASSIGNMENT_TYPES, getStudentAssignments, canSeeAnswers, attemptsUsed, maxAttemptsOf, resultText, formatDue, canSeeEssayKey } from '../../utils/assignments'
import Modal from '../../components/common/Modal'
import Button from '../../components/common/Button'
import StudentAssignmentList from './DanhSachBaiTapHocSinh'
import SubmissionView from './XemBaiLam'

export default function ChildAssignmentsTab({ memberships }) {
  const { db } = useData()
  const items = getStudentAssignments(db, memberships)
  const [viewing, setViewing] = useState(null) // bài đang xem: { assignment, classItem, profile, submission }

  return (
    <>
      <StudentAssignmentList items={items} showComment onView={setViewing} />

      {viewing && (
        <Modal
          open
          size="lg"
          title={`Bài làm của ${viewing.profile.fullName}`}
          onClose={() => setViewing(null)}
          footer={<Button variant="secondary" onClick={() => setViewing(null)}>Đóng</Button>}
        >
          <div className="space-y-3">
            <p className="text-sm text-slate-600">
              <strong className="text-ink">{viewing.assignment.title}</strong> · {viewing.classItem.name} · {ASSIGNMENT_TYPES[viewing.assignment.type].label} · Hạn
              nộp: {formatDue(viewing.assignment)}
            </p>
            {resultText(viewing.assignment, viewing.submission) && (
              <p className="text-sm">Kết quả: <strong>{resultText(viewing.assignment, viewing.submission)}</strong></p>
            )}
            {canSeeAnswers(viewing.assignment, viewing.submission) || viewing.classItem.status !== 'active' ? (
              <SubmissionView
                assignment={viewing.assignment}
                submission={viewing.submission}
                showKey={canSeeEssayKey(viewing.assignment) || viewing.classItem.status !== 'active'}
              />
            ) : (
              // Trắc nghiệm còn lượt làm lại: chưa cho xem đáp án
              <p className="text-sm text-slate-600">
                Con còn {maxAttemptsOf(viewing.assignment) - attemptsUsed(viewing.submission)} lần làm lại. Đáp án và bài làm chi tiết sẽ hiện khi con làm hết
                số lần hoặc khi hết hạn nộp.
              </p>
            )}
          </div>
        </Modal>
      )}
    </>
  )
}
