customElements.get('star-timeline') || customElements.define('star-timeline',
  class StarTimeline extends HTMLElement {
    constructor () {
      super();
      this.items = [...this.querySelectorAll('.timeline__item')];

      this.createStars();

      const update = () => {
        // Chrome ignores new scroll ranges on running animations, so the stars are added again
        this.stars.remove();
        this.placeStars();
        this.setScrollRanges();
        this.append(this.stars);
      };
      new ResizeObserver(update).observe(this);
      window.addEventListener('resize', update);
    }

    createStars () {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'timeline__stars stars');
      svg.setAttribute('aria-hidden', 'true');

      const link = '<g><line class="timeline__path"/><line class="timeline__link" pathLength="1"/></g>';
      const links = this.items.slice(1).map(() => link);
      const circles = this.items.map(() => '<circle/>');
      svg.innerHTML = [...links, ...circles].join('');

      this.stars = svg;
      this.links = [...svg.querySelectorAll('g')];
      this.circles = [...svg.querySelectorAll('circle')];
      this.circles.at(-1).classList.add('selected');
    }

    placeStars () {
      const styles = getComputedStyle(this);
      const starSpace = parseFloat(styles.getPropertyValue('--star-space'));
      const isOneColumn = parseFloat(styles.paddingLeft) > 0;
      const center = isOneColumn ? starSpace * 0.36 : this.clientWidth / 2;
      const offsets = [-0.2, 0.2, -0.08, 0.24, -0.22, 0.1];

      this.points = this.items.map((item, i) => ({
        x: center + offsets[i % offsets.length] * starSpace,
        y: item.offsetTop - item.querySelector('.timeline__date').offsetHeight / 2
      }));

      this.circles.forEach((circle, i) => {
        const { x, y } = this.points[i];
        this.setAttributes(circle, { cx: x, cy: y });
      });
      this.links.forEach((link, i) => {
        const [start, end] = [this.points[i], this.points[i + 1]];
        link.querySelectorAll('line').forEach(line => {
          this.setAttributes(line, { x1: start.x, y1: start.y, x2: end.x, y2: end.y });
        });
      });
    }

    setAttributes (element, attributes) {
      Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
    }

    // Sets when each star is reached, as a percentage of the page scroll.
    // The line moves from mid-screen to the bottom of the screen, so the last star is always reached
    setScrollRanges () {
      const page = document.documentElement;
      const top = this.getBoundingClientRect().top + window.scrollY;
      const lineStart = page.clientHeight / 2 - top;
      const lineEnd = page.scrollHeight - top;
      const reachedAt = this.points.map(({ y }) => (y - lineStart) / (lineEnd - lineStart) * 100);

      this.links.forEach((link, i) => this.setRange(link, reachedAt[i], reachedAt[i + 1]));
      this.circles.forEach((circle, i) => {
        const isFirst = i === 0;
        this.setRange(circle, isFirst ? -100 : reachedAt[i], reachedAt[i + 1] ?? 200);
      });
    }

    setRange (element, start, end) {
      element.style.setProperty('--start', `${start}%`);
      element.style.setProperty('--end', `${end}%`);
    }
  }
)
