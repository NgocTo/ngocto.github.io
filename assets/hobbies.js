// Art page

const slideshow = document.querySelector('.slideshow');
const mainPicture = document.querySelector('.slide__image');
const mainPictureButton = document.querySelector('.slide');
const thumbnails = Array.from(document.querySelectorAll('.slide__thumbnail'));
const viewer = document.querySelector('.viewer');


// ---------- Slideshow ----------

function getSelectedThumbnail() {
  return document.querySelector('.slide__thumbnail[aria-pressed="true"]');
}

function selectThumbnail(thumbnail) {
  const image = thumbnail.querySelector('img');
  const title = image.dataset.title;
  const subtitle = image.dataset.subtitle;

  mainPicture.srcset = image.srcset;
  mainPicture.src = `images/art/${thumbnail.dataset.name}.jpg`;
  mainPicture.alt = subtitle ? `${title}, ${subtitle}` : title;
  mainPicture.style.objectPosition = image.style.objectPosition;

  document.querySelector('.slide__caption b').textContent = title;
  document.querySelector('.slide__caption span').textContent = subtitle;

  setPressed(thumbnails, thumbnail);
  updateAnimation();
}

// step: 1 = next, -1 = previous
function moveSlideshow(step) {
  const current = thumbnails.indexOf(getSelectedThumbnail());
  const next = (current + step + thumbnails.length) % thumbnails.length;
  selectThumbnail(thumbnails[next]);
}

thumbnails.forEach((thumbnail) => {
  thumbnail.addEventListener('click', () => selectThumbnail(thumbnail));
});


// ---------- Animation ----------

const ANIMATED_ARTWORK = 'couple_meant-to-be';
const animation = document.querySelector('.slide__video');
const animationToggle = document.querySelector('.slide__toggle');
let slideshowOnScreen = false;
let pausedByUser = false;

function canShowAnimation() {
  return getSelectedThumbnail().dataset.name === ANIMATED_ARTWORK && !reducedMotion.matches;
}

function updateAnimation() {
  if (!canShowAnimation()) {
    animation.classList.remove('active');
  }

  if (canShowAnimation() && slideshowOnScreen && !viewer.open && !pausedByUser) {
    animation.play().catch(handleBlockedAutoplay);
  } else {
    animation.pause();
  }
  updateAnimationToggle();
}

function updateAnimationToggle() {
  animationToggle.hidden = !canShowAnimation();
  animationToggle.classList.toggle('paused', pausedByUser);
  animationToggle.setAttribute('aria-label', pausedByUser ? 'Play animation' : 'Pause animation');
}

// Falls back to the still image, and lets the visitor start the animation
function handleBlockedAutoplay(error) {
  if (error.name !== 'NotAllowedError') return;
  pausedByUser = true;
  updateAnimationToggle();
}

animationToggle.addEventListener('click', () => {
  pausedByUser = !pausedByUser;
  updateAnimation();
});

animation.addEventListener('playing', () => {
  animation.classList.toggle('active', canShowAnimation());
});

const slideshowObserver = new IntersectionObserver((entries) => {
  slideshowOnScreen = entries[entries.length - 1].isIntersecting;
  updateAnimation();
}, { threshold: 0.2 });
slideshowObserver.observe(slideshow);

reducedMotion.addEventListener('change', updateAnimation);


// ---------- Categories ----------

const NAV_HEIGHT = 55;
const tileGroup = document.querySelector('.category__tiles');
const tiles = Array.from(document.querySelectorAll('.category__tile'));
const pillsWrapper = document.querySelector('.category__pills-container');
const pillBar = document.querySelector('.category__pills');
const pills = Array.from(document.querySelectorAll('.category__pill'));
const panels = document.querySelectorAll('.category__content');

function showCategory(category) {
  const isSelected = (button) => button.dataset.trigger === category;
  const pill = pills.find(isSelected);

  panels.forEach((panel) => setSearchableHidden(panel, panel.dataset.target !== category));
  setPressed(tiles, tiles.find(isSelected));
  setPressed(pills, pill);
  centerInRow(pillBar, pill, getScrollBehavior());
}

// Opens the category when the browser's find in page locates text in it
panels.forEach((panel) => {
  panel.addEventListener('beforematch', () => showCategory(panel.dataset.target));
});

// Sticky pills
function updateStickyPills() {
  const tilesAreUsed = tileGroup.offsetParent !== null;
  const isStuck = tilesAreUsed
    ? tileGroup.getBoundingClientRect().bottom < NAV_HEIGHT
    : pillsWrapper.getBoundingClientRect().top < NAV_HEIGHT - 4;
  pillsWrapper.classList.toggle('stuck', isStuck);
}

// Pill overflow fade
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
    // Scroll to category start
    document.querySelector('.category__content:not([hidden])').scrollIntoView({ behavior: getScrollBehavior() });
  });
});

window.addEventListener('scroll', updateStickyPills, { passive: true });
window.addEventListener('resize', updateStickyPills);
pillBar.addEventListener('scroll', updatePillFade, { passive: true });
updateStickyPills();
updatePillFade();


// ---------- Artwork viewer ----------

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

  // Alt format: "Title, details"
  const [title, ...details] = image.alt.split(', ');
  const titleElement = document.createElement('b');
  titleElement.textContent = title;
  viewerCaption.replaceChildren(titleElement, details.join(', '));
}

// Artworks in the active category, excluding avatars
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
  // Match by name to support avatars
  viewerIndex = viewerArtworks.findIndex((item) => item.dataset.name === artwork.dataset.name);
  showInViewer(viewerArtworks[viewerIndex].querySelector('img'));
  viewer.showModal();
  updateAnimation();
}

// step: 1 = next, -1 = previous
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

// Close on backdrop click
viewer.addEventListener('click', (event) => {
  if (event.target === viewer) {
    viewer.close();
  }
});

viewer.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') moveViewer(-1);
  if (event.key === 'ArrowRight') moveViewer(1);
});

// Swipe navigation
viewer.addEventListener('touchstart', (event) => {
  touchStartX = event.touches[0].clientX;
}, { passive: true });

viewer.addEventListener('touchend', (event) => {
  const distance = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(distance) > SWIPE_DISTANCE) {
    moveViewer(distance > 0 ? -1 : 1);
  }
});
