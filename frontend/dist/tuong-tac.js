/* Duoc tao tu cac module giao dien khi build. */
(()=>{
let appReady=false;
let user=null,catalog={services:[]},tab='bookings',rows=[];
const states={cho_xac_nhan:'Chờ xác nhận',da_xac_nhan:'Đã xác nhận',dang_thuc_hien:'Đang thực hiện',hoan_thanh:'Hoàn thành',da_huy:'Đã hủy'};

;
// Model phía trình duyệt chỉ nhận các trường công khai của tài khoản.
class MoHinhNguoiDung {
 constructor(data = {}) {
  for (const key of ['MaNguoiDung','TenDangNhap','HoTen','Email','SoDienThoai','DiaChi','VaiTro','AnhDaiDien','TrangThai','NgayTao','MaNhanVien']) {
   if (data[key] !== undefined) this[key] = data[key];
  }
 }
}

;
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

;
const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>Number(n||0).toLocaleString('vi-VN')+' ₫';
function toast(s){$('#toast').textContent=s;$('#toast').hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').hidden=true,5500)}
function modal(html){if(typeof clearPhotoPreview==='function')clearPhotoPreview();$('#modalContent').innerHTML=html;if(!$('#modal').open)$('#modal').showModal()}
$('.close').onclick=()=>$('#modal').close();
function field(label,name,type='text',value='',extra=''){return `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`}
function bindForm(callback){$('#modal form').onsubmit=async e=>{e.preventDefault();const btn=e.target.querySelector('[type=submit]');btn.disabled=true;$('.form-error').textContent='';try{await callback(Object.fromEntries(new FormData(e.target)),e.target)}catch(err){$('.form-error').textContent=err.message}finally{btn.disabled=false}}}

;
function date(s){return new Date(s).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',dateStyle:'short',timeStyle:'short'})}
function options(map,value){return Object.entries(map).map(([k,v])=>`<option value="${k}" ${k===value?'selected':''}>${v}</option>`).join('')}
function bookingsTable(data,editable){return data.length?`<div class="table-wrap"><table><thead><tr><th>Lịch hẹn</th><th>Khách hàng</th><th>Thú cưng / dịch vụ</th><th>Thành tiền</th><th>Trạng thái</th></tr></thead><tbody>${data.map(r=>`<tr><td>#${r.MaLichHen}<br>${date(r.NgayHen)}</td><td>${esc(r.HoTenKhach)}<br>${esc(r.SoDienThoai)}<br>${esc(r.Email)}<br>${esc(r.DiaChi)}</td><td><strong>${esc(r.TenThuCung)}</strong>${r.MaThuCung?`<br><small>${esc([r.LoaiThuCung,r.Giong,r.CanNang==null?null:r.CanNang+' kg'].filter(Boolean).join(' · '))}</small>${r.LuuYThuCung?`<br><small>Lưu ý: ${esc(r.LuuYThuCung)}</small>`:''}`:''}<br>${esc(r.DichVu)}<br><small>${esc(r.GhiChu)}</small></td><td>${money(r.SoTien)}${r.TrangThai==='hoan_thanh'?`<br><span class="payment-pill ${r.TrangThaiThanhToan==='da_thanh_toan'?'paid':'pending'}">${r.TrangThaiThanhToan==='da_thanh_toan'?'Đã thanh toán (giả lập)':'Chờ thanh toán tại shop'}</span>`:''}</td><td>${editable?`<select aria-label="Trạng thái lịch ${r.MaLichHen}" data-status="${r.MaLichHen}">${options(Object.fromEntries([r.TrangThai,...({cho_xac_nhan:['da_xac_nhan','da_huy'],da_xac_nhan:['dang_thuc_hien','da_huy'],dang_thuc_hien:['hoan_thanh']}[r.TrangThai]||[])].map(k=>[k,states[k]])),r.TrangThai)}</select>`:esc(states[r.TrangThai])}${!editable&&r.TrangThai==='hoan_thanh'?(r.MaDanhGia?'<br><small>Đã đánh giá</small>':`<br><button data-review="${r.MaLichHen}">Đánh giá shop</button>`):''}${editable&&r.TenNhanVien?`<br><small>Phụ trách: ${esc(r.TenNhanVien)}</small>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<p class="empty">Chưa có lịch hẹn.</p>'}

;
let photoPreviewUrl=null;
function clearPhotoPreview(){if(photoPreviewUrl){URL.revokeObjectURL(photoPreviewUrl);photoPreviewUrl=null}}
$('#modal').addEventListener('close',clearPhotoPreview);
function avatarMarkup(src,name,className='pet-initial'){
 return `<span class="${className}">${src?`<img src="${esc(src)}" alt="Ảnh của ${esc(name)}" loading="lazy">`:esc((name||'?').slice(0,1).toUpperCase())}</span>`;
}
function photoEditorHTML(src,name,label='Ảnh đại diện (không bắt buộc)'){
 return `<div class="full photo-editor"><div id="photoPreview">${avatarMarkup(src,name,'photo-editor-preview')}</div><div class="photo-editor-controls"><label for="photoFile">${esc(label)}</label><input id="photoFile" name="photoFile" type="file" accept="image/jpeg,image/png,image/webp"><button class="link danger" id="removePhoto" type="button" ${src?'':'hidden'}>Bỏ ảnh</button><small>JPG, PNG hoặc WebP · Tối đa 5 MB</small><p class="photo-error" id="photoError" role="alert"></p></div></div>`;
}
function bindPhotoEditor(src,name){
 let file=null,remove=false;
 const input=$('#photoFile'),preview=$('#photoPreview'),button=$('#removePhoto');
 input.onchange=()=>{
  const selected=input.files[0];if(!selected)return;
  if(selected.size>5*1024*1024||!['image/jpeg','image/png','image/webp'].includes(selected.type)){$('#photoError').textContent='Chọn ảnh JPG, PNG hoặc WebP không quá 5 MB.';input.value='';return}
  clearPhotoPreview();file=selected;remove=false;photoPreviewUrl=URL.createObjectURL(file);preview.innerHTML=avatarMarkup(photoPreviewUrl,name,'photo-editor-preview');button.hidden=false;$('#photoError').textContent='';
 };
 button.onclick=()=>{clearPhotoPreview();file=null;remove=Boolean(src);input.value='';preview.innerHTML=avatarMarkup(null,name,'photo-editor-preview');button.hidden=true;$('#photoError').textContent=''};
 return ()=>({file,remove});
}
async function uploadPhoto(path,file){
 const response=await fetch('/api'+path,{method:'PUT',headers:{'Content-Type':'application/octet-stream'},body:file});const data=await response.json();if(!response.ok)throw Error(data.error||'Chưa tải được ảnh. Vui lòng thử lại.');return data;
}
async function editMyAvatar(){
 if(!user)return auth();
 modal(`<div class="eyebrow">HỒ SƠ CỦA BẠN</div><h2>Thông tin cá nhân</h2><p>Cập nhật thông tin liên hệ và ảnh đại diện của bạn.</p><form><div class="form-grid">${photoEditorHTML(user.AnhDaiDien,user.HoTen)}${field('Họ và tên','HoTen','text',user.HoTen,'required maxlength="100"')}${field('Số điện thoại','SoDienThoai','tel',user.SoDienThoai,'required')}${field('Email','Email','email',user.Email,'required maxlength="150"')}${field('Địa chỉ','DiaChi','text',user.DiaChi,'maxlength="255"')}</div><p class="form-error" role="alert"></p><button class="primary" type="submit">Lưu thông tin</button></form>`);
 const selection=bindPhotoEditor(user.AnhDaiDien,user.HoTen);
 bindForm(async d=>{delete d.photoFile;await api('/profile','PATCH',d);const change=selection();try{if(change.file)await uploadPhoto('/profile/avatar',change.file);else if(change.remove)await api('/profile/avatar','DELETE')}catch(e){user=await api('/auth/me');account();throw Error('Thông tin đã lưu, nhưng ảnh chưa được cập nhật: '+e.message)}user=await api('/auth/me');account();$('#modal').close();toast('Đã lưu thông tin cá nhân');if(location.pathname.startsWith('/khach-hang'))await showCustomer()});
}
document.addEventListener('mia:ready',()=>{if(user)account()});

$('#profileAvatarBtn').onclick=()=>editMyAvatar();

;
function account(){ $('#loginBtn').textContent=user?'Đăng xuất · '+user.HoTen:'Đăng nhập';$('#profileAvatarBtn').hidden=!user;if(user&&typeof avatarMarkup==='function')$('#profileAvatarBtn').innerHTML=avatarMarkup(user.AnhDaiDien,user.HoTen,'account-avatar');$('#customerLink').hidden=user?.VaiTro!=='khach_hang';$('#adminLink').hidden=user?.VaiTro!=='admin';$('#teamLink').hidden=!['admin','nhan_vien'].includes(user?.VaiTro);$('#notificationsBtn').hidden=!user;if(typeof refreshNotifications==='function')refreshNotifications()}
function auth(signup=false){const staffLogin=location.pathname.startsWith('/nhan-vien');modal(`<div class="eyebrow">TÀI KHOẢN MiaPetSpa</div><h2>${signup?'Tạo tài khoản':staffLogin?'Đăng nhập nhân viên':'Đăng nhập'}</h2><form><div class="form-grid">${signup?field('Họ và tên','HoTen','text','','required maxlength="100"')+field('Tên đăng nhập','TenDangNhap','text','','required pattern="[a-zA-Z0-9_]{3,50}"')+field('Email','Email','email','','required')+field('Số điện thoại','SoDienThoai','tel','','required')+field('Địa chỉ','DiaChi'):field('Tên đăng nhập hoặc email','login','text','','required')} ${field('Mật khẩu','password','password','',`required ${signup?'minlength="8" maxlength="72"':''}`)}</div><p class="form-error" role="alert"></p><div class="form-footer"><button class="primary" type="submit">${signup?'Đăng ký':'Đăng nhập'}</button><button class="link" type="button" id="switchAuth" ${staffLogin?'hidden':''}>${signup?'Đã có tài khoản?':'Tạo tài khoản mới'}</button></div></form>`);$('#switchAuth').onclick=()=>auth(!signup);bindForm(async d=>{user=await api('/auth/'+(signup?'register':'login'),'POST',d);user=await api('/auth/me');account();$('#modal').close();toast('Chào '+user.HoTen+'!');location.assign({admin:'/admin',nhan_vien:'/nhan-vien',khach_hang:'/khach-hang'}[user.VaiTro]||'/')})}
$('#loginBtn').onclick=async()=>{if(!user)return auth();try{await api('/auth/logout','POST');user=null;account();location.assign('/')}catch(e){toast(e.message)}};

;
function serviceCategory(service){const name=service.TenDichVu.toLocaleLowerCase('vi');if(name.startsWith('combo '))return 'COMBO TIẾT KIỆM';if(name.includes('tắm'))return 'TẮM VỆ SINH';if(name.includes('cắt tỉa'))return 'CẮT TỈA TẠO KIỂU';return 'SPA & CHĂM SÓC'}
function image(src,emoji){return src?`<img src="${esc(src)}" alt="" loading="lazy">`:emoji}
function renderCatalog(){ $('#serviceCards').innerHTML=catalog.services.map((s,i)=>`<article class="card"><div class="card-image">${image(s.HinhAnh,`<span class="service-number">${String(i+1).padStart(2,'0')}</span><span class="service-category">${serviceCategory(s)}</span>`)}</div><div class="card-body"><h3>${esc(s.TenDichVu)}</h3><p>${esc(s.MoTa)}</p><div class="card-bottom"><div><strong>${money(s.Gia)}</strong><br><small>${s.ThoiLuongPhut} phút</small></div><button data-book="${s.MaDichVu}">Đặt lịch ↗</button></div></div></article>`).join('')||'<p>Chưa có dịch vụ đang hoạt động.</p>';$('#serviceCards').querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>book(Number(b.dataset.book))); }
async function loadCatalog(){try{catalog=await api('/catalog');renderCatalog()}catch(e){$('#serviceCards').innerHTML='<p>Chưa thể tải dịch vụ. Vui lòng kiểm tra kết nối cơ sở dữ liệu.</p>';toast(e.message)}}

;
async function book(selected,preferredPet=null,draft=null){if(!user){toast('Vui lòng đăng nhập để đặt lịch. Chưa có tài khoản, hãy đăng ký.');return auth();}if(!catalog.services.length)return toast('Hiện chưa có dịch vụ khả dụng.');let pets=[];try{if(user)pets=await api('/pets')}catch(e){return toast(e.message)}const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());modal(`<div class="eyebrow">THÔNG TIN ĐẶT LỊCH</div><h2>Đặt lịch chăm sóc</h2><p>Điền thông tin bên dưới. MiaPetSpa sẽ liên hệ để xác nhận lịch.</p><form><div class="form-grid">${field('Họ tên khách hàng','HoTenKhach','text',user?.HoTen,'required maxlength="100"')}${field('Số điện thoại','SoDienThoai','tel',user?.SoDienThoai,'required pattern="(0|\\+84)[0-9]{8,10}"')}${field('Email','Email','email',user?.Email,'required maxlength="150"')}${field('Địa chỉ','DiaChi','text',user?.DiaChi,'required maxlength="255"')}${user?`<div class="full pet-chooser"><label for="bookingPet">Hồ sơ thú cưng<select id="bookingPet" name="MaThuCung"><option value="">Nhập tên bé chưa có hồ sơ</option>${pets.map(p=>`<option value="${p.MaThuCung}">${esc(p.TenThuCung)} · ${esc(p.LoaiThuCung)}</option>`).join('')}</select></label><button class="link" type="button" id="addBookingPet">+ Tạo hồ sơ thú cưng</button></div>`:''}${field('Tên thú cưng','TenThuCung','text','','required maxlength="100"')}<div class="full appointment-picker"><label>Ngày hẹn<input name="NgayDat" type="text" inputmode="numeric" placeholder="dd/mm/yyyy" aria-label="Ngày hẹn (ngày/tháng/năm)" value="${today.split('-').reverse().join('/')}" maxlength="10" required></label><label for="bookingTime">Giờ hẹn<select id="bookingTime" name="GioHen" required><option value="">Chọn giờ phù hợp</option></select></label><div class="full date-shortcuts"><button type="button" data-day="0">Hôm nay</button><button type="button" data-day="1">Ngày mai</button><small>Giờ Việt Nam · Chọn khung giờ mỗi 30 phút.</small></div></div><div class="full checks">${catalog.services.map(s=>`<label><input type="checkbox" name="services" value="${s.MaDichVu}" ${s.MaDichVu===selected?'checked':''}>${esc(s.TenDichVu)} · ${money(s.Gia)}</label>`).join('')}</div><label class="full">Ghi chú<textarea name="GhiChu" maxlength="2000" placeholder="Tình trạng sức khỏe, thói quen hoặc điều bé cần lưu ý…"></textarea></label></div><p id="total">Tổng dự kiến: 0 ₫</p><p class="form-error" role="alert"></p><button class="primary" type="submit">Xác nhận đặt lịch ↗</button></form>`);const petSelect=$('#bookingPet');if(petSelect){petSelect.onchange=()=>{const pet=pets.find(p=>p.MaThuCung===Number(petSelect.value));const input=$('#modal [name=TenThuCung]');input.readOnly=Boolean(pet);if(pet)input.value=pet.TenThuCung;};$('#addBookingPet').onclick=()=>{const entries=[...new FormData($('#modal form')).entries()];editPet({},id=>book(selected,id,entries),()=>book(selected,null,entries))};if(preferredPet){petSelect.value=String(preferredPet);petSelect.onchange()}}const dayInput=$('#modal [name=NgayDat]'),timeInput=$('#modal [name=GioHen]');const parseDay=()=>{const match=dayInput.value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);if(!match)return null;const iso=match[3]+'-'+match[2]+'-'+match[1];const date=new Date(iso+'T12:00:00+07:00');return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===iso?iso:null;};const updateTimes=()=>{const day=parseDay();const previous=timeInput.value;timeInput.innerHTML='<option value="">Chọn giờ phù hợp</option>';for(let minute=8*60;minute<20*60;minute+=30){const time=String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');const past=new Date(day+'T'+time+':00+07:00').getTime()<=Date.now();const option=new Option(time+(past?' · Đã qua':''),time);option.disabled=past||!day||day<today;timeInput.add(option)}if([...timeInput.options].some(o=>o.value===previous&&!o.disabled))timeInput.value=previous;};dayInput.addEventListener('input',()=>{const digits=dayInput.value.replace(/\D/g,'').slice(0,8);dayInput.value=digits.slice(0,2)+(digits.length>2?'/'+digits.slice(2,4):'')+(digits.length>4?'/'+digits.slice(4):'');updateTimes()});dayInput.addEventListener('change',updateTimes);$('#modal').querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{const next=new Date(today+'T12:00:00+07:00');next.setUTCDate(next.getUTCDate()+Number(b.dataset.day));dayInput.value=next.toISOString().slice(0,10).split('-').reverse().join('/');updateTimes()});if(draft){const form=$('#modal form');for(const [name,value] of draft){if(name==='services'){const check=form.querySelector('[name=services][value="'+Number(value)+'"]');if(check)check.checked=true}else if(name!=='MaThuCung'&&!(name==='TenThuCung'&&preferredPet)&&form.elements[name])form.elements[name].value=value;}if(petSelect&&!preferredPet){petSelect.value=draft.find(([name])=>name==='MaThuCung')?.[1]||'';petSelect.onchange()}}updateTimes();const sum=()=>{const ids=[...$('#modal form').querySelectorAll('[name=services]:checked')].map(x=>Number(x.value));$('#total').textContent='Tổng dự kiến: '+money(catalog.services.filter(s=>ids.includes(s.MaDichVu)).reduce((a,s)=>a+s.Gia,0))};$('#modal form').onchange=sum;sum();bindForm(async(d,f)=>{if('MaThuCung' in d)d.MaThuCung=d.MaThuCung?Number(d.MaThuCung):null;d.services=[...f.querySelectorAll('[name=services]:checked')].map(x=>Number(x.value));if(!d.services.length)throw Error('Vui lòng chọn ít nhất một dịch vụ.');const day=parseDay();if(!day)throw Error('Nhập ngày hợp lệ theo định dạng ngày/tháng/năm, ví dụ 21/10/2026.');if(!d.GioHen)throw Error('Vui lòng chọn giờ hẹn.');const appointment=new Date(day+'T'+d.GioHen+':00+07:00');if(appointment.getTime()<=Date.now())throw Error('Khung giờ đã qua. Vui lòng chọn giờ khác.');d.NgayHen=appointment.toISOString();delete d.NgayDat;delete d.GioHen;const r=await api('/bookings','POST',d);modal(`<div class="eyebrow">MIAPETSPA ĐÃ NHẬN ĐƯỢC LỊCH HẸN</div><h2>Đã nhận yêu cầu đặt lịch</h2><p>Mã lịch hẹn: <strong>#${r.id}</strong></p><p>MiaPetSpa sẽ liên hệ theo số điện thoại bạn cung cấp để xác nhận. Theo dõi mục Thông báo để nhận xác nhận và nhắc lịch trước 2 tiếng.</p>`);})}
['#bookTop','#bookHero','#bookBottom'].forEach(s=>$(s).onclick=()=>book());
async function showMyBookings(){try{modal('<h2>Lịch hẹn của tôi</h2>'+bookingsTable(await api('/bookings/mine'),false));if(typeof bindReviewActions==='function')bindReviewActions()}catch(e){toast(e.message)}}

;
function showStore(){if(location.pathname!=='/'){location.assign('/');return}$('#customer').hidden=true;$('#teamGate').hidden=true;$('#team').hidden=true;$('#admin').hidden=true;$('#store').hidden=false}
document.querySelectorAll('header a').forEach(a=>a.addEventListener('click',showStore));
function showAdmin(){if(location.pathname.replace(/\/$/,'')!=='/admin'){location.assign('/admin');return}$('#customer').hidden=true;$('#teamGate').hidden=true;$('#team').hidden=true;$('#admin').hidden=false;$('#store').hidden=true;loadAdmin()}
$('#adminLink').onclick=showAdmin;
$('#adminTabs').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{if(b.dataset.tab==='home')return showStore();tab=b.dataset.tab;$('#adminTabs').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));loadAdmin()});
async function loadAdmin(){const target=$('#adminContent');target.innerHTML='<p>Đang tải…</p>';try{if(tab==='revenue'){await renderRevenue();return}if(tab==='reviews'){await renderAdminReviews();return}rows=await api('/admin/'+tab);if(tab==='staff'){renderStaff();return}if(tab==='bookings'){target.innerHTML=`<div class="stats"><div class="stat"><strong>${rows.length}</strong><span>Tổng lịch hẹn</span></div><div class="stat"><strong>${rows.filter(r=>r.TrangThai==='cho_xac_nhan').length}</strong><span>Chờ xác nhận</span></div><div class="stat"><strong id="bookingRevenue">…</strong><span>Doanh thu đã thu (giả lập)</span></div></div><label>Tìm lịch hẹn<input id="bookingSearch" placeholder="Tên, số điện thoại hoặc thú cưng"></label><div id="bookingList">${bookingsTable(rows,true)}</div>`;$('#bookingSearch').oninput=e=>{const q=e.target.value.toLocaleLowerCase('vi');$('#bookingList').innerHTML=bookingsTable(rows.filter(r=>[r.HoTenKhach,r.SoDienThoai,r.TenThuCung].join(' ').toLocaleLowerCase('vi').includes(q)),true);bindStatuses()};bindStatuses();api('/admin/revenue').then(data=>{if($('#bookingRevenue'))$('#bookingRevenue').textContent=money(data.summary.totalRevenue)}).catch(()=>{if($('#bookingRevenue'))$('#bookingRevenue').textContent='Chưa tải được'});return}const key='MaDichVu',name='TenDichVu';target.innerHTML=`<div class="toolbar"><span>${rows.length} dịch vụ</span><button class="primary" id="addItem">+ Thêm dịch vụ</button></div><div class="table-wrap"><table><thead><tr><th>Tên</th><th>Giá</th><th>Thời lượng</th><th>Hiển thị</th><th>Thao tác</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r[name])}<br><small>${esc(r.MoTa)}</small></td><td>${money(r.Gia)}</td><td>${r.ThoiLuongPhut} phút</td><td>${r.TrangThai?'Đang hiện':'Đã ẩn'}</td><td><button data-edit="${r[key]}">Sửa</button><button class="danger" data-delete="${r[key]}">Xóa</button></td></tr>`).join('')||'<tr><td colspan="5">Chưa có dữ liệu.</td></tr>'}</tbody></table></div>`;$('#addItem').onclick=()=>editItem();target.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editItem(rows.find(r=>r[key]===Number(b.dataset.edit))));target.querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{if(!confirm('Xóa mục này? Dịch vụ có lịch hẹn sẽ được ẩn để giữ lịch sử.'))return;try{const r=await api('/admin/'+tab+'/'+b.dataset.delete,'DELETE');toast(r.message||'Đã xóa');await loadAdmin();await loadCatalog()}catch(e){toast(e.message)}})}catch(e){target.innerHTML=`<p class="form-error">${esc(e.message)}</p>`}}
function bindStatuses(){for(const [attribute,route] of [['status','bookings']])$('#bookingList').querySelectorAll('[data-'+attribute+']').forEach(s=>s.onchange=async()=>{s.disabled=true;try{await api('/admin/'+route+'/'+s.dataset[attribute],'PATCH',{TrangThai:s.value});toast('Đã cập nhật');await loadAdmin()}catch(e){toast(e.message);await loadAdmin()}})}
function editItem(r={}){const name='TenDichVu',key='MaDichVu';modal(`<h2>${r[key]?'Chỉnh sửa':'Thêm'} dịch vụ</h2><form><div class="form-grid">${field('Tên dịch vụ',name,'text',r[name],'required maxlength="150"')}${field('Giá (VNĐ)','Gia','number',r.Gia??0,'required min="0" max="1000000000"')}${field('Thời lượng (phút)','ThoiLuongPhut','number',r.ThoiLuongPhut??60,'required min="1" max="1440"')}${field('Đường dẫn ảnh (https)','HinhAnh','url',r.HinhAnh,'maxlength="255"')}<label class="full">Mô tả<textarea name="MoTa" maxlength="5000">${esc(r.MoTa)}</textarea></label><label><input type="checkbox" name="TrangThai" ${r.TrangThai!==false?'checked':''}>Hiển thị trên trang dịch vụ</label></div><p class="form-error" role="alert"></p><button class="primary" type="submit">Lưu thay đổi</button></form>`);bindForm(async(d,f)=>{d.TrangThai=f.elements.TrangThai.checked;await api('/admin/'+tab+(r[key]?'/'+r[key]:''),r[key]?'PUT':'POST',d);$('#modal').close();toast('Đã lưu');await loadAdmin();await loadCatalog()})}

;
function renderStaff(){
 const target=$('#adminContent');
 target.innerHTML=`<div class="stats"><div class="stat"><strong>${rows.length}</strong><span>Tổng nhân viên</span></div><div class="stat"><strong>${rows.filter(r=>r.TrangThai).length}</strong><span>Đang làm việc</span></div></div><div class="toolbar"><label>Tìm nhân viên<input id="staffSearch" placeholder="Họ tên, điện thoại hoặc chức vụ"></label><button class="primary" id="addStaff">+ Thêm nhân viên</button></div><div id="staffList"></div>`;
 const draw=()=>{const q=$('#staffSearch').value.trim().toLocaleLowerCase('vi');const list=rows.filter(r=>[r.HoTen,r.SoDienThoai,r.ChucVu,r.TenDangNhap].join(' ').toLocaleLowerCase('vi').includes(q));$('#staffList').innerHTML=`<div class="table-wrap"><table><thead><tr><th>Nhân viên</th><th>Liên hệ</th><th>Công việc</th><th>Lương / tháng</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>${list.map(r=>`<tr><td><strong>${esc(r.HoTen)}</strong><br><small>#${r.MaNhanVien} · ${esc(r.TenDangNhap)}</small></td><td>${esc(r.SoDienThoai)}<br>${esc(r.Email)}<br><small>${esc(r.DiaChi)}</small></td><td>${esc(r.ChucVu)}<br><small>Vào làm: ${r.NgayVaoLam?esc(r.NgayVaoLam.split('-').reverse().join('/')):'Chưa cập nhật'}</small><br><small>${esc(r.GhiChu)}</small></td><td>${r.Luong==null?'Chưa cập nhật':money(r.Luong)}</td><td><span class="staff-badge ${r.TrangThai?'working':'inactive'}">${r.TrangThai?'Đang làm việc':'Ngừng hoạt động'}</span></td><td><button data-staff-edit="${r.MaNhanVien}">Sửa</button>${r.TrangThai?`<button class="danger" data-staff-stop="${r.MaNhanVien}">Ngừng hoạt động</button>`:''}</td></tr>`).join('')||'<tr><td colspan="6">Chưa có nhân viên phù hợp.</td></tr>'}</tbody></table></div>`;
 $('#staffList').querySelectorAll('[data-staff-edit]').forEach(b=>b.onclick=()=>editStaff(rows.find(r=>r.MaNhanVien===Number(b.dataset.staffEdit))));
 $('#staffList').querySelectorAll('[data-staff-stop]').forEach(b=>b.onclick=async()=>{if(!confirm('Ngừng hoạt động nhân viên này? Tài khoản sẽ bị khóa đăng nhập; hồ sơ và lịch hẹn được giữ lại.'))return;try{const r=await api('/admin/staff/'+b.dataset.staffStop,'DELETE');toast(r.message);await loadAdmin()}catch(e){toast(e.message)}});
 };$('#staffSearch').oninput=draw;$('#addStaff').onclick=()=>editStaff();draw();
}
function editStaff(r={}){
 const editing=Boolean(r.MaNhanVien);
 modal(`<div class="eyebrow">HỒ SƠ NHÂN VIÊN</div><h2>${editing?'Cập nhật thông tin':'Thêm nhân viên'}</h2><form><div class="form-grid">${field('Họ và tên','HoTen','text',r.HoTen,'required maxlength="100"')}${field('Chức vụ','ChucVu','text',r.ChucVu,'required maxlength="100"')}${field('Số điện thoại','SoDienThoai','tel',r.SoDienThoai,'required')}${field('Email','Email','email',r.Email,'required maxlength="150"')}${field('Địa chỉ','DiaChi','text',r.DiaChi,'maxlength="255"')}${field('Ngày vào làm (ngày/tháng/năm)','NgayVaoLam','text',r.NgayVaoLam?r.NgayVaoLam.split('-').reverse().join('/'):new Date().toLocaleDateString('en-GB',{timeZone:'Asia/Ho_Chi_Minh'}),'required placeholder="dd/mm/yyyy" inputmode="numeric" maxlength="10"')}${field('Lương tháng (VNĐ)','Luong','number',r.Luong??0,'required min="0" max="10000000000"')}${editing?`<label>Tên đăng nhập<input value="${esc(r.TenDangNhap)}" readonly></label>${field('Mật khẩu mới (để trống nếu giữ nguyên)','password','password','','minlength="8" maxlength="72" autocomplete="new-password"')}`:field('Tên đăng nhập','TenDangNhap','text','','required pattern="[a-zA-Z0-9_]{3,50}" autocomplete="off"')+field('Mật khẩu ban đầu','password','password','','required minlength="8" maxlength="72" autocomplete="new-password"')}<label class="full">Ghi chú<textarea name="GhiChu" maxlength="5000">${esc(r.GhiChu)}</textarea></label><label class="full staff-state"><input name="TrangThai" type="checkbox" ${r.TrangThai!==false?'checked':''}>Đang làm việc / Cho phép đăng nhập</label></div><p class="form-error" role="alert"></p><button class="primary" type="submit">Lưu hồ sơ</button></form>`);
 bindForm(async(d,f)=>{const parts=d.NgayVaoLam.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);if(!parts)throw Error('Nhập ngày vào làm theo định dạng ngày/tháng/năm.');const iso=parts[3]+'-'+parts[2]+'-'+parts[1];const parsed=new Date(iso+'T12:00:00+07:00');if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==iso)throw Error('Ngày vào làm không hợp lệ.');d.NgayVaoLam=iso;if(!d.password)delete d.password;d.TrangThai=f.elements.TrangThai.checked;await api('/admin/staff'+(editing?'/'+r.MaNhanVien:''),editing?'PUT':'POST',d);$('#modal').close();toast('Đã lưu thông tin nhân viên');await loadAdmin()});
}

;

async function showPets(){
 try{const pets=await api('/pets');modal(`<div class="eyebrow">HỒ SƠ CỦA BẠN</div><h2>Thú cưng của tôi</h2><p>Lưu thông tin của bé để chọn nhanh khi đặt lịch.</p><div class="toolbar"><span>${pets.length} hồ sơ thú cưng</span><button class="primary" id="newPet">+ Thêm thú cưng</button></div><div class="pet-list">${pets.map(p=>`<article class="pet-profile"><div class="pet-profile-heading"><div><small>${esc(p.LoaiThuCung)}</small><h3>${esc(p.TenThuCung)}</h3></div>${avatarMarkup(p.AnhDaiDien,p.TenThuCung)}</div><dl><div><dt>Giống</dt><dd>${esc(p.Giong)||'Chưa cập nhật'}</dd></div><div><dt>Giới tính</dt><dd>${esc(p.GioiTinh)||'Chưa cập nhật'}</dd></div><div><dt>Ngày sinh</dt><dd>${p.NgaySinh?esc(p.NgaySinh.split('-').reverse().join('/')):'Chưa cập nhật'}</dd></div><div><dt>Cân nặng</dt><dd>${p.CanNang==null?'Chưa cập nhật':esc(p.CanNang)+' kg'}</dd></div><div><dt>Màu lông</dt><dd>${esc(p.MauSac)||'Chưa cập nhật'}</dd></div></dl>${p.GhiChu?`<p class="pet-notes">${esc(p.GhiChu)}</p>`:''}<div class="pet-actions"><button class="primary" data-pet-book="${p.MaThuCung}">Đặt lịch cho bé ↗</button><button class="link" data-pet-edit="${p.MaThuCung}">Sửa</button><button class="link danger" data-pet-delete="${p.MaThuCung}">Xóa</button></div></article>`).join('')||'<div class="empty">Bạn chưa có hồ sơ thú cưng. Thêm bé đầu tiên để lưu giống, cân nặng và lưu ý chăm sóc.</div>'}</div>`);
 $('#newPet').onclick=()=>editPet();
 $('#modal').querySelectorAll('[data-pet-edit]').forEach(b=>b.onclick=()=>editPet(pets.find(p=>p.MaThuCung===Number(b.dataset.petEdit))));
 $('#modal').querySelectorAll('[data-pet-book]').forEach(b=>b.onclick=()=>book(undefined,Number(b.dataset.petBook)));
 $('#modal').querySelectorAll('[data-pet-delete]').forEach(b=>b.onclick=async()=>{if(!confirm('Xóa hồ sơ thú cưng này? Hồ sơ đã có lịch hẹn sẽ được giữ lại.'))return;try{await api('/pets/'+b.dataset.petDelete,'DELETE');toast('Đã xóa hồ sơ');await showPets()}catch(e){toast(e.message)}});
 }catch(e){toast(e.message)}
}
function editPet(p={},afterSave=null,onBack=null){
 modal(`<div class="eyebrow">THÔNG TIN THÚ CƯNG</div><h2>${p.MaThuCung?'Sửa hồ sơ':'Thêm thú cưng'}</h2><form><div class="form-grid">${photoEditorHTML(p.AnhDaiDien,p.TenThuCung||'Bé','Ảnh thú cưng (không bắt buộc)')}${field('Tên thú cưng *','TenThuCung','text',p.TenThuCung,'required maxlength="100"')}<label>Loài *<select name="LoaiThuCung" required>${options({'Chó':'Chó','Mèo':'Mèo','Khác':'Khác'},p.LoaiThuCung||'Chó')}</select></label>${field('Giống','Giong','text',p.Giong,'maxlength="100"')}<label>Giới tính<select name="GioiTinh"><option value="">Chưa xác định</option>${options({'Đực':'Đực','Cái':'Cái'},p.GioiTinh)}</select></label>${field('Ngày sinh (ngày/tháng/năm)','NgaySinh','text',p.NgaySinh?p.NgaySinh.split('-').reverse().join('/'):'','placeholder="dd/mm/yyyy" inputmode="numeric" maxlength="10"')}${field('Cân nặng (kg)','CanNang','number',p.CanNang??'','min="0.01" max="9999.99" step="0.01"')}${field('Màu lông','MauSac','text',p.MauSac,'maxlength="50"')}<label class="full">Lưu ý chăm sóc<textarea name="GhiChu" maxlength="5000" placeholder="Dị ứng, tình trạng da lông, thói quen của bé…">${esc(p.GhiChu)}</textarea></label></div><p class="form-error" role="alert"></p><div class="form-footer"><button class="primary" type="submit">Lưu hồ sơ</button><button class="link" type="button" id="backToPets">${onBack?'Quay lại đặt lịch':'Về danh sách'}</button></div></form>`);
 const photoSelection=bindPhotoEditor(p.AnhDaiDien,p.TenThuCung||'Bé');$('#backToPets').onclick=onBack||showPets;
 bindForm(async d=>{delete d.photoFile;const photoChange=photoSelection();if(d.NgaySinh){const m=d.NgaySinh.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);if(!m)throw Error('Nhập ngày sinh theo định dạng ngày/tháng/năm.');const iso=m[3]+'-'+m[2]+'-'+m[1];const test=new Date(iso+'T12:00:00+07:00');if(!Number.isFinite(test.getTime())||test.toISOString().slice(0,10)!==iso)throw Error('Ngày sinh không hợp lệ.');d.NgaySinh=iso}else d.NgaySinh=null;d.CanNang=d.CanNang===''?null:Number(d.CanNang);d.GioiTinh=d.GioiTinh||null;const result=await api('/pets'+(p.MaThuCung?'/'+p.MaThuCung:''),p.MaThuCung?'PUT':'POST',d);p.MaThuCung=p.MaThuCung||result.MaThuCung;try{if(photoChange.file)await uploadPhoto('/pets/'+p.MaThuCung+'/photo',photoChange.file);else if(photoChange.remove)await api('/pets/'+p.MaThuCung+'/photo','DELETE')}catch(e){throw Error('Hồ sơ đã lưu, nhưng ảnh chưa được cập nhật: '+e.message)}toast('Đã lưu hồ sơ thú cưng');if(afterSave)await afterSave(p.MaThuCung||result.MaThuCung);else await showPets()});
}

;
let teamRequest=0;
let teamTab='overview',teamRows=[],teamPets=[],notificationData={items:[],unread:0};
const nextStates={cho_xac_nhan:['da_xac_nhan','da_huy'],da_xac_nhan:['dang_thuc_hien','da_huy'],dang_thuc_hien:['hoan_thanh'],hoan_thanh:[],da_huy:[]};
const actionLabels={da_xac_nhan:'Duyệt lịch',da_huy:'Hủy lịch',dang_thuc_hien:'Bắt đầu chăm sóc',hoan_thanh:'Hoàn thành'};
$('#teamLink').onclick=()=>showTeam();
$('#teamTabs').querySelectorAll('[data-team]').forEach(b=>b.onclick=()=>{if(b.dataset.team==='home')return showStore();teamTab=b.dataset.team;$('#teamTabs').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));loadTeam()});
function showTeam(){if(!location.pathname.startsWith('/nhan-vien')){location.assign('/nhan-vien');return}if(!['nhan_vien','admin'].includes(user?.VaiTro)){showStaffGate();return}$('#customer').hidden=true;$('#teamGate').hidden=true;$('#store').hidden=true;$('#admin').hidden=true;$('#team').hidden=false;$('#staffIdentity').innerHTML='<strong>'+esc(user.HoTen)+'</strong><span>'+(user.VaiTro==='admin'?'Quản trị viên':'Nhân viên chăm sóc')+'</span>';$('#staffToday').textContent=new Date().toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',weekday:'long',day:'2-digit',month:'2-digit',year:'numeric'});window.scrollTo(0,0);loadTeam()}
async function loadTeam(){
 const requestId=++teamRequest;const target=$('#teamContent');$('#staffPageTitle').textContent={overview:'Tổng quan công việc',bookings:'Lịch khách hàng',pets:'Hồ sơ thú cưng',profile:'Thông tin của tôi',payments:'Thanh toán tại cửa hàng'}[teamTab];target.innerHTML='<p>Đang tải…</p>';
 try{
  if(teamTab==='overview'){await renderTeamOverview(target);return}
  if(teamTab==='payments'){await renderTeamPayments(target);return}
  if(teamTab==='profile'){await renderTeamProfile(target);return}
  if(teamTab==='pets'){
   teamPets=await api('/staff/pets');if(teamTab!=='pets'||requestId!==teamRequest)return;target.innerHTML='<label>Tìm hồ sơ thú cưng<input id="teamPetSearch" placeholder="Tên bé, chủ nuôi hoặc giống"></label><p class="help-text">Hồ sơ của các bé đã được khách đặt lịch tại cửa hàng.</p><div id="teamPetList" class="team-pets"></div>';
   const draw=()=>{const q=$('#teamPetSearch').value.toLocaleLowerCase('vi');$('#teamPetList').innerHTML=teamPets.filter(p=>[p.TenThuCung,p.TenChuNuoi,p.Giong].join(' ').toLocaleLowerCase('vi').includes(q)).map(p=>petInfo(p)).join('')||'<p class="empty">Chưa có hồ sơ phù hợp.</p>'};$('#teamPetSearch').oninput=draw;draw();return;
  }
  teamRows=await api('/staff/bookings');if(teamTab!=='bookings'||requestId!==teamRequest)return;
  target.innerHTML=`<div class="stats"><div class="stat"><strong>${teamRows.filter(r=>r.TrangThai==='cho_xac_nhan').length}</strong><span>Lịch chờ duyệt</span></div><div class="stat"><strong>${teamRows.filter(r=>['da_xac_nhan','dang_thuc_hien'].includes(r.TrangThai)).length}</strong><span>Lịch đang xử lý</span></div></div><div class="team-tools"><label>Tìm lịch hẹn<input id="teamSearch" placeholder="Tên khách, điện thoại hoặc tên bé"></label><label>Trạng thái<select id="teamStatus"><option value="">Tất cả</option>${options(states,'')}</select></label><button class="link" id="reloadTeam">Tải lại danh sách</button></div><div id="teamBookings"></div>`;
  const draw=()=>{const q=$('#teamSearch').value.toLocaleLowerCase('vi'),status=$('#teamStatus').value;const list=teamRows.filter(r=>(!status||r.TrangThai===status)&&[r.HoTenKhach,r.SoDienThoai,r.TenThuCung].join(' ').toLocaleLowerCase('vi').includes(q));
   $('#teamBookings').innerHTML=list.length?`<div class="table-wrap"><table><thead><tr><th>Lịch hẹn</th><th>Khách hàng</th><th>Thú cưng / dịch vụ</th><th>Phụ trách</th><th>Xử lý lịch</th></tr></thead><tbody>${list.map(r=>`<tr><td><strong>#${r.MaLichHen}</strong><br>${date(r.NgayHen)}<br><span class="status-pill">${esc(states[r.TrangThai])}</span></td><td>${esc(r.HoTenKhach)}<br>${esc(r.SoDienThoai)}<br><small>${esc(r.Email)}</small><br><small>${esc(r.DiaChi)}</small></td><td><strong>${esc(r.TenThuCung)}</strong><br>${esc(r.DichVu)}<br><small>${esc(r.GhiChu)}</small>${r.MaThuCung?`<br><button data-inspect-pet="${r.MaThuCung}">Xem hồ sơ bé</button>`:'<br><small>Khách chưa lưu hồ sơ thú cưng</small>'}</td><td>${esc(r.TenNhanVien)||'Chưa phân công'}</td><td>${r.MaNhanVien&&user.VaiTro!=='admin'&&r.MaNhanVien!==user.MaNhanVien?'<small>Nhân viên khác đang phụ trách</small>':(r.TrangThai==='hoan_thanh'?`<div class="booking-payment-note"><strong>${money(r.SoTien)}</strong><br><span class="payment-pill ${r.TrangThaiThanhToan==='da_thanh_toan'?'paid':'pending'}">${r.TrangThaiThanhToan==='da_thanh_toan'?'Đã thanh toán (giả lập)':'Chờ thanh toán tại shop'}</span>${r.TrangThaiThanhToan!=='da_thanh_toan'?`<br><button data-collect-booking="${r.MaLichHen}">Mở mục thanh toán →</button>`:''}</div>`:nextStates[r.TrangThai].map(state=>`<button class="${state==='da_huy'?'danger':''}" data-approve="${r.MaLichHen}" data-state="${state}">${actionLabels[state]}</button>`).join('')||'<small>Đã kết thúc</small>')}</td></tr>`).join('')}</tbody></table></div>`:'<p class="empty">Không có lịch phù hợp.</p>';
   $('#teamBookings').querySelectorAll('[data-collect-booking]').forEach(b=>b.onclick=()=>$('#teamTabs [data-team="payments"]').click());
   $('#teamBookings').querySelectorAll('[data-approve]').forEach(b=>b.onclick=async()=>{if(b.dataset.state==='da_huy'&&!confirm('Hủy lịch hẹn này và thông báo cho khách?'))return;b.disabled=true;try{await api('/staff/bookings/'+b.dataset.approve,'PATCH',{TrangThai:b.dataset.state});toast('Đã cập nhật lịch. Khách có tài khoản sẽ nhận thông báo.');await loadTeam()}catch(e){toast(e.message);await loadTeam()}});
   $('#teamBookings').querySelectorAll('[data-inspect-pet]').forEach(b=>b.onclick=async()=>{try{teamPets=await api('/staff/pets');const p=teamPets.find(p=>p.MaThuCung===Number(b.dataset.inspectPet));if(!p)return toast('Hồ sơ không còn khả dụng.');modal('<h2>Hồ sơ thú cưng</h2>'+petInfo(p))}catch(e){toast(e.message)}});
  };$('#teamSearch').oninput=draw;$('#teamStatus').onchange=draw;$('#reloadTeam').onclick=loadTeam;draw();
 }catch(e){target.innerHTML=`<p class="form-error">${esc(e.message)}</p>`}
}
function petInfo(p){return `<article class="pet-profile"><div class="pet-profile-heading"><div><small>${esc(p.LoaiThuCung)}</small><h3>${esc(p.TenThuCung)}</h3></div>${avatarMarkup(p.AnhDaiDien,p.TenThuCung)}</div><dl><div><dt>Chủ nuôi</dt><dd>${esc(p.TenChuNuoi)}</dd></div><div><dt>Điện thoại</dt><dd>${esc(p.SoDienThoai)}</dd></div><div><dt>Giống / Giới tính</dt><dd>${esc([p.Giong,p.GioiTinh].filter(Boolean).join(' · '))||'Chưa cập nhật'}</dd></div><div><dt>Ngày sinh</dt><dd>${p.NgaySinh?esc(p.NgaySinh.split('-').reverse().join('/')):'Chưa cập nhật'}</dd></div><div><dt>Cân nặng</dt><dd>${p.CanNang==null?'Chưa cập nhật':esc(p.CanNang)+' kg'}</dd></div><div><dt>Màu lông</dt><dd>${esc(p.MauSac)||'Chưa cập nhật'}</dd></div></dl><p class="pet-notes">${esc(p.GhiChu)||'Chưa có lưu ý chăm sóc.'}</p></article>`}

async function refreshNotifications(){
 if(!user){notificationData={items:[],unread:0};$('#notificationCount').hidden=true;return}
 try{const currentUser=user.MaNguoiDung;const result=await api('/notifications');if(user?.MaNguoiDung!==currentUser)return;notificationData=result;$('#notificationCount').hidden=!result.unread;$('#notificationCount').textContent=result.unread>99?'99+':result.unread;$('#notificationsBtn').setAttribute('aria-label',`Thông báo, ${result.unread} chưa đọc`)}catch(e){/* Retry at the next poll; opening the inbox reports errors. */}
}
$('#notificationsBtn').onclick=async()=>{
 try{notificationData=await api('/notifications');await refreshNotifications();renderInbox()}catch(e){toast(e.message)}
};
function renderInbox(){
 modal(`<div class="eyebrow">HỘP THƯ CỦA BẠN</div><h2>Thông báo</h2><p>Lịch đã được xác nhận sẽ được nhắc trước giờ hẹn 2 tiếng.</p><div class="toolbar"><span>${notificationData.unread} chưa đọc</span><button class="link" id="readAll">Đánh dấu tất cả đã đọc</button></div><div class="notification-list">${notificationData.items.map(n=>`<article class="notification ${n.DaDoc?'':'unread'}"><div><strong>${esc(n.TieuDe)}</strong><small>${date(n.NgayTao)}</small></div><p>${esc(n.NoiDung)}</p><div>${n.DaDoc?'<small>Đã đọc</small>':`<button class="link" data-read-notice="${n.MaThongBao}">Đánh dấu đã đọc</button>`}${n.MaLichHen?'<button class="link" data-notice-booking>Xem lịch của tôi</button>':''}</div></article>`).join('')||'<p class="empty">Bạn chưa có thông báo.</p>'}</div>`);
 $('#readAll').onclick=async()=>{try{await api('/notifications/read','PATCH');await refreshNotifications();renderInbox()}catch(e){toast(e.message)}};
 $('#modal').querySelectorAll('[data-read-notice]').forEach(b=>b.onclick=async()=>{try{await api('/notifications/'+b.dataset.readNotice+'/read','PATCH');await refreshNotifications();renderInbox()}catch(e){toast(e.message)}});
 $('#modal').querySelectorAll('[data-notice-booking]').forEach(b=>b.onclick=()=>showMyBookings());
}
setInterval(()=>{if(!document.hidden&&user)refreshNotifications()},45000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&user)refreshNotifications()});

$('#writeReview').onclick=()=>writeReview();
async function loadReviews(){
 try{const data=await api('/reviews');$('#reviewSummary').innerHTML=data.summary.total?`<strong>${Number(data.summary.average).toFixed(1)}<small>/5</small></strong><div><span class="rating-stars" aria-hidden="true">★★★★★</span><p>${data.summary.total} đánh giá từ khách đã sử dụng dịch vụ</p></div>`:'<p>Chưa có đánh giá. Bạn có thể chia sẻ trải nghiệm sau khi hoàn thành lịch hẹn.</p>';
 $('#reviewList').innerHTML=data.items.map(r=>`<article class="review-card"><div><strong>${esc(r.HoTen)}</strong><span class="rating-stars" aria-label="${r.SoSao} trên 5 sao">${'★'.repeat(r.SoSao)}${'☆'.repeat(5-r.SoSao)}</span></div><p>${esc(r.NoiDung)}</p><small>${date(r.NgayDanhGia)} · Đã sử dụng dịch vụ</small></article>`).join('');
 }catch(e){$('#reviewList').innerHTML='<p>Chưa thể tải đánh giá. Vui lòng thử lại sau.</p>'}
}
function bindReviewActions(){$('#modal').querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>writeReview(Number(b.dataset.review)))}
async function writeReview(id){
 if(!user){toast('Đăng nhập để đánh giá lịch hẹn đã hoàn thành.');return auth()}
 try{const eligible=await api('/reviews/eligible');if(!eligible.length){modal('<h2>Đánh giá MiaPetSpa</h2><p>Bạn có thể đánh giá sau khi lịch hẹn hoàn thành. Mỗi lịch hẹn được đánh giá một lần.</p><button class="primary" id="reviewMyBookings">Xem lịch của tôi</button>');$('#reviewMyBookings').onclick=()=>showMyBookings();return;}
 modal(`<div class="eyebrow">CHIA SẺ TRẢI NGHIỆM</div><h2>Đánh giá MiaPetSpa</h2><form><label>Lịch hẹn đã hoàn thành<select name="MaLichHen" required>${eligible.map(r=>`<option value="${r.MaLichHen}" ${r.MaLichHen===id?'selected':''}>#${r.MaLichHen} · ${esc(r.TenThuCung)} · ${date(r.NgayHen)}</option>`).join('')}</select></label><fieldset class="rating-input"><legend>Bạn hài lòng ở mức nào?</legend>${[1,2,3,4,5].map(n=>`<label><input type="radio" name="SoSao" value="${n}" ${n===5?'checked':''} required><span>${n} ★</span></label>`).join('')}</fieldset><label>Nhận xét<textarea name="NoiDung" required minlength="5" maxlength="2000" placeholder="Dịch vụ, cách chăm sóc hoặc điều MiaPetSpa có thể làm tốt hơn…"></textarea></label><p class="help-text">Tên và nhận xét của bạn sẽ hiển thị công khai tại mục Đánh giá cửa hàng.</p><p class="form-error" role="alert"></p><button class="primary" type="submit">Gửi đánh giá</button></form>`);
 bindForm(async d=>{await api('/reviews','POST',{MaLichHen:Number(d.MaLichHen),SoSao:Number(d.SoSao),NoiDung:d.NoiDung});$('#modal').close();toast('Cảm ơn bạn đã đánh giá MiaPetSpa!');await loadReviews()});
 }catch(e){toast(e.message)}
}
if(location.pathname==='/')loadReviews();if(user)refreshNotifications();

let adminReviewSequence=0;
async function renderAdminReviews(){
 const host=$('#adminContent');
 const initialRequest=++adminReviewSequence;const initial=await api('/admin/reviews');if(tab!=='reviews'||initialRequest!==adminReviewSequence)return;
 host.innerHTML='<div id="adminReviewOverview"></div><div class="team-tools review-tools"><label>Tìm đánh giá<input id="adminReviewSearch" maxlength="150" placeholder="Tên khách, tên bé hoặc nội dung nhận xét"></label><label>Số sao<select id="adminReviewStars"><option value="">Tất cả đánh giá</option>'+[5,4,3,2,1].map(n=>`<option value="${n}">${n} sao</option>`).join('')+'</select></label><button class="link" id="adminReviewReload">Làm mới</button></div><div id="adminReviewResults"></div>';
 let current=initial,timer;
 const overview=data=>{
  const s=data.summary,total=s.total,positiveRate=total?Math.round(s.positive/total*100):0;
  $('#adminReviewOverview').innerHTML=`<div class="stats review-stats"><div class="stat"><strong>${total}</strong><span>Tổng đánh giá</span></div><div class="stat"><strong>${total?Number(s.average).toFixed(1)+'<small>/5</small>':'—'}</strong><span>Điểm trung bình</span></div><div class="stat"><strong>${s.positive}</strong><span>Hài lòng · 4–5 sao</span></div><div class="stat"><strong>${s.needsAttention}</strong><span>Cần xem lại · 1–2 sao</span></div></div><div class="admin-rating-summary"><div><h3>Tóm tắt đánh giá cửa hàng</h3><p>${total?`${positiveRate}% đánh giá ở mức 4–5 sao. ${s.needsAttention?`${s.needsAttention} đánh giá 1–2 sao cần được xem lại.`:'Chưa có đánh giá 1–2 sao.'}`:'Chưa có đánh giá từ khách hàng.'}</p><small>${s.last30Days} đánh giá trong 30 ngày gần nhất. Tổng quan tính trên toàn bộ đánh giá.</small></div><div class="rating-distribution" aria-label="Phân bố số sao">${[5,4,3,2,1].map(n=>{const count=data.distribution.find(d=>d.SoSao===n)?.total||0;return `<div><span>${n} ★</span><meter min="0" max="${total||1}" value="${count}" aria-label="${n} sao: ${count} đánh giá"></meter><small>${count}</small></div>`}).join('')}</div></div>`;
 };
 const list=data=>{
  current=data;overview(data);const pages=Math.max(1,Math.ceil(data.totalFiltered/data.pageSize));
  $('#adminReviewResults').innerHTML=`<div class="toolbar"><span>${data.totalFiltered} đánh giá phù hợp</span><small>Mới nhất trước</small></div><div class="admin-review-list">${data.items.map(r=>`<article class="admin-review-row"><div class="admin-review-head"><strong>${esc(r.HoTen)}</strong><span class="rating-stars" aria-label="${r.SoSao} trên 5 sao">${'★'.repeat(r.SoSao)}${'☆'.repeat(5-r.SoSao)}</span></div><p>${esc(r.NoiDung)}</p><div class="review-booking-meta"><span>Lịch #${r.MaLichHen} · ${esc(r.TenThuCung)}</span><span>${esc(r.DichVu)}</span><span>Đánh giá lúc ${date(r.NgayDanhGia)}</span></div></article>`).join('')||'<p class="empty">Không có đánh giá phù hợp.</p>'}</div><div class="review-pagination"><button id="previousReviewPage" ${data.page<=1?'disabled':''}>← Trang trước</button><span>Trang ${data.page} / ${pages}</span><button id="nextReviewPage" ${data.page>=pages?'disabled':''}>Trang sau →</button></div>`;
  $('#previousReviewPage').onclick=()=>fetchPage(current.page-1);$('#nextReviewPage').onclick=()=>fetchPage(current.page+1);
 };
 const fetchPage=async(page=1)=>{
  clearTimeout(timer);const serial=++adminReviewSequence;const params=new URLSearchParams({page:String(page),q:$('#adminReviewSearch').value.trim()});const stars=$('#adminReviewStars').value;if(stars)params.set('stars',stars);
  try{const data=await api('/admin/reviews?'+params);if(tab!=='reviews'||serial!==adminReviewSequence||!$('#adminReviewResults'))return;list(data)}catch(e){if(tab==='reviews'&&serial===adminReviewSequence)toast(e.message)}
 };
 list(initial);$('#adminReviewSearch').oninput=()=>{++adminReviewSequence;clearTimeout(timer);timer=setTimeout(()=>{if(tab==='reviews'&&$('#adminReviewSearch'))fetchPage()},300)};
 $('#adminReviewSearch').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();fetchPage()}};$('#adminReviewStars').onchange=()=>fetchPage();$('#adminReviewReload').onclick=()=>fetchPage();
}

function showStaffGate(){$('#customer').hidden=true;document.body.classList.add('staff-page');$('#store').hidden=true;$('#admin').hidden=true;$('#team').hidden=true;$('#teamGate').hidden=false;$('#staffGateMessage').textContent=user?'Tài khoản hiện tại là tài khoản khách hàng. Hãy đăng xuất và đăng nhập bằng tài khoản nhân viên do admin cấp.':'Đăng nhập bằng tài khoản nhân viên để xem lịch, duyệt yêu cầu và chuẩn bị chăm sóc cho bé.';$('#staffGateLogin').textContent=user?'Đăng xuất tài khoản hiện tại':'Đăng nhập nhân viên ↗';$('#staffGateLogin').onclick=()=>user?$('#loginBtn').click():auth();}
function handleStaffRoute(){if(location.pathname.startsWith('/nhan-vien')){document.body.classList.add('staff-page');document.title='Nhân viên | MiaPetSpa';if(['nhan_vien','admin'].includes(user?.VaiTro))showTeam();else showStaffGate()}}
document.addEventListener('mia:ready',handleStaffRoute);if(appReady)handleStaffRoute();

async function renderTeamOverview(target){
 const bookings=await api('/staff/bookings');if(teamTab!=='overview')return;
 const day=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(d));
 const today=day(new Date()),todayRows=bookings.filter(r=>day(r.NgayHen)===today),pending=bookings.filter(r=>r.TrangThai==='cho_xac_nhan'),mine=bookings.filter(r=>user.MaNhanVien&&r.MaNhanVien===user.MaNhanVien&&['da_xac_nhan','dang_thuc_hien'].includes(r.TrangThai));
 const upcoming=bookings.filter(r=>new Date(r.NgayHen)>=new Date()&&['da_xac_nhan','dang_thuc_hien'].includes(r.TrangThai)).sort((a,b)=>new Date(a.NgayHen)-new Date(b.NgayHen)).slice(0,5);
 target.innerHTML=`<p class="staff-welcome">Chào ${esc(user.HoTen)}, đây là lịch làm việc của cửa hàng.</p><div class="stats staff-overview-stats"><div class="stat"><strong>${todayRows.filter(r=>r.TrangThai!=='da_huy').length}</strong><span>Lịch hẹn hôm nay</span></div><div class="stat"><strong>${pending.length}</strong><span>Yêu cầu chờ duyệt</span></div><div class="stat"><strong>${mine.length}</strong><span>Lịch tôi phụ trách</span></div><div class="stat"><strong>${todayRows.filter(r=>r.TrangThai==='hoan_thanh').length}</strong><span>Hoàn thành hôm nay</span></div></div><div class="staff-dashboard-columns"><section class="staff-panel"><div class="toolbar"><h2>Cuộc hẹn sắp tới</h2><button class="link" data-open-team-bookings>Xem tất cả →</button></div>${upcoming.map(r=>`<div class="staff-agenda-row"><div class="agenda-time">${new Date(r.NgayHen).toLocaleTimeString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit'})}<small>${day(r.NgayHen).split('-').reverse().join('/')}</small></div><div><strong>${esc(r.TenThuCung)}</strong><p>${esc(r.HoTenKhach)} · ${esc(r.DichVu)}</p><span class="status-pill">${esc(states[r.TrangThai])}</span></div></div>`).join('')||'<p class="empty">Chưa có cuộc hẹn sắp tới.</p>'}</section><section class="staff-panel"><h2>Việc cần xử lý</h2><p class="help-text">Duyệt lịch mới và kiểm tra thông tin của bé trước khi tiếp nhận.</p><div class="staff-task"><strong>${pending.length} lịch chờ xác nhận</strong><p>Nhận duyệt để trở thành nhân viên phụ trách lịch.</p><button class="primary" data-open-team-pending>Xem yêu cầu chờ duyệt ↗</button></div><div class="staff-task"><strong>Hồ sơ thú cưng</strong><p>Xem giống, cân nặng, dị ứng và lưu ý chăm sóc.</p><button class="link" data-open-team-pets>Mở hồ sơ thú cưng →</button></div></section></div>`;
 target.querySelectorAll('[data-open-team-bookings]').forEach(b=>b.onclick=()=>$('#teamTabs [data-team="bookings"]').click());
 target.querySelector('[data-open-team-pets]').onclick=()=>$('#teamTabs [data-team="pets"]').click();
 target.querySelector('[data-open-team-pending]').onclick=async()=>{teamTab='bookings';$('#teamTabs').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.team==='bookings'));await loadTeam();if($('#teamStatus')){$('#teamStatus').value='cho_xac_nhan';$('#teamStatus').dispatchEvent(new Event('change'))}};
}
async function renderTeamProfile(target){
 const p=await api('/staff/me');if(teamTab!=='profile')return;
 target.innerHTML=`<section class="staff-panel staff-personal"><div class="staff-profile-head"><span class="pet-initial">${esc(p.HoTen.slice(0,1).toUpperCase())}</span><div><h2>${esc(p.HoTen)}</h2><p>${esc(p.ChucVu)||(p.VaiTro==='admin'?'Quản trị viên':'Nhân viên')}</p></div></div><dl><div><dt>Mã nhân viên</dt><dd>${p.MaNhanVien?'NV'+String(p.MaNhanVien).padStart(3,'0'):'Tài khoản quản trị'}</dd></div><div><dt>Tên đăng nhập</dt><dd>${esc(p.TenDangNhap)}</dd></div><div><dt>Email</dt><dd>${esc(p.Email)}</dd></div><div><dt>Số điện thoại</dt><dd>${esc(p.SoDienThoai)||'Chưa cập nhật'}</dd></div><div><dt>Ngày vào làm</dt><dd>${p.NgayVaoLam?esc(p.NgayVaoLam.split('-').reverse().join('/')):'Chưa cập nhật'}</dd></div><div><dt>Địa chỉ</dt><dd>${esc(p.DiaChi)||'Chưa cập nhật'}</dd></div></dl><p class="help-text">Liên hệ quản trị viên nếu cần cập nhật thông tin tài khoản.</p></section>`;
}

$('#customerAvatar').onclick=()=>editMyAvatar();
$('#customerProfile').onclick=()=>editMyAvatar();
$('#customerLink').onclick=()=>location.assign('/khach-hang');
$('#customerBook').onclick=()=>book();
$('#customerPets').onclick=()=>showPets();
$('#customerBookings').onclick=()=>showMyBookings();
$('#customerNotices').onclick=()=>$('#notificationsBtn').click();
$('#customerReviews').onclick=()=>writeReview();
async function showCustomer(){
 if(!user){location.replace('/?dangnhap=1');return}
 $('#store').hidden=true;$('#admin').hidden=true;$('#team').hidden=true;$('#teamGate').hidden=true;$('#customer').hidden=false;
 $('#customerWelcome').textContent='Chào '+user.HoTen+'!';$('#customerAvatar').innerHTML=avatarMarkup(user.AnhDaiDien,user.HoTen,'customer-avatar');
 try{const [pets,bookings]=await Promise.all([api('/pets'),api('/bookings/mine')]);$('#customerSummary').innerHTML=`<div class="stat"><strong>${pets.length}</strong><span>Hồ sơ thú cưng</span></div><div class="stat"><strong>${bookings.filter(b=>['cho_xac_nhan','da_xac_nhan','dang_thuc_hien'].includes(b.TrangThai)).length}</strong><span>Lịch đang theo dõi</span></div><div class="stat"><strong>${bookings.filter(b=>b.TrangThai==='hoan_thanh').length}</strong><span>Lịch đã hoàn thành</span></div>`}catch(e){toast(e.message)}
}
function handleMemberRoute(){
 const path=location.pathname.replace(/\/$/,'')||'/';
 if(path==='/admin'){if(!user){location.replace('/?dangnhap=1');return}showAdmin();document.title='Quản trị | MiaPetSpa'}
 else if(path==='/khach-hang'){showCustomer();document.title='Tài khoản của tôi | MiaPetSpa'}
 else if(path==='/'&&new URLSearchParams(location.search).get('dangnhap')==='1'){
  history.replaceState(null,'','/');if(!user)auth();else location.replace({admin:'/admin',nhan_vien:'/nhan-vien',khach_hang:'/khach-hang'}[user.VaiTro]||'/');
 }
}
document.addEventListener('mia:ready',handleMemberRoute);if(appReady)handleMemberRoute();

;
const paymentNames={chua_thanh_toan:'Chờ thanh toán tại shop',da_thanh_toan:'Đã thanh toán (giả lập)',hoan_tien:'Đã hoàn tiền'};
let revenueRequest=0;
function paymentTable(items,canCollect=false){
 if(!items.length)return '<p class="empty">Chưa có khoản thanh toán phù hợp.</p>';
 return `<div class="table-wrap"><table><thead><tr><th>Phiếu / Lịch</th><th>Khách hàng & thú cưng</th><th>Số tiền</th><th>Trạng thái</th><th>Ghi nhận</th></tr></thead><tbody>${items.map(p=>`<tr><td><strong>PT${String(p.MaThanhToan).padStart(4,'0')}</strong><br>Lịch #${p.MaLichHen}</td><td>${esc(p.HoTenKhach)}<br><strong>${esc(p.TenThuCung)}</strong>${p.SoDienThoai?`<br><small>${esc(p.SoDienThoai)}</small>`:''}</td><td><strong>${money(p.SoTien)}</strong><br><small>Tiền mặt tại cửa hàng</small></td><td><span class="payment-pill ${p.TrangThai==='da_thanh_toan'?'paid':'pending'}">${esc(paymentNames[p.TrangThai]||p.TrangThai)}</span>${canCollect&&p.TrangThai==='chua_thanh_toan'&&(user.VaiTro==='admin'||!p.MaNhanVien||p.MaNhanVien===user.MaNhanVien)?`<button class="collect-payment" data-pay="${p.MaLichHen}" data-amount="${p.SoTien}">Giả lập thanh toán thành công</button>`:''}</td><td>${p.NgayThanhToan?date(p.NgayThanhToan):'Chưa thu tiền'}<br><small>${esc(p.NguoiThu)||''}</small></td></tr>`).join('')}</tbody></table></div>`;
}
function bindPaymentButtons(root,onSuccess){
 root.querySelectorAll('[data-pay]').forEach(b=>b.onclick=async()=>{
  if(!confirm(`Giả lập đã thu ${money(b.dataset.amount)} tiền mặt tại cửa hàng cho lịch #${b.dataset.pay}?`))return;
  b.disabled=true;
  try{const r=await api('/staff/bookings/'+b.dataset.pay+'/pay','POST',{confirm:true});toast(r.alreadyPaid?'Khoản này đã thanh toán trước đó, không ghi nhận thêm.':'Giả lập thanh toán thành công. Doanh thu đã cập nhật.');await onSuccess()}catch(e){toast(e.message);b.disabled=false}
 });
}
async function renderTeamPayments(target){
 const data=await api('/staff/payments');if(teamTab!=='payments')return;
 target.innerHTML=`<div class="payment-demo-label">THANH TOÁN TẠI SHOP · CHẾ ĐỘ GIẢ LẬP</div><p>Chỉ ghi nhận thu tiền sau khi dịch vụ hoàn thành. Nhân viên phụ trách hoặc admin thực hiện xác nhận.</p><div class="stats"><div class="stat"><strong>${data.filter(p=>p.TrangThai==='chua_thanh_toan').length}</strong><span>Phiếu chờ thanh toán</span></div><div class="stat"><strong>${money(data.filter(p=>p.TrangThai==='chua_thanh_toan').reduce((sum,p)=>sum+p.SoTien,0))}</strong><span>Tổng số tiền chờ thu</span></div></div><div class="team-tools"><label>Tìm khoản thanh toán<input id="paymentSearch" placeholder="Tên khách, tên bé, điện thoại hoặc mã lịch"></label><label>Trạng thái<select id="paymentStatus"><option value="chua_thanh_toan">Chờ thanh toán</option><option value="da_thanh_toan">Đã thanh toán</option><option value="">Tất cả</option></select></label></div><div id="staffPaymentList"></div>`;
 const draw=()=>{const q=$('#paymentSearch').value.trim().toLocaleLowerCase('vi'),status=$('#paymentStatus').value;$('#staffPaymentList').innerHTML=paymentTable(data.filter(p=>(!status||p.TrangThai===status)&&[p.HoTenKhach,p.TenThuCung,p.SoDienThoai,p.MaLichHen].join(' ').toLocaleLowerCase('vi').includes(q)),true);bindPaymentButtons($('#staffPaymentList'),()=>renderTeamPayments(target))};
 $('#paymentSearch').oninput=draw;$('#paymentStatus').onchange=draw;draw();
}
async function showCustomerPayments(){
 try{const rows=await api('/bookings/mine');const finished=rows.filter(b=>b.TrangThai==='hoan_thanh');modal(`<div class="eyebrow">THANH TOÁN TẠI CỬA HÀNG</div><h2>Thanh toán của tôi</h2><p>Khi bé hoàn thành dịch vụ, MiaPetSpa sẽ gửi thông báo để bạn đến đón và thanh toán trực tiếp tại shop.</p><div class="payment-demo-label">Dữ liệu thanh toán trong bản này được giả lập.</div>${paymentTable(finished.map(b=>({...b,TrangThai:b.TrangThaiThanhToan||'chua_thanh_toan',MaThanhToan:b.MaThanhToan||b.MaLichHen})),false)}`)}catch(e){toast(e.message)}
}
$('#customerPayments').onclick=showCustomerPayments;

function parsePaymentDate(value){
 const m=value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);if(!m)throw Error('Nhập ngày theo định dạng ngày/tháng/năm.');
 const iso=m[3]+'-'+m[2]+'-'+m[1],d=new Date(iso+'T12:00:00+07:00');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==iso)throw Error('Ngày lọc doanh thu không hợp lệ.');return iso;
}
async function renderRevenue(){
 const host=$('#adminContent');const request=++revenueRequest;const initial=await api('/admin/revenue');if(tab!=='revenue'||request!==revenueRequest)return;
 host.innerHTML=`<div class="payment-demo-label">DOANH THU · GIẢ LẬP THU TIỀN TẠI CỬA HÀNG</div><div id="revenueSummary"></div><div class="revenue-filter"><label>Từ ngày<input id="revenueFrom" value="${initial.period.from.split('-').reverse().join('/')}" placeholder="dd/mm/yyyy" maxlength="10" inputmode="numeric"></label><label>Đến ngày<input id="revenueTo" value="${initial.period.to.split('-').reverse().join('/')}" placeholder="dd/mm/yyyy" maxlength="10" inputmode="numeric"></label><button class="primary" id="filterRevenue">Xem doanh thu</button><button class="link" id="viewUnpaid">Các khoản chờ thanh toán</button></div><div id="revenueDetails"></div>`;
 const draw=data=>{
  const s=data.summary;$('#revenueSummary').innerHTML=`<div class="stats revenue-stats"><div class="stat"><strong>${money(s.totalRevenue)}</strong><span>Tổng doanh thu đã thu</span></div><div class="stat"><strong>${money(s.todayRevenue)}</strong><span>Đã thu hôm nay</span></div><div class="stat"><strong>${money(s.monthRevenue)}</strong><span>Đã thu tháng này</span></div><div class="stat"><strong>${money(s.outstanding)}</strong><span>${s.unpaidCount} phiếu chờ thu · chưa tính doanh thu</span></div></div>`;
  $('#revenueDetails').innerHTML=`<div class="revenue-period"><div><small>Doanh thu trong khoảng chọn</small><strong>${money(data.period.revenue)}</strong></div><span>${data.period.paidCount} phiếu đã thanh toán · ${data.period.from.split('-').reverse().join('/')} – ${data.period.to.split('-').reverse().join('/')}</span></div><h3 class="revenue-section-title">Doanh thu theo ngày</h3>${data.daily.length?`<div class="table-wrap"><table><thead><tr><th>Ngày</th><th>Phiếu đã thu</th><th>Doanh thu</th></tr></thead><tbody>${data.daily.map(d=>`<tr><td>${d.day.split('-').reverse().join('/')}</td><td>${d.count}</td><td><strong>${money(d.revenue)}</strong></td></tr>`).join('')}</tbody></table></div>`:'<p class="empty">Chưa phát sinh thanh toán thành công trong khoảng này.</p>'}<h3 class="revenue-section-title">Lịch sử thu tiền</h3><p class="help-text">Tối đa 100 phiếu gần nhất trong khoảng chọn. Mỗi lịch hẹn chỉ ghi nhận doanh thu một lần.</p>${paymentTable(data.receipts,false)}`;
 };
 const refresh=async()=>{try{const from=parsePaymentDate($('#revenueFrom').value),to=parsePaymentDate($('#revenueTo').value),serial=++revenueRequest;const data=await api('/admin/revenue?'+new URLSearchParams({from,to}));if(tab==='revenue'&&serial===revenueRequest&&$('#revenueDetails'))draw(data)}catch(e){toast(e.message)}};
 $('#filterRevenue').onclick=refresh;$('#viewUnpaid').onclick=()=>showUnpaidPayments(refresh);draw(initial);
}
async function showUnpaidPayments(refresh){
 try{const data=await api('/staff/payments');modal('<h2>Các khoản chờ thanh toán</h2><p>Giả lập thu tiền mặt tại cửa hàng sau khi hoàn thành dịch vụ.</p>'+paymentTable(data.filter(p=>p.TrangThai==='chua_thanh_toan'),true));bindPaymentButtons($('#modal'),async()=>{await refresh();await showUnpaidPayments(refresh)})}catch(e){toast(e.message)}
}

;
async function init(){try{user=await api('/auth/me');account()}catch(e){toast(e.message)}if(!location.pathname.startsWith('/nhan-vien')&&!location.pathname.startsWith('/admin'))await loadCatalog();appReady=true;document.dispatchEvent(new Event('mia:ready'))};

init();

})();
