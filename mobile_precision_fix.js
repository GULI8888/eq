/**
 * 移动端EQ测评结果精确计算与显示修复
 * 确保在所有设备上使用完全一致的计算逻辑和显示格式
 */

// 精确的分数-百分比-人数映射数据
const PRECISE_SCORE_MAPPING = [
  { minScore: 174, percentile: 99.99, peopleExceeded: 83.99 },
  { minScore: 170, percentile: 99.98, peopleExceeded: 83.9 },
  { minScore: 165, percentile: 99.974, peopleExceeded: 83.8 },
  { minScore: 160, percentile: 99.92, peopleExceeded: 83.7 },
  { minScore: 155, percentile: 99.77, peopleExceeded: 83.6 },
  { minScore: 150, percentile: 99.29, peopleExceeded: 83.4 },
  { minScore: 145, percentile: 98.5, peopleExceeded: 82.7 },
  { minScore: 140, percentile: 96.9, peopleExceeded: 81.4 },
  { minScore: 135, percentile: 94.0, peopleExceeded: 79.0 },
  { minScore: 130, percentile: 90.5, peopleExceeded: 76.0 },
  { minScore: 125, percentile: 87.1, peopleExceeded: 73.2 },
  { minScore: 120, percentile: 80.5, peopleExceeded: 67.6 },
  { minScore: 115, percentile: 74.6, peopleExceeded: 62.7 },
  { minScore: 110, percentile: 66.2, peopleExceeded: 55.6 },
  { minScore: 105, percentile: 58.4, peopleExceeded: 49.1 },
  { minScore: 100, percentile: 48.8, peopleExceeded: 41.0 },
  { minScore: 95, percentile: 39.4, peopleExceeded: 33.1 },
  { minScore: 90, percentile: 31.7, peopleExceeded: 26.6 },
  { minScore: 85, percentile: 24.9, peopleExceeded: 20.9 },
  { minScore: 80, percentile: 18.1, peopleExceeded: 15.2 },
  { minScore: 75, percentile: 11.5, peopleExceeded: 9.66 },
  { minScore: 70, percentile: 8.1, peopleExceeded: 6.80 },
  { minScore: 65, percentile: 5.5, peopleExceeded: 4.62 },
  { minScore: 60, percentile: 3.6, peopleExceeded: 3.02 },
  { minScore: 55, percentile: 2.3, peopleExceeded: 1.93 },
  { minScore: 0, percentile: 0, peopleExceeded: 0 }
].sort((a, b) => b.minScore - a.minScore); // 确保按分数降序排列

// 核心计算函数增强版
function calculateResultsEnhanced(totalScore) {
  // 严格的类型检查和边界处理
  const score = Math.max(0, Math.min(174, Number(totalScore) || 0));
  
  // 查找精确匹配或最接近的区间
  let matchedMapping = null;
  let nextMapping = null;
  
  for (let i = 0; i < PRECISE_SCORE_MAPPING.length; i++) {
    if (score >= PRECISE_SCORE_MAPPING[i].minScore) {
      matchedMapping = PRECISE_SCORE_MAPPING[i];
      // 查找下一个较低的映射点用于插值
      for (let j = i + 1; j < PRECISE_SCORE_MAPPING.length; j++) {
        nextMapping = PRECISE_SCORE_MAPPING[j];
        break;
      }
      break;
    }
  }
  
  // 如果没有找到匹配，使用最低分的映射
  if (!matchedMapping) {
    matchedMapping = PRECISE_SCORE_MAPPING[PRECISE_SCORE_MAPPING.length - 1];
  }
  
  // 精确线性插值计算
  let percentile = matchedMapping.percentile;
  let peopleExceeded = matchedMapping.peopleExceeded;
  
  // 如果有下一个映射点且分数不在精确匹配点上，则进行插值
  if (nextMapping && score > nextMapping.minScore && score < matchedMapping.minScore) {
    const scoreDiff = matchedMapping.minScore - nextMapping.minScore;
    const scoreRatio = (score - nextMapping.minScore) / scoreDiff;
    
    // 百分比插值
    percentile = nextMapping.percentile + (matchedMapping.percentile - nextMapping.percentile) * scoreRatio;
    // 人数插值
    peopleExceeded = nextMapping.peopleExceeded + (matchedMapping.peopleExceeded - nextMapping.peopleExceeded) * scoreRatio;
  }
  
  // 确保精度和范围限制
  percentile = parseFloat(Math.max(0, Math.min(100, percentile)).toFixed(3));
  peopleExceeded = parseFloat(Math.max(0, Math.min(85, peopleExceeded)).toFixed(2));
  
  return {
    percentile: percentile,
    peopleExceeded: peopleExceeded
  };
}

// 增强的格式化百分比函数
function formatPercentileEnhanced(percentile) {
  const numPercentile = Number(percentile) || 0;
  const clampedPercentile = Math.max(0, Math.min(100, numPercentile));
  return clampedPercentile.toFixed(3) + '%';
}

// 增强的格式化数字函数
function formatNumberEnhanced(num) {
  const numValue = Number(num) || 0;
  
  if (numValue >= 100000000) {
    const value = (numValue / 100000000).toFixed(2);
    const cleanedValue = value.replace(/\.00$/, '').replace(/(\.[0-9])0$/, '$1');
    return cleanedValue + '亿';
  } else if (numValue >= 10000) {
    return Math.round(numValue / 10000) + '万';
  } else {
    return numValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
}

// 移动端专用的元素更新函数
function updateMobileElements(score) {
  // 计算精确结果
  const results = calculateResultsEnhanced(score);
  const formattedPercentile = formatPercentileEnhanced(results.percentile);
  const displayPercentile = formattedPercentile.replace('%', '');
  const formattedPeopleExceeded = results.peopleExceeded.toFixed(2) + '亿';
  
  // 定义所有可能的元素选择器 - 扩展覆盖移动端特有ID
  const percentileSelectors = [
    '#world-percentile', '#worldPercentile', '#percentile-value', '#world_percentile',
    '#percentile', '#global-percentile', '.percentile-value', '.world-ranking', 
    '.percentile-display', '[data-percentile]', '[data-world-percentile]',
    // 移动端特有ID
    '#mobile-world-percentile', '#percentile-mobile', '.percentile-value-mobile',
    '#percentile_mobile', '#global-percentile-mobile'
  ];
  
  const peopleSelectors = [
    '#population-count', '#peopleExceeded', '#people-exceeded', '#population_exceeded',
    '#people-behind', '#exceeded-population', '.people-exceeded', '.population-display',
    '.exceeded-population', '[data-people-exceeded]', '[data-population-count]',
    // 移动端特有ID
    '#mobile-population-count', '#people-exceeded-mobile', '.people-exceeded-mobile',
    '#population_count_mobile', '#exceeded-population-mobile'
  ];
  
  // 统一的移动设备样式应用函数
  const applyMobileStyles = (element, isPeopleElement = false) => {
    // 重置样式
    element.style.cssText = '';
    
    // 基础样式
    element.style.fontWeight = 'bold';
    element.style.color = '#6c2bd9';
    element.style.textAlign = 'center';
    element.style.display = 'block';
    element.style.margin = '0 auto';
    element.style.fontFamily = 'inherit';
    element.style.lineHeight = '1.2';
    
    // 移动端优化的字体大小和样式
    element.style.fontSize = isPeopleElement ? '16px' : '18px';
    element.style.textShadow = '0 1px 2px rgba(0,0,0,0.1)';
    element.style.padding = '2px 0';
    
    // 添加移动端专用类
    element.classList.add('mobile-result-display');
    element.classList.add(isPeopleElement ? 'mobile-people-exceeded' : 'mobile-percentile');
  };
  
  // 尝试通过所有选择器更新百分比元素
  percentileSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    elements.forEach(element => {
      if (element && element.nodeType === Node.ELEMENT_NODE) {
        element.textContent = displayPercentile;
        applyMobileStyles(element, false);
      }
    });
  });
  
  // 尝试通过所有选择器更新人数元素
  peopleSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    elements.forEach(element => {
      if (element && element.nodeType === Node.ELEMENT_NODE) {
        element.textContent = formattedPeopleExceeded;
        applyMobileStyles(element, true);
      }
    });
  });
  
  // 高级文本内容搜索和替换 - 适用于动态生成的内容
  const searchAndReplaceTextContent = () => {
    const allElements = document.querySelectorAll('*');
    
    allElements.forEach(element => {
      const originalText = element.textContent || '';
      
      // 处理百分比文本
      if (/世界人群.*占比|全球.*占比|超过.*%/.test(originalText)) {
        // 查找并替换数字部分
        let updatedText = originalText.replace(/\d+\.\d+%?/g, match => {
          if (match.includes('%')) {
            return displayPercentile + '%';
          }
          return displayPercentile;
        });
        
        // 如果包含百分号但没有数字，直接替换
        if (originalText.includes('%') && !/\d+\.?\d*/.test(originalText)) {
          updatedText = originalText.replace('%', displayPercentile + '%');
        }
        
        element.textContent = updatedText;
        applyMobileStyles(element, false);
      }
      
      // 处理人数文本
      if (/超过.*人|超越.*亿|大约.*亿/.test(originalText)) {
        // 查找并替换数字部分
        let updatedText = originalText.replace(/\d+\.\d+亿?/g, match => {
          if (match.includes('亿')) {
            return formattedPeopleExceeded;
          }
          return formattedPeopleExceeded.replace('亿', '');
        });
        
        // 如果包含亿但没有数字，直接替换
        if (originalText.includes('亿') && !/\d+\.?\d*/.test(originalText)) {
          updatedText = originalText.replace('亿', formattedPeopleExceeded);
        }
        
        element.textContent = updatedText;
        applyMobileStyles(element, true);
      }
    });
  };
  
  // 执行高级文本搜索和替换
  searchAndReplaceTextContent();
  
  return {
    percentile: formattedPercentile,
    peopleExceeded: formattedPeopleExceeded
  };
}

// 设备检测函数
function isMobileDevice() {
  return window.innerWidth <= 768 || 
         /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

// 初始化移动修复
function initMobilePrecisionFix() {
  // 仅在移动设备上应用修复
  if (isMobileDevice()) {
    // 等待DOM完全加载
    if (document.readyState === 'complete') {
      applyMobileFix();
    } else {
      window.addEventListener('load', applyMobileFix);
    }
    
    // 监听窗口大小变化，确保响应式更新
    window.addEventListener('resize', debounce(applyMobileFix, 200));
  }
}

// 应用移动端修复
function applyMobileFix() {
  // 尝试从页面获取总分
  let totalScore = null;
  
  // 尝试各种可能的总分元素
  const scoreElements = document.querySelectorAll(
    '#total-score, #score, .score, [data-score], #final-score, #result-score'
  );
  
  scoreElements.forEach(element => {
    const scoreText = element.textContent || '';
    const match = scoreText.match(/\d+/);
    if (match) {
      totalScore = parseInt(match[0], 10);
    }
  });
  
  // 如果找到总分，执行更新
  if (totalScore !== null) {
    updateMobileElements(totalScore);
    
    // 设置定时器定期检查和更新，确保动态内容也能被修复
    setInterval(() => updateMobileElements(totalScore), 1000);
  }
}

// 防抖函数
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// 暴露公共API
window.MobilePrecisionFix = {
  init: initMobilePrecisionFix,
  calculateResults: calculateResultsEnhanced,
  formatPercentile: formatPercentileEnhanced,
  formatNumber: formatNumberEnhanced,
  updateElements: updateMobileElements,
  isMobile: isMobileDevice
};

// 自动初始化
if (typeof document !== 'undefined') {
  initMobilePrecisionFix();
}