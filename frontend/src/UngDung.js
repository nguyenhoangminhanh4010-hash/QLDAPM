import {createElement as h, Fragment, useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import ThanhThongTin from './components/ThanhThongTin.js';
import DauTrang from './components/DauTrang.js';
import TrangChu from './pages/TrangChu.js';
import TrangKhachHang from './pages/TrangKhachHang.js';
import TrangQuanTri from './pages/TrangQuanTri.js';
import CongNhanVien from './pages/CongNhanVien.js';
import TrangNhanVien from './pages/TrangNhanVien.js';
import ChanTrang from './components/ChanTrang.js';
import HopThoai from './components/HopThoai.js';
import ThongBaoNhanh from './components/ThongBaoNhanh.js';
import {khoiDongTuongTac} from './services/khoiDongTuongTac.js';
import './assets/css/giao-dien.css';

export default function UngDung() {
  useEffect(() => { khoiDongTuongTac().catch(error => {
    const toast=document.querySelector('#toast');
    if(toast) { toast.hidden=false;toast.textContent=error.message; }
  }); }, []);
  return h(Fragment,null,h(ThanhThongTin,{key:"ThanhThongTin"}),h(DauTrang,{key:"DauTrang"}),h(TrangChu,{key:"TrangChu"}),h(TrangKhachHang,{key:"TrangKhachHang"}),h(TrangQuanTri,{key:"TrangQuanTri"}),h(CongNhanVien,{key:"CongNhanVien"}),h(TrangNhanVien,{key:"TrangNhanVien"}),h(ChanTrang,{key:"ChanTrang"}),h(HopThoai,{key:"HopThoai"}),h(ThongBaoNhanh,{key:"ThongBaoNhanh"}));
}

createRoot(document.getElementById('root')).render(h(UngDung));
