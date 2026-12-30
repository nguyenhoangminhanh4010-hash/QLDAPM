let started;

/** Khởi động các luồng đã hoàn thiện sau khi React dựng đầy đủ các màn hình. */
export function khoiDongTuongTac() {
  if (!started) started = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/tuong-tac.js';
    script.onload = resolve;
    script.onerror = () => reject(new Error('Không tải được mã giao diện. Vui lòng tải lại trang.'));
    document.body.appendChild(script);
  });
  return started;
}
