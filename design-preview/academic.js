'use strict';
const newsDialog = document.getElementById('news-dialog');
const newsButton = document.getElementById('news-more');
if (newsDialog && newsButton) {
  const latest = document.getElementById("news-latest");
  const archive = document.getElementById("news-archive");
  if (latest && archive) {
    archive.prepend(...Array.from(latest.children, entry => entry.cloneNode(true)));
  }
  newsButton.hidden = false;
  newsButton.addEventListener('click', () => {
    newsDialog.showModal();
    newsButton.setAttribute('aria-expanded', 'true');
  });
  document.getElementById('news-close').addEventListener('click', () => newsDialog.close());
  newsDialog.addEventListener('click', event => {
    const rect = newsDialog.getBoundingClientRect();
    if (event.target === newsDialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) newsDialog.close();
  });
  newsDialog.addEventListener('close', () => {
    newsButton.setAttribute('aria-expanded', 'false');
    newsButton.focus();
  });
}
