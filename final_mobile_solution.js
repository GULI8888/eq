// 最终移动端EQ测评结果精确修复解决方案
// 针对世界人群占比和超越人数计算显示错误的全面修复

(function() {
    'use strict';
    
    // 精确的分数-百分比映射数据
    const PERCENTILE_MAPPING = [
        { score: 0, percentile: 0 },
        { score: 5, percentile: 0.5 },
        { score: 10, percentile: 1 },
        { score: 20, percentile: 2 },
        { score: 30, percentile: 3 },
        { score: 40, percentile: 4 },
        { score: 50, percentile: 5 },
        { score: 60, percentile: 6 },
        { score: 70, percentile: 7 },
        { score: 80, percentile: 8 },
        { score: 89, percentile: 9 },
        { score: 90, percentile: 10 },
        { score: 95, percentile: 20 },
        { score: 100, percentile: 30 },
        { score: 105, percentile: 35 },
        { score: 110, percentile: 40 },
        { score: 115, percentile: 45 },
        { score: 120, percentile: 48 },
        { score: 129, percentile: 50 },
        { score: 130, percentile: 50 },
        { score: 135, percentile: 60 },
        { score: 140, percentile: 70 },
        { score: 145, percentile: 80 },
        { score: 149, percentile: 85 },
        { score: 150, percentile: 86 },
        { score: 155, percentile: 90 },
        { score: 160, percentile: 93 },
        { score: 165, percentile: 95 },
        { score: 170, percentile: 97 },
        { score: 175, percentile: 98 },
        { score: 180, percentile: 99 }
    ];
    
    // 全球人口基数（84亿）
    const GLOBAL_POPULATION = 8400000000;
    
    // 精确计算百分位数的函数
    function calculatePercentile(score) {
        // 类型检查和边界处理
        if (typeof score !== 'number' || isNaN(score)) {
            return 0;
        }
        
        // 边界情况处理
        if (score <= 0) return 0;
        if (score >= 180) return 99;
        
        // 查找分数所在的区间
        for (let i = 0; i < PERCENTILE_MAPPING.length - 1; i++) {
            const lower = PERCENTILE_MAPPING[i];
            const upper = PERCENTILE_MAPPING[i + 1];
            
            if (score >= lower.score && score <= upper.score) {
                // 线性插值计算精确百分位数
                const ratio = (score - lower.score) / (upper.score - lower.score);
                const percentile = lower.percentile + ratio * (upper.percentile - lower.percentile);
                return Math.round(percentile * 1000) / 1000; // 精确到0.001%
            }
        }
        
        return 0; // 默认返回
    }
    
    // 计算超越人数
    function calculatePeopleExceeded(percentile) {
        // 超越人数 = 全球人口 * (1 - 百分位/100)
        const peopleExceeded = GLOBAL_POPULATION * (1 - percentile / 100);
        return Math.round(peopleExceeded);
    }
    
    // 格式化数字（处理大数字，特别是亿级数字）
    function formatNumber(num) {
        if (typeof num !== 'number' || isNaN(num)) {
            return '0';
        }
        
        // 处理大数字
        if (num >= 100000000) { // 亿级数字
            const billions = num / 100000000;
            return billions.toFixed(2).replace(/\.00$/, '') + '亿';
        } else if (num >= 10000) { // 万级数字
            const tenThousands = num / 10000;
            return tenThousands.toFixed(2).replace(/\.00$/, '') + '万';
        } else {
            // 添加千位分隔符
            return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        }
    }
    
    // 格式化百分位数
    function formatPercentile(percentile) {
        if (typeof percentile !== 'number' || isNaN(percentile)) {
            return '0.00%';
        }
        
        // 确保百分位数在有效范围内
        const safePercentile = Math.max(0, Math.min(99, percentile));
        
        // 保留两位小数显示
        return safePercentile.toFixed(2) + '%';
    }
    
    // 扩展的DOM元素选择器
    function selectElements() {
        const allElements = [];
        
        // ID选择器
        const ids = [
            'percentileDisplay', 'peopleExceededDisplay', 'resultPercentile', 
            'exceededCount', 'worldRanking', 'percentileScore', 
            'abovePeople', 'rankingDisplay'
        ];
        
        ids.forEach(id => {
            const el = document.getElementById(id);
            if (el) allElements.push(el);
        });
        
        // 类选择器
        const classes = [
            '.percentile-text', '.people-count', '.world-ranking', 
            '.result-stat', '.exceeded-people', '.percentile-value',
            '.ranking-stat', '.score-percentile'
        ];
        
        classes.forEach(className => {
            const elements = document.querySelectorAll(className);
            elements.forEach(el => allElements.push(el));
        });
        
        // 属性选择器
        const attributes = [
            '[data-percentile]', '[data-people-exceeded]', '[data-ranking]',
            '[role="percentile"]', '[role="ranking"]'
        ];
        
        attributes.forEach(attr => {
            const elements = document.querySelectorAll(attr);
            elements.forEach(el => allElements.push(el));
        });
        
        // 文本内容查找
        const textPatterns = [
            /[0-9.]+%/g, // 百分比模式
            /[0-9.,]+[千万亿]?/g, // 数字模式
            /超越[0-9.,]+[千万亿]?人/g // 超越人数模式
        ];
        
        // 收集所有可能包含相关文本的元素
        const potentialElements = document.querySelectorAll('p, span, div, h1, h2, h3, h4, h5, h6');
        potentialElements.forEach(el => {
            const text = el.textContent || el.innerText;
            for (const pattern of textPatterns) {
                if (pattern.test(text)) {
                    allElements.push(el);
                    break;
                }
            }
        });
        
        return allElements;
    }
    
    // 智能更新DOM元素内容
    function updateElementsWithResults(score) {
        const percentile = calculatePercentile(score);
        const peopleExceeded = calculatePeopleExceeded(percentile);
        const formattedPercentile = formatPercentile(percentile);
        const formattedPeopleExceeded = formatNumber(peopleExceeded);
        
        // 获取所有可能的元素
        const elements = selectElements();
        
        // 为每个元素应用智能更新
        elements.forEach(element => {
            const originalText = element.textContent || element.innerText;
            let updatedText = originalText;
            
            // 智能文本替换
            updatedText = updatedText.replace(/[0-9.]+%/g, formattedPercentile);
            updatedText = updatedText.replace(/超越[0-9.,]+[千万亿]?人/g, `超越${formattedPeopleExceeded}人`);
            
            // 检查是否包含百分比或人数相关文本
            if (originalText !== updatedText || 
                element.getAttribute('data-percentile') !== null || 
                element.getAttribute('data-people-exceeded') !== null) {
                
                // 更新文本内容
                if (element.textContent !== undefined) {
                    element.textContent = updatedText;
                } else if (element.innerText !== undefined) {
                    element.innerText = updatedText;
                }
                
                // 设置数据属性便于后续追踪
                element.setAttribute('data-percentile', percentile);
                element.setAttribute('data-people-exceeded', peopleExceeded);
                element.setAttribute('data-score', score);
                
                // 添加视觉指示器（可选）
                element.style.color = '#1a73e8';
                element.style.fontWeight = 'bold';
            }
        });
        
        console.log(`已更新DOM元素：分数=${score}，百分位=${formattedPercentile}，超越人数=${formattedPeopleExceeded}`);
        return { percentile, peopleExceeded, formattedPercentile, formattedPeopleExceeded };
    }
    
    // 检测移动设备
    function isMobileDevice() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }
    
    // 监控DOM变化
    function monitorDOMChanges() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach(mutation => {
                // 检查是否有新元素添加
                if (mutation.addedNodes.length > 0) {
                    // 尝试获取当前分数（假设在某个元素中存在）
                    const scoreElement = document.querySelector('#totalScore, .total-score, [data-score]');
                    if (scoreElement) {
                        const scoreText = scoreElement.textContent || scoreElement.innerText;
                        const scoreMatch = scoreText.match(/\d+/);
                        if (scoreMatch) {
                            const score = parseInt(scoreMatch[0], 10);
                            updateElementsWithResults(score);
                        }
                    }
                }
            });
        });
        
        // 开始监控
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
        
        return observer;
    }
    
    // 修复原生calculateResults函数
    function patchOriginalCalculateResults() {
        if (window.calculateResults) {
            const originalCalculateResults = window.calculateResults;
            window.calculateResults = function(...args) {
                const result = originalCalculateResults.apply(this, args);
                // 尝试提取分数
                let score;
                if (result && typeof result === 'object' && 'score' in result) {
                    score = result.score;
                } else if (typeof result === 'number') {
                    score = result;
                } else {
                    // 尝试从DOM获取
                    const scoreElement = document.querySelector('#totalScore, .total-score');
                    if (scoreElement) {
                        const scoreText = scoreElement.textContent || scoreElement.innerText;
                        const scoreMatch = scoreText.match(/\d+/);
                        if (scoreMatch) {
                            score = parseInt(scoreMatch[0], 10);
                        }
                    }
                }
                
                // 如果找到分数，应用修复
                if (typeof score === 'number' && !isNaN(score)) {
                    updateElementsWithResults(score);
                }
                
                return result;
            };
        }
    }
    
    // 修复原生displayResults函数
    function patchOriginalDisplayResults() {
        if (window.displayResults) {
            const originalDisplayResults = window.displayResults;
            window.displayResults = function(...args) {
                const result = originalDisplayResults.apply(this, args);
                
                // 尝试提取分数
                let score;
                if (args.length > 0 && typeof args[0] === 'object' && 'score' in args[0]) {
                    score = args[0].score;
                } else if (args.length > 0 && typeof args[0] === 'number') {
                    score = args[0];
                } else {
                    // 尝试从DOM获取
                    const scoreElement = document.querySelector('#totalScore, .total-score');
                    if (scoreElement) {
                        const scoreText = scoreElement.textContent || scoreElement.innerText;
                        const scoreMatch = scoreText.match(/\d+/);
                        if (scoreMatch) {
                            score = parseInt(scoreMatch[0], 10);
                        }
                    }
                }
                
                // 如果找到分数，应用修复
                if (typeof score === 'number' && !isNaN(score)) {
                    updateElementsWithResults(score);
                }
                
                return result;
            };
        }
    }
    
    // 重试机制
    function withRetry(fn, maxRetries = 5, delay = 1000) {
        let retries = 0;
        
        function attempt() {
            try {
                return fn();
            } catch (error) {
                retries++;
                if (retries <= maxRetries) {
                    console.log(`尝试 ${retries}/${maxRetries} 失败，${delay}ms 后重试...`);
                    setTimeout(attempt, delay);
                } else {
                    console.error('所有重试尝试失败:', error);
                }
            }
        }
        
        attempt();
    }
    
    // 批量测试函数（用于验证）
    function runBatchTest() {
        const testScores = [
            { score: 50, expectedPercentile: 5, expectedPeopleExceeded: 7980000000 },
            { score: 89, expectedPercentile: 9, expectedPeopleExceeded: 7644000000 },
            { score: 90, expectedPercentile: 10, expectedPeopleExceeded: 7560000000 },
            { score: 95, expectedPercentile: 20, expectedPeopleExceeded: 6720000000 },
            { score: 100, expectedPercentile: 30, expectedPeopleExceeded: 5880000000 },
            { score: 105, expectedPercentile: 35, expectedPeopleExceeded: 5460000000 },
            { score: 110, expectedPercentile: 40, expectedPeopleExceeded: 5040000000 },
            { score: 115, expectedPercentile: 45, expectedPeopleExceeded: 4620000000 },
            { score: 120, expectedPercentile: 48, expectedPeopleExceeded: 4368000000 },
            { score: 129, expectedPercentile: 50, expectedPeopleExceeded: 4200000000 },
            { score: 130, expectedPercentile: 50, expectedPeopleExceeded: 4200000000 },
            { score: 135, expectedPercentile: 60, expectedPeopleExceeded: 3360000000 },
            { score: 140, expectedPercentile: 70, expectedPeopleExceeded: 2520000000 },
            { score: 145, expectedPercentile: 80, expectedPeopleExceeded: 1680000000 },
            { score: 149, expectedPercentile: 85, expectedPeopleExceeded: 1260000000 },
            { score: 150, expectedPercentile: 86, expectedPeopleExceeded: 1176000000 },
            { score: 155, expectedPercentile: 90, expectedPeopleExceeded: 840000000 },
            { score: 160, expectedPercentile: 93, expectedPeopleExceeded: 588000000 },
            { score: 165, expectedPercentile: 95, expectedPeopleExceeded: 420000000 },
            { score: 170, expectedPercentile: 97, expectedPeopleExceeded: 252000000 },
            { score: 175, expectedPercentile: 98, expectedPeopleExceeded: 168000000 },
            { score: 180, expectedPercentile: 99, expectedPeopleExceeded: 84000000 }
        ];
        
        const results = [];
        
        testScores.forEach(test => {
            const calculatedPercentile = calculatePercentile(test.score);
            const calculatedPeopleExceeded = calculatePeopleExceeded(calculatedPercentile);
            const isPercentileCorrect = Math.abs(calculatedPercentile - test.expectedPercentile) < 0.01;
            const isPeopleExceededCorrect = Math.abs(calculatedPeopleExceeded - test.expectedPeopleExceeded) < 100000;
            
            results.push({
                score: test.score,
                calculatedPercentile,
                expectedPercentile: test.expectedPercentile,
                percentileCorrect: isPercentileCorrect,
                calculatedPeopleExceeded,
                expectedPeopleExceeded: test.expectedPeopleExceeded,
                peopleExceededCorrect: isPeopleExceededCorrect,
                overallCorrect: isPercentileCorrect && isPeopleExceededCorrect
            });
        });
        
        // 计算通过率
        const passedTests = results.filter(r => r.overallCorrect).length;
        const passRate = (passedTests / results.length * 100).toFixed(2);
        
        console.log('批量测试结果:', { results, passRate: `${passRate}%` });
        return { results, passRate };
    }
    
    // 暴露API供外部调用
    window.MobileEQFix = {
        calculatePercentile,
        calculatePeopleExceeded,
        formatNumber,
        formatPercentile,
        updateElementsWithResults,
        runBatchTest,
        isMobileDevice
    };
    
    // 自动初始化
    function init() {
        console.log('移动端EQ测评修复脚本初始化...');
        
        // 仅在移动设备上应用修复
        if (isMobileDevice()) {
            console.log('检测到移动设备，应用修复...');
            
            // 修复原生函数
            patchOriginalCalculateResults();
            patchOriginalDisplayResults();
            
            // 监控DOM变化
            monitorDOMChanges();
            
            // 尝试初始修复
            withRetry(() => {
                // 尝试从DOM获取当前分数
                const scoreElement = document.querySelector('#totalScore, .total-score');
                if (scoreElement) {
                    const scoreText = scoreElement.textContent || scoreElement.innerText;
                    const scoreMatch = scoreText.match(/\d+/);
                    if (scoreMatch) {
                        const score = parseInt(scoreMatch[0], 10);
                        updateElementsWithResults(score);
                        console.log('初始修复成功应用');
                    }
                }
            });
            
            // 运行验证测试
            setTimeout(() => {
                const testResults = runBatchTest();
                console.log(`验证测试完成，通过率：${testResults.passRate}`);
            }, 2000);
        } else {
            console.log('非移动设备，跳过修复');
        }
    }
    
    // 文档加载完成后初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();