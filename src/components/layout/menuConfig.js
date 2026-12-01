// =====================================================================
// CẤU HÌNH MENU
// - relation: nhóm chỉ hiện khi tài khoản có mối quan hệ này
//     null      = luôn hiện
//     'tutor'   = mọi tài khoản (14/11/2026 – ai đăng ký cũng là gia sư) -> nhóm "Dạy học"
//     'student' = đã vào lớp        -> nhóm "Học tập"
//     'parent'  = đã liên kết con   -> nhóm "Con của tôi"
// - phase: giai đoạn sẽ xây dựng màn hình đó (dùng cho trang tạm)
// App.jsx cũng đọc file này để tạo route, nên thêm menu ở đây là có route.
// =====================================================================
import {
  Home, School, Users, CalendarDays, ClipboardList, Wallet, MessageSquareText,
  BookOpen, User, FolderOpen, LayoutDashboard, UserCog,
} from 'lucide-react'

export const userMenu = [
  {
    key: 'home',
    title: null,
    relation: null,
    items: [
      { path: '/', label: 'Trang chủ', icon: Home, end: true },
      // Lịch chung: lịch dạy + lịch học + lịch của con (UC15 Xem lịch)
      { path: '/lich', label: 'Lịch', icon: CalendarDays },
    ],
  },
  {
    key: 'tutor',
    title: 'Dạy học',
    relation: 'tutor',
    items: [
      { path: '/day-hoc/lop', label: 'Lớp tôi dạy', icon: School },
      { path: '/day-hoc/hoc-sinh', label: 'Học sinh', icon: Users },
      // Bài tập của mọi lớp (21/10/2026 – thay tab Bài tập trong Chi tiết lớp)
      { path: '/day-hoc/bai-tap', label: 'Bài tập', icon: ClipboardList },
      // Tài liệu gia sư tải lên, chọn dùng ở Nội dung buổi học (24/10/2026)
      { path: '/day-hoc/tai-lieu', label: 'Tài liệu', icon: FolderOpen },
      { path: '/day-hoc/hoc-phi', label: 'Học phí', icon: Wallet },
      { path: '/day-hoc/nhan-xet', label: 'Nhận xét', icon: MessageSquareText },
      // Báo cáo thống kê: hiển thị trên Trang chủ (25/10/2026 – bỏ mục menu riêng)
    ],
  },
  {
    key: 'student',
    title: 'Học tập',
    relation: 'student',
    items: [
      // 25/10/2026: gộp Lớp tôi học + Bài tập của tôi + Học phí của tôi thành 1 trang (3 tab)
      { path: '/hoc-tap', label: 'Học tập của tôi', icon: BookOpen },
    ],
  },
  {
    key: 'parent',
    title: 'Con của tôi',
    relation: 'parent',
    items: [
      // 25/10/2026: gộp Quá trình học tập + Bài tập của con + Học phí của con thành 1 trang (chọn con + 3 tab)
      { path: '/con', label: 'Học tập của con', icon: BookOpen },
    ],
  },
  {
    key: 'account',
    title: 'Tài khoản',
    relation: null,
    items: [
      { path: '/tai-khoan', label: 'Thông tin cá nhân', icon: User },
    ],
  },
]

// Menu của Admin (19/11/2026 – làm lại theo yêu cầu giảng viên): chỉ quản lý tài khoản, không có dữ liệu dạy học
export const adminMenu = [
  {
    key: 'admin',
    title: null,
    relation: null,
    items: [
      { path: '/admin', label: 'Tổng quan', icon: LayoutDashboard, end: true },
      { path: '/admin/tai-khoan', label: 'Quản lý tài khoản', icon: UserCog },
    ],
  },
  {
    key: 'account',
    title: 'Tài khoản',
    relation: null,
    items: [
      { path: '/admin/thong-tin-ca-nhan', label: 'Thông tin cá nhân', icon: User },
    ],
  },
]
