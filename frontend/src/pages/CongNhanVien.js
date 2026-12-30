import {createElement as h, memo} from 'react';

// Cấu trúc giao diện được giữ nguyên khi chuyển sang React.
export default memo(function CongNhanVien() {
  const accountPage=/^\/(admin|khach-hang|nhan-vien)(\/|$)/.test(location.pathname);
  return h("main",{"id":"teamGate","hidden":true},h("div",{"className":"staff-gate-card"},h("div",{"className":"eyebrow"},"MiaPetSpa / NHÂN VIÊN"),h("h1",{},"Cùng chăm sóc",h("br",{}),"từng cuộc hẹn."),h("p",{"id":"staffGateMessage"},"Đăng nhập bằng tài khoản nhân viên để xem lịch, duyệt yêu cầu và chuẩn bị chăm sóc cho bé."),h("button",{"className":"primary","id":"staffGateLogin"},"Đăng nhập nhân viên ↗"),h("a",{"className":"text-link","href":"/"},"← Về cửa hàng")),h("div",{"className":"staff-gate-note"},h("span",{},"01 · Xem lịch khách đặt"),h("span",{},"02 · Duyệt và tiếp nhận lịch"),h("span",{},"03 · Xem hồ sơ, lưu ý chăm sóc")));
});
