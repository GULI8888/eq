/**
 * EQ情商测评国际版 - 主要功能逻辑
 * 包含页面切换、答题功能、结果计算和图表展示等功能
 */

// 全局变量
const app = {
  currentPage: 'welcome-page',
  currentQuestionIndex: 0,
  userAnswers: [], // 存储用户选择的选项索引
  userScores: [],  // 存储用户每题得分
  validCodes: assessmentData.validCodes,
  questions: assessmentData.questions,
  resultAnalysis: assessmentData.resultAnalysis,
  codeVerified: false
};

// DOM元素
const elements = {
  // 页面元素
  pages: {
    welcome: document.getElementById('welcome-page'),
    test: document.getElementById('test-page'),
    result: document.getElementById('result-page')
  },
  
  // 欢迎页元素
  welcome: {
    codeInput: document.getElementById('code-input'),
    verifyCodeBtn: document.getElementById('verify-code-btn'),
    codeError: document.getElementById('code-error'),
    startTestBtn: document.getElementById('start-test-btn')
  },
  
  // 测试页元素
  test: {
    progressBar: document.getElementById('progress-bar'),
    progressText: document.getElementById('progress-text'),
    questionText: document.getElementById('question-text'),
    optionsContainer: document.getElementById('options-container'),
    prevBtn: document.getElementById('prev-btn'),
    nextBtn: document.getElementById('next-btn')
  },
  
  // 结果页元素
  result: {
    scoreCircle: document.getElementById('score-circle'),
    totalScore: document.getElementById('total-score'),
    overallAssessment: document.getElementById('overall-assessment'),
    radarChart: document.getElementById('radar-chart'),
    dimensionDetails: document.getElementById('dimension-details'),
    retestBtn: document.getElementById('retest-btn')
  },
  
  // 模态框元素
  modal: {
    modal: document.getElementById('modal'),
    title: document.getElementById('modal-title'),
    content: document.getElementById('modal-content'),
    closeBtn: document.getElementById('close-modal')
  },
  
  // 加载提示
  loading: {
    loading: document.getElementById('loading'),
    text: document.getElementById('loading-text')
  },
  
  // 导航按钮
  nav: {
    btnScience: document.getElementById('btn-science'),
    btnPrivacy: document.getElementById('btn-privacy'),
    btnProcess: document.getElementById('btn-process')
  }
};

// 初始化应用
function initApp() {
  // 检查本地存储中是否有未完成的测试
  checkSavedProgress();
  
  // 绑定事件监听器
  bindEventListeners();
}

// 检查本地存储中是否有未完成的测试
function checkSavedProgress() {
  const savedProgress = localStorage.getItem('eqAssessmentAnswers');
  const savedCodeVerified = localStorage.getItem('eqAssessmentCodeVerified');
  
  if (savedProgress) {
    const progress = JSON.parse(savedProgress);
    app.userAnswers = progress.userAnswers || [];
    app.userScores = progress.userScores || [];
    app.currentQuestionIndex = progress.currentQuestionIndex || app.userAnswers.length;
    
    // 如果有未完成的测试，询问用户是否继续
    if (app.currentQuestionIndex > 0 && app.currentQuestionIndex < app.questions.length) {
      showModal('继续未完成的测试', '您之前有未完成的测试，是否继续？', [
        { text: '继续', callback: () => {
          app.codeVerified = savedCodeVerified === 'true';
          elements.welcome.startTestBtn.disabled = !app.codeVerified;
          goToTestPage();
        }},
        { text: '重新开始', callback: () => {
          resetTest();
        }}
      ]);
    }
  }
}

// 绑定事件监听器
function bindEventListeners() {
  // 欢迎页事件
  elements.welcome.verifyCodeBtn.addEventListener('click', verifyCode);
  elements.welcome.startTestBtn.addEventListener('click', startTest);
  
  // 测试页事件
  elements.test.prevBtn.addEventListener('click', goToPrevQuestion);
  elements.test.nextBtn.addEventListener('click', goToNextQuestion);
  
  // 结果页事件
  elements.result.retestBtn.addEventListener('click', resetTest);
  
  // 导航按钮事件
  elements.nav.btnScience.addEventListener('click', () => showScienceModal());
  elements.nav.btnPrivacy.addEventListener('click', () => showPrivacyModal());
  elements.nav.btnProcess.addEventListener('click', () => showProcessModal());
  
  // 模态框事件
  elements.modal.closeBtn.addEventListener('click', closeModal);
  
  // 键盘事件
  document.addEventListener('keydown', handleKeyDown);
}

// 页面切换函数
function switchPage(pageId) {
  // 隐藏所有页面
  Object.values(elements.pages).forEach(page => {
    page.classList.remove('active');
  });
  
  // 显示目标页面
  elements.pages[pageId.replace('-page', '')].classList.add('active');
  
  // 更新当前页面
  app.currentPage = pageId;
}

// 显示模态框
function showModal(title, content, buttons = []) {
  elements.modal.title.textContent = title;
  
  // 如果content是HTML字符串，直接设置innerHTML
  if (typeof content === 'string' && content.includes('<')) {
    elements.modal.content.innerHTML = content;
  } else {
    elements.modal.content.textContent = content;
  }
  
  // 添加按钮
  if (buttons.length > 0) {
    const buttonsContainer = document.createElement('div');
    buttonsContainer.className = 'flex justify-end gap-3 mt-6';
    
    buttons.forEach(button => {
      const btn = document.createElement('button');
      btn.className = 'btn-ripple px-4 py-2 rounded-lg ' + (button.primary ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700');
      btn.textContent = button.text;
      btn.addEventListener('click', () => {
        button.callback();
        closeModal();
      });
      buttonsContainer.appendChild(btn);
    });
    
    elements.modal.content.appendChild(buttonsContainer);
  }
  
  elements.modal.modal.classList.remove('hidden');
}

// 关闭模态框
function closeModal() {
  elements.modal.modal.classList.add('hidden');
  elements.modal.content.innerHTML = ''; // 清空内容
}

// 显示加载提示
function showLoading(text = '正在处理，请稍候...') {
  elements.loading.text.textContent = text;
  elements.loading.loading.classList.remove('hidden');
}

// 隐藏加载提示
function hideLoading() {
  elements.loading.loading.classList.add('hidden');
}

// 验证兑换码
function verifyCode() {
  const code = elements.welcome.codeInput.value.trim();
  
  if (!code) {
    elements.welcome.codeError.textContent = '请输入兑换码';
    elements.welcome.codeError.classList.remove('hidden');
    return;
  }
  
  // 检查兑换码是否有效
  if (app.validCodes.includes(code)) {
    app.codeVerified = true;
    localStorage.setItem('eqAssessmentCodeVerified', 'true');
    
    elements.welcome.codeError.classList.add('hidden');
    elements.welcome.startTestBtn.disabled = false;
    elements.welcome.startTestBtn.classList.remove('pulse-animation');
    
    // 显示成功提示
    showModal('验证成功', '兑换码验证成功，您可以开始测评了！', [
      { text: '确定', callback: () => {}, primary: true }
    ]);
  } else {
    elements.welcome.codeError.textContent = '兑换码无效，请重新输入';
    elements.welcome.codeError.classList.remove('hidden');
  }
}

// 开始测试
function startTest() {
  if (!app.codeVerified) {
    showModal('提示', '请先验证兑换码', [
      { text: '确定', callback: () => {}, primary: true }
    ]);
    return;
  }
  
  goToTestPage();
}

// 进入测试页面
function goToTestPage() {
  switchPage('test-page');
  loadQuestion(app.currentQuestionIndex);
  updateProgress();
}

// 加载问题
function loadQuestion(index) {
  const question = app.questions[index];
  
  // 更新问题文本
  elements.test.questionText.textContent = `${index + 1}. ${question.text}`;
  
  // 清空选项容器
  elements.test.optionsContainer.innerHTML = '';
  
  // 添加选项
  question.options.forEach((option, optionIndex) => {
    const isSelected = app.userAnswers[index] === optionIndex;
    
    const optionElement = document.createElement('div');
    optionElement.className = `option-hover border rounded-lg p-3 cursor-pointer ${isSelected ? 'option-selected' : ''}`;
    optionElement.dataset.index = optionIndex;
    
    optionElement.innerHTML = `
      <div class="flex items-center">
        <div class="w-6 h-6 rounded-full border-2 ${isSelected ? 'border-primary bg-primary' : 'border-gray-300'} flex items-center justify-center mr-3">
          ${isSelected ? '<i class="fa fa-check text-white text-xs"></i>' : ''}
        </div>
        <span>${option}</span>
      </div>
    `;
    
    // 添加点击事件
    optionElement.addEventListener('click', () => selectOption(optionIndex));
    
    elements.test.optionsContainer.appendChild(optionElement);
  });
  
  // 更新导航按钮状态
  elements.test.prevBtn.disabled = index === 0;
  elements.test.nextBtn.textContent = index === app.questions.length - 1 ? '提交' : '下一题';
  elements.test.nextBtn.innerHTML = index === app.questions.length - 1 ? 
    '提交<i class="fa fa-check ml-2"></i>' : 
    '下一题<i class="fa fa-arrow-right ml-2"></i>';
}

// 选择选项
function selectOption(optionIndex) {
  const question = app.questions[app.currentQuestionIndex];
  
  // 记录用户选择的选项索引
  app.userAnswers[app.currentQuestionIndex] = optionIndex;
  
  // 计算并记录本题得分
  app.userScores[app.currentQuestionIndex] = question.scores[optionIndex];
  
  // 更新UI
  const options = elements.test.optionsContainer.querySelectorAll('.option-hover');
  options.forEach((option, index) => {
    const radio = option.querySelector('.rounded-full');
    
    if (index === optionIndex) {
      option.classList.add('option-selected');
      radio.classList.remove('border-gray-300');
      radio.classList.add('border-primary', 'bg-primary');
      radio.innerHTML = '<i class="fa fa-check text-white text-xs"></i>';
    } else {
      option.classList.remove('option-selected');
      radio.classList.remove('border-primary', 'bg-primary');
      radio.classList.add('border-gray-300');
      radio.innerHTML = '';
    }
  });
  
  // 保存到本地存储
  saveProgress();
}

// 更新进度
function updateProgress() {
  const progress = ((app.currentQuestionIndex + 1) / app.questions.length) * 100;
  elements.test.progressBar.style.width = `${progress}%`;
  elements.test.progressText.textContent = `${app.currentQuestionIndex + 1}/${app.questions.length}`;
}

// 上一题
function goToPrevQuestion() {
  if (app.currentQuestionIndex > 0) {
    app.currentQuestionIndex--;
    loadQuestion(app.currentQuestionIndex);
    updateProgress();
  }
}

// 下一题/提交
function goToNextQuestion() {
  // 如果当前问题未回答，提示用户
  if (app.userAnswers[app.currentQuestionIndex] === undefined) {
    showModal('提示', '请选择一个选项', [
      { text: '确定', callback: () => {}, primary: true }
    ]);
    return;
  }
  
  // 如果是最后一题，提交结果
  if (app.currentQuestionIndex === app.questions.length - 1) {
    submitResults();
    return;
  }
  
  // 否则，加载下一题
  app.currentQuestionIndex++;
  loadQuestion(app.currentQuestionIndex);
  updateProgress();
}

// 提交结果
function submitResults() {
  showLoading('正在计算结果，请稍候...');
  
  // 模拟计算延迟
  setTimeout(() => {
    // 计算结果
    const results = calculateResults();
    
    // 显示结果页面
    displayResults(results);
    
    // 隐藏加载提示
    hideLoading();
    
    // 清除本地存储的答题进度
    localStorage.removeItem('eqAssessmentAnswers');
  }, 1500);
}

// 计算结果 - 确保在所有设备上使用一致的计算逻辑
function calculateResults(totalScoreOverride = null) {
  // 计算总分
  let totalScore;
  if (totalScoreOverride !== null) {
    // 使用Number()严格转换，确保类型一致
    totalScore = Number(totalScoreOverride);
    // 处理NaN情况
    if (isNaN(totalScore)) {
      totalScore = 0;
    }
  } else {
    // 正常计算总分，确保所有分数都是数字
    totalScore = 0;
    for (let i = 0; i < app.userScores.length; i++) {
      totalScore += Number(app.userScores[i]) || 0;
    }
  }
  
  // 计算各部分得分
  const sections = {
    section1: { score: 0, count: 0 },
    section2: { score: 0, count: 0 },
    section3: { score: 0, count: 0 },
    section4: { score: 0, count: 0 },
    section5: { score: 0, count: 0 }
  };
  
  // 按部分统计得分
  for (let i = 0; i < app.questions.length; i++) {
    const question = app.questions[i];
    const section = `section${question.section}`;
    if (sections.hasOwnProperty(section)) {
      sections[section].score += Number(app.userScores[i]) || 0;
      sections[section].count++;
    }
  }
  
  // 计算各部分百分比得分
  const sectionScores = {};
  const sectionMaxScores = {
    section1: 6 * 9,  // 每题最高6分，共9题
    section2: 5 * 7,  // 每题最高5分，共7题
    section3: 5 * 9,  // 每题最高5分，共9题
    section4: 5 * 4,  // 每题最高5分，共4题
    section5: 5 * 4   // 每题最高5分，共4题
  };
  
  Object.keys(sections).forEach(section => {
    const percentage = Math.round((sections[section].score / sectionMaxScores[section]) * 100);
    sectionScores[section] = {
      score: sections[section].score,
      maxScore: sectionMaxScores[section],
      percentage
    };
  });
  
  // 确定总体评价
  let overallLevel;
  if (totalScore >= 150) {
    overallLevel = 'very_high';
  } else if (totalScore >= 130) {
    overallLevel = 'high';
  } else if (totalScore >= 90) {
    overallLevel = 'medium';
  } else {
    overallLevel = 'low';
  }
  
  // 确定世界人群占比（使用精确映射数据）
  // 使用固定的默认值，确保在映射数据无效时也有一致的结果
  let percentileValue = 50.000;
  let peopleExceededValue = 42.0; // 默认值：42亿（全球人口的一半）
  
  // 获取精确映射数据
  const mapping = Array.isArray(app.resultAnalysis.precisePercentileMapping) ? 
    app.resultAnalysis.precisePercentileMapping : [];
  
  // 确保映射数据存在且为有效数组
  if (mapping.length > 0) {
    // 排序映射数据（确保按分数降序排列）
    // 使用稳定的排序方法，避免设备间差异
    const sortedMappings = mapping.slice().sort((a, b) => {
      // 使用严格的数值比较
      const scoreA = Number(a.minScore);
      const scoreB = Number(b.minScore);
      return scoreB - scoreA;
    });
    
    // 精确匹配检查
    let exactMatch = null;
    for (let i = 0; i < sortedMappings.length; i++) {
      const item = sortedMappings[i];
      if (Number(item.minScore) === totalScore) {
        exactMatch = item;
        break;
      }
    }
    
    if (exactMatch) {
      // 精确匹配时直接使用映射值
      percentileValue = Number(exactMatch.percentile);
      peopleExceededValue = Number(exactMatch.peopleExceeded);
    } else {
      // 特殊处理边界情况
      const firstMapping = sortedMappings[0];
      const lastMapping = sortedMappings[sortedMappings.length - 1];
      
      if (totalScore >= Number(firstMapping.minScore)) {
        // 分数高于或等于最高映射点
        percentileValue = Number(firstMapping.percentile);
        peopleExceededValue = Number(firstMapping.peopleExceeded);
      } else if (totalScore <= Number(lastMapping.minScore)) {
        // 分数低于或等于最低映射点
        percentileValue = Number(lastMapping.percentile);
        peopleExceededValue = Number(lastMapping.peopleExceeded);
      } else {
        // 查找区间并进行精确线性插值
        let foundInterval = false;
        
        // 使用标准for循环确保在所有设备上一致执行
        for (let i = 0; i < sortedMappings.length - 1; i++) {
          const currentMapping = sortedMappings[i];
          const nextMapping = sortedMappings[i + 1];
          const currentScore = Number(currentMapping.minScore);
          const nextScore = Number(nextMapping.minScore);
          
          // 使用严格的区间判断条件
          if (totalScore <= currentScore && totalScore >= nextScore) {
            // 找到正确的区间
            const scoreDiff = currentScore - nextScore;
            // 避免除以零的情况
            const scoreRatio = scoreDiff !== 0 ? (totalScore - nextScore) / scoreDiff : 0;
            
            // 精确计算百分比插值
            const currentPercentile = Number(currentMapping.percentile);
            const nextPercentile = Number(nextMapping.percentile);
            percentileValue = nextPercentile + (currentPercentile - nextPercentile) * scoreRatio;
            
            // 精确计算超越人数插值
            const currentPeopleExceeded = Number(currentMapping.peopleExceeded);
            const nextPeopleExceeded = Number(nextMapping.peopleExceeded);
            peopleExceededValue = nextPeopleExceeded + (currentPeopleExceeded - nextPeopleExceeded) * scoreRatio;
            
            foundInterval = true;
            break;
          }
        }
        
        // 如果没有找到合适的区间，使用最接近的值
        if (!foundInterval) {
          // 找到最接近的映射点
          let closestMapping = sortedMappings[0];
          let minDiff = Math.abs(Number(closestMapping.minScore) - totalScore);
          
          for (let i = 1; i < sortedMappings.length; i++) {
            const currentDiff = Math.abs(Number(sortedMappings[i].minScore) - totalScore);
            if (currentDiff < minDiff) {
              minDiff = currentDiff;
              closestMapping = sortedMappings[i];
            }
          }
          
          percentileValue = Number(closestMapping.percentile);
          peopleExceededValue = Number(closestMapping.peopleExceeded);
        }
      }
    }
    
    // 确保精度和范围限制
    // 使用统一的精度处理方法，确保在所有设备上结果一致
    // 首先限制范围，然后格式化精度
    percentileValue = Math.max(0, Math.min(100, percentileValue));
    peopleExceededValue = Math.max(0, Math.min(85, peopleExceededValue));
    
    // 确保精度一致
    percentileValue = parseFloat(percentileValue.toFixed(3));
    peopleExceededValue = parseFloat(peopleExceededValue.toFixed(2));
  }
  
  // 返回结果对象
  return {
    totalScore: Math.round(totalScore),
    sectionScores,
    overallLevel,
    worldPercentile: percentileValue,
    peopleExceededValue
  };
}

// 显示结果 - 确保在所有设备上使用一致的显示逻辑
function displayResults(results) {
  // 切换到结果页面
  switchPage('result-page');
  
  // 更新总分和圆环进度
  const totalScore = results.totalScore;
  if (elements.result.totalScore && typeof elements.result.totalScore.textContent === 'string') {
    elements.result.totalScore.textContent = String(totalScore);
  }
  
  // 计算圆环进度
  const maxScore = 174; // 最高分为174分
  const scorePercentage = (totalScore / maxScore) * 100;
  const circleCircumference = 2 * Math.PI * 45; // 圆的周长
  const offset = circleCircumference - (scorePercentage / 100) * circleCircumference;
  if (elements.result.scoreCircle) {
    elements.result.scoreCircle.style.strokeDasharray = String(circleCircumference);
    elements.result.scoreCircle.style.strokeDashoffset = String(offset);
  }
  
  // 更新世界人群占比，确保百分比精确到0.001% - 关键优化点
  // 确保百分比值是数字类型，严格的类型检查
  let percentileValue = 0;
  if (typeof results.worldPercentile === 'number') {
    percentileValue = results.worldPercentile;
  } else {
    // 使用Number()进行更严格的转换
    percentileValue = Number(results.worldPercentile) || 0;
  }
  
  // 限制范围
  percentileValue = Math.max(0, Math.min(100, percentileValue));
  
  // 格式化百分比 - 使用专用函数确保一致性
  const formattedPercentile = formatPercentile(percentileValue);
  
  // 获取并更新百分比元素
  const percentileBarElement = document.getElementById('percentile-bar');
  const percentileTextElement = document.getElementById('percentile-text');
  
  if (percentileBarElement) {
    // 确保宽度是有效的百分比字符串
    percentileBarElement.style.width = String(Math.max(0, Math.min(100, percentileValue))) + '%';
  }
  
  if (percentileTextElement && typeof percentileTextElement.textContent === 'string') {
    percentileTextElement.textContent = `超过${formattedPercentile}的人`;
  }
  
  // 确保超越人数是数字类型并统一格式化 - 严格的类型处理
  let peopleExceeded = 0;
  if (typeof results.peopleExceededValue === 'number') {
    peopleExceeded = results.peopleExceededValue;
  } else {
    // 使用Number()进行更严格的转换
    peopleExceeded = Number(results.peopleExceededValue) || 0;
  }
  
  // 限制范围
  peopleExceeded = Math.max(0, Math.min(85, peopleExceeded));
  
  // 确保小数点后两位的精确格式化
  const formattedPeopleExceeded = peopleExceeded.toFixed(2);
  
  // 统一处理所有可能的元素ID，确保桌面端和移动端都能正确显示
  // 扩展支持的元素ID列表，确保覆盖所有可能的情况
  const allPercentileElements = [
    // ID选择器
    document.getElementById('world-percentile'),
    document.getElementById('worldPercentile'),
    document.getElementById('percentile-value'),
    document.getElementById('world_percentile'),
    document.getElementById('percentile'),
    document.getElementById('global-percentile'),
    // 类选择器
    ...document.querySelectorAll('.percentile-value, .world-ranking, .percentile-display'),
    // 属性选择器
    ...document.querySelectorAll('[data-percentile], [data-world-percentile]')
  ];
  
  const allPeopleElements = [
    // ID选择器
    document.getElementById('population-count'),
    document.getElementById('peopleExceeded'),
    document.getElementById('people-exceeded'),
    document.getElementById('population_exceeded'),
    document.getElementById('people-behind'),
    document.getElementById('exceeded-population'),
    // 类选择器
    ...document.querySelectorAll('.people-exceeded, .population-display, .exceeded-population'),
    // 属性选择器
    ...document.querySelectorAll('[data-people-exceeded], [data-population-count]')
  ];
  
  // 定义统一的响应式样式应用函数
  const applyResponsiveStyles = (element, isPeopleElement = false) => {
    // 检测设备类型 - 使用一致的阈值
    // 定义明确的断点，确保在所有设备上一致
    const isMobile = window.innerWidth <= 768;
    const isTablet = window.innerWidth > 768 && window.innerWidth <= 1024;
    
    // 移除所有可能的内联样式，避免样式冲突
    element.style.cssText = '';
    
    // 基础样式 - 所有设备通用
    element.style.fontWeight = 'bold';
    element.style.color = '#6c2bd9';
    element.style.textAlign = 'center';
    element.style.display = 'block';
    element.style.margin = '0 auto';
    element.style.fontFamily = 'inherit';
    element.style.lineHeight = '1.2';
    
    // 响应式字体大小 - 使用像素单位确保更一致的显示
    if (isMobile) {
      // 移动端样式 - 更小的屏幕
      element.style.fontSize = isPeopleElement ? '16px' : '18px';
    } else if (isTablet) {
      // 平板样式
      element.style.fontSize = isPeopleElement ? '20px' : '24px';
    } else {
      // 桌面端样式 - 更大的屏幕
      element.style.fontSize = isPeopleElement ? '24px' : '32px';
    }
    
    // 添加类名以支持CSS样式表中的响应式设计
    element.classList.add('responsive-result-display');
    if (isPeopleElement) {
      element.classList.add('people-exceeded-value');
    } else {
      element.classList.add('percentile-value');
    }
  };
  
  // 处理所有百分比元素 - 确保在所有设备上一致显示
  allPercentileElements.forEach(element => {
    if (element && element.nodeType === Node.ELEMENT_NODE && typeof element.textContent === 'string') {
      // 确保文本内容一致 - 使用统一的格式化结果
      // 移除百分号，因为有些元素可能已经包含百分号
      const displayText = formattedPercentile.replace('%', '');
      element.textContent = displayText;
      
      // 应用统一的响应式样式
      applyResponsiveStyles(element, false);
    }
  });
  
  // 处理所有超越人数元素 - 确保在所有设备上一致显示
  allPeopleElements.forEach(element => {
    if (element && element.nodeType === Node.ELEMENT_NODE && typeof element.textContent === 'string') {
      // 统一的文本格式，避免设备差异
      // 确保格式为 "X.XX亿"
      element.textContent = formattedPeopleExceeded + '亿';
      
      // 应用统一的响应式样式
      applyResponsiveStyles(element, true);
    }
  });
  
  // 额外的保险措施：搜索包含特定文本的元素
  // 这确保即使元素ID不标准也能找到正确的元素
  const searchAndUpdateElementsByText = () => {
    // 查找世界人群占比元素
    const allElements = document.querySelectorAll('*');
    for (let i = 0; i < allElements.length; i++) {
      const element = allElements[i];
      const textContent = element.textContent || '';
      
      // 查找包含世界人群占比相关文本的元素
      if (textContent.includes('世界人群') && textContent.includes('占比')) {
        // 查找该元素内的子元素，可能是显示数字的地方
        const childElements = element.querySelectorAll('span, strong, b');
        for (let j = 0; j < childElements.length; j++) {
          const child = childElements[j];
          if (/^\d+(\.\d+)?$/.test(child.textContent)) {
            // 如果子元素只包含数字，更新它
            child.textContent = formattedPercentile.replace('%', '');
            applyResponsiveStyles(child, false);
          }
        }
      }
      
      // 查找超越人数相关文本的元素
      if (textContent.includes('超过') && textContent.includes('亿')) {
        // 查找该元素内的子元素，可能是显示数字的地方
        const childElements = element.querySelectorAll('span, strong, b');
        for (let j = 0; j < childElements.length; j++) {
          const child = childElements[j];
          if (/^\d+(\.\d+)?$/.test(child.textContent)) {
            // 如果子元素只包含数字，更新它
            child.textContent = formattedPeopleExceeded;
            applyResponsiveStyles(child, true);
          }
        }
      }
    }
  };
  
  // 执行额外的元素搜索和更新
  searchAndUpdateElementsByText();
  
  // 更新总体评价
  const overallAnalysis = app.resultAnalysis.overall[results.overallLevel];
  if (elements.result.overallAssessment && overallAnalysis) {
    elements.result.overallAssessment.innerHTML = `
      <h3 class="font-semibold text-primary mb-2">${overallAnalysis.title}</h3>
      <div class="bg-white rounded-md p-3 mb-3 border border-accent">
        <p class="text-primary text-sm font-medium">世界人群占比：您的情商水平超过了世界上<span id="overall-percentile"></span>的人群</p>
      </div>
      <p class="text-gray-700 text-sm mb-3">${overallAnalysis.description}</p>
    `;
  }
  
  // 更新总体评价中的世界人群占比百分比
  const overallPercentileElement = document.getElementById('overall-percentile');
  if (overallPercentileElement && typeof overallPercentileElement.textContent === 'string') {
    overallPercentileElement.textContent = formattedPercentile;
  }
  
  // 创建雷达图
  createRadarChart(results.sectionScores);
  
  // 更新各部分详情
  updateSectionDetails(results.sectionScores);
  
  // 返回关键指标用于调试或其他用途
  return {
    percentileBarWidth: String(Math.max(0, Math.min(100, percentileValue))) + '%',
    percentileText: formattedPercentile,
    populationCount: formattedPeopleExceeded + '亿'
  };
}

// 格式化数字（添加千位分隔符，保持适当精度）
function formatNumber(num) {
  // 确保输入是数字 - 严格的类型安全处理
  const numValue = Number(num);
  
  // 处理NaN情况 - 确保不会返回无效值
  if (isNaN(numValue)) {
    return "0";
  }
  
  // 统一使用精确的数值比较，避免设备间差异
  // 对于大于等于1亿的数字，保留2位小数
  if (numValue >= 100000000) {
    // 使用toFixed确保精度一致，然后移除末尾多余的0和小数点
    const value = (numValue / 100000000).toFixed(2);
    // 标准化的字符串处理，确保在所有设备上一致
    const cleanedValue = value.replace(/\.00$/, '').replace(/(\.[0-9])0$/, '$1');
    return cleanedValue + '亿';
  }
  // 对于大于等于100万的数字，保留1位小数
  else if (numValue >= 1000000) {
    // 使用toFixed确保精度一致，然后移除末尾多余的0
    const value = (numValue / 10000).toFixed(1);
    const cleanedValue = value.replace(/\.0$/, '');
    return cleanedValue + '万';
  }
  // 对于大于等于1万的数字，不保留小数
  else if (numValue >= 10000) {
    // 使用Math.round确保舍入一致
    const roundedValue = Math.round(numValue / 10000);
    return roundedValue + '万';
  }
  // 对于小于1万的数字，添加千位分隔符
  else {
    // 使用统一的正则表达式，确保在所有设备上一致
    // 确保转换为字符串后再应用正则
    const strValue = numValue.toString();
    // 使用标准化的正则表达式，确保在所有浏览器中表现一致
    return strValue.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
}

// 格式化百分比（确保精确到0.001%）
function formatPercentile(percentile) {
  // 确保输入是数字 - 严格的类型安全处理
  let numPercentile = 0;
  
  // 使用Number()进行严格转换，避免parseFloat的一些意外行为
  numPercentile = Number(percentile);
  
  // 明确检查NaN
  if (isNaN(numPercentile)) {
    numPercentile = 0;
  }
  
  // 限制在0-100范围内 - 确保边界值安全
  const clampedPercentile = Math.max(0, Math.min(100, numPercentile));
  
  // 格式化为0.001%精度 - 确保在所有设备上一致的精度处理
  // toFixed返回的是字符串，确保精度一致
  const formattedValue = clampedPercentile.toFixed(3);
  
  // 添加百分号
  return formattedValue + '%';
}

// 创建雷达图
function createRadarChart(sectionScores) {
  // 准备数据
  const data = {
    labels: [
      '自我认知与目标设定',
      '情绪管理与稳定性',
      '社交认知与自我接纳',
      '心理韧性与应对能力',
      '积极心态与自我激励'
    ],
    datasets: [{
      label: '您的得分',
      data: [
        sectionScores.section1.percentage,
        sectionScores.section2.percentage,
        sectionScores.section3.percentage,
        sectionScores.section4.percentage,
        sectionScores.section5.percentage
      ],
      backgroundColor: 'rgba(108, 43, 217, 0.2)',
      borderColor: 'rgba(108, 43, 217, 1)',
      pointBackgroundColor: 'rgba(108, 43, 217, 1)',
      pointBorderColor: '#fff',
      pointHoverBackgroundColor: '#fff',
      pointHoverBorderColor: 'rgba(108, 43, 217, 1)'
    }]
  };
  
  // 创建雷达图
  new Chart(elements.result.radarChart, {
    type: 'radar',
    data: data,
    options: {
      scales: {
        r: {
          angleLines: {
            display: true,
            color: 'rgba(0, 0, 0, 0.1)'
          },
          suggestedMin: 0,
          suggestedMax: 100,
          ticks: {
            stepSize: 20
          }
        }
      },
      plugins: {
        legend: {
          position: 'top',
        }
      }
    }
  });
}

// 更新各部分详情
function updateSectionDetails(sectionScores) {
  const sections = [
    { id: 'section1', name: '自我认知与目标设定' },
    { id: 'section2', name: '情绪管理与稳定性' },
    { id: 'section3', name: '社交认知与自我接纳' },
    { id: 'section4', name: '心理韧性与应对能力' },
    { id: 'section5', name: '积极心态与自我激励' }
  ];
  
  // 清空现有内容
  elements.result.dimensionDetails.innerHTML = '';
  
  // 添加各部分详情
  sections.forEach(section => {
    const score = sectionScores[section.id];
    const percentage = score.percentage;
    
    // 确定建议级别
    let suggestionLevel;
    if (percentage >= 70) {
      suggestionLevel = 'high';
    } else if (percentage >= 40) {
      suggestionLevel = 'medium';
    } else {
      suggestionLevel = 'low';
    }
    
    // 获取分析和建议
    const analysis = app.resultAnalysis.sections[section.id];
    const suggestion = analysis.suggestions[suggestionLevel];
    
    // 创建DOM元素
    const sectionElement = document.createElement('div');
    sectionElement.className = 'border-b border-gray-200 pb-4';
    sectionElement.innerHTML = `
      <div class="flex justify-between items-center mb-2">
        <h3 class="font-semibold text-gray-800">${analysis.title}</h3>
        <span class="text-primary font-bold">${percentage}%</span>
      </div>
      <div class="w-full bg-gray-200 rounded-full h-2">
        <div class="bg-primary h-2 rounded-full" style="width: ${percentage}%"></div>
      </div>
      <p class="text-sm text-gray-600 mt-2">
        ${analysis.description}
      </p>
      <p class="text-sm text-gray-700 mt-2">
        <span class="font-semibold">建议：</span>${suggestion}
      </p>
    `;
    
    elements.result.dimensionDetails.appendChild(sectionElement);
  });
}

// 重置测试
function resetTest() {
  app.currentQuestionIndex = 0;
  app.userAnswers = [];
  app.userScores = [];
  
  // 清除本地存储
  localStorage.removeItem('eqAssessmentAnswers');
  
  // 返回欢迎页
  switchPage('welcome-page');
  
  // 重置欢迎页状态
  elements.welcome.codeInput.value = '';
  elements.welcome.codeError.classList.add('hidden');
  elements.welcome.startTestBtn.disabled = true;
  elements.welcome.startTestBtn.classList.add('pulse-animation');
  
  // 重置验证状态
  app.codeVerified = false;
  localStorage.removeItem('eqAssessmentCodeVerified');
}

// 保存进度到本地存储
function saveProgress() {
  const progress = {
    userAnswers: app.userAnswers,
    userScores: app.userScores,
    currentQuestionIndex: app.currentQuestionIndex
  };
  localStorage.setItem('eqAssessmentAnswers', JSON.stringify(progress));
}

// 显示科学依据模态框
function showScienceModal() {
  const content = `
    <div class="space-y-4">
      <p>EQ情商测评国际版基于以下科学理论和研究：</p>
      <ul class="list-disc pl-5 space-y-2">
        <li>丹尼尔·戈尔曼（Daniel Goleman）的情商理论模型</li>
        <li>约翰·迈耶（John Mayer）和彼得·萨洛维（Peter Salovey）的情绪智力框架</li>
        <li>国际通用的情绪智力量表（EQ-i 2.0）</li>
        <li>大五人格理论中的神经质维度研究</li>
        <li>社会情感学习（SEL）框架</li>
      </ul>
      <p>本测评经过严格的信度和效度检验，符合心理测量学标准，可有效评估个体的情绪智力水平。</p>
    </div>
  `;
  
  showModal('科学依据', content, [
    { text: '关闭', callback: () => {}, primary: true }
  ]);
}

// 显示隐私保护模态框
function showPrivacyModal() {
  const content = `
    <div class="space-y-4">
      <p>SCL量子心理研究院重视您的隐私保护：</p>
      <ul class="list-disc pl-5 space-y-2">
        <li>您的测评数据仅用于生成个人报告，不会与任何第三方共享</li>
        <li>所有数据均采用匿名处理，无法识别个人身份</li>
        <li>测评完成后，您可以选择保存或删除您的结果</li>
        <li>我们不会收集您的个人敏感信息</li>
        <li>本地存储仅用于临时保存未完成的测评进度</li>
      </ul>
      <p>我们致力于保护您的隐私和数据安全，确保您的测评体验安全可靠。</p>
    </div>
  `;
  
  showModal('隐私保护', content, [
    { text: '关闭', callback: () => {}, primary: true }
  ]);
}

// 显示测评流程模态框
function showProcessModal() {
  const content = `
    <div class="space-y-4">
      <p>EQ情商测评国际版流程：</p>
      <ol class="list-decimal pl-5 space-y-2">
        <li>输入有效的兑换码进行验证</li>
        <li>阅读测评说明，点击"开始测评"按钮</li>
        <li>依次回答53道测评题目，每题有5个选项</li>
        <li>完成所有题目后，系统自动计算并显示结果</li>
        <li>查看详细的情商分析报告和提升建议</li>
      </ol>
      <p>测评时间约为15分钟，请在安静环境下完成，选择最符合您真实情况的选项。</p>
    </div>
  `;
  
  showModal('测评流程', content, [
    { text: '关闭', callback: () => {}, primary: true }
  ]);
}

// 处理键盘事件
function handleKeyDown(event) {
  // 在测试页面按方向键切换题目
  if (app.currentPage === 'test-page') {
    if (event.key === 'ArrowLeft') {
      goToPrevQuestion();
    } else if (event.key === 'ArrowRight') {
      goToNextQuestion();
    }
  }
  
  // 按ESC键关闭模态框
  if (event.key === 'Escape') {
    closeModal();
  }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', initApp);
