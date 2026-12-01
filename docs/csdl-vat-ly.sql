-- =====================================================================
-- CƠ SỞ DỮ LIỆU VẬT LÝ – SỔ GIA SƯ (SQL Server)
-- Hệ thống hỗ trợ quản lý công việc cho gia sư tự do
-- Theo ERD mức logic (docs/erd-logic.png – 21/11/2026, bản sửa): 26 bảng, 34 khóa ngoại.
-- Cách chạy: mở tệp này trong SQL Server Management Studio (SSMS) -> bấm Execute (F5).
-- Tệp tạo CSDL SoGiaSu (nếu chưa có), 26 bảng và trigger TR_BaiTap_XoaHet (xóa bài tập thì xóa luôn các lần giao, bài nộp). Chạy lại được: các bảng cũ của CSDL SoGiaSu sẽ bị xóa và tạo lại (mất dữ liệu trong các bảng này).
-- =====================================================================
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;  -- bắt buộc để tạo chỉ mục UNIQUE có điều kiện (WHERE ...)
GO
IF DB_ID(N'SoGiaSu') IS NULL
    CREATE DATABASE SoGiaSu;
GO
USE SoGiaSu;
GO
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- Xóa bảng cũ (thứ tự ngược với lúc tạo để không vướng khóa ngoại; gồm cả tên bảng của bản cũ)
DROP TABLE IF EXISTS NhanXet;
DROP TABLE IF EXISTS TaiKhoanNganHang;
DROP TABLE IF EXISTS KhoanThu;
DROP TABLE IF EXISTS HocPhi;
DROP TABLE IF EXISTS ChinhSachHocPhi;
DROP TABLE IF EXISTS DapAnDaChon;
DROP TABLE IF EXISTS CauTraLoi;
DROP TABLE IF EXISTS BaiNop;
DROP TABLE IF EXISTS GiaoBaiTap;
DROP TABLE IF EXISTS DapAn;
DROP TABLE IF EXISTS CauHoi;
DROP TABLE IF EXISTS BaiTap;
DROP TABLE IF EXISTS NhanXetGiaiDoan;
DROP TABLE IF EXISTS NhanXetBuoi;
DROP TABLE IF EXISTS TaiLieuBuoiHoc;
DROP TABLE IF EXISTS TaiLieu;
DROP TABLE IF EXISTS DiemDanh;
DROP TABLE IF EXISTS BuoiHoc;
DROP TABLE IF EXISTS ThanhVienLop;
DROP TABLE IF EXISTS LichHoc;
DROP TABLE IF EXISTS LopHoc;
DROP TABLE IF EXISTS LienKetHoSo;
DROP TABLE IF EXISTS LinkLienKet;
DROP TABLE IF EXISTS PhuHuynh;
DROP TABLE IF EXISTS HoSoHocSinh;
DROP TABLE IF EXISTS TaiKhoanVaiTro;
DROP TABLE IF EXISTS TaiKhoan;
DROP TABLE IF EXISTS VaiTro;
GO

-- ===================== TÀI KHOẢN VÀ LIÊN KẾT =====================
-- Danh mục vai trò: Quản trị viên, Gia sư, Học sinh, Phụ huynh
CREATE TABLE VaiTro (
    ID INT IDENTITY(1,1) NOT NULL,
    Ten_Vai_Tro NVARCHAR(30) NOT NULL,
    CONSTRAINT PK_VaiTro PRIMARY KEY (ID),
    CONSTRAINT UQ_VaiTro_Ten_Vai_Tro UNIQUE (Ten_Vai_Tro)
);

-- Tài khoản đăng nhập (gồm tài khoản ngân hàng nhận học phí của gia sư; mã QR tự tạo, không lưu)
CREATE TABLE TaiKhoan (
    ID INT IDENTITY(1,1) NOT NULL,
    Ho_Ten NVARCHAR(50) NOT NULL,
    Ten_Dang_Nhap VARCHAR(50) NOT NULL,
    Email VARCHAR(100) NULL,
    Mat_Khau VARCHAR(255) NOT NULL,
    Ngay_Dang_Ky DATE NOT NULL CONSTRAINT DF_TaiKhoan_Ngay_Dang_Ky DEFAULT GETDATE(),
    Trang_Thai NVARCHAR(20) NOT NULL CONSTRAINT DF_TaiKhoan_Trang_Thai DEFAULT N'Hoạt động',
    Ngan_Hang NVARCHAR(100) NULL,
    So_Tai_Khoan VARCHAR(20) NULL,
    Chu_Tai_Khoan NVARCHAR(100) NULL,
    CONSTRAINT PK_TaiKhoan PRIMARY KEY (ID),
    CONSTRAINT UQ_TaiKhoan_Ten_Dang_Nhap UNIQUE (Ten_Dang_Nhap),
    CONSTRAINT CK_TaiKhoan_TrangThai CHECK (Trang_Thai IN (N'Hoạt động', N'Đã khóa')),
    CONSTRAINT CK_TaiKhoan_NganHang CHECK ((Ngan_Hang IS NULL AND So_Tai_Khoan IS NULL AND Chu_Tai_Khoan IS NULL)
        OR (Ngan_Hang IS NOT NULL AND So_Tai_Khoan IS NOT NULL AND Chu_Tai_Khoan IS NOT NULL))
);

-- Vai trò của từng tài khoản (1 tài khoản có thể nhiều vai trò)
CREATE TABLE TaiKhoanVaiTro (
    Tai_Khoan_ID INT NOT NULL,
    Vai_Tro_ID INT NOT NULL,
    CONSTRAINT PK_TaiKhoanVaiTro PRIMARY KEY (Tai_Khoan_ID, Vai_Tro_ID),
    CONSTRAINT FK_TaiKhoanVaiTro_Tai_Khoan FOREIGN KEY (Tai_Khoan_ID) REFERENCES TaiKhoan(ID),
    CONSTRAINT FK_TaiKhoanVaiTro_Vai_Tro FOREIGN KEY (Vai_Tro_ID) REFERENCES VaiTro(ID)
);

-- Hồ sơ học sinh do gia sư tạo (chưa cần tài khoản)
CREATE TABLE HoSoHocSinh (
    ID INT IDENTITY(1,1) NOT NULL,
    Gia_Su_ID INT NOT NULL,
    Ho_Ten NVARCHAR(50) NOT NULL,
    Nam_Sinh SMALLINT NULL,
    Truong NVARCHAR(100) NULL,
    Lop NVARCHAR(30) NULL,
    So_Dien_Thoai VARCHAR(10) NULL,
    Dia_Chi NVARCHAR(200) NULL,
    Ghi_Chu NVARCHAR(500) NULL,
    CONSTRAINT PK_HoSoHocSinh PRIMARY KEY (ID),
    CONSTRAINT FK_HoSoHocSinh_Gia_Su FOREIGN KEY (Gia_Su_ID) REFERENCES TaiKhoan(ID),
    CONSTRAINT CK_HoSoHocSinh_NamSinh CHECK (Nam_Sinh >= 1900)
);

-- Thông tin liên hệ phụ huynh của hồ sơ (1 hồ sơ nhiều phụ huynh, tối đa 5)
CREATE TABLE PhuHuynh (
    ID INT IDENTITY(1,1) NOT NULL,
    Ho_So_ID INT NOT NULL,
    Ho_Ten NVARCHAR(50) NULL,
    So_Dien_Thoai VARCHAR(10) NULL,
    CONSTRAINT PK_PhuHuynh PRIMARY KEY (ID),
    CONSTRAINT FK_PhuHuynh_Ho_So FOREIGN KEY (Ho_So_ID) REFERENCES HoSoHocSinh(ID),
    CONSTRAINT CK_PhuHuynh_CoThongTin CHECK (Ho_Ten IS NOT NULL OR So_Dien_Thoai IS NOT NULL)
);

-- Link liên kết của hồ sơ: link hồ sơ (cho học sinh) và link phụ huynh
CREATE TABLE LinkLienKet (
    ID INT IDENTITY(1,1) NOT NULL,
    Ho_So_ID INT NOT NULL,
    Ma_Duong_Dan VARCHAR(20) NOT NULL,
    Loai_Link NVARCHAR(20) NOT NULL,
    Ngay_Tao DATETIME2(0) NOT NULL CONSTRAINT DF_LinkLienKet_Ngay_Tao DEFAULT GETDATE(),
    CONSTRAINT PK_LinkLienKet PRIMARY KEY (ID),
    CONSTRAINT FK_LinkLienKet_Ho_So FOREIGN KEY (Ho_So_ID) REFERENCES HoSoHocSinh(ID),
    CONSTRAINT UQ_LinkLienKet_Ma_Duong_Dan UNIQUE (Ma_Duong_Dan),
    CONSTRAINT CK_LinkLienKet_Loai CHECK (Loai_Link IN (N'Hồ sơ', N'Phụ huynh')),
    CONSTRAINT UQ_LinkLienKet_Loai UNIQUE (Ho_So_ID, Loai_Link)
);

-- Tài khoản đã bấm Xác nhận link (học sinh gắn hồ sơ / phụ huynh liên kết con)
CREATE TABLE LienKetHoSo (
    Tai_Khoan_ID INT NOT NULL,
    Link_ID INT NOT NULL,
    Ngay_Lien_Ket DATETIME2(0) NOT NULL CONSTRAINT DF_LienKetHoSo_Ngay_Lien_Ket DEFAULT GETDATE(),
    CONSTRAINT PK_LienKetHoSo PRIMARY KEY (Tai_Khoan_ID, Link_ID),
    CONSTRAINT FK_LienKetHoSo_Tai_Khoan FOREIGN KEY (Tai_Khoan_ID) REFERENCES TaiKhoan(ID),
    CONSTRAINT FK_LienKetHoSo_Link FOREIGN KEY (Link_ID) REFERENCES LinkLienKet(ID)
);


-- ===================== LỚP HỌC VÀ BUỔI HỌC =====================
-- Lớp học của gia sư (học phí của lớp ở ChinhSachHocPhi)
CREATE TABLE LopHoc (
    ID INT IDENTITY(1,1) NOT NULL,
    Gia_Su_ID INT NOT NULL,
    Ten_Lop NVARCHAR(100) NOT NULL,
    Ngay_Bat_Dau DATE NULL,
    Ngay_Ket_Thuc DATE NULL,
    Link_Hoc_Online VARCHAR(300) NULL,
    Ghi_Chu NVARCHAR(500) NULL,
    CONSTRAINT PK_LopHoc PRIMARY KEY (ID),
    CONSTRAINT FK_LopHoc_Gia_Su FOREIGN KEY (Gia_Su_ID) REFERENCES TaiKhoan(ID),
    CONSTRAINT CK_LopHoc_Ngay CHECK (Ngay_Ket_Thuc IS NULL OR Ngay_Ket_Thuc >= Ngay_Bat_Dau)
);

-- Lịch cố định lặp hằng tuần của lớp (Thu_Trong_Tuan: 2 = Thứ 2 ... 8 = Chủ nhật)
CREATE TABLE LichHoc (
    ID INT IDENTITY(1,1) NOT NULL,
    Lop_Hoc_ID INT NOT NULL,
    Thu_Trong_Tuan TINYINT NOT NULL,
    Gio_Bat_Dau TIME(0) NOT NULL,
    Gio_Ket_Thuc TIME(0) NOT NULL,
    Ngay_Ap_Dung DATE NOT NULL,
    Ngay_Ket_Thuc DATE NULL,
    CONSTRAINT PK_LichHoc PRIMARY KEY (ID),
    CONSTRAINT FK_LichHoc_Lop_Hoc FOREIGN KEY (Lop_Hoc_ID) REFERENCES LopHoc(ID),
    CONSTRAINT CK_LichHoc_Thu CHECK (Thu_Trong_Tuan BETWEEN 2 AND 8),
    CONSTRAINT CK_LichHoc_Gio CHECK (Gio_Ket_Thuc > Gio_Bat_Dau)
);

-- Học sinh (hồ sơ) trong lớp – xóa khỏi lớp chỉ ghi Ngay_Roi_Lop, thêm lại thì xóa Ngay_Roi_Lop
CREATE TABLE ThanhVienLop (
    ID INT IDENTITY(1,1) NOT NULL,
    Lop_Hoc_ID INT NOT NULL,
    Ho_So_ID INT NOT NULL,
    Ngay_Tham_Gia DATE NOT NULL,
    Ngay_Roi_Lop DATE NULL,
    CONSTRAINT PK_ThanhVienLop PRIMARY KEY (ID),
    CONSTRAINT FK_ThanhVienLop_Lop_Hoc FOREIGN KEY (Lop_Hoc_ID) REFERENCES LopHoc(ID),
    CONSTRAINT FK_ThanhVienLop_Ho_So FOREIGN KEY (Ho_So_ID) REFERENCES HoSoHocSinh(ID),
    CONSTRAINT UQ_ThanhVienLop UNIQUE (Lop_Hoc_ID, Ho_So_ID),
    CONSTRAINT CK_ThanhVienLop_Ngay CHECK (Ngay_Roi_Lop IS NULL OR Ngay_Roi_Lop >= Ngay_Tham_Gia)
);

-- Từng buổi học: theo lịch cố định hoặc buổi gia sư tự thêm
CREATE TABLE BuoiHoc (
    ID INT IDENTITY(1,1) NOT NULL,
    Lop_Hoc_ID INT NOT NULL,
    Ngay_Hoc DATE NOT NULL,
    Gio_Bat_Dau TIME(0) NOT NULL,
    Gio_Ket_Thuc TIME(0) NOT NULL,
    Loai_Buoi NVARCHAR(20) NOT NULL CONSTRAINT DF_BuoiHoc_Loai_Buoi DEFAULT N'Theo lịch',
    Trang_Thai NVARCHAR(20) NOT NULL CONSTRAINT DF_BuoiHoc_Trang_Thai DEFAULT N'Bình thường',
    Noi_Dung NVARCHAR(MAX) NULL,
    Ly_Do NVARCHAR(200) NULL,
    CONSTRAINT PK_BuoiHoc PRIMARY KEY (ID),
    CONSTRAINT FK_BuoiHoc_Lop_Hoc FOREIGN KEY (Lop_Hoc_ID) REFERENCES LopHoc(ID),
    CONSTRAINT CK_BuoiHoc_Gio CHECK (Gio_Ket_Thuc > Gio_Bat_Dau),
    CONSTRAINT CK_BuoiHoc_Loai CHECK (Loai_Buoi IN (N'Theo lịch', N'Buổi thêm')),
    CONSTRAINT CK_BuoiHoc_TrangThai CHECK (Trang_Thai IN (N'Bình thường', N'Đã hủy'))
);

-- Điểm danh 1 học sinh trong 1 buổi
CREATE TABLE DiemDanh (
    Buoi_Hoc_ID INT NOT NULL,
    Thanh_Vien_ID INT NOT NULL,
    Trang_Thai NVARCHAR(10) NOT NULL,
    Ngay_Diem_Danh DATETIME2(0) NOT NULL CONSTRAINT DF_DiemDanh_Ngay_Diem_Danh DEFAULT GETDATE(),
    CONSTRAINT PK_DiemDanh PRIMARY KEY (Buoi_Hoc_ID, Thanh_Vien_ID),
    CONSTRAINT FK_DiemDanh_Buoi_Hoc FOREIGN KEY (Buoi_Hoc_ID) REFERENCES BuoiHoc(ID),
    CONSTRAINT FK_DiemDanh_Thanh_Vien FOREIGN KEY (Thanh_Vien_ID) REFERENCES ThanhVienLop(ID),
    CONSTRAINT CK_DiemDanh_TrangThai CHECK (Trang_Thai IN (N'Có mặt', N'Vắng'))
);

-- Tài liệu gia sư tải lên ở menu Tài liệu
CREATE TABLE TaiLieu (
    ID INT IDENTITY(1,1) NOT NULL,
    Gia_Su_ID INT NOT NULL,
    Ten_Tai_Lieu NVARCHAR(255) NOT NULL,
    Duong_Dan VARCHAR(500) NOT NULL,
    Kich_Thuoc BIGINT NOT NULL,
    Ngay_Tai DATETIME2(0) NOT NULL CONSTRAINT DF_TaiLieu_Ngay_Tai DEFAULT GETDATE(),
    CONSTRAINT PK_TaiLieu PRIMARY KEY (ID),
    CONSTRAINT FK_TaiLieu_Gia_Su FOREIGN KEY (Gia_Su_ID) REFERENCES TaiKhoan(ID),
    CONSTRAINT CK_TaiLieu_KichThuoc CHECK (Kich_Thuoc > 0 AND Kich_Thuoc <= 20971520)
);

-- Tài liệu dùng trong buổi học
CREATE TABLE TaiLieuBuoiHoc (
    Tai_Lieu_ID INT NOT NULL,
    Buoi_Hoc_ID INT NOT NULL,
    Ngay_Gan DATETIME2(0) NOT NULL CONSTRAINT DF_TaiLieuBuoiHoc_Ngay_Gan DEFAULT GETDATE(),
    CONSTRAINT PK_TaiLieuBuoiHoc PRIMARY KEY (Tai_Lieu_ID, Buoi_Hoc_ID),
    CONSTRAINT FK_TaiLieuBuoiHoc_Tai_Lieu FOREIGN KEY (Tai_Lieu_ID) REFERENCES TaiLieu(ID) ON DELETE CASCADE,  -- xóa tài liệu thì tự bỏ khỏi mọi buổi
    CONSTRAINT FK_TaiLieuBuoiHoc_Buoi_Hoc FOREIGN KEY (Buoi_Hoc_ID) REFERENCES BuoiHoc(ID)
);

-- Nhận xét 1 học sinh trong 1 buổi – mỗi học sinh 1 nhận xét / buổi (khóa chính kép); học sinh vắng vẫn nhận xét được, Y_Thuc để trống
CREATE TABLE NhanXetBuoi (
    Buoi_Hoc_ID INT NOT NULL,
    Thanh_Vien_ID INT NOT NULL,
    Y_Thuc NVARCHAR(20) NULL,
    Noi_Dung NVARCHAR(2000) NULL,
    Ngay_Nhan_Xet DATETIME2(0) NOT NULL CONSTRAINT DF_NhanXetBuoi_Ngay_Nhan_Xet DEFAULT GETDATE(),
    CONSTRAINT PK_NhanXetBuoi PRIMARY KEY (Buoi_Hoc_ID, Thanh_Vien_ID),
    CONSTRAINT FK_NhanXetBuoi_Buoi_Hoc FOREIGN KEY (Buoi_Hoc_ID) REFERENCES BuoiHoc(ID),
    CONSTRAINT FK_NhanXetBuoi_Thanh_Vien FOREIGN KEY (Thanh_Vien_ID) REFERENCES ThanhVienLop(ID),
    CONSTRAINT CK_NhanXetBuoi_YThuc CHECK (Y_Thuc IN (N'Tốt', N'Khá', N'Trung bình', N'Chưa tốt')),
    CONSTRAINT CK_NhanXetBuoi_CoNoiDung CHECK (Y_Thuc IS NOT NULL OR Noi_Dung IS NOT NULL)
);

-- Nhận xét chung 1 học sinh trong 1 giai đoạn (từ ngày – đến ngày, không trùng nhau)
CREATE TABLE NhanXetGiaiDoan (
    ID INT IDENTITY(1,1) NOT NULL,
    Thanh_Vien_ID INT NOT NULL,
    Tu_Ngay DATE NOT NULL,
    Den_Ngay DATE NOT NULL,
    Noi_Dung NVARCHAR(2000) NOT NULL,
    Ngay_Nhan_Xet DATETIME2(0) NOT NULL CONSTRAINT DF_NhanXetGiaiDoan_Ngay_Nhan_Xet DEFAULT GETDATE(),
    CONSTRAINT PK_NhanXetGiaiDoan PRIMARY KEY (ID),
    CONSTRAINT FK_NhanXetGiaiDoan_Thanh_Vien FOREIGN KEY (Thanh_Vien_ID) REFERENCES ThanhVienLop(ID),
    CONSTRAINT CK_NhanXetGiaiDoan_Ngay CHECK (Den_Ngay >= Tu_Ngay)
);


-- ===================== BÀI TẬP =====================
-- Bài tập trong kho của gia sư (chưa gắn lớp)
CREATE TABLE BaiTap (
    ID INT IDENTITY(1,1) NOT NULL,
    Gia_Su_ID INT NOT NULL,
    Ten_Bai_Tap NVARCHAR(150) NOT NULL,
    Mo_Ta NVARCHAR(1000) NULL,
    Loai_Bai_Tap NVARCHAR(20) NOT NULL,
    Cham_Tu_Dong BIT NOT NULL CONSTRAINT DF_BaiTap_Cham_Tu_Dong DEFAULT 0,
    Ngay_Tao DATETIME2(0) NOT NULL CONSTRAINT DF_BaiTap_Ngay_Tao DEFAULT GETDATE(),
    CONSTRAINT PK_BaiTap PRIMARY KEY (ID),
    CONSTRAINT FK_BaiTap_Gia_Su FOREIGN KEY (Gia_Su_ID) REFERENCES TaiKhoan(ID),
    CONSTRAINT CK_BaiTap_Loai CHECK (Loai_Bai_Tap IN (N'Trắc nghiệm', N'Tự luận'))
);

-- Câu hỏi của bài tập (tối đa 100 câu, tổng điểm các câu = 10)
CREATE TABLE CauHoi (
    ID INT IDENTITY(1,1) NOT NULL,
    Bai_Tap_ID INT NOT NULL,
    Thu_Tu INT NOT NULL,
    Noi_Dung NVARCHAR(MAX) NOT NULL,
    Diem DECIMAL(4,2) NOT NULL,
    CONSTRAINT PK_CauHoi PRIMARY KEY (ID),
    CONSTRAINT FK_CauHoi_Bai_Tap FOREIGN KEY (Bai_Tap_ID) REFERENCES BaiTap(ID),
    CONSTRAINT UQ_CauHoi_ThuTu UNIQUE (Bai_Tap_ID, Thu_Tu),
    CONSTRAINT CK_CauHoi_ThuTu CHECK (Thu_Tu BETWEEN 1 AND 100),
    CONSTRAINT CK_CauHoi_Diem CHECK (Diem > 0 AND Diem <= 10)
);

-- Đáp án của câu hỏi: câu trắc nghiệm là các lựa chọn A–H (2–8, ít nhất 1 đúng); câu tự luận chấm tự động là các đáp án được chấp nhận (1–5, đều La_Dap_An_Dung = 1)
CREATE TABLE DapAn (
    ID INT IDENTITY(1,1) NOT NULL,
    Cau_Hoi_ID INT NOT NULL,
    Noi_Dung NVARCHAR(500) NOT NULL,
    Thu_Tu TINYINT NOT NULL,
    La_Dap_An_Dung BIT NOT NULL CONSTRAINT DF_DapAn_La_Dap_An_Dung DEFAULT 0,
    CONSTRAINT PK_DapAn PRIMARY KEY (ID),
    CONSTRAINT FK_DapAn_Cau_Hoi FOREIGN KEY (Cau_Hoi_ID) REFERENCES CauHoi(ID),
    CONSTRAINT UQ_DapAn_ThuTu UNIQUE (Cau_Hoi_ID, Thu_Tu),
    CONSTRAINT CK_DapAn_ThuTu CHECK (Thu_Tu BETWEEN 1 AND 8)
);

-- Mỗi lần giao 1 bài tập trong 1 buổi học (giao cho cả lớp)
CREATE TABLE GiaoBaiTap (
    ID INT IDENTITY(1,1) NOT NULL,
    Bai_Tap_ID INT NOT NULL,
    Buoi_Hoc_ID INT NOT NULL,
    Han_Nop DATETIME2(0) NOT NULL,
    So_Lan_Lam_Bai TINYINT NOT NULL CONSTRAINT DF_GiaoBaiTap_So_Lan_Lam_Bai DEFAULT 1,
    Thoi_Gian_Lam_Bai SMALLINT NULL,
    Ngay_Giao DATETIME2(0) NOT NULL CONSTRAINT DF_GiaoBaiTap_Ngay_Giao DEFAULT GETDATE(),
    CONSTRAINT PK_GiaoBaiTap PRIMARY KEY (ID),
    CONSTRAINT FK_GiaoBaiTap_Bai_Tap FOREIGN KEY (Bai_Tap_ID) REFERENCES BaiTap(ID),
    CONSTRAINT FK_GiaoBaiTap_Buoi_Hoc FOREIGN KEY (Buoi_Hoc_ID) REFERENCES BuoiHoc(ID),
    CONSTRAINT CK_GiaoBaiTap_Han CHECK (Han_Nop > Ngay_Giao),
    CONSTRAINT CK_GiaoBaiTap_ThoiGian CHECK (Thoi_Gian_Lam_Bai BETWEEN 1 AND 180),
    CONSTRAINT CK_GiaoBaiTap_SoLan CHECK (So_Lan_Lam_Bai BETWEEN 1 AND 10)
);

-- Bài làm của 1 học sinh cho 1 lần giao (lưu lần làm mới nhất; điểm = tổng CauTraLoi.Diem, không lưu)
CREATE TABLE BaiNop (
    ID INT IDENTITY(1,1) NOT NULL,
    Giao_Bai_Tap_ID INT NOT NULL,
    Thanh_Vien_ID INT NOT NULL,
    Lan_Lam TINYINT NOT NULL CONSTRAINT DF_BaiNop_Lan_Lam DEFAULT 1,
    Thoi_Gian_Bat_Dau DATETIME2(0) NULL,
    Thoi_Gian_Nop DATETIME2(0) NOT NULL CONSTRAINT DF_BaiNop_Thoi_Gian_Nop DEFAULT GETDATE(),
    Ngay_Sua DATETIME2(0) NULL,
    Nhan_Xet NVARCHAR(1000) NULL,
    Ngay_Cham DATETIME2(0) NULL,
    CONSTRAINT PK_BaiNop PRIMARY KEY (ID),
    CONSTRAINT FK_BaiNop_Giao_Bai_Tap FOREIGN KEY (Giao_Bai_Tap_ID) REFERENCES GiaoBaiTap(ID) ON DELETE CASCADE,  -- xóa lần giao thì xóa bài nộp
    CONSTRAINT FK_BaiNop_Thanh_Vien FOREIGN KEY (Thanh_Vien_ID) REFERENCES ThanhVienLop(ID),
    CONSTRAINT UQ_BaiNop UNIQUE (Giao_Bai_Tap_ID, Thanh_Vien_ID),
    CONSTRAINT CK_BaiNop_LanLam CHECK (Lan_Lam BETWEEN 1 AND 10)
);

-- Câu trả lời của bài nộp cho từng câu hỏi (tự luận: chữ + điểm; trắc nghiệm: các đáp án chọn lưu ở DapAnDaChon)
CREATE TABLE CauTraLoi (
    ID INT IDENTITY(1,1) NOT NULL,
    Bai_Nop_ID INT NOT NULL,
    Cau_Hoi_ID INT NOT NULL,
    Noi_Dung_Tra_Loi NVARCHAR(MAX) NULL,
    Diem DECIMAL(4,2) NULL,
    CONSTRAINT PK_CauTraLoi PRIMARY KEY (ID),
    CONSTRAINT FK_CauTraLoi_Bai_Nop FOREIGN KEY (Bai_Nop_ID) REFERENCES BaiNop(ID) ON DELETE CASCADE,
    CONSTRAINT FK_CauTraLoi_Cau_Hoi FOREIGN KEY (Cau_Hoi_ID) REFERENCES CauHoi(ID),
    CONSTRAINT UQ_CauTraLoi UNIQUE (Bai_Nop_ID, Cau_Hoi_ID),
    CONSTRAINT CK_CauTraLoi_Diem CHECK (Diem >= 0)
);

-- Các đáp án học sinh đã chọn trong 1 câu trả lời trắc nghiệm (câu nhiều đáp án đúng chọn được nhiều)
CREATE TABLE DapAnDaChon (
    Cau_Tra_Loi_ID INT NOT NULL,
    Dap_An_ID INT NOT NULL,
    CONSTRAINT PK_DapAnDaChon PRIMARY KEY (Cau_Tra_Loi_ID, Dap_An_ID),
    CONSTRAINT FK_DapAnDaChon_Cau_Tra_Loi FOREIGN KEY (Cau_Tra_Loi_ID) REFERENCES CauTraLoi(ID) ON DELETE CASCADE,
    CONSTRAINT FK_DapAnDaChon_Dap_An FOREIGN KEY (Dap_An_ID) REFERENCES DapAn(ID)
);


-- ===================== HỌC PHÍ =====================
-- Chính sách học phí của lớp: đổi học phí thì thêm chính sách mới; có hiệu lực từ Ngay_Ap_Dung tới trước chính sách kế tiếp
CREATE TABLE ChinhSachHocPhi (
    ID INT IDENTITY(1,1) NOT NULL,
    Lop_Hoc_ID INT NOT NULL,
    Hinh_Thuc_Hoc_Phi NVARCHAR(20) NOT NULL CONSTRAINT DF_ChinhSachHocPhi_Hinh_Thuc_Hoc_Phi DEFAULT N'Theo buổi',
    Muc_Hoc_Phi DECIMAL(12,0) NULL,
    Cach_Tinh_Phi_Vang NVARCHAR(30) NULL,
    So_Buoi_Vang_Tinh_Phi TINYINT NULL,
    Ngay_Ap_Dung DATE NOT NULL,
    CONSTRAINT PK_ChinhSachHocPhi PRIMARY KEY (ID),
    CONSTRAINT FK_ChinhSachHocPhi_Lop_Hoc FOREIGN KEY (Lop_Hoc_ID) REFERENCES LopHoc(ID),
    CONSTRAINT UQ_ChinhSachHocPhi UNIQUE (Lop_Hoc_ID, Ngay_Ap_Dung),
    CONSTRAINT CK_ChinhSachHocPhi_HinhThuc CHECK (Hinh_Thuc_Hoc_Phi IN (N'Theo buổi', N'Theo tháng', N'Theo khóa')),
    CONSTRAINT CK_ChinhSachHocPhi_MucPhi CHECK (Muc_Hoc_Phi >= 0),
    CONSTRAINT CK_ChinhSachHocPhi_PhiVang CHECK (Cach_Tinh_Phi_Vang IS NULL OR (Hinh_Thuc_Hoc_Phi = N'Theo buổi' AND Cach_Tinh_Phi_Vang IN (N'Không tính', N'Luôn tính', N'Tính khi vượt N buổi'))),
    CONSTRAINT CK_ChinhSachHocPhi_SoBuoi CHECK ((Cach_Tinh_Phi_Vang = N'Tính khi vượt N buổi' AND So_Buoi_Vang_Tinh_Phi IS NOT NULL) OR (ISNULL(Cach_Tinh_Phi_Vang, N'') <> N'Tính khi vượt N buổi' AND So_Buoi_Vang_Tinh_Phi IS NULL))
);

-- Học phí đã chốt của 1 học sinh trong lớp cho 1 kỳ (tiền gốc tính từ ChinhSachHocPhi + điểm danh; phải thu = gốc + điều chỉnh – không lưu)
CREATE TABLE HocPhi (
    ID INT IDENTITY(1,1) NOT NULL,
    Thanh_Vien_ID INT NOT NULL,
    Tu_Ngay DATE NOT NULL,
    Den_Ngay DATE NOT NULL,
    So_Tien_Dieu_Chinh DECIMAL(12,0) NOT NULL CONSTRAINT DF_HocPhi_So_Tien_Dieu_Chinh DEFAULT 0,
    Ly_Do_Dieu_Chinh NVARCHAR(200) NULL,
    Trang_Thai_Chot NVARCHAR(20) NOT NULL CONSTRAINT DF_HocPhi_Trang_Thai_Chot DEFAULT N'Đã chốt',
    Ngay_Chot DATETIME2(0) NOT NULL CONSTRAINT DF_HocPhi_Ngay_Chot DEFAULT GETDATE(),
    Ngay_Cap_Nhat DATETIME2(0) NULL,
    CONSTRAINT PK_HocPhi PRIMARY KEY (ID),
    CONSTRAINT FK_HocPhi_Thanh_Vien FOREIGN KEY (Thanh_Vien_ID) REFERENCES ThanhVienLop(ID),
    CONSTRAINT CK_HocPhi_Ngay CHECK (Den_Ngay >= Tu_Ngay),
    CONSTRAINT CK_HocPhi_LyDo CHECK (So_Tien_Dieu_Chinh = 0 OR Ly_Do_Dieu_Chinh IS NOT NULL),
    CONSTRAINT CK_HocPhi_TrangThaiChot CHECK (Trang_Thai_Chot IN (N'Đã chốt', N'Đang sửa'))
);

-- Mỗi lần đóng tiền cho 1 kỳ học phí
CREATE TABLE KhoanThu (
    ID INT IDENTITY(1,1) NOT NULL,
    Hoc_Phi_ID INT NOT NULL,
    So_Tien_Thu DECIMAL(12,0) NOT NULL,
    Ngay_Thu DATE NOT NULL,
    Hinh_Thuc NVARCHAR(20) NULL,
    Ghi_Chu NVARCHAR(200) NULL,
    CONSTRAINT PK_KhoanThu PRIMARY KEY (ID),
    CONSTRAINT FK_KhoanThu_Hoc_Phi FOREIGN KEY (Hoc_Phi_ID) REFERENCES HocPhi(ID),
    CONSTRAINT CK_KhoanThu_SoTien CHECK (So_Tien_Thu > 0),
    CONSTRAINT CK_KhoanThu_HinhThuc CHECK (Hinh_Thuc IN (N'Tiền mặt', N'Chuyển khoản'))
);

-- Không trùng khi có giá trị (cột được phép để trống)
CREATE UNIQUE INDEX UQ_TaiKhoan_Email ON TaiKhoan(Email) WHERE Email IS NOT NULL;
CREATE UNIQUE INDEX UQ_TaiKhoan_SoTaiKhoan ON TaiKhoan(Ngan_Hang, So_Tai_Khoan) WHERE So_Tai_Khoan IS NOT NULL;
GO

-- XÓA BÀI TẬP = XÓA HẾT (chốt 23/11/2026): chỉ cần DELETE FROM BaiTap WHERE ID = ...
-- Trigger tự xóa theo thứ tự: các lần giao (kéo theo bài nộp, câu trả lời, đáp án đã chọn – ON DELETE CASCADE)
-- -> đáp án -> câu hỏi -> bài tập. Không đặt CASCADE cho cả chuỗi vì SQL Server báo lỗi "multiple cascade paths"
-- (CauTraLoi bị xóa theo 2 đường: qua CauHoi và qua BaiNop).
CREATE TRIGGER TR_BaiTap_XoaHet ON BaiTap
INSTEAD OF DELETE
AS
BEGIN
    SET NOCOUNT ON;
    DELETE FROM GiaoBaiTap WHERE Bai_Tap_ID IN (SELECT ID FROM deleted);
    DELETE FROM DapAn WHERE Cau_Hoi_ID IN (SELECT ID FROM CauHoi WHERE Bai_Tap_ID IN (SELECT ID FROM deleted));
    DELETE FROM CauHoi WHERE Bai_Tap_ID IN (SELECT ID FROM deleted);
    DELETE FROM BaiTap WHERE ID IN (SELECT ID FROM deleted);
END;
GO

-- Dữ liệu danh mục vai trò
INSERT INTO VaiTro (Ten_Vai_Tro) VALUES (N'Quản trị viên'), (N'Gia sư'), (N'Học sinh'), (N'Phụ huynh');
GO
PRINT N'Đã tạo xong CSDL SoGiaSu với 26 bảng.';
