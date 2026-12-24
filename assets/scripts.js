// ---------- Typewriter effect ----------

const introText = document.querySelector('#intro-text');

function typeWriter(text, container, index = 0) {
  if (index >= text.length) return;

  container.textContent += text.charAt(index);
  setTimeout(() => typeWriter(text, container, index + 1), 200);
}

if (introText && reducedMotion.matches) {
  introText.textContent = 'Hello World ';
} else if (introText) {
  setTimeout(() => typeWriter('Hello World ', introText), 500);
}


// ---------- Skill progress ----------

// Fills each ring when it scrolls into view
const progressObserver = new IntersectionObserver((entries) => {
  entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
    const ring = target.querySelector('.progress');
    ring.style.setProperty('--progress', ring.dataset.efficiency);
    progressObserver.unobserve(target);
  });
}, { threshold: 0.5 });

document.querySelectorAll('.progress-container').forEach((container) => progressObserver.observe(container));


// ---------- Timeline ----------

// Most browsers move the timeline with CSS. This covers the ones without scroll timelines
const timeline = document.querySelector('.timeline__progress-container');

function updateTimeline() {
  const scrollLength = document.documentElement.scrollHeight - window.innerHeight;
  timeline.style.setProperty('--scroll-progress', window.scrollY / scrollLength);
}

if (timeline && !reducedMotion.matches && !CSS.supports('animation-timeline: scroll()')) {
  window.addEventListener('scroll', updateTimeline, { passive: true });
}
