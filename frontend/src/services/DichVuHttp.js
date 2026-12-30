class DichVuHttp {
 static async request(path,method='GET',data) {
  const response = await fetch('/api'+path,{method,headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined});
  const value = await response.json();
  if (!response.ok) throw Error(value.error || 'Không thể xử lý yêu cầu');
  return value;
 }
}
async function api(path,method='GET',data) {
 const value = await DichVuHttp.request(path,method,data);
 return value && ['/auth/me','/auth/login','/auth/register'].includes(path) ? new MoHinhNguoiDung(value) : value;
}
