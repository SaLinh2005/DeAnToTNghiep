// Khai báo toàn bộ đường dẫn (route) của website
import { Routes, Route, Navigate } from 'react-router-dom'
import { userMenu } from './components/layout/menuConfig'
import UserLayout from './components/layout/UserLayout'
import AuthLayout from './components/layout/AuthLayout'
import AdminLayout from './components/layout/AdminLayout'
import { RequireUser, RequireRelation, GuestOnly, RequireLogin, RequireAdmin } from './routes/guards'
import HomePage from './pages/TrangChu'
import PlaceholderPage from './pages/TrangChuaLam'
import NotFoundPage from './pages/TrangKhongTimThay'
import LoginPage from './pages/dang-nhap/DangNhap'
import RegisterPage from './pages/dang-nhap/DangKy'
import ProfilePage from './pages/tai-khoan/ThongTinCaNhan'
import ClassListPage from './pages/lop-hoc/DanhSachLop'
import ClassFormPage from './pages/lop-hoc/FormLopHoc'
import ClassDetailPage from './pages/lop-hoc/ChiTietLop'
import StudentListPage from './pages/hoc-sinh/DanhSachHocSinh'
import StudentFormPage from './pages/hoc-sinh/FormHocSinh'
import StudentDetailPage from './pages/hoc-sinh/ChiTietHocSinh'
import JoinLinkPage from './pages/lien-ket/MoLinkLienKet'
import SchedulePage from './pages/lich-buoi-hoc/TrangLich'
import SessionDetailPage from './pages/lich-buoi-hoc/ChiTietBuoiHoc'
import LearningHubPage, { OldLearningRedirect } from './pages/hoc-tap/TrangHocTap'
import SessionViewPage from './pages/hoc-tap/XemBuoiHoc'
import AssignmentFormPage from './pages/bai-tap/FormBaiTap'
import TutorAssignmentsPage from './pages/bai-tap/BaiTapGiaSu'
import AssignmentDetailPage from './pages/bai-tap/ChiTietBaiTap'
import DoAssignmentPage from './pages/bai-tap/LamBaiTap'
import DocumentsPage from './pages/tai-lieu/TaiLieu'
import TutorFeesPage from './pages/hoc-phi/TrangHocPhi'
import StudentFeeDetailPage from './pages/hoc-phi/ChiTietHocPhi'
import CommentListPage from './pages/nhan-xet/TrangNhanXet'
import AdminHomePage from './pages/quan-tri/TongQuanAdmin'
import AccountListPage from './pages/quan-tri/DanhSachTaiKhoan'
import AccountDetailPage from './pages/quan-tri/ChiTietTaiKhoan'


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
      {/* ----- Đăng nhập / Đăng ký (chỉ khi chưa đăng nhập) ----- */}
      <Route
        element={
          <GuestOnly>
            <AuthLayout />
          </GuestOnly>
        }
      >
        <Route path="/dang-nhap" element={<LoginPage />} />
        <Route path="/dang-ky" element={<RegisterPage />} />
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

        {/* Lịch chung mọi vai trò (UC15 Xem lịch). Đường dẫn lịch cũ chuyển về /lich */}
        <Route path="/lich" element={<SchedulePage />} />
        <Route path="/day-hoc/lich" element={<Navigate to="/lich" replace />} />
        <Route path="/hoc-tap/lich" element={<Navigate to="/lich" replace />} />
        <Route path="/con/lich" element={<Navigate to="/lich" replace />} />

        {/* Dạy học – Lớp học (UC4) */}
        <Route path="/day-hoc/lop" element={tutorOnly(<ClassListPage />)} />
        <Route path="/day-hoc/lop/:id" element={tutorOnly(<ClassDetailPage />)} />
        <Route path="/day-hoc/lop/:id/sua" element={tutorOnly(<ClassFormPage key="edit" />)} />

        {/* Dạy học – buổi học (UC6, UC7, UC8) */}
        <Route path="/day-hoc/buoi/:id" element={tutorOnly(<SessionDetailPage />)} />

        {/* Dạy học – Bài tập (UC9) */}
        {/* Trang Bài tập: bài tập của mọi lớp (21/10/2026 – thay tab Bài tập của lớp) */}
        <Route path="/day-hoc/bai-tap" element={tutorOnly(<TutorAssignmentsPage />)} />
        {/* Tạo bài ở trang Bài tập (chọn lớp trong form) hoặc Nội dung buổi học (?lop=&buoi=): chỉ soạn nội dung, lưu thành bài chưa giao */}
        <Route path="/day-hoc/bai-tap/moi" element={tutorOnly(<AssignmentFormPage key="create" />)} />
        <Route path="/day-hoc/bai-tap/:id" element={tutorOnly(<AssignmentDetailPage />)} />
        <Route path="/day-hoc/bai-tap/:id/sua" element={tutorOnly(<AssignmentFormPage key="edit" />)} />

        {/* Dạy học – Tài liệu (24/10/2026): tải lên, tìm, tải xuống, xóa; chọn dùng ở Nội dung buổi học */}
        <Route path="/day-hoc/tai-lieu" element={tutorOnly(<DocumentsPage />)} />

        {/* Dạy học – Học phí (UC11) */}
        <Route path="/day-hoc/hoc-phi" element={tutorOnly(<TutorFeesPage />)} />
        <Route path="/day-hoc/hoc-phi/:classId/:studentId" element={tutorOnly(<StudentFeeDetailPage />)} />

        {/* Dạy học – Nhận xét (UC13) */}
        <Route path="/day-hoc/nhan-xet" element={tutorOnly(<CommentListPage />)} />
        {/* Bỏ Thư viện (21/10/2026): đường dẫn cũ chuyển về trang Tài liệu (24/10/2026) */}
        <Route path="/day-hoc/kho-tai-lieu/*" element={<Navigate to="/day-hoc/tai-lieu" replace />} />
        {/* Đường dẫn con cũ của trang Nhận xét chuyển về trang Nhận xét (24/10/2026) */}
        <Route path="/day-hoc/nhan-xet/*" element={<Navigate to="/day-hoc/nhan-xet" replace />} />

        {/* Báo cáo thống kê (UC12): nằm trên Trang chủ (25/10/2026) – đường dẫn cũ chuyển về Trang chủ */}
        <Route path="/day-hoc/bao-cao" element={<Navigate to="/" replace />} />

        {/* Học tập – phía học sinh: 1 trang "Học tập của tôi" (Tổng quan | Bài tập | Học phí – 25/10/2026) */}
        <Route path="/hoc-tap" element={studentOnly(<LearningHubPage key="student" mode="student" />)} />
        <Route path="/hoc-tap/buoi/:id" element={studentOnly(<SessionViewPage mode="student" />)} />
        <Route path="/hoc-tap/bai-tap/:id" element={studentOnly(<DoAssignmentPage />)} />
        {/* Đường dẫn cũ -> trang mới */}
        <Route path="/hoc-tap/lop" element={<OldLearningRedirect to="/hoc-tap" />} />
        <Route path="/hoc-tap/lop/:id" element={<OldLearningRedirect to="/hoc-tap" byId />} />
        <Route path="/hoc-tap/bai-tap" element={<OldLearningRedirect to="/hoc-tap" tab="bai-tap" />} />
        <Route path="/hoc-tap/hoc-phi" element={<OldLearningRedirect to="/hoc-tap" tab="hoc-phi" />} />

        {/* Con của tôi – phía phụ huynh: 1 trang "Học tập của con" (chọn con + Tổng quan | Bài tập | Học phí – 25/10/2026) */}
        <Route path="/con" element={parentOnly(<LearningHubPage key="parent" mode="parent" />)} />
        <Route path="/con/buoi/:id" element={parentOnly(<SessionViewPage mode="parent" />)} />
        {/* Đường dẫn cũ -> trang mới (giữ ?con=) */}
        <Route path="/con/qua-trinh" element={<OldLearningRedirect to="/con" />} />
        <Route path="/con/bai-tap" element={<OldLearningRedirect to="/con" tab="bai-tap" />} />
        <Route path="/con/hoc-phi" element={<OldLearningRedirect to="/con" tab="hoc-phi" />} />

        {/* Dạy học – Hồ sơ học sinh (UC5) */}
        <Route path="/day-hoc/hoc-sinh" element={tutorOnly(<StudentListPage />)} />
        <Route path="/day-hoc/hoc-sinh/moi" element={tutorOnly(<StudentFormPage key="create" />)} />
        <Route path="/day-hoc/hoc-sinh/:id" element={tutorOnly(<StudentDetailPage />)} />
        <Route path="/day-hoc/hoc-sinh/:id/sua" element={tutorOnly(<StudentFormPage key="edit" />)} />
        <Route path="/tai-khoan" element={<ProfilePage />} />
        {placeholderRoutes(userMenu)}
      </Route>

      {/* ----- Khu vực Admin (19/11/2026 – làm lại theo yêu cầu giảng viên): quản lý tài khoản ----- */}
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
        <Route path="/admin/thong-tin-ca-nhan" element={<ProfilePage />} />
      </Route>

      {/* ----- Không tìm thấy trang ----- */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
