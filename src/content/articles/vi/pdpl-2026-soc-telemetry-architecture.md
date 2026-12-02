---
locale: vi
slug: pdpl-2026-soc-telemetry-architecture
title: "Thiết kế dữ liệu SOC đáp ứng Luật BVDLCN 2026"
description: "Hướng dẫn kiến trúc tách bạch dữ liệu giám sát an ninh mạng khỏi dữ liệu cá nhân theo Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15."
publishedAt: "2026-12-01"
updatedAt: "2026-12-02"
category: policy
tags: ["pdpl-2026", "soc", "siem", "tuan-thu"]
workflowMode: original
coverImage: media/visakai-soar-incident-screen.webp
coverAlt: "VISAKAI SOAR — Đường tấn công sự cố #10631 và cô lập tự động"
author: "Nhóm Kiến trúc An ninh mạng VISAKAI"
technicalReviewer: "Đội ngũ Kỹ thuật VISAKAI"
readingMinutes: 5
---

Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 (hiệu lực từ năm 2026) và Nghị định 356/2025/NĐ-CP đặt ra yêu cầu chặt chẽ về tối thiểu hóa dữ liệu, giới hạn mục đích và đánh giá tác động chuyển dữ liệu ra nước ngoài. Với các Trung tâm Điều hành An ninh mạng (SOC) tiếp nhận hàng chục nghìn sự kiện mỗi giây, việc tuân thủ cần được thiết kế ngay tại tầng thu thập nhật ký.

## 1. Bút danh hóa định danh ngay tại tầng thu thập

Nhật ký từ EDR, Active Directory và cổng VPN thường chứa họ tên nhân sự, số điện thoại và địa chỉ IP trạm làm việc. Việc chuẩn hóa và bút danh hóa các trường định danh cá nhân trước khi lưu dài hạn vào SIEM giúp giữ nguyên năng lực tương quan sự cố nhưng giảm thiểu rủi ro lộ lọt dữ liệu cá nhân.

## 2. Lưu trữ dữ liệu nóng trong lãnh thổ Việt Nam

Đối với các lĩnh vực chịu quản lý chặt (ngân hàng, viễn thông, hạ tầng trọng yếu), việc vận hành cụm SIEM/SOAR chính tại trung tâm dữ liệu đạt chuẩn Tier III ở Việt Nam giúp đơn giản hóa công tác kiểm toán và tránh phát sinh hồ sơ chuyển dữ liệu xuyên biên giới cho nhật ký an ninh thường nhật.

## 3. Tách biệt kịch bản ứng phó tự động và quyền xem dữ liệu nhân sự

Các kịch bản ứng phó tự động trên SOAR (cô lập máy trạm, thu hồi phiên đăng nhập, chặn IP tại tường lửa) nên vận hành dựa trên mã tài sản và chỉ báo kỹ thuật, hạn chế hiển thị thông tin nhân sự thô cho kỹ sư trực ca L1.
