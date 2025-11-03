export class JSONParser {
  constructor() {
      this.fixes = [];
  }

  // 格式化JSON
  format(input) {
      this.fixes = [];
      
      try {
          const fixed = this.fixJSON(input);
          const parsed = JSON.parse(fixed);
          const formatted = JSON.stringify(parsed, null, 2);
          
          return {
              success: true,
              data: formatted,
              parsed: parsed,
              fixes: this.fixes
          };
      } catch (error) {
          return {
              success: false,
              error: `解析失败: ${error.message}`
          };
      }
  }

  // 修复常见的JSON错误
  fixJSON(input) {
      let fixed = input;
      
      // 移除注释（单行和多行）
      if (fixed.includes('//') || fixed.includes('/*')) {
          fixed = fixed.replace(/\/\*[\s\S]*?\*\//g, '');
          fixed = fixed.replace(/\/\/.*/g, '');
          this.fixes.push('移除了注释');
      }

      // 移除尾随逗号
      const trailingCommaPattern = /,(\s*[}\]])/g;
      if (trailingCommaPattern.test(fixed)) {
          fixed = fixed.replace(trailingCommaPattern, '$1');
          this.fixes.push('移除了尾随逗号');
      }

      // 修复单引号为双引号
      if (fixed.includes("'")) {
          // 保护字符串内的单引号
          fixed = fixed.replace(/'([^']*)'/g, (match, content) => {
              return `"${content.replace(/"/g, '\"')}"`;
          });
          this.fixes.push('将单引号转换为双引号');
      }

      // 修复未加引号的键
      const unquotedKeyPattern = /([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)\s*:/g;
      if (unquotedKeyPattern.test(fixed)) {
          fixed = fixed.replace(unquotedKeyPattern, '$1"$2":');
          this.fixes.push('为未加引号的键添加了引号');
      }

      // 移除多余的逗号（连续逗号）
      if (fixed.includes(',,')) {
          fixed = fixed.replace(/,+/g, ',');
          this.fixes.push('移除了多余的逗号');
      }

      // 修复缺失的逗号（简单情况）
      fixed = fixed.replace(/"\s*\s*"/g, '","');
      fixed = fixed.replace(/}\s*\s*{/g, '},{');
      fixed = fixed.replace(/]\s*\s*\[/g, '],[');

      // 移除BOM标记
      if (fixed.charCodeAt(0) === 0xFEFF) {
          fixed = fixed.slice(1);
          this.fixes.push('移除了BOM标记');
      }

      // 修复undefined为null
      if (fixed.includes('undefined')) {
          fixed = fixed.replace(/:\s*undefined/g, ': null');
          this.fixes.push('将undefined转换为null');
      }

      // 修复NaN为null
      if (fixed.includes('NaN')) {
          fixed = fixed.replace(/:\s*NaN/g, ': null');
          this.fixes.push('将NaN转换为null');
      }

      return fixed.trim();
  }

  // 解析嵌套在字符串中的JSON
  parseNested(input) {
      this.fixes = [];
      let nestingLevel = 0;
      
      try {
          let current = input;
          let parsed = null;

          // 首先尝试直接解析
          try {
              const fixed = this.fixJSON(current);
              parsed = JSON.parse(fixed);
              current = JSON.stringify(parsed, null, 2);
          } catch (e) {
              // 如果直接解析失败，可能是纯字符串
          }

          // 递归解析嵌套的JSON字符串
          let hasNested = true;
          while (hasNested && nestingLevel < 10) {
              hasNested = false;
              
              if (typeof parsed === 'object' && parsed !== null) {
                  parsed = this.deepParseNested(parsed);
                  hasNested = this.lastParseHadNested;
                  if (hasNested) {
                      nestingLevel++;
                  }
              } else if (typeof current === 'string') {
                  // 尝试解析字符串本身
                  try {
                      const unescaped = current.replace(/\"/g, '"').replace(/\\/g, '\\');
                      const fixed = this.fixJSON(unescaped);
                      const temp = JSON.parse(fixed);
                      parsed = temp;
                      hasNested = true;
                      nestingLevel++;
                  } catch (e) {
                      break;
                  }
              }
          }

          if (parsed === null) {
              return {
                  success: false,
                  error: '未找到有效的JSON数据'
              };
          }

          return {
              success: true,
              data: JSON.stringify(parsed, null, 2),
              parsed: parsed,
              count: nestingLevel
          };
      } catch (error) {
          return {
              success: false,
              error: `解析嵌套JSON失败: ${error.message}`
          };
      }
  }

  // 深度解析嵌套对象
  deepParseNested(obj) {
      this.lastParseHadNested = false;
      
      if (Array.isArray(obj)) {
          return obj.map(item => this.deepParseNested(item));
      } else if (typeof obj === 'object' && obj !== null) {
          const result = {};
          for (const key in obj) {
              result[key] = this.deepParseNested(obj[key]);
          }
          return result;
      } else if (typeof obj === 'string') {
          // 检查字符串是否是JSON
          const trimmed = obj.trim();
          if ((trimmed.startsWith('{') && trimmed.endsWith('}')) ||
              (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
              try {
                  const fixed = this.fixJSON(trimmed);
                  const parsed = JSON.parse(fixed);
                  this.lastParseHadNested = true;
                  return this.deepParseNested(parsed);
              } catch (e) {
                  return obj;
              }
          }
      }
      return obj;
  }

  // 压缩JSON
  minify(input) {
      this.fixes = [];
      
      try {
          const fixed = this.fixJSON(input);
          const parsed = JSON.parse(fixed);
          const minified = JSON.stringify(parsed);
          
          return {
              success: true,
              data: minified,
              parsed: parsed
          };
      } catch (error) {
          return {
              success: false,
              error: `压缩失败: ${error.message}`
          };
      }
  }

  // 获取JSON统计信息
  getStatistics(obj) {
      const stats = {
          fieldCount: 0,
          maxDepth: 0,
          arrayCount: 0
      };

      const traverse = (item, depth = 1) => {
          stats.maxDepth = Math.max(stats.maxDepth, depth);

          if (Array.isArray(item)) {
              stats.arrayCount++;
              item.forEach(element => traverse(element, depth + 1));
          } else if (typeof item === 'object' && item !== null) {
              const keys = Object.keys(item);
              stats.fieldCount += keys.length;
              keys.forEach(key => traverse(item[key], depth + 1));
          }
      };

      traverse(obj);
      return stats;
  }

  // 验证JSON是否有效
  isValidJSON(str) {
      try {
          JSON.parse(str);
          return true;
      } catch (e) {
          return false;
      }
  }

  // 美化JSON键值（添加颜色标记）
  beautifyJSON(json) {
      return json
          .replace(/("(\u[a-zA-Z0-9]{4}|\[^u]|[^\"])*"(\s*:)?|(true|false|null)|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, 
              (match) => {
                  let cls = 'json-number';
                  if (/^"/.test(match)) {
                      if (/:$/.test(match)) {
                          cls = 'json-key';
                      } else {
                          cls = 'json-string';
                      }
                  } else if (/true|false/.test(match)) {
                      cls = 'json-boolean';
                  } else if (/null/.test(match)) {
                      cls = 'json-null';
                  }
                  return `<span class="${cls}">${match}</span>`;
              });
  }

  // 比较两个JSON对象的差异
  compareJSON(obj1, obj2) {
      const differences = [];
      
      const compare = (o1, o2, path = '') => {
          if (typeof o1 !== typeof o2) {
              differences.push({
                  path: path,
                  type: 'type',
                  value1: typeof o1,
                  value2: typeof o2
              });
              return;
          }

          if (Array.isArray(o1) && Array.isArray(o2)) {
              if (o1.length !== o2.length) {
                  differences.push({
                      path: path,
                      type: 'length',
                      value1: o1.length,
                      value2: o2.length
                  });
              }
              const maxLen = Math.max(o1.length, o2.length);
              for (let i = 0; i < maxLen; i++) {
                  compare(o1[i], o2[i], `${path}[${i}]`);
              }
          } else if (typeof o1 === 'object' && o1 !== null && o2 !== null) {
              const keys1 = Object.keys(o1);
              const keys2 = Object.keys(o2);
              const allKeys = new Set([...keys1, ...keys2]);
              
              allKeys.forEach(key => {
                  if (!(key in o1)) {
                      differences.push({
                          path: `${path}.${key}`,
                          type: 'missing',
                          side: 'left'
                      });
                  } else if (!(key in o2)) {
                      differences.push({
                          path: `${path}.${key}`,
                          type: 'missing',
                          side: 'right'
                      });
                  } else {
                      compare(o1[key], o2[key], `${path}.${key}`);
                  }
              });
          } else if (o1 !== o2) {
              differences.push({
                  path: path,
                  type: 'value',
                  value1: o1,
                  value2: o2
              });
          }
      };

      compare(obj1, obj2);
      return differences;
  }
}
