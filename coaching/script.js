const nav=document.querySelector('#nav');
document.querySelector('.menu-toggle').addEventListener('click',()=>nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
document.querySelector('#year').textContent=new Date().getFullYear();
document.querySelectorAll('.filters button').forEach(button=>button.addEventListener('click',()=>{document.querySelector('.filters .active')?.classList.remove('active');button.classList.add('active');const filter=button.dataset.filter;document.querySelectorAll('.course').forEach(course=>course.classList.toggle('hidden',filter!=='all'&&course.dataset.category!==filter));}));
const enquiryForm=document.querySelector('#enquiry');
addSpamTrap(enquiryForm);
enquiryForm.addEventListener('submit',e=>{e.preventDefault();if(!enquiryForm.reportValidity())return;submitEnquiry(enquiryForm,'coaching','Thank you! Your enquiry has been sent. Our admissions team will contact you soon.');});
