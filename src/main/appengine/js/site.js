(()=>{'use strict';const toggle=document.querySelector('.menu-toggle'),links=document.querySelector('.nav-links');if(toggle&&links){toggle.addEventListener('click',()=>{const open=links.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');toggle.setAttribute('aria-expanded','false');}));}const themes={classic:{kicker:'THE CLASSIC COLLECTION',title:'A little nostalgia, every day.',description:'Step into the timeless charm of Main Street, elegant railroad stations, and the excitement of a favorite destination.',images:[['classic-main-street.webp','Classic · Main Street','Main Street and castle'],['classic-railroad.webp','Classic · Railroad departure','Steam train at a vintage railroad station'],['classic-station.webp','Classic · Station clock','Vintage railroad station clock tower']]},haunted:{kicker:'THE HAUNTED MANSION COLLECTION',title:'Beautifully mysterious.',description:'Ornate purple damask, antique gold, and a wonderfully eerie clock bring a dramatic touch of mystery to the room.',images:[['haunted-clock.webp','Haunted Mansion · Clock','Ornate Haunted Mansion-inspired clock'],['haunted-wallpaper.webp','Haunted Mansion · Wallpaper','Purple damask wallpaper']]},mickey:{kicker:'THE MICKEY COLLECTION',title:'A little more playful.',description:'Bright, cheerful Mickey-inspired artwork brings a smile to the day, with a lively look that is easy to love.',images:[['mickey.webp','Mickey · Playful backdrop','Smiling Mickey-inspired artwork']]}};const tabs=[...document.querySelectorAll('.theme-tab')],main=document.getElementById('theme-main-image'),thumbs=document.getElementById('theme-thumbs');function chooseImage(button){if(!main)return;main.src=button.dataset.image;main.alt=button.dataset.alt;document.getElementById('theme-image-label').textContent=button.dataset.caption;thumbs.querySelectorAll('button').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});}function setTheme(key){const t=themes[key];if(!t||!main)return;document.getElementById('theme-kicker').textContent=t.kicker;document.getElementById('theme-title').textContent=t.title;document.getElementById('theme-description').textContent=t.description;tabs.forEach(b=>{const selected=b.dataset.theme===key;b.classList.toggle('active',selected);b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;});document.getElementById('theme-panel').setAttribute('aria-labelledby','tab-'+key);thumbs.replaceChildren();t.images.forEach(([filename,caption,alt],i)=>{const b=document.createElement('button');b.className='thumb'+(i===0?' active':'');b.type='button';b.dataset.image='/assets/'+filename;b.dataset.caption=caption;b.dataset.alt=alt;b.setAttribute('aria-label','View '+caption);b.setAttribute('aria-pressed',String(i===0));const img=document.createElement('img');img.src='/assets/'+filename;img.alt='';img.loading='lazy';b.append(img);b.addEventListener('click',()=>chooseImage(b));thumbs.append(b);});chooseImage(thumbs.firstElementChild);}tabs.forEach((b,i)=>{b.addEventListener('click',()=>setTheme(b.dataset.theme));b.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[next].focus();setTheme(tabs[next].dataset.theme);});});if(main)setTheme('classic');
document.querySelectorAll('.captcha-refresh').forEach(button => {
  button.hidden = false;
  button.addEventListener('click', () => {
    const image = button.parentElement.querySelector('img');
    const url = new URL(image.src);
    url.searchParams.set('refresh', Date.now());
    image.src = url.href;
    const input = button.closest('.captcha').querySelector('input');
    input.value = '';
    input.focus();
  });
});
const country = document.getElementById('shippingCountry');
if (country) {
  const usState = country.form.querySelector('.us-region');
  const international = country.form.querySelectorAll('.international-region, .foreign-country');
  const update = () => {
    const isUS = country.value === 'US';
    usState.hidden = !isUS;
    usState.querySelector('select').disabled = !isUS;
    international.forEach((field) => {
      field.hidden = isUS;
      field.querySelector('input').disabled = isUS;
    });
  };
  country.addEventListener('change', update);
  update();
}
})();
