// Scripts for the art page (hobbies.html):
//   1. Slideshow       - the big picture and its row of thumbnails
//   2. Animation       - "Meant to Be" moves while it is the chosen picture
//   3. Categories      - picture tiles and pills that switch the gallery
//   4. Artwork viewer  - the full-screen dialog

const slideshow = document.querySelector('.slideshow');
const mainPicture = document.querySelector('.slide__image');
const mainPictureButton = document.querySelector('.slide');
const thumbnails = Array.from(document.querySelectorAll('.slide__thumbnail'));
const viewer = document.querySelector('.viewer');


// ---------- 1. Slideshow ----------

function getSelectedThumbnail() {
  return document.querySelector('.slide__thumbnail.active');
}

function selectThumbnail(thumbnail) {
  const image = thumbnail.querySelector('img');
  const title = image.dataset.title;
  const subtitle = image.dataset.subtitle;

  mainPicture.src = `images/art/${thumbnail.dataset.name}.jpg`;
  mainPicture.alt = subtitle ? `${title}, ${subtitle}` : title;
  // Each thumbnail is already centred on the faces, so reuse its position
  mainPicture.style.objectPosition = image.style.objectPosition;

  document.querySelector('.slide__caption b').textContent = title;
  document.querySelector('.slide__caption span').textContent = subtitle;

  thumbnails.forEach((item) => item.classList.toggle('active', item === thumbnail));
  updateAnimation();
}

// step: 1 for the next picture, -1 for the previous one
function moveSlideshow(step) {
  const current = thumbnails.indexOf(getSelectedThumbnail());
  const next = (current + step + thumbnails.length) % thumbnails.length;
  selectThumbnail(thumbnails[next]);
}

thumbnails.forEach((thumbnail) => {
  thumbnail.addEventListener('click', () => selectThumbnail(thumbnail));
});


// ---------- 2. Animation ----------
// The video sits on top of the still picture, which stays visible until the video plays.

const ANIMATED_ARTWORK = 'couple_meant-to-be';
const animation = document.querySelector('.slide__video');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let slideshowOnScreen = false;

function canShowAnimation() {
  return getSelectedThumbnail().dataset.name === ANIMATED_ARTWORK && !reducedMotion.matches;
}

function updateAnimation() {
  if (!canShowAnimation()) {
    animation.classList.remove('active');
  }

  if (canShowAnimation() && slideshowOnScreen && !viewer.open) {
    // Browsers may block autoplay; the still picture is shown instead
    animation.play().catch(() => {});
  } else {
    animation.pause();
  }
}

animation.addEventListener('playing', () => {
  animation.classList.toggle('active', canShowAnimation());
});

const slideshowObserver = new IntersectionObserver((entries) => {
  slideshowOnScreen = entries[entries.length - 1].isIntersecting;
  updateAnimation();
}, { threshold: 0.2 });
slideshowObserver.observe(slideshow);

reducedMotion.addEventListener('change', updateAnimation);


// ---------- 3. Categories ----------

const NAV_HEIGHT = 55;
const tileGroup = document.querySelector('.category__tiles');
const tiles = Array.from(document.querySelectorAll('.category__tile'));
const pillsWrapper = document.querySelector('.category__pills-container');
const pillBar = document.querySelector('.category__pills');
const pills = Array.from(document.querySelectorAll('.category__pill'));
const panels = document.querySelectorAll('.category__content');

function showCategory(category) {
  panels.forEach((panel) => {
    panel.hidden = panel.dataset.target !== category;
  });

  [...tiles, ...pills].forEach((button) => {
    const isActive = button.dataset.trigger === category;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', isActive);
  });

  centerPill(pills.find((pill) => pill.dataset.trigger === category));
}

function centerPill(pill) {
  const left = pill.offsetLeft - (pillBar.clientWidth - pill.offsetWidth) / 2;
  pillBar.scrollTo({ left, behavior: 'smooth' });
}

// Desktop: the pills appear once the tiles have scrolled under the navigation.
// Phone: the tiles are hidden, and the pills only get a shadow when they stick to the top.
function updateStickyPills() {
  const tilesAreUsed = tileGroup.offsetParent !== null;
  const isStuck = tilesAreUsed
    ? tileGroup.getBoundingClientRect().bottom < NAV_HEIGHT
    : pillsWrapper.getBoundingClientRect().top < NAV_HEIGHT - 4;
  pillsWrapper.classList.toggle('stuck', isStuck);
}

// Hide the fade on the right edge when there are no more pills to scroll to
function updatePillFade() {
  const reachedEnd = pillBar.scrollLeft + pillBar.clientWidth > pillBar.scrollWidth - 6;
  pillsWrapper.classList.toggle('end', reachedEnd);
}

tiles.forEach((tile) => {
  tile.addEventListener('click', () => showCategory(tile.dataset.trigger));
});

pills.forEach((pill) => {
  pill.addEventListener('click', () => {
    showCategory(pill.dataset.trigger);
    // The visitor may be far down the page, so go back to the start of the category
    document.querySelector('.category__content:not([hidden])').scrollIntoView({ behavior: 'smooth' });
  });
});

window.addEventListener('scroll', updateStickyPills, { passive: true });
window.addEventListener('resize', updateStickyPills);
pillBar.addEventListener('scroll', updatePillFade, { passive: true });
updateStickyPills();
updatePillFade();


// ---------- 4. Artwork viewer ----------

const SWIPE_DISTANCE = 50;
const viewerImage = viewer.querySelector('.viewer__image');
const viewerCaption = viewer.querySelector('.viewer__caption');
let viewerArtworks = [];
let viewerIndex = 0;
let openedFromSlideshow = false;
let touchStartX = 0;

function showInViewer(image) {
  viewerImage.src = image.src;
  viewerImage.alt = image.alt;

  // The alt text is written as "Title, details"
  const [title, ...details] = image.alt.split(', ');
  const titleElement = document.createElement('b');
  titleElement.textContent = title;
  viewerCaption.replaceChildren(titleElement, details.join(', '));
}

// Artworks of the open category, without the round Nichijou avatars (they repeat the grid)
function getVisibleArtworks() {
  const artworks = document.querySelectorAll('.category__content:not([hidden]) .artwork__item');
  return Array.from(artworks).filter((artwork) => !artwork.closest('.group__members'));
}

function openFromSlideshow() {
  openedFromSlideshow = true;
  showInViewer(mainPicture);
  viewer.showModal();
  updateAnimation();
}

function openFromGallery(artwork) {
  openedFromSlideshow = false;
  viewerArtworks = getVisibleArtworks();
  // Compare names, because an avatar opens the matching picture in the grid
  viewerIndex = viewerArtworks.findIndex((item) => item.dataset.name === artwork.dataset.name);
  showInViewer(viewerArtworks[viewerIndex].querySelector('img'));
  viewer.showModal();
  updateAnimation();
}

// step: 1 for the next artwork, -1 for the previous one
function moveViewer(step) {
  if (openedFromSlideshow) {
    moveSlideshow(step);
    showInViewer(mainPicture);
    return;
  }

  viewerIndex = (viewerIndex + step + viewerArtworks.length) % viewerArtworks.length;
  showInViewer(viewerArtworks[viewerIndex].querySelector('img'));
}

mainPictureButton.addEventListener('click', openFromSlideshow);
document.querySelectorAll('.category__content .artwork__item').forEach((artwork) => {
  artwork.addEventListener('click', () => openFromGallery(artwork));
});

viewer.querySelectorAll('.viewer__control[data-move]').forEach((control) => {
  control.addEventListener('click', () => moveViewer(parseInt(control.dataset.move)));
});
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('close', updateAnimation);

// A click on the dark area around the picture closes the viewer
viewer.addEventListener('click', (event) => {
  if (event.target === viewer) {
    viewer.close();
  }
});

viewer.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') moveViewer(-1);
  if (event.key === 'ArrowRight') moveViewer(1);
});

// Swipe left or right on touch screens
viewer.addEventListener('touchstart', (event) => {
  touchStartX = event.touches[0].clientX;
}, { passive: true });

viewer.addEventListener('touchend', (event) => {
  const distance = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(distance) > SWIPE_DISTANCE) {
    moveViewer(distance > 0 ? -1 : 1);
  }
});
