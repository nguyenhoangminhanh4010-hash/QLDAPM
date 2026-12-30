import {createElement as h, memo} from 'react';

// Cấu trúc giao diện được giữ nguyên khi chuyển sang React.
export default memo(function ThanhThongTin() {
  const accountPage=/^\/(admin|khach-hang|nhan-vien)(\/|$)/.test(location.pathname);
  return h("div",{"className":"topbar"},h("span",{},"Chăm sóc chó mèo tại MiaPetSpa"),h("span",{},"Mỗi ngày, 08:00 – 20:00"));
});
