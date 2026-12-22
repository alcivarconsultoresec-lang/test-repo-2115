(() => {
 const $=id=>document.getElementById(id), ready=window.supabase&&window.CIRCLE_SUPABASE_URL?.startsWith('https://')&&!window.CIRCLE_SUPABASE_URL.includes('REEMPLAZAR')&&window.CIRCLE_SUPABASE_ANON_KEY&&!window.CIRCLE_SUPABASE_ANON_KEY.includes('REEMPLAZAR');
 const client=ready?window.supabase.createClient(window.CIRCLE_SUPABASE_URL,window.CIRCLE_SUPABASE_ANON_KEY):null;
 const login=$('login-panel'), panel=$('records-panel'), error=$('admin-error');
 if(!client){error.textContent='Panel pendiente de configurar con Supabase.';return;}
 async function load(){
  const {data:{user}}=await client.auth.getUser(); if(!user){login.hidden=false;panel.hidden=true;return;}
  const {data:admin}=await client.from('circle_admins').select('user_id').eq('user_id',user.id).maybeSingle();
  if(!admin){await client.auth.signOut();error.textContent='Esta cuenta no tiene permisos administrativos.';return;}
  login.hidden=true;panel.hidden=false;
  const {data, error:err}=await client.from('circle_admissions').select('*').order('created_at',{ascending:false});
  if(err){$('records').textContent='No fue posible consultar los registros.';return;}
  $('records-count').textContent=data.length+' solicitudes registradas';
  $('records').innerHTML=data.map(r=>`<article class="record"><div><strong>${esc(r.full_name)}</strong><span>${esc(r.whatsapp)} · ${esc(r.commune)} · ${new Date(r.created_at).toLocaleString('es-CL')}</span></div><p><b>Edad:</b> ${esc(r.age_range)} · <b>Experiencia:</b> ${esc(r.community_experience)}</p><p><b>Intereses:</b> ${esc((r.interests||[]).join(', '))}</p><p><b>Motivación:</b> ${esc(r.motivation)}</p><p><b>Estado:</b> <select data-id="${r.id}" class="status"><option value="pendiente" ${r.status==='pendiente'?'selected':''}>Pendiente</option><option value="en_revision" ${r.status==='en_revision'?'selected':''}>En revisión</option><option value="aceptada" ${r.status==='aceptada'?'selected':''}>Aceptada</option><option value="rechazada" ${r.status==='rechazada'?'selected':''}>Rechazada</option></select></p></article>`).join('')||'<p class="hint">Todavía no hay solicitudes.</p>';
  document.querySelectorAll('.status').forEach(s=>s.addEventListener('change',async()=>{const {error}=await client.from('circle_admissions').update({status:s.value}).eq('id',s.dataset.id);if(error){s.value='pendiente';alert('No se pudo actualizar el estado.');}}));
 }
 function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
 $('login-form').addEventListener('submit',async e=>{e.preventDefault();error.textContent='';const {error:err}=await client.auth.signInWithPassword({email:$('email').value,password:$('password').value});if(err){error.textContent='Credenciales incorrectas o cuenta no autorizada.';return;}await load();});
 $('logout').addEventListener('click',async()=>{await client.auth.signOut();await load();});
 load();
})();