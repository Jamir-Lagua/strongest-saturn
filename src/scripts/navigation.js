// Navigation script to handle active states for section links
document.addEventListener('DOMContentLoaded', () => {
  const navLinks = document.querySelectorAll('[data-section]');
  const sections = ['home', 'ndvi-map', 'prediction', 'national-data'];
  
  // Function to set active nav link
  const setActiveNavLink = (activeSection) => {
    navLinks.forEach(link => {
      const section = link.getAttribute('data-section');
      if (section === activeSection) {
        link.classList.add('active');
        if (section === 'home') {
          link.classList.add('fw-semibold');
        }
      } else {
        link.classList.remove('active', 'fw-semibold');
      }
    });
  };

  // Handle navigation link clicks
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const section = link.getAttribute('data-section');
      
      // Only prevent default for section links (not home page)
      if (section !== 'home') {
        e.preventDefault();
        
        // Set active state
        setActiveNavLink(section);
        
        // Store active section in localStorage
        localStorage.setItem('activeSection', section);
        
        // Scroll to the section
        const targetId = link.getAttribute('href').replace('/#', '');
        const targetElement = document.getElementById(targetId);
        
        if (targetElement) {
          targetElement.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      } else {
        // For home link, set active and clear stored section
        setActiveNavLink('home');
        localStorage.removeItem('activeSection');
      }
    });
  });

  // Check for stored active section on page load
  const storedSection = localStorage.getItem('activeSection');
  if (storedSection && sections.includes(storedSection)) {
    setActiveNavLink(storedSection);
  }

  // Optional: Use Intersection Observer to update active state based on scroll
  if (window.location.pathname === '/') {
    const observerOptions = {
      root: null,
      rootMargin: '-50% 0px -50% 0px',
      threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const sectionId = entry.target.id;
          let activeSection = 'home';
          
          switch (sectionId) {
            case 'integrated-map-section':
              activeSection = 'ndvi-map';
              break;
            case 'simulation-section':
              activeSection = 'prediction';
              break;
            case 'supply-section':
              activeSection = 'national-data';
              break;
            default:
              activeSection = 'home';
          }
          
          setActiveNavLink(activeSection);
          localStorage.setItem('activeSection', activeSection);
        }
      });
    }, observerOptions);

    // Observe sections
    const sectionsToObserve = [
      'integrated-map-section',
      'simulation-section', 
      'supply-section'
    ];

    sectionsToObserve.forEach(sectionId => {
      const element = document.getElementById(sectionId);
      if (element) {
        observer.observe(element);
      }
    });
  }
});