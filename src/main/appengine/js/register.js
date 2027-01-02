(() => {
  // A second scan may reuse the open registration tab.
  window.addEventListener('hashchange', () => {
    if (location.hash) location.reload();
  });
  const params = new URLSearchParams(location.hash.slice(1));
  const device = params.get('device') || '';
  const token = params.get('token') || '';
  const status = document.getElementById('status');
  const form = document.querySelector('form');
  const button = form.querySelector('button');
  if (location.hash) history.replaceState(null, '', location.pathname);
  const preview = params.get('preview') === 'camp';
  if (!preview && (params.get('product') !== 'camp' ||
      !/^[a-zA-Z0-9_-]{1,128}$/.test(device) || !/^[a-f0-9]{32}$/.test(token))) return;
  const update = !preview && params.get('mode') === 'update';
  const title = document.querySelector('h1');
  const previous = form.elements.previousEmail;
  document.getElementById('device').textContent = 'Serial number · ' + (preview ? 'CAMP-SIMULATOR' : device);
  if (update) {
    title.textContent = 'Update registration';
    button.textContent = 'Update registration';
    previous.disabled = false;
    previous.required = true;
    previous.parentElement.hidden = false;
  }
  const action = button.textContent;
  status.textContent = preview ? 'Scan this QR code on your INCQ Camp device to register. Simulator submissions are disabled.' :
    update ? 'Confirm your current email and enter your updated details. Blank optional fields keep their existing values. Select your newsletter preference again.' :
    'Confirm the serial number matches your Camp screen. Your code is valid for 15 minutes.';
  form.hidden = false;
  if (preview) {
    for (const field of form.elements) field.disabled = true;
    return;
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    button.textContent = update ? 'Updating…' : 'Registering…';
    const body = new URLSearchParams(new FormData(form));
    body.set('device', device);
    body.set('token', token);
    try {
      const response = await fetch('https://camp.incq.com/api/product-registration', {
        method: 'POST', body, credentials: 'omit', redirect: 'error', cache: 'no-store'
      });
      const result = await response.json();
      if ((!update && response.status === 201 && result.state === 'registered') ||
          (update && response.status === 200 && result.state === 'updated')) {
        form.reset();
        form.hidden = true;
        title.textContent = update ? 'Registration updated' : 'Registration complete';
        status.textContent = update ? 'Your changes have been saved.' : 'Your INCQ Camp is registered.';
      } else if (response.status === 403) {
        form.hidden = true;
        status.textContent = 'Unable to confirm your registration. Reopen Registration on your Camp and scan again.';
      } else if (response.status === 410 || response.status === 409) {
        form.hidden = true;
        status.textContent = 'This code has expired or was already used. Reopen Registration on your Camp device and scan again.';
      } else if (response.status === 400) {
        status.textContent = 'Check your name, email address, purchase date and privacy acknowledgement.';
      } else throw new Error();
    } catch {
      status.textContent = 'Unable to confirm registration. Check your connection and reopen Registration on Camp before retrying.';
    } finally {
      button.disabled = false;
      button.textContent = action;
      status.focus();
    }
  });
})();
