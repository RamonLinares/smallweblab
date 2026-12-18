(() => {
  const socials = document.querySelector('.magazine-footer .footer-socials');
  if (!socials) return;

  const link = document.createElement('a');
  link.textContent = 'Email';
  link.href = 'mailto:';

  // Keep the address out of the initial DOM, including for crawlers that run JS.
  // Resolve before native navigation or the browser's Copy Email Address action.
  function prepareEmail() {
    const address = atob('Y2FtZXJhZ2VhcndlYkBnbWFpbC5jb20=');
    link.href = 'mailto:' + address;
    link.title = address;
  }

  for (const event of ['pointerenter', 'pointerdown', 'focus', 'contextmenu', 'click']) {
    link.addEventListener(event, prepareEmail, { once: true });
  }
  socials.append(link);
})();
