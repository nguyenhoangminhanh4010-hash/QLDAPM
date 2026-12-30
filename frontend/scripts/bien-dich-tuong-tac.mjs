import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const files=['services/TrangThaiUngDung.js','services/MoHinhNguoiDung.js','services/DichVuHttp.js','components/tien-ich-giao-dien.js','components/bang-lich-hen.js','components/xu-ly-anh.js','pages/xu-ly-xac-thuc.js','pages/xu-ly-trang-chu.js','pages/xu-ly-lich-hen.js','pages/xu-ly-quan-tri.js','pages/xu-ly-nhan-vien.js','pages/xu-ly-thu-cung.js','pages/xu-ly-thong-bao-danh-gia.js','pages/xu-ly-thanh-toan.js','services/khoi-tao.js'];
export async function bienDichTuongTac() {
  const sources=await Promise.all(files.map(file=>readFile(path.join(root,'src',file),'utf8')));
  return '/* Duoc tao tu cac module giao dien khi build. */\n(()=>{\n'+sources.join('\n;\n')+'\n})();\n';
}
