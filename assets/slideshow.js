customElements.get('slide-show') || customElements.define('slide-show',
  class Slideshow extends HTMLElement {
    constructor () {
      super();
      this.slides = this.querySelectorAll('.slide');
      this.thumbnails = this.querySelectorAll('.slide__thumbnail');

      this.thumbnails.forEach((thumbnail, i) => {
        thumbnail.addEventListener('click', () => this.showSlide(i));
      });
    }

    showSlide (index) {
      this.slides.forEach((slide, i) => slide.classList.toggle('active', i === index));
      this.thumbnails.forEach((thumbnail, i) => thumbnail.setAttribute('aria-pressed', i === index));
    }
  }
)
