/* Load before the other scripts */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function getScrollBehavior() {
  return reducedMotion.matches ? 'instant' : 'smooth';
}

// Hidden text stays searchable with find in page where supported
function setSearchableHidden(element, isHidden) {
  const hiddenState = 'onbeforematch' in element ? 'until-found' : true;
  element.hidden = isHidden ? hiddenState : false;
}

function setPressed(buttons, selected) {
  buttons.forEach((button) => button.setAttribute('aria-pressed', button === selected));
}

function centerInRow(row, item, behavior = 'auto') {
  const sideSpace = (row.clientWidth - item.offsetWidth) / 2;
  row.scrollTo({ left: item.offsetLeft - sideSpace, behavior });
}


// ---------- Theme button ----------

// The saved theme is applied by the inline script in the head of each page
const THEME_KEY = 'color-scheme';
const themeMeta = document.querySelector('meta[name="color-scheme"]');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function applyTheme(savedTheme) {
  themeMeta.content = savedTheme || 'light dark';
  updateBrowserColor();
}

function updateBrowserColor() {
  const browserColor = document.querySelector('meta[name="theme-color"]');
  if (browserColor) browserColor.content = getComputedStyle(document.body).backgroundColor;
}

updateBrowserColor();
systemDark.addEventListener('change', updateBrowserColor);

function toggleTheme() {
  const systemTheme = systemDark.matches ? 'dark' : 'light';
  const currentTheme = themeMeta.content === 'light dark' ? systemTheme : themeMeta.content;
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

  // Matching the system theme clears the override
  const savedTheme = newTheme === systemTheme ? null : newTheme;
  applyTheme(savedTheme);

  if (savedTheme) {
    localStorage.setItem(THEME_KEY, savedTheme);
  } else {
    localStorage.removeItem(THEME_KEY);
  }
}

function createThemeButton() {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'nav-button theme-toggle';
  button.innerHTML = `
    <span class="theme-toggle__light">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="5"/>
        <path d="M11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM3.5 4.9l1.4-1.4 2.9 2.9-1.4 1.4zM16.2 17.6l1.4-1.4 2.9 2.9-1.4 1.4zM16.2 6.4l2.9-2.9 1.4 1.4-2.9 2.9zM3.5 19.1l2.9-2.9 1.4 1.4-2.9 2.9z"/>
      </svg>
      <span class="visually-hidden">Switch to dark theme</span>
    </span>
    <span class="theme-toggle__dark">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M10 2a10 10 0 1 0 12 12A8.5 8.5 0 0 1 10 2z"/>
        <path d="M18 2l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>
      </svg>
      <span class="visually-hidden">Switch to light theme</span>
    </span>`;
  button.addEventListener('click', toggleTheme);
  return button;
}

const mainNav = document.querySelector('header nav');
if (mainNav) {
  const navButtons = document.createElement('div');
  navButtons.className = 'nav-buttons';
  navButtons.append(createThemeButton());
  mainNav.append(navButtons);
}

window.addEventListener('storage', (event) => {
  if (event.key === THEME_KEY) applyTheme(event.newValue);
});


// ---------- Footer year ----------

const footerYear = document.querySelector('.footer__year');
if (footerYear) footerYear.textContent = new Date().getFullYear();
