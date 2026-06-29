const SCROLL_THRESHOLD = 50;
const ELEMENT_VISIBLE_OFFSET = 150;
const INITIAL_VISIBLE_OFFSET = 300;
const CARDS_PER_VIEW_DESKTOP = 3;
const CARDS_PER_VIEW_MOBILE = 1;
const BREAKPOINT_MOBILE = 768;
const SWIPE_THRESHOLD = 50;
const INITIALIZATION_DELAY = 50;
const MEDIUM_USERNAME = 'gschin11';
const MEDIUM_FALLBACK_IMAGE = 'https://cdn-images-1.medium.com/max/1024/1*sHhtYhaCe2Uc3IU0IgKwIQ.png';
const POSTS_LIMIT = 3;

const selectElement = (selector) => document.querySelector(selector);
const selectElements = (selector) => document.querySelectorAll(selector);

const ScrollManager = (() => {
  const scrollProgress = selectElement('.scroll-progress');
  const header = selectElement('header');

  const updateScrollProgress = () => {
    if (!scrollProgress) return;

    const { innerHeight: windowHeight } = window;
    const { scrollHeight: documentHeight } = document.documentElement;
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollableHeight = documentHeight - windowHeight;
    const progress = (scrollTop / scrollableHeight) * 100;

    scrollProgress.style.width = `${progress}%`;
  };

  const checkHeaderScroll = () => {
    if (!header) return;

    header.classList.toggle('scrolled', window.scrollY > SCROLL_THRESHOLD);
  };

  const revealElements = () => {
    const elementsToReveal = selectElements('.scroll-reveal:not(.revealed)');
    if (elementsToReveal.length === 0) return;

    const { innerHeight } = window;
    elementsToReveal.forEach((element) => {
      const { top } = element.getBoundingClientRect();
      if (top < innerHeight - ELEMENT_VISIBLE_OFFSET) {
        element.classList.add('revealed');
      }
    });
  };

  const initializeScrollReveal = () => {
    const selectors = '.card, .timeline-card, .skill-pill, .award-item, .certificate-card';
    const elementsToReveal = selectElements(selectors);
    const { innerHeight: windowHeight } = window;

    elementsToReveal.forEach((element) => {
      const { top, bottom } = element.getBoundingClientRect();
      const isVisible = top < windowHeight - INITIAL_VISIBLE_OFFSET && bottom > -INITIAL_VISIBLE_OFFSET;

      element.classList.add('scroll-reveal');
      if (isVisible) {
        element.classList.add('revealed');
      }
    });
  };

  const initialize = () => {
    initializeScrollReveal();
    updateScrollProgress();
    checkHeaderScroll();
    revealElements();
  };

  const setupEvents = () => {
    const handleScroll = () => {
      updateScrollProgress();
      checkHeaderScroll();
      revealElements();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('load', revealElements);

    const logo = selectElement('.logo');
    logo?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const start = () => {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        setTimeout(initialize, INITIALIZATION_DELAY);
      });
    } else {
      setTimeout(initialize, INITIALIZATION_DELAY);
    }
    setupEvents();
  };

  return { start };
})();

const CarouselManager = (() => {
  const carousel = selectElement('#certificateCarousel');
  if (!carousel) return { start: () => {} };
  
  const carouselContainer = carousel.closest('.carousel-container');
  const prevBtn = carouselContainer?.querySelector('.carousel-nav.prev:not(.awards-prev)');
  const nextBtn = carouselContainer?.querySelector('.carousel-nav.next:not(.awards-next)');
  const dotsContainer = carouselContainer?.querySelector('#carouselDots');

  const cards = carousel.querySelectorAll('.certificate-card');
  const totalCards = cards.length;
  let cardsPerView = window.innerWidth > BREAKPOINT_MOBILE ? CARDS_PER_VIEW_DESKTOP : CARDS_PER_VIEW_MOBILE;
  let currentIndex = 0;

  const getCardsPerView = () => (window.innerWidth > BREAKPOINT_MOBILE ? CARDS_PER_VIEW_DESKTOP : CARDS_PER_VIEW_MOBILE);

  const updateCarousel = () => {
    if (cards.length === 0) return;

    const cardWidth = cards[0].offsetWidth + 30;
    const translateX = -currentIndex * cardWidth;
    carousel.style.transform = `translateX(${translateX}px)`;

    updateButtons();
    updateDots();
  };

  const updateButtons = () => {
    if (prevBtn) {
      prevBtn.disabled = currentIndex === 0;
    }
    if (nextBtn) {
      const maxIndex = totalCards - cardsPerView;
      nextBtn.disabled = currentIndex >= maxIndex;
    }
  };

  const createDots = () => {
    if (!dotsContainer) return;

    dotsContainer.innerHTML = '';
    const totalDots = Math.ceil(totalCards / cardsPerView);

    Array.from({ length: totalDots }, (_, i) => {
      const dot = document.createElement('div');
      dot.className = 'carousel-dot';
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => {
        currentIndex = i * cardsPerView;
        updateCarousel();
      });
      dotsContainer.appendChild(dot);
    });
  };

  const updateDots = () => {
    if (!dotsContainer) return;

    const dots = dotsContainer.querySelectorAll('.carousel-dot');
    const activeDotIndex = Math.floor(currentIndex / cardsPerView);

    dots.forEach((dot, index) => {
      dot.classList.toggle('active', index === activeDotIndex);
    });
  };

  const goToPrevious = () => {
    if (currentIndex > 0) {
      currentIndex--;
      updateCarousel();
    }
  };

  const goToNext = () => {
    const maxIndex = totalCards - cardsPerView;
    if (currentIndex < maxIndex) {
      currentIndex++;
      updateCarousel();
    }
  };

  const handleResize = () => {
    const newCardsPerView = getCardsPerView();
    if (newCardsPerView !== cardsPerView) {
      cardsPerView = newCardsPerView;
      currentIndex = 0;
      updateCarousel();
      createDots();
    }
  };

  const setupTouch = () => {
    let touchStartX = 0;

    carousel.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    carousel.addEventListener('touchend', (e) => {
      const touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;

      if (Math.abs(diff) > SWIPE_THRESHOLD) {
        if (diff > 0 && currentIndex < totalCards - cardsPerView) {
          currentIndex++;
        } else if (diff < 0 && currentIndex > 0) {
          currentIndex--;
        }
        updateCarousel();
      }
    }, { passive: true });
  };

  const start = () => {
    prevBtn?.addEventListener('click', goToPrevious);
    nextBtn?.addEventListener('click', goToNext);
    window.addEventListener('resize', handleResize, { passive: true });

    createDots();
    updateCarousel();
    setupTouch();
  };

  return { start };
})();

const MediumPostsLoader = (() => {
  const container = selectElement('#medium-posts');

  if (!container) return { start: () => {} };

  const extractThumbnail = (content) => {
    const imgMatch = content.match(/<img[^>]+src="([^">]+)"/);
    return imgMatch ? imgMatch[1] : MEDIUM_FALLBACK_IMAGE;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const createPostCard = (item) => {
    const thumbnail = extractThumbnail(item.content);
    const date = formatDate(item.pubDate);

    return `
      <div class="card" onclick="window.open('${item.link}', '_blank')" style="cursor: pointer;">
        <div style="height: 180px; overflow: hidden; margin: -25px -25px 20px -25px; border-bottom: 1px solid rgba(255,255,255,0.1);">
          <img src="${thumbnail}" style="width: 100%; height: 100%; object-fit: cover; opacity: 0.8; transition: 0.3s;" 
               onmouseover="this.style.opacity=1" onmouseout="this.style.opacity=0.8" alt="${item.title}">
        </div>
        <span style="color: var(--neon-cyan); font-size: 0.8rem; font-family: var(--font-mono);">${date}</span>
        <h3 style="margin: 10px 0; font-size: 1.2rem;">${item.title}</h3>
        <a href="${item.link}" target="_blank" style="color: var(--neon-purple); text-decoration: none; font-weight: bold; font-size: 0.9rem;">Ler artigo ></a>
      </div>
    `;
  };

  const renderPosts = (posts) => {
    container.innerHTML = posts.map(createPostCard).join('');
  };

  const showError = () => {
    container.innerHTML = '<p style="text-align:center;">Unable to load posts.</p>';
  };

  const start = async () => {
    try {
      const rssUrl = `https://api.rss2json.com/v1/api.json?rss_url=https://medium.com/feed/@${MEDIUM_USERNAME}`;
      const response = await fetch(rssUrl);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.status === 'ok' && data.items) {
        const posts = data.items.slice(0, POSTS_LIMIT);
        renderPosts(posts);
      } else {
        showError();
      }
    } catch (error) {
      console.error('Error loading Medium posts:', error);
      showError();
    }
  };

  return { start };
})();

const AwardsCarouselManager = (() => {
  const carousel = selectElement('#awardsCarousel');
  if (!carousel) return { start: () => {} };
  
  const carouselContainer = carousel.closest('.carousel-container');
  const prevBtn = carouselContainer?.querySelector('.awards-prev');
  const nextBtn = carouselContainer?.querySelector('.awards-next');
  const dotsContainer = carouselContainer?.querySelector('#awardsDots');

  const cards = carousel.querySelectorAll('.certificate-card');
  const totalCards = cards.length;
  let cardsPerView = window.innerWidth > BREAKPOINT_MOBILE ? CARDS_PER_VIEW_DESKTOP : CARDS_PER_VIEW_MOBILE;
  let currentIndex = 0;

  const getCardsPerView = () => (window.innerWidth > BREAKPOINT_MOBILE ? CARDS_PER_VIEW_DESKTOP : CARDS_PER_VIEW_MOBILE);

  const updateCarousel = () => {
    if (cards.length === 0) return;

    const cardWidth = cards[0].offsetWidth + 30;
    const translateX = -currentIndex * cardWidth;
    carousel.style.transform = `translateX(${translateX}px)`;

    updateButtons();
    updateDots();
  };

  const updateButtons = () => {
    if (prevBtn) {
      prevBtn.disabled = currentIndex === 0;
    }
    if (nextBtn) {
      const maxIndex = totalCards - cardsPerView;
      nextBtn.disabled = currentIndex >= maxIndex;
    }
  };

  const createDots = () => {
    if (!dotsContainer) return;

    dotsContainer.innerHTML = '';
    const totalDots = Math.ceil(totalCards / cardsPerView);

    Array.from({ length: totalDots }, (_, i) => {
      const dot = document.createElement('div');
      dot.className = 'carousel-dot';
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => {
        currentIndex = i * cardsPerView;
        updateCarousel();
      });
      dotsContainer.appendChild(dot);
    });
  };

  const updateDots = () => {
    if (!dotsContainer) return;

    const dots = dotsContainer.querySelectorAll('.carousel-dot');
    const activeDotIndex = Math.floor(currentIndex / cardsPerView);

    dots.forEach((dot, index) => {
      dot.classList.toggle('active', index === activeDotIndex);
    });
  };

  const goToPrevious = () => {
    if (currentIndex > 0) {
      currentIndex--;
      updateCarousel();
    }
  };

  const goToNext = () => {
    const maxIndex = totalCards - cardsPerView;
    if (currentIndex < maxIndex) {
      currentIndex++;
      updateCarousel();
    }
  };

  const handleResize = () => {
    const newCardsPerView = getCardsPerView();
    if (newCardsPerView !== cardsPerView) {
      cardsPerView = newCardsPerView;
      currentIndex = 0;
      updateCarousel();
      createDots();
    }
  };

  const setupTouch = () => {
    let touchStartX = 0;

    carousel.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    carousel.addEventListener('touchend', (e) => {
      const touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;

      if (Math.abs(diff) > SWIPE_THRESHOLD) {
        if (diff > 0 && currentIndex < totalCards - cardsPerView) {
          currentIndex++;
        } else if (diff < 0 && currentIndex > 0) {
          currentIndex--;
        }
        updateCarousel();
      }
    }, { passive: true });
  };

  const start = () => {
    prevBtn?.addEventListener('click', goToPrevious);
    nextBtn?.addEventListener('click', goToNext);
    window.addEventListener('resize', handleResize, { passive: true });

    createDots();
    updateCarousel();
    setupTouch();
  };

  return { start };
})();

const TranslationManager = (() => {
  const STORAGE_KEY = 'preferred-language';
  const DEFAULT_LANG = 'pt-BR';

  const translations = {
    'pt-BR': {
      'nav.linkedin': 'LinkedIn',
      'hero.description': 'Ajudo empresas a construir <strong data-i18n="hero.descriptionStrong1">sistemas distribuídos de alta escala</strong>, com foco em <strong data-i18n="hero.descriptionStrong2">confiabilidade</strong>, <strong data-i18n="hero.descriptionStrong3">performance</strong> e <strong data-i18n="hero.descriptionStrong4">segurança</strong>.',
      'hero.descriptionStrong1': 'sistemas distribuídos de alta escala',
      'hero.descriptionStrong2': 'confiabilidade',
      'hero.descriptionStrong3': 'performance',
      'hero.descriptionStrong4': 'segurança',
      'hero.cta': 'Entre em Contato',
      'about.title': 'Engenharia & Impacto',
      'about.card1.title': 'Arquitetura Distribuída',
      'about.card1.description': 'Projeto, evolução e operação de arquiteturas distribuídas baseadas em microsserviços, garantindo alta disponibilidade, observabilidade e tolerância a falhas.',
      'about.card2.title': 'Referência Técnica',
      'about.card2.description': 'Atuação como referência técnica no time, apoiando decisões de arquitetura, code reviews, definição de boas práticas e mentoria contínua.',
      'about.card3.title': 'Delivery & Qualidade',
      'about.card3.description': 'Pipelines CI/CD robustos, testes em múltiplas camadas e monitoramento ativo — sempre conectados a métricas de negócio.',
      'experience.title': 'Trajetória',
      'experience.itau.role': 'Software Engineer',
      'experience.itau.company': 'Itaú Unibanco',
      'experience.itau.date': 'Mai 2026 - Atual',
      'experience.itau.desc1': 'Atuação no time de Distribuição de Renda Fixa, desenvolvendo soluções para o mercado de capitais.',
      'experience.itau.desc2': 'Qualidade: Frentes de testes mutantes e regressivos garantindo robustez e cobertura de código em sistemas financeiros críticos.',
      'experience.itau.desc3': 'IA: Adição e treinamento de skills de Inteligência Artificial integradas ao fluxo de desenvolvimento e operação do time.',
      'experience.itau.desc4': 'Produto: Refinamento contínuo de funcionalidades em colaboração com negócio, garantindo entregas alinhadas ao valor esperado.',
      'experience.xp.role': 'Software Engineer Fullstack',
      'experience.xp.company': 'XP Inc.',
      'experience.xp.date': 'Out 2024 - Mai 2026',
      'experience.xp.desc1': 'Atuação em sistemas críticos de cobrança com alto volume transacional (50k - 100k msgs/dia).',
      'experience.xp.desc2': 'Engenharia Crítica: Migração de Central de Cobrança, focando em escalabilidade e permissionamento.',
      'experience.xp.desc3': 'Qualidade: Implementação de pirâmide de testes completa (Unitários, Integrados, Funcionais e E2E).',
      'experience.xp.desc4': 'Liderança Técnica: Apoio técnico e onboarding de novos desenvolvedores, garantindo alinhamento arquitetural.',
      'experience.fagron.role': 'Software Engineer Fullstack',
      'experience.fagron.company': 'Fagron Tech',
      'experience.fagron.date': 'Fev 2022 - Out 2024',
      'experience.fagron.desc1': 'Atuação no core da aplicação para farmácias de manipulação.',
      'experience.fagron.desc2': 'Core Business: Garantia da exatidão em cálculos sensíveis e manutenção de regras de negócio críticas.',
      'experience.fagron.desc3': 'Projetos de Destaque: Implementação do "Rótulo Gráfico" e integração de Hardware (balanças e impressoras).',
      'experience.fagron.desc4': 'Mentoria: Treinamento e suporte para acelerar a curva de aprendizado do time.',
      'experience.iv2.role': 'Intern Software Engineer',
      'experience.iv2.company': 'Faculdade Iv2',
      'experience.iv2.date': 'Jun 2021 - Jan 2022',
      'experience.iv2.desc1': 'Desenvolvimento de sistemas utilizando Angular, .NET e Firebase.',
      'experience.iv2.desc2': 'Criação de documentação técnica e apoio na formação de novos devs.',
      'skills.title': 'Tech Stack',
      'awards.title': 'Reconhecimentos',
      'awards.carousel.prev': 'Anterior',
      'awards.carousel.next': 'Próximo',
      'awards.globalSolution2024': 'Campeão Global Solution',
      'awards.next2024': 'Campeão NEXT',
      'awards.next2nd2025': '2º Lugar - NEXT',
      'awards.next2nd2023': '2º Lugar - NEXT',
      'awards.globalSolution2nd2022': '2º Lugar - Global Solution',
      'awards.obmep2021': '15º Programa de Iniciação Científica',
      'awards.obmep2019': 'Menção Honrosa OBMEP 2019',
      'awards.obmep2015': 'Menção Honrosa OBMEP 2015',
      'certificates.title': 'Certificados & Especializações',
      'certificates.carousel.prev': 'Anterior',
      'certificates.carousel.next': 'Próximo',
      'certificates.posXPEducation': 'Arquitetura de Software e Soluções com IA',
      'certificates.posXPEducationOrg': 'Pós Graduação - XP Educação (2026)',
      'certificates.fiapDegree': 'Sistemas de Informação',
      'certificates.securityChampion': 'Security Champion',
      'certificates.vssummit': 'Participação no VSSUMMIT 2023',
      'certificates.cisco': 'IT Essentials',
      'certificates.obmep': '15º Projeto de Iniciação Científica da OBMEP',
      'certificates.udemy': 'Rxjs + Angular Material',
      'certificates.fiapNet': 'Desenvolvimento .NET',
      'certificates.g4': 'Liderança de Alta performance',
      'certificates.iv2': 'Bootcamp Angular + Firebase + Google Cloud',
      'certificates.cod3r': 'Angular Essencial',
      'certificates.alura': 'Redes: dos conceitos iniciais à criação de uma intranet',
      'certificates.fiapLogic': 'Lógica de programação',
      'articles.title': 'Artigos Recentes',
      'articles.loading': 'Carregando artigos...',
      'articles.viewAll': 'Ver todos no Medium',
      'footer.copyright': '© 2026 Gabriel Schincariol. Todos os direitos reservados.'
    },
    'en': {
      'nav.linkedin': 'LinkedIn',
      'hero.description': 'I help companies build <strong data-i18n="hero.descriptionStrong1">large-scale distributed systems</strong>, focusing on <strong data-i18n="hero.descriptionStrong2">reliability</strong>, <strong data-i18n="hero.descriptionStrong3">performance</strong>, and <strong data-i18n="hero.descriptionStrong4">security</strong>.',
      'hero.descriptionStrong1': 'large-scale distributed systems',
      'hero.descriptionStrong2': 'reliability',
      'hero.descriptionStrong3': 'performance',
      'hero.descriptionStrong4': 'security',
      'hero.cta': 'Get in Touch',
      'about.title': 'Engineering & Impact',
      'about.card1.title': 'Distributed Architecture',
      'about.card1.description': 'Design, evolution, and operation of distributed architectures based on microservices, ensuring high availability, observability, and fault tolerance.',
      'about.card2.title': 'Technical Reference',
      'about.card2.description': 'Acting as a technical reference in the team, supporting architecture decisions, code reviews, defining best practices, and continuous mentoring.',
      'about.card3.title': 'Delivery & Quality',
      'about.card3.description': 'Robust CI/CD pipelines, multi-layer testing, and active monitoring — always connected to business metrics.',
      'experience.title': 'Experience',
      'experience.itau.role': 'Software Engineer',
      'experience.itau.company': 'Itaú Unibanco',
      'experience.itau.date': 'May 2026 - Present',
      'experience.itau.desc1': 'Working in the Fixed Income Distribution team, developing solutions for the capital markets.',
      'experience.itau.desc2': 'Quality: Mutation and regression testing fronts ensuring robustness and code coverage in critical financial systems.',
      'experience.itau.desc3': 'AI: Addition and training of Artificial Intelligence skills integrated into the team\'s development and operation flow.',
      'experience.itau.desc4': 'Product: Continuous feature refinement in collaboration with business, ensuring deliveries aligned with expected value.',
      'experience.xp.role': 'Software Engineer Fullstack',
      'experience.xp.company': 'XP Inc.',
      'experience.xp.date': 'Oct 2024 - May 2026',
      'experience.xp.desc1': 'Working on critical billing systems with high transactional volume (50k - 100k msgs/day).',
      'experience.xp.desc2': 'Critical Engineering: Migration of Billing Center, focusing on scalability and permissions.',
      'experience.xp.desc3': 'Quality: Implementation of complete test pyramid (Unit, Integration, Functional, and E2E).',
      'experience.xp.desc4': 'Technical Leadership: Technical support and onboarding of new developers, ensuring architectural alignment.',
      'experience.fagron.role': 'Software Engineer Fullstack',
      'experience.fagron.company': 'Fagron Tech',
      'experience.fagron.date': 'Feb 2022 - Oct 2024',
      'experience.fagron.desc1': 'Working on the core application for compounding pharmacies.',
      'experience.fagron.desc2': 'Core Business: Ensuring accuracy in sensitive calculations and maintaining critical business rules.',
      'experience.fagron.desc3': 'Highlight Projects: Implementation of "Graphic Label" and Hardware integration (scales and printers).',
      'experience.fagron.desc4': 'Mentoring: Training and support to accelerate the team\'s learning curve.',
      'experience.iv2.role': 'Intern Software Engineer',
      'experience.iv2.company': 'Faculdade Iv2',
      'experience.iv2.date': 'Jun 2021 - Jan 2022',
      'experience.iv2.desc1': 'Development of systems using Angular, .NET, and Firebase.',
      'experience.iv2.desc2': 'Creation of technical documentation and support in training new developers.',
      'skills.title': 'Tech Stack',
      'awards.title': 'Awards',
      'awards.carousel.prev': 'Previous',
      'awards.carousel.next': 'Next',
      'awards.globalSolution2024': 'Global Solution Champion',
      'awards.next2024': 'NEXT Champion',
      'awards.next2nd2025': '2nd Place - NEXT',
      'awards.next2nd2023': '2nd Place - NEXT',
      'awards.globalSolution2nd2022': '2nd Place - Global Solution',
      'awards.obmep2021': '15th Scientific Initiation Program',
      'awards.obmep2019': 'OBMEP Honorable Mention 2019',
      'awards.obmep2015': 'OBMEP Honorable Mention 2015',
      'certificates.title': 'Certificates & Specializations',
      'certificates.carousel.prev': 'Previous',
      'certificates.carousel.next': 'Next',
      'certificates.posXPEducation': 'Architecture of Software and Solutions with IA',
      'certificates.posXPEducationOrg': 'Postgraduate - XP Educação (2026)',
      'certificates.fiapDegree': 'Information Systems',
      'certificates.securityChampion': 'Security Champion',
      'certificates.vssummit': 'VSSUMMIT 2023 Participation',
      'certificates.cisco': 'IT Essentials',
      'certificates.obmep': '15th OBMEP Scientific Initiation Project',
      'certificates.udemy': 'Rxjs + Angular Material',
      'certificates.fiapNet': '.NET Development',
      'certificates.g4': 'High Performance Leadership',
      'certificates.iv2': 'Angular + Firebase + Google Cloud Bootcamp',
      'certificates.cod3r': 'Angular Essential',
      'certificates.alura': 'Networks: from initial concepts to intranet creation',
      'certificates.fiapLogic': 'Programming Logic',
      'articles.title': 'Recent Articles',
      'articles.loading': 'Loading articles...',
      'articles.viewAll': 'View all on Medium',
      'footer.copyright': '© 2026 Gabriel Schincariol. All rights reserved.'
    }
  };

  let currentLang = DEFAULT_LANG;

  const getStoredLanguage = () => {
    try {
      return localStorage.getItem(STORAGE_KEY) || DEFAULT_LANG;
    } catch {
      return DEFAULT_LANG;
    }
  };

  const setStoredLanguage = (lang) => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      console.warn('Could not save language preference:', e);
    }
  };

  const updateElement = (element, key) => {
    const translation = translations[currentLang][key];
    if (!translation) return;

    if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
      element.value = translation;
    } else if (element.hasAttribute('data-i18n-html')) {
      element.innerHTML = translation;
    } else {
      element.textContent = translation;
    }
  };

  const translatePage = () => {
    const elements = selectElements('[data-i18n]');
    elements.forEach((element) => {
      const key = element.getAttribute('data-i18n');
      if (key && translations[currentLang][key]) {
        const translation = translations[currentLang][key];
        if (translation.includes('<strong')) {
          element.innerHTML = translation;
          const nestedElements = element.querySelectorAll('[data-i18n]');
          nestedElements.forEach((nested) => {
            const nestedKey = nested.getAttribute('data-i18n');
            if (nestedKey && translations[currentLang][nestedKey]) {
              nested.textContent = translations[currentLang][nestedKey];
            }
          });
        } else {
          element.textContent = translation;
        }
      }
    });

    const ariaLabelElements = selectElements('[data-i18n-aria-label]');
    ariaLabelElements.forEach((element) => {
      const key = element.getAttribute('data-i18n-aria-label');
      if (key && translations[currentLang][key]) {
        element.setAttribute('aria-label', translations[currentLang][key]);
      }
    });

    document.documentElement.lang = currentLang;
  };

  const changeLanguage = (lang) => {
    if (!translations[lang]) return;
    currentLang = lang;
    setStoredLanguage(lang);
    translatePage();
  };

  const init = () => {
    currentLang = getStoredLanguage();
    const selector = selectElement('#languageSelector');
    if (selector) {
      selector.value = currentLang;
      selector.addEventListener('change', (e) => {
        changeLanguage(e.target.value);
      });
    }
    translatePage();
  };

  return { init, changeLanguage, getCurrentLang: () => currentLang };
})();

ScrollManager.start();
CarouselManager.start();
AwardsCarouselManager.start();
MediumPostsLoader.start();
TranslationManager.init();
