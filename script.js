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
  let contactSubmissionInProgress = false;

  contactForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (contactSubmissionInProgress) return;
    if (!contactForm.reportValidity()) return;
    const button = contactForm.querySelector('button[type="submit"]');
    const status = document.getElementById('enquiry-status');
    button.disabled = true;
    button.textContent = 'Sending…';
    status.textContent = 'Sending your enquiry…';
    contactSubmissionInProgress = true;
    const replyTo = document.getElementById('reply-to');
    const emailInput = contactForm.querySelector('[name="email"]');
    const subjectInput = document.getElementById('email-subject');
    const selectedCategory = enquiryCategory && enquiryCategory.value;
    if (replyTo && emailInput) replyTo.value = emailInput.value;
    if (subjectInput && selectedCategory) {
      subjectInput.value = `echokushu.com enquiry: ${selectedCategory}`;
    } else if (subjectInput) {
      subjectInput.value = 'echokushu.com website enquiry';
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { Accept: 'application/json' },
        signal: controller.signal
      });
      let result;
      try {
        result = await response.json();
      } catch (error) {
        throw new Error('Invalid response');
      }

      const submittedSuccessfully = response.ok && (
        result.success === true || result.success === 'true'
      );
      if (!submittedSuccessfully) throw new Error('Submission not confirmed');

      status.textContent = 'Your enquiry has been sent. Thank you — we will reply using the contact details you provided.';
      contactForm.reset();
    } catch (error) {
      status.textContent = 'We could not confirm delivery. Your details are still here. Try again, or email info@echokushu.com.';
    } finally {
      clearTimeout(timeout);
      contactSubmissionInProgress = false;
      button.disabled = false;
      button.textContent = 'Send enquiry';
    }
  });
}
