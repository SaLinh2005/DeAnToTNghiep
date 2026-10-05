# UCD mới cần vẽ

Theo danh sách use case con rút gọn (01/10/2026 – xem CLAUDE.md mục Use Case, docs/dac-ta/phu-luc-rut-gon.html).
Mỗi UC lớn có 1 UCD chi tiết: liệt kê elip, actor, các extend / include; kèm code PlantUML để tham khảo khi vẽ lại.
Ảnh PNG đã xuất sẵn ở `docs/ucd/png/` (tệp .puml ở `docs/ucd/`).

**KHÔNG cần UCD chi tiết** (mỗi nhóm chỉ có 1 UC, đã có trên UCD tổng quát): UC2 Xác nhận liên kết, UC8 Điểm danh, UC12 Xem báo cáo thống kê, UC13 Đánh giá nhận xét học sinh (gộp nhận xét theo buổi và theo giai đoạn),
UC14 Theo dõi quá trình học tập, UC15 Xem lịch (actor Người dùng – gộp lịch dạy, lịch học, lịch của con), UC17 Theo dõi học phí.

Quy ước (02/10/2026): mỗi UCD chi tiết có 1 UC lớn (vd “UC11 Quản lý học phí”), actor nối thẳng vào UC lớn; mỗi UC con là mũi tên nét đứt `<<extend>>` từ UC con tới UC lớn. Các quan hệ khác giữ nguyên: `<<extend>>` từ UC mở rộng tới UC gốc, `<<include>>` từ UC gốc tới UC được gộp.
Mọi UC của người dùng đã đăng nhập đều cần đăng nhập – không vẽ include tới 1.2 ở từng UC (trừ UC2).

## Sơ đồ Use Case tổng quát – Hệ thống Sổ Gia Sư

- **Elip:** UC1 Quản lý tài khoản cá nhân; UC2 Xác nhận liên kết; UC3 Quản lý tài khoản người dùng; UC4 Quản lý lớp học; UC5 Quản lý thông tin học sinh; UC6 Quản lý lịch dạy; UC7 Quản lý buổi học; UC8 Điểm danh; UC9 Quản lý bài tập; UC10 Làm bài tập; UC11 Quản lý học phí; UC12 Xem báo cáo thống kê; UC13 Đánh giá nhận xét học sinh; UC14 Theo dõi quá trình học tập; UC15 Xem lịch; UC16 Gửi thông báo qua Zalo; UC17 Theo dõi học phí
- **Actor:** Khách, Người dùng (Gia sư, Học sinh, Phụ huynh kế thừa), Admin, Zalo (hệ thống ngoài)
- **Quan hệ:** Gia sư, Học sinh, Phụ huynh kế thừa Người dùng; UC16 nối actor Zalo; Extend chi tiết vẽ ở UCD từng UC lớn
- **Tệp:** `docs/ucd/00-tong-quat.puml` → `docs/ucd/png/00-tong-quat.png`

```plantuml
@startuml
' Kiểu chung cho mọi sơ đồ Use Case (đen trắng, hợp in báo cáo)
skinparam monochrome true
skinparam shadowing false
skinparam defaultFontName "Times New Roman"
skinparam defaultFontSize 14
skinparam packageStyle rectangle
skinparam usecase {
  BorderThickness 1
}
skinparam rectangle {
  BorderThickness 1.5
}
left to right direction
title Sơ đồ Use Case tổng quát – Hệ thống Sổ Gia Sư

actor "Khách" as Khach
actor "Người dùng" as ND
actor "Gia sư" as GS
actor "Học sinh" as HS
actor "Phụ huynh" as PH
actor "Admin" as AD
actor "Zalo" as ZL <<Hệ thống ngoài>>

GS -up-|> ND
HS -up-|> ND
PH -up-|> ND

rectangle "Hệ thống hỗ trợ quản lý công việc cho gia sư tự do" {
  usecase "UC1 Quản lý tài khoản cá nhân" as UC1
  usecase "UC2 Xác nhận liên kết" as UC2
  usecase "UC3 Quản lý tài khoản người dùng" as UC3
  usecase "UC4 Quản lý lớp học" as UC4
  usecase "UC5 Quản lý thông tin học sinh" as UC5
  usecase "UC6 Quản lý lịch dạy" as UC6
  usecase "UC7 Quản lý buổi học" as UC7
  usecase "UC8 Điểm danh" as UC8
  usecase "UC9 Quản lý bài tập" as UC9
  usecase "UC10 Làm bài tập" as UC10
  usecase "UC11 Quản lý học phí" as UC11
  usecase "UC12 Xem báo cáo thống kê" as UC12
  usecase "UC13 Đánh giá nhận xét học sinh" as UC13
  usecase "UC14 Theo dõi quá trình học tập" as UC14
  usecase "UC15 Xem lịch" as UC15
  usecase "UC16 Gửi thông báo qua Zalo" as UC16
  usecase "UC17 Theo dõi học phí" as UC17
}

Khach -- UC1
ND -- UC1
AD -- UC1
AD -- UC3
HS -- UC2
PH -- UC2
GS -- UC4
GS -- UC5
GS -- UC6
GS -- UC7
GS -- UC8
GS -- UC9
GS -- UC11
GS -- UC12
GS -- UC13
GS -- UC16
HS -- UC10
PH -- UC10
HS -- UC14
PH -- UC14
ND -- UC15
HS -- UC17
PH -- UC17
UC16 -- ZL
@enduml
```

## UC1 Quản lý tài khoản cá nhân

- **Elip:** UC1 Quản lý tài khoản cá nhân (UC lớn, actor nối vào); 1.1 Đăng ký tài khoản; 1.2 Đăng nhập; 1.3 Đăng xuất; 1.4 Cập nhật thông tin cá nhân; UC2 Xác nhận liên kết (vẽ để thể hiện quan hệ)
- **Actor:** Khách, Người dùng, Admin
- **Quan hệ:** Mỗi UC con <<extend>> UC1; 1.1 Đăng ký extend UC2 Xác nhận liên kết; UC2 include 1.2 Đăng nhập; Khách chỉ dùng 1.1, 1.2; Người dùng, Admin dùng 1.2–1.4 (ghi trong đặc tả)
- **Tệp:** `docs/ucd/01-uc1-tai-khoan.puml` → `docs/ucd/png/01-uc1-tai-khoan.png`

```plantuml
@startuml
' Kiểu chung cho mọi sơ đồ Use Case (đen trắng, hợp in báo cáo)
skinparam monochrome true
skinparam shadowing false
skinparam defaultFontName "Times New Roman"
skinparam defaultFontSize 14
skinparam packageStyle rectangle
skinparam usecase {
  BorderThickness 1
}
skinparam rectangle {
  BorderThickness 1.5
}
left to right direction
title UC1 Quản lý tài khoản cá nhân

actor "Khách" as Khach
actor "Người dùng" as ND
actor "Admin" as AD

rectangle "Hệ thống hỗ trợ quản lý công việc cho gia sư tự do" {
  usecase "UC1 Quản lý tài khoản cá nhân" as UB
  usecase "1.1 Đăng ký tài khoản" as U11
  usecase "1.2 Đăng nhập" as U12
  usecase "1.3 Đăng xuất" as U13
  usecase "1.4 Cập nhật thông tin cá nhân" as U14
  usecase "UC2 Xác nhận liên kết" as UC2
}

Khach -- UB
ND -- UB
AD -- UB
U11 ..> UB : <<extend>>
U12 ..> UB : <<extend>>
U13 ..> UB : <<extend>>
U14 ..> UB : <<extend>>
U11 ..> UC2 : <<extend>>
UC2 ..> U12 : <<include>>
@enduml
```

## UC3 Quản lý tài khoản người dùng

- **Elip:** UC3 Quản lý tài khoản người dùng (UC lớn, actor nối vào); 3.1 Xem / tìm tài khoản; 3.2 Khóa / Mở khóa tài khoản
- **Actor:** Admin
- **Quan hệ:** Mỗi UC con <<extend>> UC3
- **Tệp:** `docs/ucd/03-uc3-quan-tri.puml` → `docs/ucd/png/03-uc3-quan-tri.png`

```plantuml
@startuml
' Kiểu chung cho mọi sơ đồ Use Case (đen trắng, hợp in báo cáo)
skinparam monochrome true
skinparam shadowing false
skinparam defaultFontName "Times New Roman"
skinparam defaultFontSize 14
skinparam packageStyle rectangle
skinparam usecase {
  BorderThickness 1
}
skinparam rectangle {
  BorderThickness 1.5
}
left to right direction
title UC3 Quản lý tài khoản người dùng

actor "Admin" as AD

rectangle "Hệ thống hỗ trợ quản lý công việc cho gia sư tự do" {
  usecase "UC3 Quản lý tài khoản người dùng" as UB
  usecase "3.1 Xem / tìm tài khoản" as U31
  usecase "3.2 Khóa / Mở khóa tài khoản" as U32
}

AD -- UB
U31 ..> UB : <<extend>>
U32 ..> UB : <<extend>>
@enduml
```

## UC4 Quản lý lớp học

- **Elip:** UC4 Quản lý lớp học (UC lớn, actor nối vào); 4.1 Tạo lớp học; 4.2 Xem lớp học; 4.3 Cập nhật lớp học; 4.4 Kết thúc / Mở lại lớp học; 5.1 Thêm hồ sơ học sinh (vẽ để thể hiện quan hệ); UC16 Gửi thông báo qua Zalo (vẽ để thể hiện quan hệ)
- **Actor:** Gia sư, Zalo
- **Quan hệ:** Mỗi UC con <<extend>> UC4; 5.1 extend 4.1, 4.3 (tạo hồ sơ mới khi tạo lớp / khi thêm học sinh); 4.3 gồm thêm học sinh, gỡ học sinh, thêm lại học sinh đã gỡ; UC16 extend 4.3 (tự động báo lịch cố định mới)
- **Tệp:** `docs/ucd/04-uc4-lop-hoc.puml` → `docs/ucd/png/04-uc4-lop-hoc.png`

```plantuml
@startuml
' Kiểu chung cho mọi sơ đồ Use Case (đen trắng, hợp in báo cáo)
skinparam monochrome true
skinparam shadowing false
skinparam defaultFontName "Times New Roman"
skinparam defaultFontSize 14
skinparam packageStyle rectangle
skinparam usecase {
  BorderThickness 1
}
skinparam rectangle {
  BorderThickness 1.5
}
left to right direction
title UC4 Quản lý lớp học

actor "Gia sư" as GS
actor "Zalo" as ZL <<Hệ thống ngoài>>

rectangle "Hệ thống hỗ trợ quản lý công việc cho gia sư tự do" {
  usecase "UC4 Quản lý lớp học" as UB
  usecase "4.1 Tạo lớp học" as U41
  usecase "4.2 Xem lớp học" as U42
  usecase "4.3 Cập nhật lớp học" as U43
  usecase "4.4 Kết thúc / Mở lại\nlớp học" as U44
  usecase "5.1 Thêm hồ sơ học sinh" as U51
  usecase "UC16 Gửi thông báo qua Zalo" as U16
}

GS -- UB
U41 ..> UB : <<extend>>
U42 ..> UB : <<extend>>
U43 ..> UB : <<extend>>
U44 ..> UB : <<extend>>
U51 ..> U41 : <<extend>>
U51 ..> U43 : <<extend>>
U16 ..> U43 : <<extend>>
U16 -- ZL
@enduml
```

## UC5 Quản lý thông tin học sinh

- **Elip:** UC5 Quản lý thông tin học sinh (UC lớn, actor nối vào); 5.1 Thêm hồ sơ học sinh; 5.2 Xem hồ sơ học sinh; 5.3 Cập nhật hồ sơ; 5.4 Chia sẻ link liên kết; UC16 Gửi thông báo qua Zalo (vẽ để thể hiện quan hệ)
- **Actor:** Gia sư, Zalo
- **Quan hệ:** Mỗi UC con <<extend>> UC5; UC16 extend 5.4
- **Tệp:** `docs/ucd/05-uc5-hoc-sinh.puml` → `docs/ucd/png/05-uc5-hoc-sinh.png`

```plantuml
@startuml
' Kiểu chung cho mọi sơ đồ Use Case (đen trắng, hợp in báo cáo)
skinparam monochrome true
skinparam shadowing false
skinparam defaultFontName "Times New Roman"
skinparam defaultFontSize 14
skinparam packageStyle rectangle
skinparam usecase {
  BorderThickness 1
}
skinparam rectangle {
  BorderThickness 1.5
}
left to right direction
title UC5 Quản lý thông tin học sinh

actor "Gia sư" as GS
actor "Zalo" as ZL <<Hệ thống ngoài>>

rectangle "Hệ thống hỗ trợ quản lý công việc cho gia sư tự do" {
  usecase "UC5 Quản lý thông tin học sinh" as UB
  usecase "5.1 Thêm hồ sơ học sinh" as U51
  usecase "5.2 Xem hồ sơ học sinh" as U52
  usecase "5.3 Cập nhật hồ sơ" as U53
  usecase "5.4 Chia sẻ link liên kết" as U54
  usecase "UC16 Gửi thông báo qua Zalo" as U16
}

GS -- UB
U51 ..> UB : <<extend>>
U52 ..> UB : <<extend>>
U53 ..> UB : <<extend>>
U54 ..> UB : <<extend>>
U16 ..> U54 : <<extend>>
U16 -- ZL
@enduml
```

## UC6 Quản lý lịch dạy

- **Elip:** UC6 Quản lý lịch dạy (UC lớn, actor nối vào); 6.1 Thay đổi buổi học (dời / hủy buổi); 6.2 Thêm buổi học bù; UC15 Xem lịch (vẽ để thể hiện quan hệ); UC16 Gửi thông báo qua Zalo (vẽ để thể hiện quan hệ)
- **Actor:** Gia sư, Zalo
- **Quan hệ:** Mỗi UC con <<extend>> UC6; 6.1, 6.2 extend UC15 Xem lịch (thao tác ngay từ trang Lịch); UC16 extend 6.1, 6.2
- **Tệp:** `docs/ucd/06-uc6-lich-day.puml` → `docs/ucd/png/06-uc6-lich-day.png`

```plantuml
@startuml
' Kiểu chung cho mọi sơ đồ Use Case (đen trắng, hợp in báo cáo)
skinparam monochrome true
skinparam shadowing false
skinparam defaultFontName "Times New Roman"
skinparam defaultFontSize 14
skinparam packageStyle rectangle
skinparam usecase {
  BorderThickness 1
}
skinparam rectangle {
  BorderThickness 1.5
}
left to right direction
title UC6 Quản lý lịch dạy

actor "Gia sư" as GS
actor "Zalo" as ZL <<Hệ thống ngoài>>

rectangle "Hệ thống hỗ trợ quản lý công việc cho gia sư tự do" {
  usecase "UC6 Quản lý lịch dạy" as UB
  usecase "6.1 Thay đổi buổi học\n(dời / hủy buổi)" as U61
  usecase "6.2 Thêm buổi học bù" as U62
  usecase "UC15 Xem lịch" as U15
  usecase "UC16 Gửi thông báo qua Zalo" as U16
}

GS -- UB
U61 ..> UB : <<extend>>
U62 ..> UB : <<extend>>
U61 ..> U15 : <<extend>>
U62 ..> U15 : <<extend>>
U16 ..> U61 : <<extend>>
U16 ..> U62 : <<extend>>
U16 -- ZL
@enduml
```

## UC7 Quản lý buổi học

- **Elip:** UC7 Quản lý buổi học (UC lớn, actor nối vào); 7.1 Xem chi tiết buổi học; 7.2 Cập nhật nội dung và tài liệu buổi học; 9.1 Tạo bài tập (vẽ để thể hiện quan hệ)
- **Actor:** Gia sư
- **Quan hệ:** Mỗi UC con <<extend>> UC7; 9.1 Tạo bài tập extend 7.1 (tạo bài gắn buổi)
- **Tệp:** `docs/ucd/07-uc7-buoi-hoc.puml` → `docs/ucd/png/07-uc7-buoi-hoc.png`

```plantuml
@startuml
' Kiểu chung cho mọi sơ đồ Use Case (đen trắng, hợp in báo cáo)
skinparam monochrome true
skinparam shadowing false
skinparam defaultFontName "Times New Roman"
skinparam defaultFontSize 14
skinparam packageStyle rectangle
skinparam usecase {
  BorderThickness 1
}
skinparam rectangle {
  BorderThickness 1.5
}
left to right direction
title UC7 Quản lý buổi học

actor "Gia sư" as GS

rectangle "Hệ thống hỗ trợ quản lý công việc cho gia sư tự do" {
  usecase "UC7 Quản lý buổi học" as UB
  usecase "7.1 Xem chi tiết buổi học" as U71
  usecase "7.2 Cập nhật nội dung\nvà tài liệu buổi học" as U72
  usecase "9.1 Tạo bài tập" as U91
}

GS -- UB
U71 ..> UB : <<extend>>
U72 ..> UB : <<extend>>
U91 ..> U71 : <<extend>>
@enduml
```

## UC9 Quản lý bài tập

- **Elip:** UC9 Quản lý bài tập (UC lớn, actor nối vào); 9.1 Tạo bài tập; 9.2 Đề xuất bài tập bằng AI; 9.3 Giao bài tập; 9.4 Cập nhật bài tập; 9.5 Xóa bài tập; 9.6 Theo dõi nộp bài; 9.7 Chấm và nhận xét bài làm; UC16 Gửi thông báo qua Zalo (vẽ để thể hiện quan hệ)
- **Actor:** Gia sư, Zalo
- **Quan hệ:** Mỗi UC con <<extend>> UC9; 9.2 extend 9.1, 9.4; 9.3 extend 9.1 (bấm “Giao bài”) và 9.4 (giao bài nháp); UC16 extend 9.1, 9.3 (tự động thông báo có bài mới), 9.6 (nhắc nộp – thủ công)
- **Tệp:** `docs/ucd/09-uc9-bai-tap.puml` → `docs/ucd/png/09-uc9-bai-tap.png`

```plantuml
@startuml
' Kiểu chung cho mọi sơ đồ Use Case (đen trắng, hợp in báo cáo)
skinparam monochrome true
skinparam shadowing false
skinparam defaultFontName "Times New Roman"
skinparam defaultFontSize 14
skinparam packageStyle rectangle
skinparam usecase {
  BorderThickness 1
}
skinparam rectangle {
  BorderThickness 1.5
}
left to right direction
title UC9 Quản lý bài tập

actor "Gia sư" as GS
actor "Zalo" as ZL <<Hệ thống ngoài>>

rectangle "Hệ thống hỗ trợ quản lý công việc cho gia sư tự do" {
  usecase "UC9 Quản lý bài tập" as UB
  usecase "9.1 Tạo bài tập" as U91
  usecase "9.2 Đề xuất bài tập bằng AI" as U92
  usecase "9.3 Giao bài tập" as U93
  usecase "9.4 Cập nhật bài tập" as U94
  usecase "9.5 Xóa bài tập" as U95
  usecase "9.6 Theo dõi nộp bài" as U96
  usecase "9.7 Chấm và nhận xét bài làm" as U97
  usecase "UC16 Gửi thông báo qua Zalo" as U16
}

GS -- UB
U91 ..> UB : <<extend>>
U92 ..> UB : <<extend>>
U93 ..> UB : <<extend>>
U94 ..> UB : <<extend>>
U95 ..> UB : <<extend>>
U96 ..> UB : <<extend>>
U97 ..> UB : <<extend>>
U92 ..> U91 : <<extend>>
U92 ..> U94 : <<extend>>
U93 ..> U91 : <<extend>>
U93 ..> U94 : <<extend>>
U16 ..> U91 : <<extend>>
U16 ..> U93 : <<extend>>
U16 ..> U96 : <<extend>>
U16 -- ZL
@enduml
```

## UC10 Làm bài tập

- **Elip:** UC10 Làm bài tập (UC lớn, actor nối vào); 10.1 Làm bài tập; 10.2 Xem điểm và nhận xét
- **Actor:** Học sinh, Phụ huynh
- **Quan hệ:** Mỗi UC con <<extend>> UC10; Phụ huynh chỉ dùng 10.2 (xem bài tập, điểm của con – ghi trong đặc tả)
- **Tệp:** `docs/ucd/10-uc10-lam-bai.puml` → `docs/ucd/png/10-uc10-lam-bai.png`

```plantuml
@startuml
' Kiểu chung cho mọi sơ đồ Use Case (đen trắng, hợp in báo cáo)
skinparam monochrome true
skinparam shadowing false
skinparam defaultFontName "Times New Roman"
skinparam defaultFontSize 14
skinparam packageStyle rectangle
skinparam usecase {
  BorderThickness 1
}
skinparam rectangle {
  BorderThickness 1.5
}
left to right direction
title UC10 Làm bài tập

actor "Học sinh" as HS
actor "Phụ huynh" as PH

rectangle "Hệ thống hỗ trợ quản lý công việc cho gia sư tự do" {
  usecase "UC10 Làm bài tập" as UB
  usecase "10.1 Làm bài tập" as U101
  usecase "10.2 Xem điểm và nhận xét" as U102
}

HS -- UB
PH -- UB
U101 ..> UB : <<extend>>
U102 ..> UB : <<extend>>
@enduml
```

## UC11 Quản lý học phí

- **Elip:** UC11 Quản lý học phí (UC lớn, actor nối vào); 11.1 Xem học phí và công nợ; 11.2 Ghi nhận thanh toán học phí; 11.3 Tính học phí; UC16 Gửi thông báo qua Zalo (vẽ để thể hiện quan hệ)
- **Actor:** Gia sư, Zalo
- **Quan hệ:** Mỗi UC con <<extend>> UC11; UC16 extend 11.3 (còn nợ thì bấm “Gửi qua Zalo” gửi thông báo số tiền); UC16 extend 11.1 (nút “Gửi qua Zalo” khi xem học sinh còn nợ); 11.3 gồm điều chỉnh học phí (mức phí riêng, cộng / trừ) trước khi chốt và mở chốt
- **Tệp:** `docs/ucd/11-uc11-hoc-phi.puml` → `docs/ucd/png/11-uc11-hoc-phi.png`

```plantuml
@startuml
' Kiểu chung cho mọi sơ đồ Use Case (đen trắng, hợp in báo cáo)
skinparam monochrome true
skinparam shadowing false
skinparam defaultFontName "Times New Roman"
skinparam defaultFontSize 14
skinparam packageStyle rectangle
skinparam usecase {
  BorderThickness 1
}
skinparam rectangle {
  BorderThickness 1.5
}
left to right direction
title UC11 Quản lý học phí

actor "Gia sư" as GS
actor "Zalo" as ZL <<Hệ thống ngoài>>

rectangle "Hệ thống hỗ trợ quản lý công việc cho gia sư tự do" {
  usecase "UC11 Quản lý học phí" as UB
  usecase "11.1 Xem học phí\nvà công nợ" as U111
  usecase "11.2 Ghi nhận thanh toán học phí" as U112
  usecase "11.3 Tính học phí" as U113
  usecase "UC16 Gửi thông báo qua Zalo" as U16
}

GS -- UB
U111 ..> UB : <<extend>>
U112 ..> UB : <<extend>>
U113 ..> UB : <<extend>>
U16 ..> U113 : <<extend>>
U16 ..> U111 : <<extend>>
U16 -- ZL
@enduml
```

## UC16 Gửi thông báo qua Zalo

- **Elip:** UC16 Gửi thông báo qua Zalo; Các UC được extend: 4.3, 5.4, 6.1, 6.2, 9.1, 9.3, 9.6, 11.1, 11.3, UC13
- **Actor:** Gia sư, Zalo
- **Quan hệ:** UC16 extend 4.3, 5.4, 6.1, 6.2, 9.1, 9.3, 9.6, 11.1, 11.3, UC13; Ghi chú 2 kiểu kích hoạt: (1) theo sự kiện – tự động khi lưu 4.3, 6.1, 6.2, 9.1, 9.3 (ô tick mặc định), thủ công ngay tại màn hình 5.4, 9.6, 11.1, 11.3, UC13 (không có màn hình gửi riêng); (2) theo thời gian – nhắc hạn nộp 3 giờ trước hạn (vẽ bằng note gắn vào elip UC16)
- **Tệp:** `docs/ucd/16-uc16-zalo.puml` → `docs/ucd/png/16-uc16-zalo.png`

```plantuml
@startuml
' Kiểu chung cho mọi sơ đồ Use Case (đen trắng, hợp in báo cáo)
skinparam monochrome true
skinparam shadowing false
skinparam defaultFontName "Times New Roman"
skinparam defaultFontSize 14
skinparam packageStyle rectangle
skinparam usecase {
  BorderThickness 1
}
skinparam rectangle {
  BorderThickness 1.5
}
left to right direction
title UC16 Gửi thông báo qua Zalo

actor "Gia sư" as GS
actor "Zalo" as ZL <<Hệ thống ngoài>>

rectangle "Hệ thống hỗ trợ quản lý công việc cho gia sư tự do" {
  usecase "UC16 Gửi thông báo qua Zalo" as U16
  usecase "4.3 Cập nhật lớp học" as U43
  usecase "5.4 Chia sẻ link liên kết" as U54
  usecase "6.1 Thay đổi buổi học" as U62
  usecase "6.2 Thêm buổi học bù" as U63
  usecase "9.1 Tạo bài tập" as U91
  usecase "9.3 Giao bài tập" as U93
  usecase "9.6 Theo dõi nộp bài" as U96
  usecase "11.1 Xem học phí và công nợ" as U111
  usecase "11.3 Tính học phí" as U113
  usecase "UC13 Đánh giá nhận xét học sinh" as U13
}

note right of U16
  2 kiểu kích hoạt:
  1) Theo sự kiện: tự động khi lưu
     4.3, 6.1, 6.2, 9.1, 9.3;
     thủ công ngay tại màn hình
     5.4, 9.6, 11.1, 11.3, UC13
  2) Theo thời gian: nhắc hạn nộp
     khi còn 3 giờ tới hạn
end note

GS -- U16
U16 -- ZL
U16 ..> U43 : <<extend>>
U16 ..> U54 : <<extend>>
U16 ..> U62 : <<extend>>
U16 ..> U63 : <<extend>>
U16 ..> U91 : <<extend>>
U16 ..> U93 : <<extend>>
U16 ..> U96 : <<extend>>
U16 ..> U111 : <<extend>>
U16 ..> U113 : <<extend>>
U16 ..> U13 : <<extend>>
@enduml
```
