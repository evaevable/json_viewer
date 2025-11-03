import { JSONParser } from './jsonParser.js';
import { ThemeManager } from './themeManager.js';
import { UIManager } from './uiManager.js';

class JSONTool {
    constructor() {
        this.parser = new JSONParser();
        this.themeManager = new ThemeManager();
        this.uiManager = new UIManager();
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupDragAndDrop();
        this.themeManager.init();
    }

    bindEvents() {
        // 格式化按钮
        document.getElementById('formatBtn').addEventListener('click', () => {
            this.formatJSON();
        });

        // 解析嵌套JSON按钮
        document.getElementById('parseNestedBtn').addEventListener('click', () => {
            this.parseNestedJSON();
        });

        // 压缩按钮
        document.getElementById('minifyBtn').addEventListener('click', () => {
            this.minifyJSON();
        });

        // 清空按钮
        document.getElementById('clearBtn').addEventListener('click', () => {
            this.clearAll();
        });

        // 复制按钮
        document.getElementById('copyBtn').addEventListener('click', () => {
            this.copyOutput();
        });

        // 输入框变化时更新统计
        document.getElementById('inputJson').addEventListener('input', () => {
            this.updateStatistics();
        });

        // 主题切换
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.themeManager.toggle();
        });
    }

    formatJSON() {
        const input = document.getElementById('inputJson').value.trim();
        
        if (!input) {
            this.uiManager.showError('请输入JSON数据');
            return;
        }

        const result = this.parser.format(input);
        
        if (result.success) {
            document.getElementById('outputJson').value = result.data;
            this.uiManager.showSuccess('格式化成功');
            this.uiManager.hideError();
            
            if (result.fixes && result.fixes.length > 0) {
                this.uiManager.showFixSuggestions(result.fixes);
            } else {
                this.uiManager.hideFixSuggestions();
            }
            
            this.updateStatistics(result.parsed);
        } else {
            this.uiManager.showError(result.error);
            this.uiManager.hideFixSuggestions();
        }
    }

    parseNestedJSON() {
        const input = document.getElementById('inputJson').value.trim();
        
        if (!input) {
            this.uiManager.showError('请输入包含嵌套JSON的数据');
            return;
        }

        const result = this.parser.parseNested(input);
        
        if (result.success) {
            document.getElementById('outputJson').value = result.data;
            this.uiManager.showSuccess(`成功解析 ${result.count} 层嵌套JSON`);
            this.uiManager.hideError();
            this.uiManager.hideFixSuggestions();
            this.updateStatistics(result.parsed);
        } else {
            this.uiManager.showError(result.error);
        }
    }

    minifyJSON() {
        const input = document.getElementById('inputJson').value.trim();
        
        if (!input) {
            this.uiManager.showError('请输入JSON数据');
            return;
        }

        const result = this.parser.minify(input);
        
        if (result.success) {
            document.getElementById('outputJson').value = result.data;
            this.uiManager.showSuccess('压缩成功');
            this.uiManager.hideError();
            this.uiManager.hideFixSuggestions();
            this.updateStatistics(result.parsed);
        } else {
            this.uiManager.showError(result.error);
        }
    }

    clearAll() {
        document.getElementById('inputJson').value = '';
        document.getElementById('outputJson').value = '';
        this.uiManager.hideError();
        this.uiManager.hideFixSuggestions();
        this.updateStatistics(null);
        this.uiManager.showToast('已清空所有内容');
    }

    copyOutput() {
        const output = document.getElementById('outputJson').value;
        
        if (!output) {
            this.uiManager.showToast('没有可复制的内容');
            return;
        }

        navigator.clipboard.writeText(output).then(() => {
            this.uiManager.showToast('已复制到剪贴板');
        }).catch(() => {
            this.uiManager.showToast('复制失败，请手动复制');
        });
    }

    updateStatistics(jsonObj = null) {
        if (!jsonObj) {
            const input = document.getElementById('inputJson').value.trim();
            if (!input) {
                this.uiManager.updateStats(0, 0, 0, 0);
                return;
            }
            
            try {
                const fixed = this.parser.fixJSON(input);
                jsonObj = JSON.parse(fixed);
            } catch (e) {
                this.uiManager.updateStats(0, 0, 0, input.length);
                return;
            }
        }

        const stats = this.parser.getStatistics(jsonObj);
        this.uiManager.updateStats(
            stats.fieldCount,
            stats.maxDepth,
            stats.arrayCount,
            JSON.stringify(jsonObj).length
        );
    }

    setupDragAndDrop() {
        const inputArea = document.getElementById('inputJson');

        inputArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            inputArea.classList.add('drag-over');
        });

        inputArea.addEventListener('dragleave', () => {
            inputArea.classList.remove('drag-over');
        });

        inputArea.addEventListener('drop', (e) => {
            e.preventDefault();
            inputArea.classList.remove('drag-over');

            const files = e.dataTransfer.files;
            if (files.length > 0) {
                const file = files[0];
                if (file.type === 'application/json' || file.name.endsWith('.json')) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        inputArea.value = event.target.result;
                        this.updateStatistics();
                        this.uiManager.showToast('文件加载成功');
                    };
                    reader.readAsText(file);
                } else {
                    this.uiManager.showToast('请拖入JSON文件');
                }
            }
        });
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new JSONTool();
});
