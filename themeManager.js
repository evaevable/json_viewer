export class ThemeManager {
  constructor() {
      this.currentTheme = 'light';
      this.themeKey = 'json-tool-theme';
  }

  init() {
      // 从本地存储加载主题
      const savedTheme = localStorage.getItem(this.themeKey);
      
      if (savedTheme) {
          this.currentTheme = savedTheme;
      } else {
          // 检测系统主题偏好
          if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
              this.currentTheme = 'dark';
          }
      }

      this.applyTheme();
      this.updateIcon();

      // 监听系统主题变化
      if (window.matchMedia) {
          window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
              if (!localStorage.getItem(this.themeKey)) {
                  this.currentTheme = e.matches ? 'dark' : 'light';
                  this.applyTheme();
                  this.updateIcon();
              }
          });
      }
  }

  toggle() {
      this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
      this.applyTheme();
      this.updateIcon();
      this.saveTheme();
      this.animateToggle();
  }

  applyTheme() {
      if (this.currentTheme === 'dark') {
          document.documentElement.classList.add('dark');
      } else {
          document.documentElement.classList.remove('dark');
      }
  }

  updateIcon() {
      const icon = document.querySelector('#themeToggle i');
      if (icon) {
          if (this.currentTheme === 'dark') {
              icon.classList.remove('fa-moon');
              icon.classList.add('fa-sun');
          } else {
              icon.classList.remove('fa-sun');
              icon.classList.add('fa-moon');
          }
      }
  }

  saveTheme() {
      localStorage.setItem(this.themeKey, this.currentTheme);
  }

  animateToggle() {
      const button = document.getElementById('themeToggle');
      button.classList.add('animate-pulse-slow');
      setTimeout(() => {
          button.classList.remove('animate-pulse-slow');
      }, 300);
  }

  getCurrentTheme() {
      return this.currentTheme;
  }

  isDark() {
      return this.currentTheme === 'dark';
  }
}
