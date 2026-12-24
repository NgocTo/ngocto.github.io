customElements.get('n-tab') || customElements.define('n-tab',
  class Tab extends HTMLElement {
    constructor () {
      super();
      this.tabLinks = [...this.querySelectorAll('.tab__link')];
      this.tabContents = [...this.querySelectorAll('.tab__content')];

      this.tabLinks.forEach((link, i) => {
        link.addEventListener('click', () => this.showTab(i));
        link.addEventListener('keydown', event => this.handleKeys(event, i));
      });

      // Opens the matching tab when the browser's find in page locates text in it
      this.tabContents.forEach((content, i) => {
        content.addEventListener('beforematch', () => this.showTab(i));
      });

      this.showTab(0);
    }

    showTab (index) {
      this.tabLinks.forEach((link, i) => {
        link.setAttribute('aria-selected', i === index);
      });
      this.tabContents.forEach((content, i) => {
        content.hidden = i === index ? false : 'until-found';
      });

      const selected = this.tabLinks[index];
      const list = selected.parentElement;
      const sideSpace = (list.clientWidth - selected.offsetWidth) / 2;
      list.scrollLeft = selected.offsetLeft - sideSpace;
    }

    handleKeys (event, index) {
      const last = this.tabLinks.length - 1;
      const next = {
        ArrowLeft: index === 0 ? last : index - 1,
        ArrowRight: index === last ? 0 : index + 1,
        Home: 0,
        End: last
      }[event.key];
      if (next === undefined || event.altKey || event.ctrlKey || event.metaKey) return;

      event.preventDefault();
      this.showTab(next);
      this.tabLinks[next].focus({ preventScroll: true });
    }
  }
)
