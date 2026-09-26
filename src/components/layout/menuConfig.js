// =====================================================================
// CẤU HÌNH MENU
// - relation: nhóm chỉ hiện khi tài khoản có mối quan hệ này
//     null      = luôn hiện
//     'tutor'   = đã tạo lớp        -> nhóm "Dạy học"
//     'student' = đã vào lớp        -> nhóm "Học tập"
//     'parent'  = đã liên kết con   -> nhóm "Con của tôi"
// - phase: giai đoạn sẽ xây dựng màn hình đó (dùng cho trang tạm)
// App.jsx cũng đọc file này để tạo route, nên thêm menu ở đây là có route.
// =====================================================================
import {
  Home, School, Users, CalendarDays, ClipboardList, Wallet, MessageSquareText,
  Send, BarChart3, BookOpen, Mail, User, KeyRound, LayoutDashboard, UserCog,
} from 'lucide-react'

export const userMenu = [
  {
    key: 'home',
    title: null,
    relation: null,
    items: [{ path: '/', label: 'Trang chủ', icon: Home, end: true }],
  },
  {
    key: 'tutor',
    title: 'Dạy học',
    relation: 'tutor',
    items: [
      { path: '/day-hoc/lop', label: 'Lớp tôi dạy', icon: School, phase: '5b' },
      { path: '/day-hoc/hoc-sinh', label: 'Học sinh', icon: Users, phase: '5b' },
      { path: '/day-hoc/lich', label: 'Lịch dạy', icon: CalendarDays, phase: '5c' },
      { path: '/day-hoc/bai-tap', label: 'Bài tập', icon: ClipboardList, phase: '5d' },
      { path: '/day-hoc/hoc-phi', label: 'Học phí', icon: Wallet, phase: '5f' },
      { path: '/day-hoc/nhan-xet', label: 'Nhận xét', icon: MessageSquareText, phase: '5g' },
      { path: '/day-hoc/gui-zalo', label: 'Gửi qua Zalo', icon: Send, phase: '5g' },
      { path: '/day-hoc/bao-cao', label: 'Báo cáo thống kê', icon: BarChart3, phase: '5h' },
    ],
  },
  {
    key: 'student',
    title: 'Học tập',
    relation: 'student',
    items: [
      { path: '/hoc-tap/lop', label: 'Lớp tôi học', icon: BookOpen, phase: '5c' },
      { path: '/hoc-tap/lich', label: 'Lịch học', icon: CalendarDays, phase: '5c' },
      { path: '/hoc-tap/bai-tap', label: 'Bài tập của tôi', icon: ClipboardList, phase: '5d' },
      { path: '/hoc-tap/hoc-phi', label: 'Học phí của tôi', icon: Wallet, phase: '5f' },
    ],
  },
  {
    key: 'parent',
    title: 'Con của tôi',
    relation: 'parent',
    items: [
      { path: '/con/lich', label: 'Lịch học của con', icon: CalendarDays, phase: '5c' },
      { path: '/con/qua-trinh', label: 'Quá trình học tập', icon: BookOpen, phase: '5c' },
      { path: '/con/bai-tap', label: 'Bài tập của con', icon: ClipboardList, phase: '5d' },
      { path: '/con/hoc-phi', label: 'Học phí của con', icon: Wallet, phase: '5f' },
    ],
  },
  {
    key: 'account',
    title: 'Tài khoản',
    relation: null,
    items: [
      { path: '/loi-moi', label: 'Lời mời liên kết', icon: Mail, phase: '5b', showInviteCount: true },
      { path: '/tai-khoan', label: 'Thông tin cá nhân', icon: User },
      { path: '/doi-mat-khau', label: 'Đổi mật khẩu', icon: KeyRound },
    ],
  },
]

export const adminMenu = [
  {
    key: 'admin',
    title: null,
    relation: null,
    items: [
      { path: '/admin', label: 'Tổng quan', icon: LayoutDashboard, end: true },
      { path: '/admin/tai-khoan', label: 'Quản lý tài khoản', icon: UserCog, phase: '5a' },
    ],
  },
  {
    key: 'account',
    title: 'Tài khoản',
    relation: null,
    items: [
      { path: '/admin/tai-khoan-ca-nhan', label: 'Thông tin cá nhân', icon: User },
      { path: '/admin/doi-mat-khau', label: 'Đổi mật khẩu', icon: KeyRound },
    ],
  },
]
