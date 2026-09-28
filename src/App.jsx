// Khai báo toàn bộ đường dẫn (route) của website
import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { userMenu, adminMenu } from './components/layout/menuConfig'
import UserLayout from './components/layout/UserLayout'
import AdminLayout from './components/layout/AdminLayout'
import AuthLayout from './components/layout/AuthLayout'
import { RequireUser, RequireAdmin, RequireRelation, GuestOnly, RequireLogin } from './routes/guards'
import HomePage from './pages/HomePage'
import PlaceholderPage from './pages/PlaceholderPage'
import NotFoundPage from './pages/NotFoundPage'
import AdminHomePage from './pages/admin/AdminHomePage'
import AccountListPage from './pages/admin/AccountListPage'
import AccountDetailPage from './pages/admin/AccountDetailPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ProfilePage from './pages/account/ProfilePage'
import ClassListPage from './pages/classes/ClassListPage'
import ClassFormPage from './pages/classes/ClassFormPage'
import ClassDetailPage from './pages/classes/ClassDetailPage'
import StudentListPage from './pages/students/StudentListPage'
import StudentFormPage from './pages/students/StudentFormPage'
import StudentDetailPage from './pages/students/StudentDetailPage'
import JoinLinkPage from './pages/links/JoinLinkPage'
import TutorSchedulePage from './pages/sessions/TutorSchedulePage'
import SessionDetailPage from './pages/sessions/SessionDetailPage'
import MyClassesPage from './pages/learning/MyClassesPage'
import MyClassDetailPage from './pages/learning/MyClassDetailPage'
import MySchedulePage from './pages/learning/MySchedulePage'
import SessionViewPage from './pages/learning/SessionViewPage'
import ChildSchedulePage from './pages/learning/ChildSchedulePage'
import ChildProgressPage from './pages/learning/ChildProgressPage'
import ChangePasswordPage from './pages/account/ChangePasswordPage'
import TutorAssignmentsPage from './pages/assignments/TutorAssignmentsPage'
import AssignmentFormPage from './pages/assignments/AssignmentFormPage'
import AssignmentDetailPage from './pages/assignments/AssignmentDetailPage'
import MyAssignmentsPage from './pages/assignments/MyAssignmentsPage'
import DoAssignmentPage from './pages/assignments/DoAssignmentPage'
import ChildAssignmentsPage from './pages/assignments/ChildAssignmentsPage'
import TutorFeesPage from './pages/fees/TutorFeesPage'
import StudentFeeDetailPage from './pages/fees/StudentFeeDetailPage'
import MyFeesPage from './pages/fees/MyFeesPage'
import ChildFeesPage from './pages/fees/ChildFeesPage'
import CommentListPage from './pages/comments/CommentListPage'
import PeriodCommentFormPage from './pages/comments/PeriodCommentFormPage'
import PeriodCommentDetailPage from './pages/comments/PeriodCommentDetailPage'
import PeriodCommentPrintPage from './pages/comments/PeriodCommentPrintPage'
import ZaloPage from './pages/zalo/ZaloPage'
import Loading from './components/common/Loading'

// Trang Báo cáo (GĐ5h) dùng thư viện biểu đồ recharts khá nặng -> chỉ tải khi mở trang
const ReportPage = lazy(() => import('./pages/reports/ReportPage'))

// Lấy tất cả mục menu có "phase" (chưa làm) để tạo trang tạm
function placeholderRoutes(menu) {
  return menu.flatMap((group) =>
    group.items
      .filter((item) => item.phase)
      .map((item) => (
        <Route
          key={item.path}
          path={item.path}
          element={
            <RequireRelation relation={group.relation}>
              <PlaceholderPage title={item.label} phase={item.phase} />
            </RequireRelation>
          }
        />
      ))
  )
}

// Trang thuộc nhóm "Dạy học": chỉ người đã tạo ít nhất 1 lớp mới vào được
function tutorOnly(page) {
  return <RequireRelation relation="tutor">{page}</RequireRelation>
}

// Trang thuộc nhóm "Học tập": chỉ tài khoản đang học ít nhất 1 lớp
function studentOnly(page) {
  return <RequireRelation relation="student">{page}</RequireRelation>
}

// Trang thuộc nhóm "Con của tôi": chỉ tài khoản đã liên kết ít nhất 1 học sinh
function parentOnly(page) {
  return <RequireRelation relation="parent">{page}</RequireRelation>
}

export default function App() {
  return (
    <Routes>
      {/* ----- Đăng nhập / Đăng ký / Quên mật khẩu (chỉ khi chưa đăng nhập) ----- */}
      <Route
        element={
          <GuestOnly>
            <AuthLayout />
          </GuestOnly>
        }
      >
        <Route path="/dang-nhap" element={<LoginPage />} />
        <Route path="/dang-ky" element={<RegisterPage />} />
        <Route path="/quen-mat-khau" element={<ForgotPasswordPage />} />
      </Route>

      {/* ----- Mở link liên kết (UC2): cần đăng nhập, mọi loại tài khoản ----- */}
      <Route
        element={
          <RequireLogin>
            <AuthLayout />
          </RequireLogin>
        }
      >
        <Route path="/lien-ket/:code" element={<JoinLinkPage />} />
      </Route>

      {/* ----- Khu vực Admin ----- */}
      <Route
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route path="/admin" element={<AdminHomePage />} />
        <Route path="/admin/tai-khoan" element={<AccountListPage />} />
        <Route path="/admin/tai-khoan/:id" element={<AccountDetailPage />} />
        <Route path="/admin/tai-khoan-ca-nhan" element={<ProfilePage />} />
        <Route path="/admin/doi-mat-khau" element={<ChangePasswordPage />} />
        {placeholderRoutes(adminMenu)}
      </Route>

      {/* ----- Khu vực người dùng thường ----- */}
      <Route
        element={
          <RequireUser>
            <UserLayout />
          </RequireUser>
        }
      >
        <Route path="/" element={<HomePage />} />
        <Route path="/tao-lop" element={<ClassFormPage key="create" />} />

        {/* Dạy học – Lớp học (UC4) */}
        <Route path="/day-hoc/lop" element={tutorOnly(<ClassListPage />)} />
        <Route path="/day-hoc/lop/:id" element={tutorOnly(<ClassDetailPage />)} />
        <Route path="/day-hoc/lop/:id/sua" element={tutorOnly(<ClassFormPage key="edit" />)} />

        {/* Dạy học – Lịch dạy, buổi học (UC6, UC7, UC8) */}
        <Route path="/day-hoc/lich" element={tutorOnly(<TutorSchedulePage />)} />
        <Route path="/day-hoc/buoi/:id" element={tutorOnly(<SessionDetailPage />)} />

        {/* Dạy học – Bài tập (UC9) */}
        <Route path="/day-hoc/bai-tap" element={tutorOnly(<TutorAssignmentsPage />)} />
        <Route path="/day-hoc/bai-tap/moi" element={tutorOnly(<AssignmentFormPage key="create" />)} />
        <Route path="/day-hoc/bai-tap/:id" element={tutorOnly(<AssignmentDetailPage />)} />
        <Route path="/day-hoc/bai-tap/:id/sua" element={tutorOnly(<AssignmentFormPage key="edit" />)} />

        {/* Dạy học – Học phí (UC11) */}
        <Route path="/day-hoc/hoc-phi" element={tutorOnly(<TutorFeesPage />)} />
        <Route path="/day-hoc/hoc-phi/:classId/:studentId" element={tutorOnly(<StudentFeeDetailPage />)} />

        {/* Dạy học – Nhận xét (UC13), Gửi qua Zalo (UC16) */}
        <Route path="/day-hoc/nhan-xet" element={tutorOnly(<CommentListPage />)} />
        <Route path="/day-hoc/nhan-xet/moi" element={tutorOnly(<PeriodCommentFormPage key="create" />)} />
        <Route path="/day-hoc/nhan-xet/:id" element={tutorOnly(<PeriodCommentDetailPage />)} />
        <Route path="/day-hoc/nhan-xet/:id/sua" element={tutorOnly(<PeriodCommentFormPage key="edit" />)} />
        <Route path="/day-hoc/nhan-xet/:id/in" element={tutorOnly(<PeriodCommentPrintPage />)} />
        <Route path="/day-hoc/gui-zalo" element={tutorOnly(<ZaloPage />)} />

        {/* Dạy học – Báo cáo thống kê (UC12) */}
        <Route
          path="/day-hoc/bao-cao"
          element={tutorOnly(
            <Suspense fallback={<Loading />}>
              <ReportPage />
            </Suspense>
          )}
        />

        {/* Học tập – phía học sinh */}
        <Route path="/hoc-tap/lop" element={studentOnly(<MyClassesPage />)} />
        <Route path="/hoc-tap/lop/:id" element={studentOnly(<MyClassDetailPage />)} />
        <Route path="/hoc-tap/lich" element={studentOnly(<MySchedulePage />)} />
        <Route path="/hoc-tap/buoi/:id" element={studentOnly(<SessionViewPage mode="student" />)} />
        <Route path="/hoc-tap/bai-tap" element={studentOnly(<MyAssignmentsPage />)} />
        <Route path="/hoc-tap/bai-tap/:id" element={studentOnly(<DoAssignmentPage />)} />
        <Route path="/hoc-tap/hoc-phi" element={studentOnly(<MyFeesPage />)} />

        {/* Con của tôi – phía phụ huynh */}
        <Route path="/con/lich" element={parentOnly(<ChildSchedulePage />)} />
        <Route path="/con/qua-trinh" element={parentOnly(<ChildProgressPage />)} />
        <Route path="/con/buoi/:id" element={parentOnly(<SessionViewPage mode="parent" />)} />
        <Route path="/con/bai-tap" element={parentOnly(<ChildAssignmentsPage />)} />
        <Route path="/con/hoc-phi" element={parentOnly(<ChildFeesPage />)} />

        {/* Dạy học – Hồ sơ học sinh (UC5) */}
        <Route path="/day-hoc/hoc-sinh" element={tutorOnly(<StudentListPage />)} />
        <Route path="/day-hoc/hoc-sinh/moi" element={tutorOnly(<StudentFormPage key="create" />)} />
        <Route path="/day-hoc/hoc-sinh/:id" element={tutorOnly(<StudentDetailPage />)} />
        <Route path="/day-hoc/hoc-sinh/:id/sua" element={tutorOnly(<StudentFormPage key="edit" />)} />
        <Route path="/tai-khoan" element={<ProfilePage />} />
        <Route path="/doi-mat-khau" element={<ChangePasswordPage />} />
        {placeholderRoutes(userMenu)}
      </Route>

      {/* ----- Không tìm thấy trang ----- */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
