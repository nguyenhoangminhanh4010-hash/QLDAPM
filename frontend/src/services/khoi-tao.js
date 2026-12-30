async function init(){try{user=await api('/auth/me');account()}catch(e){toast(e.message)}if(!location.pathname.startsWith('/nhan-vien')&&!location.pathname.startsWith('/admin'))await loadCatalog();appReady=true;document.dispatchEvent(new Event('mia:ready'))};

init();
