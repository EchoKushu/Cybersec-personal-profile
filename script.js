const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('nav-open', open);
  });
  navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
  }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('nav-open');
    }
  });
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', event => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

const subjectQuery = new URLSearchParams(window.location.search).get('subject');
const enquiryCategory = document.getElementById('enquiry-category');
if (subjectQuery && enquiryCategory) {
  const matchingOption = Array.from(enquiryCategory.options).find(option => option.text === subjectQuery);
  if (matchingOption) enquiryCategory.value = matchingOption.value;
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const contactForm = document.getElementById('enquiry-form');
if (contactForm) {
  contactForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    const button = contactForm.querySelector('button[type="submit"]');
    const status = document.getElementById('enquiry-status');
    button.disabled = true;
    button.textContent = 'Sending…';
    status.textContent = 'Sending your enquiry…';
    const replyTo = document.getElementById('reply-to');
    const emailInput = contactForm.querySelector('[name="email"]');
    const subjectInput = contactForm.querySelector('[name="_subject"]');
    const selectedCategory = enquiryCategory && enquiryCategory.value;
    if (replyTo && emailInput) replyTo.value = emailInput.value;
    if (subjectInput && selectedCategory) subjectInput.value = `Echo Kushu enquiry: ${selectedCategory}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { Accept: 'application/json' },
        signal: controller.signal
      });
      if (!response.ok) throw new Error('Submission failed');
      status.textContent = 'Your enquiry has been sent. Thank you — we will reply using the contact details you provided.';
      contactForm.reset();
    } catch (error) {
      status.textContent = 'We could not confirm delivery. Your details are still here. Try again, or email info@echokushu.com.';
    } finally {
      clearTimeout(timeout);
      button.disabled = false;
      button.textContent = 'Send enquiry';
    }
  });
}
