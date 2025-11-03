export class UIManager {
  constructor() {
      this.toastTimeout = null;
  }

  // 显示Toast提示
  showToast(message, duration = 3000) {
      const toast = document.getElementById('toast');
      const toastMessage = document.getElementById('toastMessage');
      
      toastMessage.textContent = message;
      toast.classList.remove('hidden');
      toast.classList.add('show');

      if (this.toastTimeout) {
          clearTimeout(this.toastTimeout);
      }

      this.toastTimeout = setTimeout(() => {
          toast.classList.remove('show');
          toast.classList.add('hidden');
      }, duration);
  }

  // 显示成功状态
  showSuccess(message) {
      const badge = document.getElementById('statusBadge');
      badge.textContent = '✓ ' + message;
      badge.className = 'status-badge status-success';
      badge.classList.add('animate-fade-in');
      
      setTimeout(() => {
          badge.classList.remove('animate-fade-in');
      }, 300);
  }

  // 显示错误信息
  showError(message) {
      const errorContainer = document.getElementById('errorContainer');
      const errorMessage = document.getElementById('errorMessage');
      const badge = document.getElementById('statusBadge');
      
      errorMessage.textContent = message;
      errorContainer.classList.remove('hidden');
      errorContainer.classList.add('animate-fade-in', 'error-shake');
      
      badge.textContent = '✗ 解析失败';
      badge.className = 'status-badge status-error';

      setTimeout(() => {
          errorContainer.classList.remove('animate-fade-in', 'error-shake');
      }, 500);
  }

  // 隐藏错误信息
  hideError() {
      const errorContainer = document.getElementById('errorContainer');
      errorContainer.classList.add('hidden');
  }

  // 显示修复建议
  showFixSuggestions(fixes) {
      const container = document.getElementById('fixSuggestions');
      const list = document.getElementById('fixList');
      
      list.innerHTML = '';
      fixes.forEach(fix => {
          const li = document.createElement('li');
          li.innerHTML = `<i class="fas fa-check-circle mr-2"></i>${fix}`;
          list.appendChild(li);
      });
      
      container.classList.remove('hidden');
      container.classList.add('animate-fade-in');
      
      setTimeout(() => {
          container.classList.remove('animate-fade-in');
      }, 300);
  }

  // 隐藏修复建议
  hideFixSuggestions() {
      const container = document.getElementById('fixSuggestions');
      container.classList.add('hidden');
  }

  // 更新统计信息
  updateStats(fieldCount, depth, arrayCount, charCount) {
      this.animateNumber('fieldCount', fieldCount);
      this.animateNumber('depthCount', depth);
      this.animateNumber('arrayCount', arrayCount);
      this.animateNumber('charCount', charCount);
  }

  // 数字动画效果
  animateNumber(elementId, targetValue) {
      const element = document.getElementById(elementId);
      const currentValue = parseInt(element.textContent) || 0;
      const duration = 500;
      const steps = 20;
      const stepValue = (targetValue - currentValue) / steps;
      const stepDuration = duration / steps;

      let currentStep = 0;

      const animate = () => {
          currentStep++;
          const newValue = Math.round(currentValue + stepValue * currentStep);
          element.textContent = newValue;

          if (currentStep < steps) {
              setTimeout(animate, stepDuration);
          } else {
              element.textContent = targetValue;
          }
      };

      if (stepValue !== 0) {
          animate();
      } else {
          element.textContent = targetValue;
      }
  }

  // 高亮显示元素
  highlight(elementId) {
      const element = document.getElementById(elementId);
      element.classList.add('success-animation');
      
      setTimeout(() => {
          element.classList.remove('success-animation');
      }, 500);
  }

  // 显示加载状态
  showLoading(buttonId) {
      const button = document.getElementById(buttonId);
      const originalContent = button.innerHTML;
      button.innerHTML = '<i class="fas fa-spinner loading mr-2"></i>处理中...';
      button.disabled = true;
      
      return () => {
          button.innerHTML = originalContent;
          button.disabled = false;
      };
  }

  // 添加工具提示
  addTooltip(element, text) {
      const tooltip = document.createElement('div');
      tooltip.className = 'tooltip';
      tooltip.textContent = text;
      tooltip.style.display = 'none';
      document.body.appendChild(tooltip);

      element.addEventListener('mouseenter', (e) => {
          const rect = element.getBoundingClientRect();
          tooltip.style.left = rect.left + rect.width / 2 - tooltip.offsetWidth / 2 + 'px';
          tooltip.style.top = rect.top - tooltip.offsetHeight - 5 + 'px';
          tooltip.style.display = 'block';
      });

      element.addEventListener('mouseleave', () => {
          tooltip.style.display = 'none';
      });
  }

  // 创建徽章
  createBadge(text, type = 'blue') {
      const badge = document.createElement('span');
      badge.className = `badge badge-${type}`;
      badge.textContent = text;
      return badge;
  }

  // 平滑滚动到元素
  scrollToElement(elementId) {
      const element = document.getElementById(elementId);
      if (element) {
          element.scrollIntoView({
              behavior: 'smooth',
              block: 'center'
          });
      }
  }

  // 闪烁效果
  blink(elementId, times = 3) {
      const element = document.getElementById(elementId);
      let count = 0;

      const blinkInterval = setInterval(() => {
          element.style.opacity = element.style.opacity === '0.5' ? '1' : '0.5';
          count++;

          if (count >= times * 2) {
              clearInterval(blinkInterval);
              element.style.opacity = '1';
          }
      }, 200);
  }

  // 显示确认对话框
  confirm(message, onConfirm, onCancel) {
      const result = window.confirm(message);
      if (result && onConfirm) {
          onConfirm();
      } else if (!result && onCancel) {
          onCancel();
      }
      return result;
  }

  // 禁用按钮
  disableButton(buttonId) {
      const button = document.getElementById(buttonId);
      button.disabled = true;
      button.classList.add('opacity-50', 'cursor-not-allowed');
  }

  // 启用按钮
  enableButton(buttonId) {
      const button = document.getElementById(buttonId);
      button.disabled = false;
      button.classList.remove('opacity-50', 'cursor-not-allowed');
  }

  // 切换按钮状态
  toggleButton(buttonId) {
      const button = document.getElementById(buttonId);
      if (button.disabled) {
          this.enableButton(buttonId);
      } else {
          this.disableButton(buttonId);
      }
  }

  // 显示进度条
  showProgress(percentage) {
      // 可以扩展添加进度条UI
      console.log(`Progress: ${percentage}%`);
  }

  // 清除所有提示
  clearAllNotifications() {
      this.hideError();
      this.hideFixSuggestions();
      const badge = document.getElementById('statusBadge');
      badge.textContent = '';
      badge.className = 'status-badge';
  }
}
