// Shared behavior for the NETLAB homepage.
// Topic cards use normal links, so navigation works without a framework.

document.addEventListener('DOMContentLoaded', () => {
  const currentPage = window.location.pathname;
  document.querySelectorAll('.top-nav a').forEach((link) => {
    if (link.getAttribute('href') === currentPage || (currentPage.endsWith('index.html') && link.getAttribute('href') === 'index.html')) {
      link.classList.add('active');
    }
  });
});
