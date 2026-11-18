/* ==========================================================================
   EMBER & OAK — all interactions, plain ES6+. No libraries, no build step.
   ========================================================================== */

(function () {
  'use strict';

  var $ = function (selector, scope) {
    return (scope || document).querySelector(selector);
  };
  var $$ = function (selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------------------------------------------------------- data ---- */

  var COFFEES = [
    {
      id: 'espresso',
      name: 'Espresso',
      desc: 'A concentrated shot with rich crema and bold flavour.',
      price: 120,
      category: 'Espresso Bar',
      img: 'assets/images/espresso.jpg'
    },
    {
      id: 'americano',
      name: 'Americano',
      desc: 'Espresso diluted with hot water for a balanced taste.',
      price: 140,
      category: 'Espresso Bar',
      img: 'assets/images/americano.jpg'
    },
    {
      id: 'cappuccino',
      name: 'Cappuccino',
      desc: 'Espresso, steamed milk, and a soft layer of foam.',
      price: 160,
      category: 'Hot Favourites',
      img: 'assets/images/cappuccino.jpg'
    },
    {
      id: 'cafe-latte',
      name: 'Café Latte',
      desc: 'Smooth espresso with silky steamed milk.',
      price: 170,
      category: 'Hot Favourites',
      img: 'assets/images/latte.jpg'
    },
    {
      id: 'flat-white',
      name: 'Flat White',
      desc: 'Double ristretto under silky microfoam.',
      price: 180,
      category: 'Hot Favourites',
      img: 'assets/images/flat-white.jpg'
    },
    {
      id: 'mocha',
      name: 'Mocha',
      desc: 'Espresso and chocolate blended with steamed milk.',
      price: 190,
      category: 'Hot Favourites',
      img: 'assets/images/mocha.jpg'
    },
    {
      id: 'caramel-macchiato',
      name: 'Caramel Macchiato',
      desc: 'Espresso layered with milk and caramel.',
      price: 210,
      category: 'Hot Favourites',
      img: 'assets/images/macchiato.jpg'
    },
    {
      id: 'brew-flight',
      name: 'Brew Flight',
      desc: 'Three single origins, tasted side by side.',
      price: 320,
      category: 'Hot Favourites',
      img: 'assets/images/brew-flight.jpg'
    },
    {
      id: 'cold-coffee',
      name: 'Cold Coffee',
      desc: 'Chilled coffee served smooth and refreshing.',
      price: 180,
      category: 'Iced Coffee',
      img: 'assets/images/cold-coffee.jpg'
    },
    {
      id: 'iced-americano',
      name: 'Iced Americano',
      desc: 'Espresso served over cold water and ice.',
      price: 150,
      category: 'Iced Coffee',
      img: 'assets/images/iced-americano.jpg'
    },
    {
      id: 'iced-latte',
      name: 'Iced Latte',
      desc: 'Double shot, cold milk, slow-melting ice.',
      price: 190,
      category: 'Iced Coffee',
      img: 'assets/images/iced-latte.jpg'
    },
    {
      id: 'iced-mocha',
      name: 'Iced Mocha',
      desc: 'Espresso and cocoa shaken over ice, cold milk poured through.',
      price: 200,
      category: 'Iced Coffee',
      img: 'assets/images/iced-mocha.jpg'
    }
  ];

  var BAKES = [
    {
      id: 'butter-croissant',
      name: 'Butter Croissant',
      desc: 'Laminated overnight, baked at dawn.',
      price: 130,
      category: 'Bakery',
      img: 'assets/images/croissant.jpg'
    },
    {
      id: 'chocolate-brownie',
      name: 'Chocolate Brownie',
      desc: 'Dark chocolate, fudged centre, sea salt.',
      price: 150,
      category: 'Bakery',
      img: 'assets/images/brownie.jpg'
    },
    {
      id: 'blueberry-muffin',
      name: 'Blueberry Muffin',
      desc: 'Wild blueberries, crumb top, still warm.',
      price: 120,
      category: 'Bakery',
      img: 'assets/images/blueberry-muffin.jpg'
    },
    {
      id: 'classic-cheesecake',
      name: 'Classic Cheesecake',
      desc: 'Baked vanilla cheesecake, berry compote.',
      price: 190,
      category: 'Bakery',
      img: 'assets/images/cheesecake.jpg'
    },
    {
      id: 'cinnamon-roll',
      name: 'Cinnamon Roll',
      desc: 'Cardamom sugar, soft crumb, warm glaze.',
      price: 140,
      category: 'Bakery',
      img: 'assets/images/cinnamon-roll.jpg'
    },
    {
      id: 'chocolate-cookie',
      name: 'Dark Chocolate Cookie',
      desc: 'Brown butter, dark chocolate, flaked salt.',
      price: 90,
      category: 'Bakery',
      img: 'assets/images/chocolate-cookie.jpg'
    },
    {
      id: 'buttermilk-waffle',
      name: 'Buttermilk Waffle',
      desc: 'Crisp edges, whipped butter, berry compote.',
      price: 170,
      category: 'Bakery',
      img: 'assets/images/waffle.jpg'
    },
    {
      id: 'country-sourdough',
      name: 'Country Sourdough',
      desc: '48-hour ferment, blistered crust, by the loaf.',
      price: 210,
      category: 'Bakery',
      img: 'assets/images/sourdough.jpg'
    }
  ];

  var rupees = function (value) {
    return '₹' + value;
  };

  /* ------------------------------------------------------- menu rendering ---- */

  var coffeeGrid = $('#coffeeGrid');
  var bakeryGrid = $('#bakeryGrid');
  var coffeeGroup = $('#coffeeGroup');
  var bakerySection = $('#bakery');
  var emptyState = $('#emptyState');
  var emptyTerm = $('#emptyTerm');
  var resultCount = $('#resultCount');
  var searchForm = $('#menuSearch');
  var searchInput = $('#searchInput');
  var filters = $$('.filter');

  var state = { filter: 'all', term: '' };

  function cardMarkup(item, compact) {
    return (
      '<article class="card">' +
      '<span class="card__glow" aria-hidden="true"></span>' +
      '<div class="card__inner">' +
      '<div class="card__media">' +
      '<img class="card__img" src="' + item.img + '" alt="' + item.name + ' — ' + item.desc + '"' +
      ' width="900" height="1125" loading="lazy" decoding="async">' +
      (compact ? '' : '<span class="card__chip">' + item.category + '</span>') +
      '</div>' +
      '<div class="card__body">' +
      '<div class="card__row">' +
      '<h3 class="card__name">' + item.name + '</h3>' +
      '<span class="card__price">' + rupees(item.price) + '</span>' +
      '</div>' +
      '<p class="card__desc">' + item.desc + '</p>' +
      '</div>' +
      '</div>' +
      '</article>'
    );
  }

  function matches(item, term) {
    if (!term) return true;
    return (
      item.name.toLowerCase().indexOf(term) > -1 ||
      item.desc.toLowerCase().indexOf(term) > -1 ||
      item.category.toLowerCase().indexOf(term) > -1
    );
  }

  function render() {
    var term = state.term;
    var filter = state.filter;

    var coffees = COFFEES.filter(function (item) {
      return matches(item, term) && (filter === 'all' || filter === item.category);
    });
    var bakes = BAKES.filter(function (item) {
      return matches(item, term) && (filter === 'all' || filter === item.category);
    });

    coffeeGrid.innerHTML = coffees.map(function (item) {
      return cardMarkup(item, false);
    }).join('');

    bakeryGrid.innerHTML = bakes.map(function (item) {
      return cardMarkup(item, true);
    }).join('');

    var total = coffees.length + bakes.length;
    var nothing = total === 0;

    coffeeGroup.hidden = coffees.length === 0;
    bakerySection.hidden = bakes.length === 0;
    emptyState.hidden = !nothing;
    emptyTerm.textContent = state.term;

    if (term) {
      resultCount.textContent = total + (total === 1 ? ' match' : ' matches');
    } else if (filter === 'Bakery') {
      resultCount.textContent = bakes.length + ' bakes';
    } else if (filter === 'all') {
      resultCount.textContent = COFFEES.length + ' coffees · ' + BAKES.length + ' bakes';
    } else {
      resultCount.textContent = coffees.length + ' in ' + filter.toLowerCase();
    }
  }

  /* --------------------------------------------------------------- filters ---- */

  filters.forEach(function (button) {
    button.addEventListener('click', function () {
      state.filter = button.getAttribute('data-filter');
      filters.forEach(function (other) {
        var active = other === button;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      render();
    });
  });

  /* ---------------------------------------------------------------- search ---- */

  function openSearch() {
    searchForm.classList.add('is-open');
    searchInput.tabIndex = 0;
    var toggle = $('#searchToggle');
    if (toggle) toggle.setAttribute('aria-expanded', 'true');
    if (!reduceMotion.matches) {
      window.setTimeout(function () {
        searchInput.focus({ preventScroll: true });
      }, 240);
    } else {
      searchInput.focus({ preventScroll: true });
    }
  }

  function closeSearch(clear) {
    searchForm.classList.remove('is-open');
    searchInput.tabIndex = -1;
    searchForm.classList.remove('has-query');
    var toggle = $('#searchToggle');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
    if (clear) {
      searchInput.value = '';
      state.term = '';
      render();
    }
  }

  function applyTerm(value) {
    state.term = value.trim().toLowerCase();
    searchForm.classList.toggle('has-query', value.length > 0);
    render();
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      applyTerm(searchInput.value);
    });

    searchInput.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        closeSearch(true);
      }
    });
  }

  $$('[data-search-open]').forEach(function (button) {
    button.addEventListener('click', openSearch);
  });

  $$('[data-search-close]').forEach(function (button) {
    button.addEventListener('click', function () {
      closeSearch(true);
    });
  });

  $$('[data-search-clear]').forEach(function (button) {
    button.addEventListener('click', function () {
      searchInput.value = '';
      applyTerm('');
      openSearch();
      searchInput.focus({ preventScroll: true });
    });
  });

  document.addEventListener('pointerdown', function (event) {
    if (!searchForm || !searchForm.classList.contains('is-open')) return;
    if (searchForm.contains(event.target)) return;
    closeSearch(false);
  });

  /* header search button: jump to the menu, then open the toolbar */
  var searchToggle = $('#searchToggle');
  if (searchToggle) {
    searchToggle.addEventListener('click', function () {
      var menu = $('#menu');
      if (menu) {
        menu.scrollIntoView({
          behavior: reduceMotion.matches ? 'auto' : 'smooth',
          block: 'start'
        });
      }
      window.setTimeout(openSearch, reduceMotion.matches ? 0 : 420);
    });
  }

  /* ------------------------------------------------------------ char split ---- */

  $$('[data-split]').forEach(function (element) {
    var text = element.textContent.replace(/\s+/g, ' ').trim();
    var index = 0;
    element.setAttribute('aria-label', text);
    element.textContent = '';

    text.split(' ').forEach(function (word, wordIndex, words) {
      var wordEl = document.createElement('span');
      wordEl.className = 'word';

      Array.prototype.forEach.call(word, function (character) {
        var charEl = document.createElement('span');
        charEl.className = 'char';
        charEl.style.setProperty('--i', String(index));
        charEl.textContent = character;
        charEl.setAttribute('aria-hidden', 'true');
        wordEl.appendChild(charEl);
        index += 1;
      });

      element.appendChild(wordEl);
      if (wordIndex < words.length - 1) {
        element.appendChild(document.createTextNode(' '));
        index += 1;
      }
    });
  });

  /* --------------------------------------------------------------- reveals ---- */

  var revealItems = $$('.reveal');

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: '-60px 0px -8% 0px', threshold: 0.05 }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  }

  /* --------------------------------------------------------- active section ---- */

  var navLinks = $$('.nav__link');
  var sections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute('href'));
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        var visible = entries
          .filter(function (entry) {
            return entry.isIntersecting;
          })
          .sort(function (a, b) {
            return b.intersectionRatio - a.intersectionRatio;
          })[0];

        if (!visible) return;

        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + visible.target.id);
        });
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.2, 0.5] }
    );

    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ------------------------------------------------------------ mobile nav ---- */

  var menuToggle = $('#menuToggle');
  var mobileMenu = $('#mobileMenu');

  function setMobileMenu(open) {
    if (!menuToggle || !mobileMenu) return;

    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';

    if (open) {
      mobileMenu.hidden = false;
      window.requestAnimationFrame(function () {
        mobileMenu.classList.add('is-open');
      });
    } else {
      mobileMenu.classList.remove('is-open');
      window.setTimeout(
        function () {
          if (!mobileMenu.classList.contains('is-open')) mobileMenu.hidden = true;
        },
        reduceMotion.matches ? 0 : 380
      );
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', function () {
      setMobileMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
  }

  $$('.mobile-menu__link').forEach(function (link) {
    link.addEventListener('click', function () {
      setMobileMenu(false);
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (menuToggle && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMobileMenu(false);
      menuToggle.focus();
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth >= 768 && menuToggle && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMobileMenu(false);
    }
  });

  /* ------------------------------------------------------- header + to top ---- */

  var header = $('#header');
  var toTop = $('#toTop');
  var lastY = window.pageYOffset;
  var ticking = false;

  function onScrollFrame() {
    var y = window.pageYOffset;

    if (header) header.classList.toggle('is-solid', y > 24);
    if (toTop) toTop.classList.toggle('is-visible', y > 620);

    applyParallax(y);
    lastY = y;
    ticking = false;
  }

  window.addEventListener(
    'scroll',
    function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(onScrollFrame);
    },
    { passive: true }
  );

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    });
  }

  /* ------------------------------------------------------------- parallax ---- */

  var parallaxItems = $$('[data-parallax]');

  function applyParallax(scrollY) {
    if (!parallaxItems.length) return;
    if (reduceMotion.matches || window.innerWidth < 1024) {
      parallaxItems.forEach(function (item) {
        item.style.transform = '';
      });
      return;
    }

    var viewport = window.innerHeight;

    parallaxItems.forEach(function (item) {
      var rect = item.getBoundingClientRect();
      var center = rect.top + rect.height / 2;
      var distance = center - viewport / 2;
      var factor = parseFloat(item.getAttribute('data-parallax')) || 0.05;
      var offset = Math.max(-70, Math.min(70, distance * -factor));

      item.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
    });
  }

  /* --------------------------------------------------------------- videos ---- */

  var videos = $$('.media__video');

  function primeVideos() {
    videos.forEach(function (video) {
      video.muted = true;
      video.setAttribute('muted', '');

      if (reduceMotion.matches) {
        video.pause();
        video.removeAttribute('autoplay');
        return;
      }

      var playAttempt = video.play();
      if (playAttempt && typeof playAttempt.catch === 'function') {
        playAttempt.catch(function () {
          /* Poster stays visible; nothing to recover from. */
        });
      }
    });
  }

  primeVideos();

  if ('IntersectionObserver' in window && videos.length) {
    var videoObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var video = entry.target;
          if (reduceMotion.matches) return;

          if (entry.isIntersecting) {
            var attempt = video.play();
            if (attempt && typeof attempt.catch === 'function') attempt.catch(function () {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.15 }
    );

    videos.forEach(function (video) {
      videoObserver.observe(video);
    });
  }

  if (typeof reduceMotion.addEventListener === 'function') {
    reduceMotion.addEventListener('change', primeVideos);
  }

  /* ----------------------------------------------------------------- year ---- */

  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ------------------------------------------------------------ first paint ---- */

  render();
  onScrollFrame();
})();
