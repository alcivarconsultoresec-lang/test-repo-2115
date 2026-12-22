(() => {
  const form = document.getElementById('admission-form');
  if (!form) return;
  const steps = [...document.querySelectorAll('.step')];
  const back = document.getElementById('back-button');
  const next = document.getElementById('next-button');
  const submit = document.getElementById('submit-button');
  const error = document.getElementById('form-error');
  const fill = document.getElementById('progress-fill');
  const stepLabel = document.getElementById('step-label');
  const percent = document.getElementById('progress-percent');
  let current = 0;
  const supabaseReady = () => window.supabase && window.CIRCLE_SUPABASE_URL?.startsWith('https://') && !window.CIRCLE_SUPABASE_URL.includes('REEMPLAZAR') && window.CIRCLE_SUPABASE_ANON_KEY && !window.CIRCLE_SUPABASE_ANON_KEY.includes('REEMPLAZAR');
  const client = supabaseReady() ? window.supabase.createClient(window.CIRCLE_SUPABASE_URL, window.CIRCLE_SUPABASE_ANON_KEY) : null;
  function showStep(index) {
    current = index;
    steps.forEach((s,i)=>s.classList.toggle('active',i===index));
    back.disabled = index===0;
    next.hidden = index===steps.length-1;
    submit.hidden = index!==steps.length-1;
    const p = Math.round(((index+1)/steps.length)*100);
    fill.style.width = p+'%'; stepLabel.textContent = 'PASO '+(index+1)+' DE '+steps.length; percent.textContent = p+'%';
    error.textContent = '';
    document.getElementById('admission').scrollIntoView({behavior:'smooth',block:'start'});
  }
  function validStep() {
    const step = steps[current];
    const required = [...step.querySelectorAll('[required]')];
    for (const el of required) {
      if (el.type==='radio') {
        if (!step.querySelector('input[name="'+el.name+'"]:checked')) { el.focus(); error.textContent='Selecciona una opción para continuar.'; return false; }
      } else if (el.type==='checkbox') {
        if (!el.checked) { error.textContent='Debes aceptar todos los puntos obligatorios para continuar.'; return false; }
      } else if (!el.value.trim()) { el.focus(); error.textContent='Completa este campo para continuar.'; return false; }
    }
    if (current===4 && !step.querySelector('input[name="interests"]:checked')) { error.textContent='Selecciona al menos un interés.'; return false; }
    return true;
  }
  function val(name) { return form.elements[name]?.value?.trim() || ''; }
  function checked(name) { return [...form.querySelectorAll('input[name="'+name+'"]:checked')].map(x=>x.value); }
  next.addEventListener('click',()=>{if(validStep())showStep(Math.min(current+1,steps.length-1));});
  back.addEventListener('click',()=>showStep(Math.max(current-1,0)));
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(!validStep()) return;
    if(!client){error.textContent='El formulario aún no está conectado a la base de datos. No se ha enviado ni guardado tu solicitud.';return;}
    submit.disabled=true; submit.textContent='Guardando…'; error.textContent='';
    const record = {
      full_name:val('full_name'), whatsapp:val('whatsapp'), age_range:val('age_range'),
      commune:val('commune'), interests:checked('interests'),
      community_experience:val('community_experience'), motivation:val('motivation'),
      consents:{privacy:form.elements.consent_privacy.checked,rules:form.elements.consent_rules.checked,conduct:form.elements.consent_conduct.checked,contact:form.elements.consent_contact.checked},
      status:'pendiente'
    };
    const {error:dbError} = await client.from('circle_admissions').insert(record);
    if(dbError){error.textContent='No se pudo guardar la solicitud. Tus respuestas siguen en esta pantalla. Intenta nuevamente.';submit.disabled=false;submit.innerHTML='Enviar solicitud <span>↗</span>';return;}
    form.innerHTML='<div class="step active"><p class="step-kicker">SOLICITUD REGISTRADA</p><h3>Gracias por acercarte a THE CIRCLE.</h3><p class="review-copy">Tu solicitud fue guardada correctamente. El equipo revisará la información y se pondrá en contacto contigo por WhatsApp.</p><p class="hint">No necesitas enviar otra solicitud.</p></div>';
    document.getElementById('step-label').textContent='REGISTRO COMPLETADO'; document.getElementById('progress-percent').textContent='100%'; fill.style.width='100%';
  });
  showStep(0);
})();