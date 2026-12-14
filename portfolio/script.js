const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('#nav');
toggle.addEventListener('click',()=>nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
document.querySelector('#year').textContent=new Date().getFullYear();
// Shared form behaviour. The site-specific field names are sent to the same API.
async function submitEnquiry(form, site, successMessage) {
  const note = form.querySelector('.form-note');
  const button = form.querySelector('button[type="submit"]');
  const originalText = button.textContent;
  const payload = Object.fromEntries(new FormData(form).entries());
  payload.site = site;
  note.textContent = 'Sending your message…';
  note.dataset.state = 'pending';
  button.disabled = true;
  button.textContent = 'Sending…';
  try {
    const response = await fetch('/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || 'We could not send your message. Please try again.');
    form.reset();
    note.textContent = successMessage;
    note.dataset.state = 'success';
  } catch (error) {
    note.textContent = error.message || 'Network error. Please check your connection and try again.';
    note.dataset.state = 'error';
  } finally {
    button.disabled = false;
    button.textContent = originalText;
  }
}

function addSpamTrap(form) {
  const trap = document.createElement('div');
  trap.setAttribute('aria-hidden', 'true');
  trap.style.cssText = 'position:absolute;left:-10000px;width:1px;height:1px;overflow:hidden';
  trap.innerHTML = '<label>Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label>';
  form.appendChild(trap);
}
const contactForm=document.querySelector('.contact-form');
addSpamTrap(contactForm);
contactForm.addEventListener('submit',e=>{e.preventDefault();if(!contactForm.reportValidity())return;submitEnquiry(contactForm,'portfolio','Thanks! Your message has been sent. I’ll get back to you soon.');});
