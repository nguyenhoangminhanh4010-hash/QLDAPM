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
