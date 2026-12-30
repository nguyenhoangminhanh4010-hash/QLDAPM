import {createElement as h, memo} from 'react';

// Cấu trúc giao diện được giữ nguyên khi chuyển sang React.
export default memo(function TrangNhanVien() {
  const accountPage=/^\/(admin|khach-hang|nhan-vien)(\/|$)/.test(location.pathname);
  return h("main",{"id":"team","hidden":true},h("aside",{"className":"staff-sidebar"},h("div",{"className":"eyebrow"},"KHÔNG GIAN NHÂN VIÊN"),h("div",{"id":"staffIdentity","className":"staff-identity"}),h("div",{"id":"teamTabs"},h("button",{"className":"active","data-team":"overview"},"Tổng quan ",h("span",{},"01")),h("button",{"data-team":"bookings"},"Lịch khách hàng ",h("span",{},"02")),h("button",{"data-team":"pets"},"Hồ sơ thú cưng ",h("span",{},"03")),h("button",{"data-team":"payments"},"Thanh toán tại shop ",h("span",{},"04")),h("button",{"data-team":"profile"},"Thông tin của tôi ",h("span",{},"05")),h("button",{"data-team":"home"},"← Về cửa hàng")),h("div",{"className":"staff-sidebar-note"},"MiaPetSpa",h("br",{}),h("span",{},"Mỗi ngày · 08:00 – 20:00"))),h("div",{"className":"staff-workspace"},h("div",{"className":"staff-workspace-heading"},h("div",{},h("div",{"className":"eyebrow"},"MiaPetSpa / NHÂN VIÊN"),h("h1",{"id":"staffPageTitle"},"Tổng quan công việc")),h("span",{"id":"staffToday"})),h("div",{"id":"teamContent"})));
});
