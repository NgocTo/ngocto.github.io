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

const progressObserver = new IntersectionObserver((entries) => {
  entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
    const ring = target.querySelector('.progress');
    ring.style.setProperty('--progress', ring.dataset.efficiency);
    progressObserver.unobserve(target);
  });
}, { threshold: 0.5 });

document.querySelectorAll('.progress-container').forEach((container) => progressObserver.observe(container));
