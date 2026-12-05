'use strict';

const select = (selector, root = document) => root.querySelector(selector);
const selectAll = (selector, root = document) => [...root.querySelectorAll(selector)];

const menu = select('#site-menu');
const menuOpen = select('#menu-open');
const projectDialog = select('#project-dialog');

function followSection(event, dialog) {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  dialog.close();
  const heading = select(event.currentTarget.hash)?.querySelector('h1, h2');
  if (heading) {
    heading.tabIndex = -1;
    requestAnimationFrame(() => heading.focus({ preventScroll: true }));
  }
}

if (typeof menu.showModal === 'function') {
  const menuClose = select('#menu-close');
  menuOpen.hidden = false;
  menuOpen.addEventListener('click', () => {
    menuOpen.classList.remove('menu-restoring');
    menu.showModal();
    menuOpen.setAttribute('aria-expanded', 'true');
    menuClose.focus({ preventScroll: true });
  });
  menuClose.addEventListener('click', () => menu.close());
  menu.addEventListener('close', () => {
    menuOpen.setAttribute('aria-expanded', 'false');
    menuOpen.classList.add('menu-restoring');
  });
  selectAll('a[href^="#"]', menu).forEach(link => {
    link.addEventListener('click', event => followSection(event, menu));
  });
  matchMedia('(max-width: 46rem)').addEventListener('change', event => {
    if (!event.matches && menu.open) menu.close();
  });
}

const navigationLinks = selectAll('[data-nav]');
const navigationSections = [...new Set(navigationLinks.map(link => link.hash))]
  .map(hash => select(hash));

function markCurrent(section) {
  for (const link of navigationLinks) {
    if (link.hash === '#' + section?.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

if ('IntersectionObserver' in window) {
  let navigationObserver;
  function watchNavigation() {
    navigationObserver?.disconnect();
    const line = Math.round(innerHeight * .32);
    const intersecting = new Set();
    navigationObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) intersecting.add(entry.target);
        else intersecting.delete(entry.target);
      }
      markCurrent(navigationSections.find(section => intersecting.has(section)));
    }, { rootMargin: `-${line}px 0px -${Math.max(0, innerHeight - line - 1)}px 0px` });
    navigationSections.forEach(section => navigationObserver.observe(section));
  }

  watchNavigation();
  window.addEventListener('resize', watchNavigation);
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('motion-ready');

  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -32px 0px', threshold: .06 });
  selectAll('.reveal').forEach(element => revealObserver.observe(element));

  const words = [];
  for (const line of selectAll('.tagline-line')) {
    const text = line.textContent.trim();
    line.replaceChildren();
    for (const [index, textWord] of text.split(/\s+/).entries()) {
      if (index > 0) line.append(' ');
      const word = document.createElement('span');
      word.className = 'tagline-word';
      word.textContent = textWord;
      words.push(word);
      line.append(word);
    }
  }

  let nextWord = 0;
  let nextStart = 0;
  const wordObserver = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).map(entry => words.indexOf(entry.target));
    const lastVisible = Math.max(-1, ...visible);
    const now = performance.now();
    while (nextWord <= lastVisible) {
      const word = words[nextWord];
      nextStart = Math.max(now, nextStart);
      word.style.setProperty('--word-delay', `${nextStart - now}ms`);
      word.classList.add('is-readable');
      wordObserver.unobserve(word);
      nextWord += 1;
      nextStart += 80;
    }
  }, { rootMargin: '0px 0px -96px 0px' });

  words.forEach(word => wordObserver.observe(word));
}

const studies = selectAll('[data-project]');
if (typeof projectDialog.showModal === 'function') {
  const projectImage = select('#project-image');
  const projectClose = select('#case-close');
  let caseIndex = 0;

  function showStudy(index) {
    caseIndex = (index + studies.length) % studies.length;
    const study = studies[caseIndex];
    const image = select('img', study);
    const title = select('[data-project-title]', study).textContent;
    const copy = select('[data-project-copy]', study.parentElement);

    projectImage.src = image.getAttribute('src');
    projectImage.alt = image.alt;
    select('#project-title').textContent = title;
    select('#project-services').textContent = select('[data-project-services]', study).textContent;
    select('#project-copy').replaceChildren(...[...copy.childNodes].map(node => node.cloneNode(true)));
    select('#case-count').textContent = `Concept ${caseIndex + 1} of ${studies.length}`;
    projectDialog.scrollTop = 0;
  }

  studies.forEach((study, index) => {
    study.setAttribute('aria-haspopup', 'dialog');
    study.addEventListener('click', event => {
      event.preventDefault();
      showStudy(index);
      projectDialog.showModal();
      projectClose.focus({ preventScroll: true });
    });
  });
  projectClose.addEventListener('click', () => projectDialog.close());
  select('#case-prev').addEventListener('click', () => showStudy(caseIndex - 1));
  select('#case-next').addEventListener('click', () => showStudy(caseIndex + 1));
  select('#project-contact').addEventListener('click', event => followSection(event, projectDialog));
  projectDialog.addEventListener('click', event => {
    if (event.target !== projectDialog) return;
    const bounds = projectDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) projectDialog.close();
  });
}

const form = select('#enquiry');
const formFields = select('#form-fields');
const formReview = select('#form-status');
const reviewTitle = select('#review-title');
const reviewFeedback = select('#review-feedback');
const copyButton = select('#copy-enquiry');
const emailDraft = select('#email-draft');
const requiredFields = selectAll('[required]', form);
const contactEmail = emailDraft.getAttribute('href').slice('mailto:'.length);
const missingFieldMessages = {
  name: 'Enter your name.',
  company: 'Enter your brand or company name.',
  email: 'Enter your email address.',
  type: 'Choose a service.',
  details: 'Tell us a little about your project.'
};
let draft = '';

function validateField(field) {
  const error = select(`#${field.name}-error`);
  let message = '';
  if (!field.value.trim()) message = missingFieldMessages[field.name];
  else if (field.validity.typeMismatch) message = 'Enter an email in the format name@example.com.';
  if (message) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
  error.textContent = message;
  error.hidden = !message;
  return !message;
}

form.noValidate = true;
select('[type="submit"]', form).disabled = false;

form.addEventListener('input', event => {
  if (event.target.hasAttribute('aria-invalid')) validateField(event.target);
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const invalid = requiredFields.filter(field => !validateField(field));
  if (invalid.length) {
    invalid[0].focus();
    return;
  }

  const data = new FormData(form);
  const get = key => String(data.get(key) ?? '').trim();
  const name = get('name');
  const company = get('company');
  const projectDetails = get('details');
  const summary = [
    ['Name', name],
    ['Brand', company],
    ['Email', get('email')],
    ['Service', get('type')],
    ['Budget', get('budget') || 'Open to discussion']
  ];
  const reviewSummary = select('#review-summary');
  reviewSummary.replaceChildren();
  for (const [label, text] of summary) {
    const term = document.createElement('dt');
    const detail = document.createElement('dd');
    term.textContent = label;
    detail.textContent = text;
    reviewSummary.append(term, detail);
  }

  draft = [
    'Hello Sososha,',
    '',
    'I’d like to discuss a project with you.',
    '',
    ...summary.map(([label, text]) => `${label}: ${text}`),
    '',
    'Project details:',
    projectDetails,
    '',
    'Thank you,',
    name
  ].join('\n');

  const subject = encodeURIComponent(`Project enquiry from ${company}`);
  emailDraft.href = `mailto:${contactEmail}?subject=${subject}&body=${encodeURIComponent(draft)}`;
  select('#review-description').textContent = projectDetails;
  select('.review-details').open = false;
  reviewFeedback.textContent = '';
  formFields.hidden = true;
  formReview.hidden = false;
  reviewTitle.focus();
});

select('#edit-enquiry').addEventListener('click', () => {
  formReview.hidden = true;
  formFields.hidden = false;
  draft = '';
  select('#enquiry-name').focus();
});

async function copyText(value) {
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Try the selection-based copy when clipboard access is unavailable.
    }
  }
  const buffer = document.createElement('textarea');
  buffer.value = value;
  buffer.className = 'clipboard-buffer';
  buffer.setAttribute('readonly', '');
  document.body.append(buffer);
  buffer.select();
  try {
    return document.execCommand('copy');
  } finally {
    buffer.remove();
    if (!formReview.hidden) copyButton.focus({ preventScroll: true });
  }
}

copyButton.addEventListener('click', async () => {
  const value = draft;
  if (!value) return;
  let copied = false;
  try {
    copied = await copyText(value);
  } catch {
    // Report the unavailable action in the review panel.
  }
  if (draft === value && !formReview.hidden) {
    reviewFeedback.textContent = copied ? 'Enquiry copied.' : 'Copy failed. Open the email draft to use your enquiry.';
  }
});

select('#year').textContent = new Date().getFullYear();
const parisTime = select('#paris-time');
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Paris',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});
function showParisTime() {
  const time = clock.format(new Date());
  parisTime.dateTime = time;
  parisTime.textContent = time;
}
showParisTime();
setInterval(showParisTime, 30_000);
