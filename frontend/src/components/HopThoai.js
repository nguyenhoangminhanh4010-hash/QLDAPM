import {createElement as h, memo} from 'react';

// Cấu trúc giao diện được giữ nguyên khi chuyển sang React.
export default memo(function HopThoai() {
  const accountPage=/^\/(admin|khach-hang|nhan-vien)(\/|$)/.test(location.pathname);
  return h("dialog",{"id":"modal"},h("button",{"className":"close","aria-label":"Đóng"},"×"),h("div",{"id":"modalContent"}));
});
