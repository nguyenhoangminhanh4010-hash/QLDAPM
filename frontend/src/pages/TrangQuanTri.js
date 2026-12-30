import {createElement as h, memo} from 'react';

// Cấu trúc giao diện được giữ nguyên khi chuyển sang React.
export default memo(function TrangQuanTri() {
  const accountPage=/^\/(admin|khach-hang|nhan-vien)(\/|$)/.test(location.pathname);
  return h("main",{"id":"admin","hidden":true},h("div",{"className":"section-heading"},h("div",{},h("div",{"className":"eyebrow"},"MiaPetSpa / QUẢN TRỊ"),h("h1",{},"Quản lý cửa hàng")),h("p",{},"Quản lý dịch vụ, nhân viên, lịch hẹn và đánh giá khách hàng.")),h("div",{"className":"filters","id":"adminTabs"},h("button",{"data-tab":"bookings","className":"active"},"Lịch khách hàng"),h("button",{"data-tab":"services"},"Dịch vụ"),h("button",{"data-tab":"staff"},"Nhân viên"),h("button",{"data-tab":"reviews"},"Đánh giá"),h("button",{"data-tab":"revenue"},"Doanh thu"),h("button",{"data-tab":"home"},"← Về cửa hàng")),h("div",{"id":"adminContent"}));
});
