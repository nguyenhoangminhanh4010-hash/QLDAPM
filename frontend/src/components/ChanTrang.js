import {createElement as h, memo} from 'react';

// Cấu trúc giao diện được giữ nguyên khi chuyển sang React.
export default memo(function ChanTrang() {
  const accountPage=/^\/(admin|khach-hang|nhan-vien)(\/|$)/.test(location.pathname);
  return h("footer",{},h("a",{"className":"brand","href":(accountPage ? "/#home" : "#home")},h("b",{"className":"brand-mark"},"m."),h("span",{},"MiaPetSpa")),h("p",{},"Chăm sóc chó mèo. Đơn giản, tận tình."),h("span",{},"© 2026 MiaPetSpa"),h("a",{"className":"staff-entry","href":"/nhan-vien"},"Dành cho nhân viên ↗"));
});
