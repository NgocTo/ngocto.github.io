/* Settings for the moving star background, drawn by lib/particles.min.js */
particlesJS('particles-js',
  
  {
    "particles": {
      "number": {
        "value": 150,
        "density": {
          "enable": true,
          "value_area": 800
        }
      },
      "color": {
        "value": "#ffffff"
      },
      "shape": {
        "type": "circle",
        "stroke": {
          "width": 0,
          "color": "#000000"
        },
        "polygon": {
          "nb_sides": 5
        },
        "image": {
          "src": "img/github.svg",
          "width": 100,
          "height": 100
        }
      },
      "opacity": {
        "value": 0.8,
        "random": false,
        "anim": {
          "enable": false,
          "speed": 1,
          "opacity_min": 0.1,
          "sync": false
        }
      },
      "size": {
        "value": 5,
        "random": true,
        "anim": {
          "enable": false,
          "speed": 40,
          "size_min": 0.1,
          "sync": false
        }
      },
      "line_linked": {
        "enable": true,
        "distance": 150,
        "color": "#E4A5AF",
        "opacity": 0.4,
        "width": 1
      },
      "move": {
        "enable": !reducedMotion.matches,
        "speed": 6,
        "direction": "none",
        "random": false,
        "straight": false,
        "out_mode": "out",
        "attract": {
          "enable": false,
          "rotateX": 600,
          "rotateY": 1200
        }
      }
    },
    "interactivity": {
      "detect_on": "canvas",
      "events": {
        "onhover": {
          "enable": true,
          "mode": "bubble"
        },
        "onclick": {
          "enable": true,
          "mode": "push"
        },
        "resize": true
      },
      "modes": {
        "grab": {
          "distance": 400,
          "line_linked": {
            "opacity": 1
          }
        },
        "bubble": {
          "distance": 200,
          "size": 10,
          "duration": 2,
          "opacity": 8,
          "speed": 3
        },
        "repulse": {
          "distance": 200
        },
        "push": {
          "particles_nb": 4
        },
        "remove": {
          "particles_nb": 2
        }
      }
    },
    "retina_detect": true,
    "config_demo": {
      "hide_card": false,
      "background_color": "#b61924",
      "background_image": "",
      "background_position": "50% 50%",
      "background_repeat": "no-repeat",
      "background_size": "cover"
    }
  }

);


// ---------- Pause button ----------

const PAUSED_KEY = 'background-paused';

function setBackgroundPaused(button, isPaused) {
  const { particles, fn } = pJSDom[0].pJS;
  particles.move.enable = !isPaused;
  cancelAnimationFrame(fn.drawAnimFrame);
  fn.vendors.draw();

  button.querySelector('span').textContent = isPaused ? 'Play background' : 'Pause background';
  button.querySelector('path').setAttribute('d', isPaused ? 'M7 4v16l13-8z' : 'M6 4h4v16H6zM14 4h4v16h-4z');
}

function createPauseButton() {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'nav-button';
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg><span></span>';

  let isPaused = localStorage.getItem(PAUSED_KEY) === 'true';
  setBackgroundPaused(button, isPaused);
  button.addEventListener('click', () => {
    isPaused = !isPaused;
    localStorage.setItem(PAUSED_KEY, isPaused);
    setBackgroundPaused(button, isPaused);
  });
  return button;
}

// The background is already still with reduced motion
if (!reducedMotion.matches) {
  const button = createPauseButton();
  const buttonText = button.querySelector('span');
  const navButtons = document.querySelector('.nav-buttons');
  const footer = document.querySelector('.footer__container');
  const phone = window.matchMedia('(width < 600px)');

  const placeButton = () => {
    const isInFooter = footer && phone.matches;
    buttonText.classList.toggle('visually-hidden', !isInFooter);
    if (isInFooter) {
      footer.append(button);
    } else {
      (navButtons ?? document.body).prepend(button);
    }
  };
  placeButton();
  phone.addEventListener('change', placeButton);
}
