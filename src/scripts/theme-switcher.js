document.addEventListener('DOMContentLoaded', () => {
  console.log('🌙 Theme switcher script loaded');
  const themeToggle = document.getElementById('theme-toggle');
  
  if (!themeToggle) {
    console.error('❌ Theme toggle button not found!');
    return;
  }
  console.log('✅ Theme toggle button found:', themeToggle);
  
  // Function to toggle theme
  const toggleTheme = (isDark) => {
    console.log('🔄 Toggling theme to:', isDark ? 'dark' : 'light');
    
    const darkIcon = document.querySelector('#theme-toggle .dark-icon');
    const lightIcon = document.querySelector('#theme-toggle .light-icon');
    console.log('🌙 Dark icon element:', darkIcon);
    console.log('☀️ Light icon element:', lightIcon);
    
    if (isDark) {
      document.documentElement.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark');
      console.log('➕ Added dark-theme class');
    } else {
      document.documentElement.classList.remove('dark-theme');
      localStorage.setItem('theme', 'light');
      console.log('➖ Removed dark-theme class');
    }
    
    console.log('📋 Current document classes:', document.documentElement.classList.toString());
    
    // Check computed styles after a brief delay
    setTimeout(() => {
      if (darkIcon && lightIcon) {
        const darkDisplay = window.getComputedStyle(darkIcon).display;
        const lightDisplay = window.getComputedStyle(lightIcon).display;
        console.log('🌙 Dark icon display:', darkDisplay);
        console.log('☀️ Light icon display:', lightDisplay);
      }
    }, 50);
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
    console.log('Theme toggle clicked. Current mode is dark:', isDarkMode);
    toggleTheme(!isDarkMode);
  });
  
  // Listen for system preference changes
  prefersDarkScheme.addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) {
      toggleTheme(e.matches);
    }
  });
});