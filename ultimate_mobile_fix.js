// 移动端EQ测评结果终极修复方案 - 确保精确显示世界人群占比和超越人数
(function(window, document) {
    'use strict';
    
    // 全局对象，避免污染全局命名空间
    const UltimateMobileFix = {
        // 精确的分数-百分比-人数映射数据（25个参考点）
        REFERENCE_DATA: [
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
            { minScore: 55, percentile: 2.3, peopleExceeded: 1.93 }
        ],
        
        // 全局人口基数（84亿）
        GLOBAL_POPULATION: 84,
        
        // 配置选项
        config: {
            // DOM选择器配置
            percentileSelectors: [
                // ID选择器 - 全面覆盖所有可能的ID命名
                '#world-percentile', '#worldPercentile', '#percentile-value', '#world_percentile', 
                '#percentile', '#global-percentile', '#percentile-text', '#population-percentile',
                '#percentile-display', '#percentile-number', '#percentile-data', '#people-percentile',
                '#global-ranking', '#world-ranking', '#percentile-value-only',
                
                // 类选择器 - 覆盖常见的类名模式
                '.percentile-value', '.world-ranking', '.percentile-display', '.percentile-data',
                '.world-percentile', '.global-percentile', '.population-percentile',
                '.percentile-number', '.ranking-percentile', '.result-percentile',
                
                // 属性选择器 - 覆盖数据属性
                '[data-percentile]', '[data-world-percentile]', '[data-global-percentile]',
                '[data-ranking-percentile]', '[data-percentile-value]'
            ],
            
            peopleSelectors: [
                // ID选择器 - 全面覆盖所有可能的ID命名
                '#population-count', '#peopleExceeded', '#people-exceeded', '#population_exceeded',
                '#people-behind', '#exceeded-population', '#people-count', '#exceeded-people',
                '#population-figure', '#people-figure', '#exceeded-population-count',
                '#exceeded-number', '#people-number', '#population-number',
                
                // 类选择器 - 覆盖常见的类名模式
                '.people-exceeded', '.population-display', '.exceeded-population',
                '.people-count', '.population-count', '.exceeded-people',
                '.population-figure', '.people-figure', '.result-population',
                
                // 属性选择器 - 覆盖数据属性
                '[data-people-exceeded]', '[data-population-count]', '[data-exceeded-people]',
                '[data-population-figure]', '[data-people-count]'
            ],
            
            // 更新间隔（毫秒）
            updateInterval: 500,
            
            // 调试模式
            debug: true,
            
            // 强制移动模式
            forceMobile: false,
            
            // 重试次数
            maxRetries: 3,
            
            // 重试间隔（毫秒）
            retryInterval: 1000,
            
            // 结果页面URL模式
            resultPagePatterns: ['result', 'score', 'assessment']
        },
        
        // 内部状态
        state: {
            isMobile: false,
            isInitialized: false,
            currentScore: null,
            lastUpdateTime: 0,
            updateTimer: null,
            retries: 0
        },
        
        // 日志函数
        log: function(message) {
            if (this.config.debug && window.console) {
                console.log('[UltimateMobileFix]', message);
            }
        },
        
        // 错误日志函数
        error: function(message, error) {
            if (this.config.debug && window.console) {
                console.error('[UltimateMobileFix]', message, error || '');
            }
        },
        
        // 检测移动设备
        isMobile: function() {
            if (this.config.forceMobile) {
                return true;
            }
            
            // 综合多种检测方法，确保准确性
            const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
                            window.innerWidth <= 768 ||
                            (window.matchMedia && window.matchMedia('(max-width: 768px)').matches) ||
                            (navigator.maxTouchPoints > 0);
            
            return isMobile;
        },
        
        // 强制移动模式
        forceMobile: function(force) {
            this.config.forceMobile = !!force;
            this.state.isMobile = this.isMobile();
            this.log('强制移动模式:', this.config.forceMobile);
            return this;
        },
        
        // 配置方法
        configure: function(options) {
            if (typeof options === 'object' && options !== null) {
                Object.assign(this.config, options);
                this.state.isMobile = this.isMobile();
                this.log('配置已更新:', options);
            }
            return this;
        },
        
        // 精确计算结果
        calculateResults: function(score) {
            // 严格类型检查和边界处理
            let numScore = Number(score);
            
            if (isNaN(numScore)) {
                this.error('无效的分数输入:', score);
                return { percentile: 0, peopleExceeded: 0 };
            }
            
            // 限制分数范围
            numScore = Math.max(0, Math.min(174, numScore));
            
            // 使用精确映射数据计算百分位和超越人数
            let percentile = 0;
            let peopleExceeded = 0;
            
            // 精确匹配检查
            const exactMatch = this.REFERENCE_DATA.find(item => item.minScore === numScore);
            
            if (exactMatch) {
                // 精确匹配时直接使用映射值
                percentile = exactMatch.percentile;
                peopleExceeded = exactMatch.peopleExceeded;
                this.log(`分数 ${numScore} 精确匹配: ${percentile}%, ${peopleExceeded}亿`);
            } else {
                // 边界情况处理
                const firstMapping = this.REFERENCE_DATA[0];
                const lastMapping = this.REFERENCE_DATA[this.REFERENCE_DATA.length - 1];
                
                if (numScore >= firstMapping.minScore) {
                    // 分数高于或等于最高映射点
                    percentile = firstMapping.percentile;
                    peopleExceeded = firstMapping.peopleExceeded;
                    this.log(`分数 ${numScore} 使用最高映射点: ${percentile}%, ${peopleExceeded}亿`);
                } else if (numScore <= lastMapping.minScore) {
                    // 分数低于或等于最低映射点
                    percentile = lastMapping.percentile;
                    peopleExceeded = lastMapping.peopleExceeded;
                    this.log(`分数 ${numScore} 使用最低映射点: ${percentile}%, ${peopleExceeded}亿`);
                } else {
                    // 查找区间并进行精确线性插值
                    let found = false;
                    
                    for (let i = 0; i < this.REFERENCE_DATA.length - 1; i++) {
                        const current = this.REFERENCE_DATA[i];
                        const next = this.REFERENCE_DATA[i + 1];
                        
                        if (numScore <= current.minScore && numScore >= next.minScore) {
                            // 找到正确的区间
                            const scoreDiff = current.minScore - next.minScore;
                            const scoreRatio = scoreDiff !== 0 ? (numScore - next.minScore) / scoreDiff : 0;
                            
                            // 精确计算百分比插值
                            percentile = next.percentile + (current.percentile - next.percentile) * scoreRatio;
                            
                            // 精确计算超越人数插值
                            peopleExceeded = next.peopleExceeded + (current.peopleExceeded - next.peopleExceeded) * scoreRatio;
                            
                            found = true;
                            this.log(`分数 ${numScore} 区间插值: ${percentile}%, ${peopleExceeded}亿`);
                            break;
                        }
                    }
                    
                    // 如果插值失败，使用最接近的值（额外的安全措施）
                    if (!found) {
                        let closest = this.REFERENCE_DATA[0];
                        let minDiff = Math.abs(closest.minScore - numScore);
                        
                        for (let i = 1; i < this.REFERENCE_DATA.length; i++) {
                            const diff = Math.abs(this.REFERENCE_DATA[i].minScore - numScore);
                            if (diff < minDiff) {
                                minDiff = diff;
                                closest = this.REFERENCE_DATA[i];
                            }
                        }
                        
                        percentile = closest.percentile;
                        peopleExceeded = closest.peopleExceeded;
                        this.log(`分数 ${numScore} 使用最接近值: ${percentile}%, ${peopleExceeded}亿`);
                    }
                }
            }
            
            // 确保精度和范围限制
            percentile = Math.max(0, Math.min(100, percentile));
            peopleExceeded = Math.max(0, Math.min(this.GLOBAL_POPULATION, peopleExceeded));
            
            // 确保精度一致
            percentile = parseFloat(percentile.toFixed(3));
            peopleExceeded = parseFloat(peopleExceeded.toFixed(2));
            
            return { percentile, peopleExceeded };
        },
        
        // 格式化百分比（确保精确到0.001%）
        formatPercentile: function(percentile) {
            // 严格类型检查
            const numPercentile = Number(percentile);
            
            if (isNaN(numPercentile)) {
                this.error('无效的百分位输入:', percentile);
                return '0.000%';
            }
            
            // 限制范围
            const clampedPercentile = Math.max(0, Math.min(100, numPercentile));
            
            // 格式化为0.001%精度
            return clampedPercentile.toFixed(3) + '%';
        },
        
        // 格式化数字（处理大数字，确保亿级显示）
        formatNumber: function(number) {
            // 严格类型检查
            const numValue = Number(number);
            
            if (isNaN(numValue)) {
                this.error('无效的数字输入:', number);
                return '0.00亿';
            }
            
            // 对于超越人数，统一格式化为X.XX亿
            return numValue.toFixed(2);
        },
        
        // 扩展的DOM元素选择器
        selectElements: function(selectors) {
            const elements = [];
            
            selectors.forEach(selector => {
                try {
                    // 尝试使用不同的选择器策略
                    let selectedElements = [];
                    
                    if (selector.startsWith('#')) {
                        // ID选择器
                        const element = document.getElementById(selector.substring(1));
                        if (element) selectedElements.push(element);
                    } else if (selector.startsWith('.')) {
                        // 类选择器
                        selectedElements = Array.from(document.querySelectorAll(selector));
                    } else if (selector.startsWith('[')) {
                        // 属性选择器
                        selectedElements = Array.from(document.querySelectorAll(selector));
                    }
                    
                    // 添加找到的元素
                    selectedElements.forEach(element => {
                        if (element && !elements.includes(element)) {
                            elements.push(element);
                        }
                    });
                } catch (e) {
                    this.error('选择器执行错误:', selector, e);
                }
            });
            
            return elements;
        },
        
        // 高级文本内容查找
        findElementsByText: function(patterns, elementTypes = ['span', 'strong', 'b', 'p', 'div']) {
            const elements = [];
            const allElements = [];
            
            // 收集所有指定类型的元素
            elementTypes.forEach(type => {
                const typeElements = Array.from(document.getElementsByTagName(type));
                allElements.push(...typeElements);
            });
            
            // 检查每个元素的文本内容
            allElements.forEach(element => {
                const text = (element.textContent || '').toLowerCase().trim();
                
                // 检查是否匹配任何模式
                for (const pattern of patterns) {
                    if (typeof pattern === 'string') {
                        if (text.includes(pattern.toLowerCase())) {
                            if (!elements.includes(element)) {
                                elements.push(element);
                            }
                            break;
                        }
                    } else if (pattern instanceof RegExp) {
                        if (pattern.test(text)) {
                            if (!elements.includes(element)) {
                                elements.push(element);
                            }
                            break;
                        }
                    }
                }
            });
            
            return elements;
        },
        
        // 应用移动设备特定样式
        applyMobileStyles: function(element, isPeopleElement = false) {
            try {
                // 移除所有可能的内联样式，避免冲突
                element.style.cssText = '';
                
                // 基础样式 - 确保清晰可见
                element.style.fontWeight = 'bold';
                element.style.color = '#6c2bd9';
                element.style.textAlign = 'center';
                element.style.display = 'block';
                element.style.margin = '0 auto';
                element.style.fontFamily = 'inherit';
                element.style.lineHeight = '1.2';
                element.style.textShadow = '0 1px 2px rgba(0,0,0,0.1)';
                
                // 移动端特定字体大小和间距
                const fontSize = isPeopleElement ? '18px' : '20px';
                element.style.fontSize = fontSize;
                element.style.padding = '4px 8px';
                element.style.borderRadius = '4px';
                element.style.backgroundColor = 'rgba(108, 43, 217, 0.05)';
                
                // 添加专用类名便于CSS控制
                element.classList.add('ultimate-mobile-fix');
                element.classList.add(isPeopleElement ? 'people-value' : 'percentile-value');
                
                // 确保元素可见
                element.style.visibility = 'visible';
                element.style.opacity = '1';
                element.style.position = 'relative';
                
            } catch (e) {
                this.error('应用样式失败:', element, e);
            }
        },
        
        // 更新DOM元素
        updateElements: function(score) {
            try {
                // 验证分数
                const numScore = Number(score);
                if (isNaN(numScore) || numScore < 0 || numScore > 174) {
                    this.error('无效的分数:', score);
                    return false;
                }
                
                this.state.currentScore = numScore;
                this.log('更新元素分数:', numScore);
                
                // 计算结果
                const results = this.calculateResults(numScore);
                const formattedPercentile = this.formatPercentile(results.percentile).replace('%', '');
                const formattedPeople = this.formatNumber(results.peopleExceeded);
                
                // 1. 使用配置的选择器查找元素
                const percentileElements = this.selectElements(this.config.percentileSelectors);
                const peopleElements = this.selectElements(this.config.peopleSelectors);
                
                // 2. 如果选择器找不到足够的元素，使用文本内容查找作为补充
                if (percentileElements.length === 0) {
                    this.log('使用文本内容查找百分比元素');
                    const textPatterns = ['世界人群', '占比', '百分比', '超过', '%'];
                    const textElements = this.getElementsByText(textPatterns);
                    percentileElements.push(...textElements);
                }
                
                if (peopleElements.length === 0) {
                    this.log('使用文本内容查找人数元素');
                    const textPatterns = ['超过', '亿', '人', '人数', '人口'];
                    const textElements = this.getElementsByText(textPatterns);
                    peopleElements.push(...textElements);
                }
                
                // 3. 搜索页面上所有包含数字的元素，作为最后的手段
                if (percentileElements.length === 0 || peopleElements.length === 0) {
                    this.log('使用数字模式查找元素');
                    const numberElements = this.getElementsByText([/^\d+(\.\d+)?$/]);
                    
                    // 尝试识别哪个数字元素应该显示百分比，哪个显示人数
                    if (numberElements.length >= 1) {
                        if (percentileElements.length === 0) {
                            percentileElements.push(numberElements[0]);
                        }
                        if (peopleElements.length === 0 && numberElements.length >= 2) {
                            peopleElements.push(numberElements[1]);
                        }
                    }
                }
                
                // 4. 查找可能包含结果的容器元素
                if (percentileElements.length === 0 || peopleElements.length === 0) {
                    this.log('查找结果容器元素');
                    const resultContainers = this.getElementsByText(['结果', '分析', '测评', '报告']);
                    
                    resultContainers.forEach(container => {
                        // 在容器内查找所有子元素
                        const childElements = Array.from(container.getElementsByTagName('*'));
                        childElements.forEach(child => {
                            if (child.textContent && /\d+/.test(child.textContent)) {
                                if (percentileElements.length === 0 && /\d+(\.\d{3})?/.test(child.textContent)) {
                                    percentileElements.push(child);
                                } else if (peopleElements.length === 0 && /\d+(\.\d{2})?/.test(child.textContent)) {
                                    peopleElements.push(child);
                                }
                            }
                        });
                    });
                }
                
                // 更新百分比元素
                let percentileUpdated = false;
                percentileElements.forEach((element, index) => {
                    try {
                        // 保存原始内容用于调试
                        const originalContent = element.textContent;
                        
                        // 更新文本内容
                        element.textContent = formattedPercentile;
                        
                        // 应用移动端样式
                        this.applyMobileStyles(element, false);
                        
                        percentileUpdated = true;
                        this.log(`已更新百分比元素 #${index}:`, originalContent, '->', formattedPercentile);
                    } catch (e) {
                        this.error('更新百分比元素失败:', element, e);
                    }
                });
                
                // 更新人数元素
                let peopleUpdated = false;
                peopleElements.forEach((element, index) => {
                    try {
                        // 保存原始内容用于调试
                        const originalContent = element.textContent;
                        
                        // 更新文本内容（包含"亿"单位）
                        element.textContent = formattedPeople + '亿';
                        
                        // 应用移动端样式
                        this.applyMobileStyles(element, true);
                        
                        peopleUpdated = true;
                        this.log(`已更新人数元素 #${index}:`, originalContent, '->', formattedPeople + '亿');
                    } catch (e) {
                        this.error('更新人数元素失败:', element, e);
                    }
                });
                
                // 特殊处理：查找并更新包含"超过X%的人"格式的文本
                try {
                    const allTextElements = document.querySelectorAll('p, span, div, h1, h2, h3, h4, h5, h6');
                    Array.from(allTextElements).forEach(element => {
                        const text = element.textContent || '';
                        const percentRegex = /超过(\d+(\.\d+)?)%的人/;
                        const match = text.match(percentRegex);
                        
                        if (match) {
                            const newText = text.replace(percentRegex, `超过${formattedPercentile}%的人`);
                            element.textContent = newText;
                            this.log('已更新百分比文本:', text, '->', newText);
                        }
                    });
                } catch (e) {
                    this.error('更新百分比文本失败:', e);
                }
                
                // 特殊处理：查找并更新包含"超过X亿人"格式的文本
                try {
                    const allTextElements = document.querySelectorAll('p, span, div, h1, h2, h3, h4, h5, h6');
                    Array.from(allTextElements).forEach(element => {
                        const text = element.textContent || '';
                        const peopleRegex = /超过(\d+(\.\d+)?)亿/;
                        const match = text.match(peopleRegex);
                        
                        if (match) {
                            const newText = text.replace(peopleRegex, `超过${formattedPeople}亿`);
                            element.textContent = newText;
                            this.log('已更新人数文本:', text, '->', newText);
                        }
                    });
                } catch (e) {
                    this.error('更新人数文本失败:', e);
                }
                
                // 记录更新状态
                this.state.lastUpdateTime = Date.now();
                
                // 检查是否需要重试
                if (!percentileUpdated || !peopleUpdated) {
                    this.state.retries++;
                    
                    if (this.state.retries <= this.config.maxRetries) {
                        this.log(`更新不完全，${this.state.retries}/${this.config.maxRetries} 秒后重试...`);
                        
                        setTimeout(() => {
                            this.updateElements(score);
                        }, this.config.retryInterval);
                    } else {
                        this.error('达到最大重试次数，无法完全更新所有元素');
                    }
                } else {
                    // 重置重试计数
                    this.state.retries = 0;
                    this.log('所有元素更新完成');
                }
                
                return percentileUpdated && peopleUpdated;
                
            } catch (e) {
                this.error('更新元素过程中发生错误:', e);
                return false;
            }
        },
        
        // 查找页面中的分数
        findScore: function() {
            try {
                // 方法1: 查找ID中包含score的元素
                const scoreElements = document.querySelectorAll('[id*="score"], [class*="score"]');
                
                for (const element of scoreElements) {
                    const text = element.textContent || '';
                    const scoreMatch = text.match(/^(\d{1,3})$/); // 匹配1-3位数字
                    
                    if (scoreMatch) {
                        const score = parseInt(scoreMatch[1], 10);
                        if (score >= 0 && score <= 174) {
                            this.log('找到分数:', score);
                            return score;
                        }
                    }
                }
                
                // 方法2: 查找所有包含数字的元素
                const numberElements = document.querySelectorAll('*');
                
                for (const element of numberElements) {
                    const text = (element.textContent || '').trim();
                    const scoreMatch = text.match(/^(\d{1,3})$/);
                    
                    if (scoreMatch) {
                        const score = parseInt(scoreMatch[1], 10);
                        if (score >= 0 && score <= 174) {
                            // 检查元素的上下文，确保它是分数
                            const parentText = (element.parentElement?.textContent || '').toLowerCase();
                            if (parentText.includes('总分') || parentText.includes('得分') || parentText.includes('score')) {
                                this.log('在上下文中找到分数:', score);
                                return score;
                            }
                        }
                    }
                }
                
                // 方法3: 检查URL参数
                const urlParams = new URLSearchParams(window.location.search);
                const scoreParam = urlParams.get('score');
                if (scoreParam) {
                    const score = parseInt(scoreParam, 10);
                    if (!isNaN(score) && score >= 0 && score <= 174) {
                        this.log('从URL参数找到分数:', score);
                        return score;
                    }
                }
                
                // 方法4: 检查localStorage或sessionStorage
                const storedScore = localStorage.getItem('assessmentScore') || sessionStorage.getItem('assessmentScore');
                if (storedScore) {
                    const score = parseInt(storedScore, 10);
                    if (!isNaN(score) && score >= 0 && score <= 174) {
                        this.log('从存储中找到分数:', score);
                        return score;
                    }
                }
                
                this.log('未找到分数');
                return null;
                
            } catch (e) {
                this.error('查找分数失败:', e);
                return null;
            }
        },
        
        // 检测是否在结果页面
        isResultPage: function() {
            try {
                const pathname = window.location.pathname.toLowerCase();
                const search = window.location.search.toLowerCase();
                const title = document.title.toLowerCase();
                
                // 检查URL路径
                for (const pattern of this.config.resultPagePatterns) {
                    if (pathname.includes(pattern) || search.includes(pattern)) {
                        return true;
                    }
                }
                
                // 检查页面标题
                for (const pattern of ['结果', '分数', '报告', '测评', 'assessment', 'result', 'score']) {
                    if (title.includes(pattern)) {
                        return true;
                    }
                }
                
                // 检查页面内容
                const pageText = document.body.textContent.toLowerCase();
                if (pageText.includes('测评结果') || pageText.includes('情商得分') || pageText.includes('分析报告')) {
                    return true;
                }
                
                // 检查是否存在结果相关元素
                const resultElements = document.querySelectorAll(
                    '[id*="result"], [class*="result"], [id*="report"], [class*="report"]'
                );
                
                return resultElements.length > 0;
                
            } catch (e) {
                this.error('检测结果页面失败:', e);
                return false;
            }
        },
        
        // 监控DOM变化
        monitorDOMChanges: function() {
            try {
                // 使用MutationObserver监控DOM变化
                const observer = new MutationObserver((mutations) => {
                    // 检查是否有新的元素添加或文本内容变化
                    let contentChanged = false;
                    
                    mutations.forEach(mutation => {
                        if (mutation.type === 'childList' || mutation.type === 'characterData') {
                            contentChanged = true;
                        }
                    });
                    
                    // 如果内容变化并且已经初始化，重新尝试更新元素
                    if (contentChanged && this.state.isInitialized) {
                        this.log('检测到DOM变化，重新尝试更新');
                        
                        // 使用防抖避免频繁更新
                        clearTimeout(this.state.updateTimer);
                        this.state.updateTimer = setTimeout(() => {
                            if (this.state.currentScore) {
                                this.updateElements(this.state.currentScore);
                            } else {
                                const score = this.findScore();
                                if (score !== null) {
                                    this.updateElements(score);
                                }
                            }
                        }, this.config.updateInterval);
                    }
                });
                
                // 配置并启动观察者
                observer.observe(document.body, {
                    childList: true,
                    subtree: true,
                    characterData: true,
                    characterDataOldValue: true
                });
                
                this.log('DOM变化监控已启动');
                
                return observer;
                
            } catch (e) {
                this.error('监控DOM变化失败:', e);
                return null;
            }
        },
        
        // 初始化
        init: function() {
            try {
                // 检查是否已经初始化
                if (this.state.isInitialized) {
                    this.log('已经初始化');
                    return this;
                }
                
                // 检测移动设备
                this.state.isMobile = this.isMobile();
                
                if (!this.state.isMobile && !this.config.forceMobile) {
                    this.log('非移动设备，跳过修复');
                    return this;
                }
                
                this.log('开始初始化移动端修复...');
                
                // 检查是否在结果页面
                if (!this.isResultPage()) {
                    // 不是结果页面，但仍然监控页面变化
                    this.log('当前不是结果页面，但将继续监控');
                    
                    // 监控URL变化
                    let lastUrl = window.location.href;
                    setInterval(() => {
                        if (window.location.href !== lastUrl) {
                            lastUrl = window.location.href;
                            this.log('URL变化:', lastUrl);
                            
                            if (this.isResultPage()) {
                                setTimeout(() => {
                                    this.initializeOnResultPage();
                                }, 500);
                            }
                        }
                    }, 200);
                    
                    return this;
                }
                
                // 在结果页面初始化
                this.initializeOnResultPage();
                
                return this;
                
            } catch (e) {
                this.error('初始化失败:', e);
                return this;
            }
        },
        
        // 在结果页面初始化
        initializeOnResultPage: function() {
            try {
                this.log('在结果页面初始化...');
                
                // 查找分数
                const score = this.findScore();
                
                if (score !== null) {
                    this.log('找到分数，开始更新元素:', score);
                    
                    // 初始更新
                    this.updateElements(score);
                    
                    // 设置定时更新作为额外保障
                    setInterval(() => {
                        this.log('定时更新检查');
                        this.updateElements(score);
                    }, 3000); // 每3秒更新一次
                } else {
                    // 没有找到分数，设置轮询
                    this.log('未找到分数，开始轮询...');
                    
                    const pollInterval = setInterval(() => {
                        const foundScore = this.findScore();
                        
                        if (foundScore !== null) {
                            clearInterval(pollInterval);
                            this.log('轮询找到分数:', foundScore);
                            this.updateElements(foundScore);
                        }
                    }, 500);
                    
                    // 30秒后停止轮询
                    setTimeout(() => {
                        clearInterval(pollInterval);
                        this.log('轮询超时');
                    }, 30000);
                }
                
                // 启动DOM监控
                this.monitorDOMChanges();
                
                // 标记为已初始化
                this.state.isInitialized = true;
                
                // 添加CSS样式规则
                this.addCSSRules();
                
                this.log('初始化完成');
                
            } catch (e) {
                this.error('结果页面初始化失败:', e);
            }
        },
        
        // 添加CSS规则
        addCSSRules: function() {
            try {
                // 检查是否已经添加了样式
                if (document.getElementById('ultimate-mobile-fix-css')) {
                    return;
                }
                
                // 创建样式元素
                const style = document.createElement('style');
                style.id = 'ultimate-mobile-fix-css';
                style.textContent = `
                    /* 移动端EQ测评结果修复样式 */
                    .ultimate-mobile-fix {
                        transition: all 0.3s ease;
                    }
                    
                    .ultimate-mobile-fix.percentile-value {
                        font-weight: bold !important;
                        color: #6c2bd9 !important;
                        text-align: center !important;
                        display: block !important;
                        margin: 0 auto !important;
                    }
                    
                    .ultimate-mobile-fix.people-value {
                        font-weight: bold !important;
                        color: #6c2bd9 !important;
                        text-align: center !important;
                        display: block !important;
                        margin: 0 auto !important;
                    }
                    
                    /* 响应式设计 */
                    @media (max-width: 768px) {
                        .ultimate-mobile-fix {
                            font-size: 18px !important;
                            padding: 4px 8px !important;
                        }
                        
                        .percentile-value {
                            font-size: 20px !important;
                        }
                        
                        .people-value {
                            font-size: 18px !important;
                        }
                    }
                    
                    /* 高对比度模式支持 */
                    @media (prefers-contrast: high) {
                        .ultimate-mobile-fix {
                            color: #4a1a96 !important;
                            background-color: rgba(255, 255, 255, 0.8) !important;
                            border: 1px solid #6c2bd9 !important;
                        }
                    }
                    
                    /* 减少动画，提升性能 */
                    @media (prefers-reduced-motion: reduce) {
                        .ultimate-mobile-fix {
                            transition: none !important;
                        }
                    }
                `;
                
                // 添加到头部
                document.head.appendChild(style);
                
                this.log('CSS样式已添加');
                
            } catch (e) {
                this.error('添加CSS规则失败:', e);
            }
        },
        
        // 验证修复
        verifyFix: function() {
            try {
                const score = this.state.currentScore || this.findScore();
                
                if (score === null) {
                    return {
                        success: false,
                        message: '无法找到分数'
                    };
                }
                
                // 检查关键元素是否已更新
                const percentileElements = this.selectElements(this.config.percentileSelectors);
                const peopleElements = this.selectElements(this.config.peopleSelectors);
                
                const hasUpdatedElements = percentileElements.length > 0 || peopleElements.length > 0;
                
                return {
                    success: hasUpdatedElements,
                    score: score,
                    percentileElements: percentileElements.length,
                    peopleElements: peopleElements.length,
                    isMobile: this.state.isMobile,
                    isInitialized: this.state.isInitialized,
                    message: hasUpdatedElements ? '修复已应用' : '未找到可更新的元素'
                };
                
            } catch (e) {
                this.error('验证修复失败:', e);
                return {
                    success: false,
                    message: '验证过程中发生错误'
                };
            }
        },
        
        // 手动修复指定分数
        fixScore: function(score) {
            this.log('手动修复分数:', score);
            return this.updateElements(score);
        },
        
        // 重置修复
        reset: function() {
            try {
                this.state = {
                    isMobile: this.isMobile(),
                    isInitialized: false,
                    currentScore: null,
                    lastUpdateTime: 0,
                    updateTimer: null,
                    retries: 0
                };
                
                this.log('修复已重置');
                return this;
            } catch (e) {
                this.error('重置失败:', e);
                return this;
            }
        }
    };
    
    // 暴露到全局
    window.UltimateMobileFix = UltimateMobileFix;
    
    // 自动初始化（如果在移动设备上）
    if (typeof document !== 'undefined' && document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            UltimateMobileFix.init();
        });
    } else if (typeof document !== 'undefined') {
        // 立即初始化
        setTimeout(() => {
            UltimateMobileFix.init();
        }, 0);
    }
    
})(window, document);