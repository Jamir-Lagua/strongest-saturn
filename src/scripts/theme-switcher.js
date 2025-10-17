document.addEventListener('DOMContentLoaded', () => {
  const themeToggle = document.getElementById('theme-toggle');
  const darkIcon = document.querySelector('.dark-icon');
  const lightIcon = document.querySelector('.light-icon');
  
  if (!themeToggle) return;
  
  // Function to toggle theme
  const toggleTheme = (isDark) => {
    if (isDark) {
      document.documentElement.classList.add('dark-theme');
      if (darkIcon && lightIcon) {
        darkIcon.classList.add('d-none');
        lightIcon.classList.remove('d-none');
      }
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark-theme');
      if (darkIcon && lightIcon) {
        lightIcon.classList.add('d-none');
        darkIcon.classList.remove('d-none');
      }
      localStorage.setItem('theme', 'light');
    }
  };
  
  // Check for saved theme or system preference
  const savedTheme = localStorage.getItem('theme');
  const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
  
  if (savedTheme === 'dark' || (!savedTheme && prefersDarkScheme.matches)) {
    toggleTheme(true);
  } else {
    toggleTheme(false);
  }
  
  // Toggle theme on button click
  themeToggle.addEventListener('click', () => {
    const isDarkMode = document.documentElement.classList.contains('dark-theme');
    toggleTheme(!isDarkMode);
  });
  
  // Listen for system preference changes
  prefersDarkScheme.addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) {
      toggleTheme(e.matches);
    }
  });
});