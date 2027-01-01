(() => {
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
  document.getElementById('device').textContent = preview ? 'Simulator preview' : 'Device ID · ' + device;
  status.textContent = preview ? 'Preview only. No information can be submitted.' :
    'Confirm the device ID matches your Camp screen. Your code is valid for 15 minutes.';
  form.hidden = false;
  if (preview) {
    for (const field of form.elements) field.disabled = true;
    return;
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    button.textContent = 'Registering…';
    const body = new URLSearchParams(new FormData(form));
    body.set('device', device);
    body.set('token', token);
    try {
      const response = await fetch('https://camp.incq.com/api/product-registration', {
        method: 'POST', body, credentials: 'omit', redirect: 'error', cache: 'no-store'
      });
      const result = await response.json();
      if (response.status === 201 && result.state === 'registered') {
        form.reset();
        form.hidden = true;
        document.querySelector('h1').textContent = 'Registration complete';
        status.textContent = 'Your Camp device is registered. Refresh the registration screen on your device to see its status.';
      } else if (response.status === 410 || response.status === 409) {
        form.hidden = true;
        status.textContent = 'This code has expired or was already used. Refresh registration on your Camp device and scan again.';
      } else if (response.status === 400) {
        status.textContent = 'Check your name, email address, purchase date and privacy acknowledgement.';
      } else throw new Error();
    } catch {
      status.textContent = 'Unable to confirm registration. Check your connection and refresh the status on Camp before retrying.';
    } finally {
      button.disabled = false;
      button.textContent = 'Register product';
      status.focus();
    }
  });
})();
