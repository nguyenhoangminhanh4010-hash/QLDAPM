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
