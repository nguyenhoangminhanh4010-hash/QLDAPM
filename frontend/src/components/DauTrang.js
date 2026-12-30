import {createElement as h, memo} from 'react';

// Cấu trúc giao diện được giữ nguyên khi chuyển sang React.
export default memo(function DauTrang() {
  const accountPage=/^\/(admin|khach-hang|nhan-vien)(\/|$)/.test(location.pathname);
  return h("header",{},"\n",h("a",{"className":"brand","href":(accountPage ? "/#home" : "#home"),"aria-label":"MiaPetSpa, trang chủ"},h("b",{"className":"brand-mark"},"m."),h("span",{},"MiaPetSpa")),"\n",h("nav",{"aria-label":"Điều hướng chính"},h("a",{"href":(accountPage ? "/#home" : "#home")},"Trang chủ"),h("a",{"href":(accountPage ? "/#services" : "#services")},"Dịch vụ"),h("a",{"href":(accountPage ? "/#reviews" : "#reviews")},"Đánh giá"),h("button",{"id":"customerLink","hidden":true},"Trang của tôi"),h("button",{"id":"teamLink","hidden":true},"Lịch nhân viên"),h("button",{"id":"adminLink","hidden":true},"Quản trị")),"\n",h("div",{"className":"account"},h("button",{"id":"notificationsBtn","hidden":true},"Thông báo ",h("span",{"id":"notificationCount","hidden":true},"0")),h("button",{"id":"profileAvatarBtn","hidden":true,"aria-label":"Thông tin cá nhân của tôi","title":"Thông tin cá nhân"}),h("button",{"id":"loginBtn"},"Đăng nhập"),h("button",{"className":"primary","id":"bookTop"},"Đặt lịch ",h("span",{},"↗"))),"\n");
});
