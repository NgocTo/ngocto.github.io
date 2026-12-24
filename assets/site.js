/* Shared by every page. Load it before the other scripts */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function getScrollBehavior() {
  return reducedMotion.matches ? 'instant' : 'smooth';
}

// Hides an element, but keeps its text searchable with find in page where the browser supports it
function setSearchableHidden(element, isHidden) {
  const hiddenState = 'onbeforematch' in element ? 'until-found' : true;
  element.hidden = isHidden ? hiddenState : false;
}

// Marks one button of a group as selected
function setPressed(buttons, selected) {
  buttons.forEach((button) => button.setAttribute('aria-pressed', button === selected));
}

// Scrolls a row sideways until the item is in the middle
function centerInRow(row, item, behavior = 'auto') {
  const sideSpace = (row.clientWidth - item.offsetWidth) / 2;
  row.scrollTo({ left: item.offsetLeft - sideSpace, behavior });
}


// ---------- Footer year ----------

const footerYear = document.querySelector('.footer__year');
if (footerYear) footerYear.textContent = new Date().getFullYear();
