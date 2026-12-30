// Model phía trình duyệt chỉ nhận các trường công khai của tài khoản.
class MoHinhNguoiDung {
 constructor(data = {}) {
  for (const key of ['MaNguoiDung','TenDangNhap','HoTen','Email','SoDienThoai','DiaChi','VaiTro','AnhDaiDien','TrangThai','NgayTao','MaNhanVien']) {
   if (data[key] !== undefined) this[key] = data[key];
  }
 }
}
