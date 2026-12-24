// Small helpers so we type less
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);
document.documentElement.classList.add('js');

/* 1. THEME: use the saved choice, or follow the phone's setting */
let saved = null;
try { saved = localStorage.getItem('theme'); } catch (error) {}
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
document.documentElement.dataset.theme = saved || (prefersDark ? 'dark' : 'light');

$('#theme-btn').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (error) {}
});

/* 2. MOBILE MENU: open, and close after a link is tapped */
function setMenu(open) {
  $('#menu').classList.toggle('open', open);
  $('#menu-btn').setAttribute('aria-expanded', open);
}
$('#menu-btn').addEventListener('click', () => setMenu(!$('#menu').classList.contains('open')));
$$('#menu a').forEach((link) => link.addEventListener('click', () => setMenu(false)));

/* 3. PROJECT FILTER */
$$('.filters button').forEach((button) => {
  button.addEventListener('click', () => {
    const wanted = button.dataset.filter;
    $$('.filters button').forEach((b) => b.setAttribute('aria-pressed', b === button));
    $$('.project').forEach((card) => {
      card.hidden = wanted !== 'all' && card.dataset.type !== wanted;
      card.classList.add('show');
    });
  });
});

/* 4. SCROLL REVEAL and ACTIVE MENU LINK */
if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        reveal.unobserve(entry.target);
      }
    });
  });
  $$('.card').forEach((card) => { card.classList.add('reveal'); reveal.observe(card); });

  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      $$('#menu a').forEach((a) => a.classList.toggle('active', a.hash === '#' + entry.target.id));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  $$('main section').forEach((section) => spy.observe(section));
}

/* 5. PROJECT BRIEF: turn the form into a ready message */
const form = $('#brief-form');
function buildMessage() {
  const data = new FormData(form);
  return `Hi Kaney, my name is ${data.get('client')}. I need ${data.get('type')}.\n\n${data.get('details')}`;
}
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const subject = encodeURIComponent('New project request');
  location.href = `mailto:kaneams16@gmail.com?subject=${subject}&body=${encodeURIComponent(buildMessage())}`;
  $('#brief-status').textContent = 'If no email app opened, use "Copy message".';
});
$('#copy-btn').addEventListener('click', async () => {
  if (!form.reportValidity()) return;
  try {
    await navigator.clipboard.writeText(buildMessage());
    $('#brief-status').textContent = 'Copied. Paste it into email or LinkedIn.';
  } catch (error) {
    $('#brief-status').textContent = 'Copy failed. Please email kaneams16@gmail.com.';
  }
});
