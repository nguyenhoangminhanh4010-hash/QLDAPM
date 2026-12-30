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
