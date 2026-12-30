import {createElement as h, memo} from 'react';

// Cấu trúc giao diện được giữ nguyên khi chuyển sang React.
export default memo(function ThongBaoNhanh() {
  const accountPage=/^\/(admin|khach-hang|nhan-vien)(\/|$)/.test(location.pathname);
  return h("div",{"id":"toast","role":"status","hidden":true});
});
