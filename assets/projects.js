customElements.get('project-select') || customElements.define('project-select',
  class ProjectSelect extends HTMLElement {
    constructor () {
      super();
      this.currentTag = '';
      this.currentProject = null;
      this.isOpen = true;

      this.filter = this.querySelector('.filter');
      this.roster = this.querySelector('.roster');
      this.count = this.querySelector('.roster__count');
      this.types = this.querySelector('.filter__types');
      this.projects = [...this.querySelectorAll('.project')].map(element => this.readProject(element));

      // Small screens show the projects as a list, matching the phone styles in projects.css
      this.smallScreen = window.matchMedia('(width < 801px)');
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

      this.createRoster();
      this.createList();
      this.createFilter();
      this.watchStickyTabs();

      document.addEventListener('keydown', event => this.handleKeys(event));
      window.addEventListener('hashchange', () => this.openFromHash());
      window.addEventListener('resize', () => this.arrangeRoster());
      this.smallScreen.addEventListener('change', () => this.updateList());
      this.projects.forEach(project => this.watchSearch(project));

      this.setTag('');
      this.selectProject(this.projects[0]);
      this.openFromHash();
    }

    /* ---- setup ---- */
    readProject (element) {
      const { type, skills } = element.dataset;
      return {
        element,
        type,
        tags: [type, ...this.splitList(skills)],
        sections: element.querySelectorAll('.project__banner, .project__details'),
        title: element.querySelector('.project__title').textContent,
        thumbnail: this.getThumbnail(element)
      };
    }

    // The thumbnail is the 240px version of the banner image
    getThumbnail (element) {
      const image = element.querySelector('.project__image img').getAttribute('src');
      return image.replace(/-\d+\.webp$/, '-240.webp');
    }

    splitList (text) {
      return text.split(',').map(item => item.trim());
    }

    createRoster () {
      this.track = document.createElement('div');
      this.track.className = 'roster__track';
      this.track.innerHTML = '<svg class="roster__lines" aria-hidden="true"></svg>';
      this.lines = this.track.querySelector('.roster__lines');

      this.projects.forEach(project => {
        project.button = this.createRosterItem(project);
        this.track.append(project.button);
      });
      this.roster.append(this.track);
    }

    createRosterItem (project) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'roster__item';
      button.innerHTML = `
        <img src="${project.thumbnail}" alt="" loading="lazy">
        <span class="roster__name">${project.title}</span>
      `;
      button.addEventListener('click', () => {
        // Selecting a dimmed project clears the filter
        if (!this.isMatch(project)) this.setTag('');
        this.selectProject(project);
      });
      return button;
    }

    // On small screens, each project opens and closes under a row with its name
    createList () {
      this.projects.forEach(project => {
        const row = document.createElement('h2');
        row.className = 'project__row';
        row.innerHTML = '<button type="button" class="project__toggle"><svg class="project__star" aria-hidden="true"></svg></button>';

        project.toggle = row.querySelector('.project__toggle');
        project.star = row.querySelector('.project__star');
        project.toggle.append(project.title);
        project.toggle.addEventListener('click', () => this.toggleProject(project));
        project.element.prepend(row);
      });
    }

    createFilter () {
      const types = ['All', ...this.getUsedTags(this.dataset.types)];
      const skills = this.getUsedTags(this.dataset.skills);

      this.types.append(...types.map(tag => this.createTag(tag)));
      this.filter.querySelector('.filter__skills').append(
        this.createSkillSelect(skills),
        ...skills.map(tag => this.createTag(tag))
      );
    }

    // Replaces the skill tags on small screens
    createSkillSelect (skills) {
      const label = document.createElement('label');
      label.className = 'filter__select';
      label.innerHTML = 'Made with <select name="skill"></select>';

      this.skillSelect = label.querySelector('select');
      this.skillSelect.append(new Option('any skill', ''), ...skills.map(skill => new Option(skill)));
      this.skillSelect.addEventListener('change', () => this.filterBy(this.skillSelect.value));
      return label;
    }

    // Leaves out tags that no project uses
    getUsedTags (list) {
      return this.splitList(list).filter(tag => {
        return this.projects.some(project => project.tags.includes(tag));
      });
    }

    createTag (tag) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'filter__tag';
      button.textContent = tag;
      button.addEventListener('click', () => {
        const isCleared = tag === 'All' || tag === this.currentTag;
        this.filterBy(isCleared ? '' : tag);
        if (this.types.classList.contains('stuck')) this.scrollToTop();
      });
      return button;
    }

    // Opens the project when the browser's find in page locates text in it
    watchSearch (project) {
      project.sections.forEach(section => {
        section.addEventListener('beforematch', () => {
          if (!this.isMatch(project)) this.setTag('');
          this.isOpen = true;
          this.selectProject(project);
        });
      });
    }

    // Adds a background to the tabs while they stay below the navigation
    watchStickyTabs () {
      const navHeight = document.querySelector('header nav').offsetHeight;
      const observer = new IntersectionObserver(([entry]) => {
        const isStuck = entry.intersectionRatio < 1 && entry.boundingClientRect.top <= navHeight;
        this.types.classList.toggle('stuck', isStuck);
      }, { rootMargin: `-${navHeight + 1}px 0px 0px`, threshold: 1 });
      observer.observe(this.types);
    }

    /* ---- filter ---- */
    isMatch (project) {
      return this.currentTag === '' || project.tags.includes(this.currentTag);
    }

    getMatches () {
      return this.projects.filter(project => this.isMatch(project));
    }

    // Applies the tag, then replaces the selected project if it no longer matches
    filterBy (tag) {
      this.setTag(tag);

      if (this.isMatch(this.currentProject)) {
        this.scrollToCurrent();
      } else {
        this.isOpen = false;
        this.selectProject(this.getMatches()[0]);
      }
    }

    setTag (tag) {
      this.currentTag = tag;

      this.filter.querySelectorAll('.filter__tag').forEach(button => {
        button.setAttribute('aria-pressed', button.textContent === (tag || 'All'));
      });
      const isSkill = [...this.skillSelect.options].some(option => option.value === tag);
      this.skillSelect.value = isSkill ? tag : '';

      this.projects.forEach(project => {
        project.button.classList.toggle('match', tag !== '' && this.isMatch(project));
        project.button.classList.toggle('dim', !this.isMatch(project));
      });

      const total = `${this.projects.length} projects`;
      this.count.textContent = tag ? `${this.getMatches().length} of ${total}` : total;

      this.arrangeRoster();
      this.updateList();
    }

    /* ---- project row ---- */
    // When the row is wider than the screen, matching projects move to the front to stay in view
    arrangeRoster () {
      const isScrollable = this.track.offsetWidth > this.roster.clientWidth;
      const others = this.projects.filter(project => !this.isMatch(project));

      this.order = isScrollable ? [...this.getMatches(), ...others] : [...this.projects];
      this.reorderButtons();
      this.drawLines();
    }

    reorderButtons () {
      const buttons = this.track.querySelectorAll('.roster__item');
      const isInOrder = this.order.every((project, i) => project.button === buttons[i]);
      if (isInOrder) return;

      this.order.forEach(({ button }) => {
        // moveBefore keeps the keyboard focus, but Safari does not support it yet
        if (this.track.moveBefore) {
          this.track.moveBefore(button, null);
        } else {
          this.track.append(button);
        }
      });
    }

    drawLines () {
      const heights = [34, 16, 40, 22];
      const points = this.order.map((project, i) => ({
        project,
        x: project.button.offsetLeft + project.button.offsetWidth / 2,
        y: heights[i % heights.length]
      }));

      const lines = this.linkPoints(points).map(([start, end]) => {
        return `<line x1="${start.x}" y1="${start.y}" x2="${end.x}" y2="${end.y}"/>`;
      });
      const circles = points.map(({ project, x, y }) => {
        return `<circle cx="${x}" cy="${y}" r="5" class="${this.getStarState(project)}"/>`;
      });

      this.lines.innerHTML = [...lines, ...circles].join('');
    }

    getStarState (project) {
      if (project === this.currentProject) return 'selected';
      if (!this.isMatch(project)) return 'dim';
      return this.currentTag ? 'match' : '';
    }

    // Pairs each point with the next one in its group
    linkPoints (points) {
      return this.groupPoints(points).flatMap(group => {
        return group.slice(1).map((end, i) => [group[i], end]);
      });
    }

    // Links the matching projects, or projects of the same type when no tag is selected
    groupPoints (points) {
      if (this.currentTag) {
        return [points.filter(({ project }) => this.isMatch(project))];
      }
      const types = [...new Set(this.projects.map(project => project.type))];
      return types.map(type => points.filter(({ project }) => project.type === type));
    }

    /* ---- project list on small screens ---- */
    toggleProject (project) {
      const isClosing = this.isOpen && project === this.currentProject;
      this.isOpen = !isClosing;
      this.selectProject(project);

      if (isClosing) {
        this.scrollToTop();
      } else {
        project.element.scrollIntoView();
      }
    }

    updateList () {
      // Large screens always show the selected project
      const isListOpen = this.isOpen || !this.smallScreen.matches;

      // Closed projects stay searchable in browsers that support it
      const closedState = 'onbeforematch' in this ? 'until-found' : true;

      this.classList.toggle('open', isListOpen);
      this.projects.forEach(project => {
        const isOpen = isListOpen && project === this.currentProject;
        if (isOpen && project.sections[0].hidden) this.playEntrance(project);
        project.sections.forEach(section => {
          section.hidden = isOpen ? false : closedState;
        });
        project.element.classList.toggle('open', isOpen);
        project.element.classList.toggle('filtered', !this.isMatch(project));
        project.toggle.setAttribute('aria-expanded', isOpen);
      });
      this.drawStars();
    }

    // Slides the banner content in. CSS animations do not restart inside searchable hidden content
    playEntrance (project) {
      if (this.reducedMotion.matches) return;

      project.element.querySelectorAll('.project__info > *, .project__image img').forEach(item => {
        item.animate(
          [{ opacity: 0, transform: 'translateX(28px)' }, {}],
          { duration: 400, easing: 'ease-out' }
        );
      });
    }

    // Each row draws its own star and the line down to the next one
    drawStars () {
      const positions = [31, 45, 27, 41];
      const points = this.getMatches().map((project, i) => ({
        project,
        x: positions[i % positions.length]
      }));

      points.forEach(({ project, x }) => {
        project.star.innerHTML = `<circle cx="${x}" cy="50%" r="5"/>`;
      });
      this.linkPoints(points).forEach(([start, end]) => {
        const line = `<line x1="${start.x}" y1="50%" x2="${end.x}" y2="150%"/>`;
        start.project.star.insertAdjacentHTML('afterbegin', line);
      });
    }

    /* ---- selected project ---- */
    selectProject (selected) {
      this.currentProject = selected;

      // The selected tab uses the same colour as the project banner
      const color = selected.element.style.getPropertyValue('--project-color');
      this.style.setProperty('--current-color', color);

      this.projects.forEach(project => {
        project.button.setAttribute('aria-pressed', project === selected);
      });
      this.drawLines();
      this.updateList();
      this.scrollToCurrent();
    }

    scrollToCurrent () {
      const { button } = this.currentProject;
      const sideSpace = (this.roster.clientWidth - button.offsetWidth) / 2;
      this.roster.scrollLeft = button.offsetLeft - sideSpace;
    }

    scrollToTop () {
      window.scrollTo({ top: 0, behavior: this.reducedMotion.matches ? 'instant' : 'smooth' });
    }

    handleKeys (event) {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      const hasModifier = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
      const isInTabs = event.target.closest('[role="tablist"]');
      if (!step || hasModifier || isInTabs || this.smallScreen.matches) return;

      const matches = this.order.filter(project => this.isMatch(project));
      const index = matches.indexOf(this.currentProject) + step;
      const next = matches.at(index % matches.length);

      const isFocused = document.activeElement === this.currentProject.button;
      this.selectProject(next);
      if (isFocused) next.button.focus({ preventScroll: true });
    }

    // Opens the project in the URL hash. data-hash supports links to the previous category sections
    openFromHash () {
      const hash = window.location.hash.substring(1);
      if (!hash) return;

      const project = this.projects.find(({ element }) => {
        return element.id === hash || element.dataset.hash === hash;
      });
      if (!project) return;

      this.setTag('');
      this.isOpen = true;
      this.selectProject(project);

      if (this.smallScreen.matches) {
        project.element.scrollIntoView();
      } else {
        window.scrollTo(0, 0);
      }
    }
  }
)
