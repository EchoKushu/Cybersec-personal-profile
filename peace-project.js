// Easy-to-update Peace Project video configuration.
const PEACE_PROJECT_VIDEO_ID = 'q9TGB20mlI4';

const PEACE_PROJECT_SESSION_KEY = 'echoKushuPeaceProjectDismissed';

const peaceModal = document.getElementById('peace-project-modal');

if (peaceModal) {
  const dialog = peaceModal.querySelector('[role="dialog"]');
  const closeButton = peaceModal.querySelector('[data-peace-close]');
  const continueButton = peaceModal.querySelector('[data-peace-continue]');
  const videoButton = peaceModal.querySelector('[data-peace-video-open]');
  const videoModal = document.getElementById('peace-video-modal');
  const videoClose = videoModal.querySelector('[data-peace-video-close]');
  const videoFrame = document.getElementById('peace-video-frame');
  let lastFocusedElement = null;

  const getFocusableElements = root => Array.from(root.querySelectorAll(
    'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'
  )).filter(element => !element.hidden);

  const closePeaceModal = () => {
    peaceModal.hidden = true;
    document.body.classList.remove('peace-modal-open');
    sessionStorage.setItem(PEACE_PROJECT_SESSION_KEY, 'true');
    if (lastFocusedElement) lastFocusedElement.focus();
  };

  const openVideo = () => {
    if (!PEACE_PROJECT_VIDEO_ID) return;
    videoFrame.src = `https://www.youtube-nocookie.com/embed/${PEACE_PROJECT_VIDEO_ID}?rel=0&modestbranding=1`;
    videoModal.hidden = false;
    videoClose.focus();
  };

  const closeVideo = () => {
    videoModal.hidden = true;
    videoFrame.removeAttribute('src');
    videoButton.focus();
  };

  closeButton.addEventListener('click', closePeaceModal);
  continueButton.addEventListener('click', closePeaceModal);
  peaceModal.addEventListener('click', event => {
    if (event.target === peaceModal) closePeaceModal();
  });

  videoButton.addEventListener('click', openVideo);
  videoClose.addEventListener('click', closeVideo);
  videoModal.addEventListener('click', event => {
    if (event.target === videoModal) closeVideo();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (!videoModal.hidden) {
        closeVideo();
      } else if (!peaceModal.hidden) {
        closePeaceModal();
      }
      return;
    }

    if (event.key === 'Tab') {
      const activeRoot = !videoModal.hidden ? videoModal : (!peaceModal.hidden ? peaceModal : null);
      if (!activeRoot) return;
      const focusable = getFocusableElements(activeRoot);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  if (sessionStorage.getItem(PEACE_PROJECT_SESSION_KEY) !== 'true') {
    lastFocusedElement = document.activeElement;
    peaceModal.hidden = false;
    document.body.classList.add('peace-modal-open');
    closeButton.focus();
  }
}
