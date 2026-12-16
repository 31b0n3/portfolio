export type Note = {
  slug: string;
  title: string;
  summary: string;
  tag: string;
  takeaway: string;
  sections: { id: string; title: string; body: string[]; points?: string[] }[];
};

export const notes: Note[] = [
  {
    slug: "viet-ghi-chep-ky-thuat",
    title: "Một bản ghi chép kỹ thuật nên giữ lại gì?",
    summary: "Mẫu ghi chép ngắn để lần sau đọc lại vẫn biết mình đã quan sát gì và vì sao đi đến kết luận.",
    tag: "Cách học",
    takeaway: "Viết lại điều bạn hiểu được, không chỉ những gì bạn đã làm.",
    sections: [
      { id: "cau-hoi", title: "Bắt đầu bằng câu hỏi", body: [
        "Trước khi lưu log hay ảnh chụp màn hình, hãy viết một câu về điều bạn muốn hiểu. Ví dụ: “Vì sao kết quả thay đổi khi chuyển môi trường?” Câu hỏi đó giúp bạn quyết định đâu là chi tiết cần giữ.",
        "Tiếp theo, ghi điều kiện có thể ảnh hưởng đến kết quả: phiên bản, hệ điều hành, chế độ build và đầu vào ở mức cần thiết. Đừng để người đọc phải đoán mình đang nhìn cùng môi trường hay không.",
      ] },
      { id: "quan-sat", title: "Tách quan sát khỏi suy đoán", body: [
        "“Chương trình thoát trước khi in dòng cuối” là quan sát. “Có lẽ lỗi nằm trong bước đọc dữ liệu” là giả thuyết. Tách hai câu này giúp bạn dễ đổi hướng khi có bằng chứng mới.",
        "Nếu một kiểm tra không cho kết quả như dự kiến, giữ lại một dòng giải thích vì sao bạn bỏ giả thuyết đó. Đôi khi đây là phần tiết kiệm thời gian nhất khi quay lại.",
      ] , points: ["Quan sát: điều log, kiểm thử hoặc mã nguồn thực sự cho thấy.", "Giả thuyết: lời giải thích đang được kiểm tra.", "Kết luận: điều hiện tại có đủ bằng chứng để khẳng định."] },
      { id: "doc-lai", title: "Kết bằng điều muốn nhớ", body: [
        "Đóng bài bằng một ý có thể dùng lại và một câu hỏi còn mở. Nếu bài gốc có nhiều chi tiết phục vụ bài tập, bản blog vẫn có thể đứng riêng: tập trung vào cách suy nghĩ, bài học và cách phòng tránh lỗi.",
      ] },
    ],
  },
  {
    slug: "doc-call-stack",
    title: "Đọc call stack mà không vội đoán nguyên nhân",
    summary: "Cách đi từ điểm chương trình dừng đến một giả thuyết có thể kiểm tra, trên chương trình bạn đang gỡ lỗi.",
    tag: "Debugging",
    takeaway: "Stack cho biết chương trình đi qua đâu, không tự cho biết lỗi bắt đầu ở đâu.",
    sections: [
      { id: "diem-dung", title: "Xác định mình đang dừng ở đâu", body: [
        "Đọc tên hàm và lý do debugger dừng trước khi suy diễn. Một điểm dừng do bạn đặt, một lỗi kiểm tra và một lần thoát chương trình là ba tình huống khác nhau.",
        "Nếu frame hiện tại nằm trong thư viện, tìm frame gần nhất thuộc đoạn mã bạn có thể đọc và sửa. Hãy xem điều kiện mà hàm gọi đã kiểm tra, thay vì mặc định thư viện sai.",
      ] },
      { id: "nguyen-nhan", title: "Lần lại giả định của bên gọi", body: [
        "Chẳng hạn, một chương trình xử lý ảnh dừng trong bước đọc kích thước. Một hướng kiểm tra là xem bên gọi có phân biệt “đọc thành công” và “không tìm thấy tệp” hay không. Cùng một triệu chứng có thể đến từ đầu vào sai hoặc một nhánh báo lỗi bị bỏ qua.",
      ], points: ["Biến nào đáng lẽ đã được khởi tạo ở frame bên gọi?", "Nhánh xử lý lỗi nào đã chạy?", "Có kiểm thử nhỏ nào giúp phân biệt hai giả thuyết?"] },
      { id: "xac-minh", title: "Chốt lại bằng một kiểm thử", body: [
        "Một bản sửa hữu ích nên giải thích cả tình huống sai và cách chương trình xử lý nó sau khi sửa. Giữ lại một kiểm thử cho trường hợp lỗi và một kiểm thử cho luồng bình thường để kiểm tra hồi quy.",
      ] },
    ],
  },
  {
    slug: "tu-to-do-den-obs",
    title: "Từ to-do list đến overlay OBS",
    summary: "Vì sao bảng điều khiển và lớp hiển thị lên sóng là hai trang riêng, dù cùng đọc một danh sách.",
    tag: "Dự án",
    takeaway: "Trang lên sóng chỉ nên hiện những gì người xem cần biết.",
    sections: [
      { id: "hai-trang", title: "Tách phần dùng và phần lên hình", body: [
        "Bảng điều khiển cần nút sửa, đổi thứ tự và hoàn tác. Overlay chỉ cần tiêu đề, danh sách và tiến độ. Tách hai phần tránh việc menu hay thông báo lưu dữ liệu lọt lên sóng.",
        "Màu nhấn có thể đổi nhưng chữ vẫn phải rõ khi đặt lên cảnh động. Một thẻ nền tối và khoảng trong suốt xung quanh giúp overlay linh hoạt hơn khi bố trí góc màn hình.",
      ] },
      { id: "dong-bo", title: "Đồng bộ qua một nguồn dữ liệu", body: [
        "Browser Source và trình duyệt chỉnh sửa không cần dùng chung hồ sơ trình duyệt. Bản này dùng máy chủ cục bộ làm nguồn dữ liệu chung, lưu danh sách trên máy và cho overlay tự cập nhật.",
        "Khi chưa có việc nào, overlay ẩn đi. Nếu kết nối tạm thời gián đoạn, bản hiển thị giữ dữ liệu cuối trong chốc lát thay vì đưa thông báo lỗi lên stream.",
      ] },
      { id: "thu-truoc-khi-stream", title: "Kiểm tra trước khi lên sóng", body: [
        "Mở trang chỉnh sửa và overlay trong hai phiên trình duyệt riêng. Thêm một việc, đánh dấu đã xong rồi tải lại để kiểm tra dữ liệu có giữ được không. Sau đó kiểm tra trực tiếp trong OBS vì trình duyệt thường không thay thế được bước xem bố cục của cảnh thực tế.",
      ], points: ["Thử một mục dài và một danh sách đã hoàn thành.", "Xem các mép overlay trên cảnh sáng lẫn tối.", "Kiểm tra lại khi đổi cảnh hoặc khởi động lại máy chủ."] },
    ],
  },
];

export function readingMinutes(note: Note) {
  const words = [note.summary, note.takeaway, ...note.sections.flatMap((section) => [section.title, ...section.body, ...(section.points ?? [])])].join(" ").trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 220));
}
