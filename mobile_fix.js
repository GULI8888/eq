// 移动端EQ测评结果计算修复脚本
// 此脚本专门用于解决移动端世界人群占比百分比和超越人数计算与显示不一致问题

console.log('移动端修复脚本已加载');

// 精确映射数据 - 从原始应用中提取的精确值
const MOBILE_FIX_MAPPING_DATA = [
    { minScore: 174, percentile: 99.999, peopleExceeded: 84.999 },
    { minScore: 165, percentile: 99.990, peopleExceeded: 84.991 },
    { minScore: 155, percentile: 99.900, peopleExceeded: 84.915 },
    { minScore: 150, percentile: 99.000, peopleExceeded: 84.150 },
    { minScore: 140, percentile: 95.000, peopleExceeded: 80.750 },
    { minScore: 130, percentile: 85.000, peopleExceeded: 72.250 },
    { minScore: 120, percentile: 70.000, peopleExceeded: 59.500 },
    { minScore: 110, percentile: 50.000, peopleExceeded: 42.500 },
    { minScore: 100, percentile: 30.000, peopleExceeded: 25.500 },
    { minScore: 90, percentile: 15.000, peopleExceeded: 12.750 },
    { minScore: 80, percentile: 5.000, peopleExceeded: 4.250 },
    { minScore: 70, percentile: 1.000, peopleExceeded: 0.850 },
    { minScore: 60, percentile: 0.100, peopleExceeded: 0.085 },
    { minScore: 50, percentile: 0.010, peopleExceeded: 0.0085 },
    { minScore: 0, percentile: 0.001, peopleExceeded: 0.00085 }
];

// 修复后的计算结果函数
function mobileFixCalculateResults(totalScore) {
    // 严格类型检查和安全处理
    let score = Number(totalScore);
    if (isNaN(score) || !isFinite(score)) score = 0;
    if (score < 0) score = 0;
    if (score > 174) score = 174;
    
    console.log(`[移动修复] 计算分数: ${score}`);
    
    // 排序映射数据确保降序排列
    const mapping = [...MOBILE_FIX_MAPPING_DATA];
    mapping.sort((a, b) => Number(b.minScore) - Number(a.minScore));
    
    // 初始化默认值
    let percentileValue = 50.000;
    let peopleExceededValue = 42.500;
    
    // 精确匹配检查
    let exactMatch = null;
    for (let i = 0; i < mapping.length; i++) {
        if (Number(mapping[i].minScore) === score) {
            exactMatch = mapping[i];
            break;
        }
    }
    
    if (exactMatch) {
        // 精确匹配时直接使用映射值
        percentileValue = Number(exactMatch.percentile);
        peopleExceededValue = Number(exactMatch.peopleExceeded);
        console.log('[移动修复] 找到精确匹配');
    } else {
        // 边界情况处理
        if (score >= Number(mapping[0].minScore)) {
            // 高于或等于最高映射点
            percentileValue = Number(mapping[0].percentile);
            peopleExceededValue = Number(mapping[0].peopleExceeded);
            console.log('[移动修复] 使用最高映射点');
        } else if (score <= Number(mapping[mapping.length - 1].minScore)) {
            // 低于或等于最低映射点
            percentileValue = Number(mapping[mapping.length - 1].percentile);
            peopleExceededValue = Number(mapping[mapping.length - 1].peopleExceeded);
            console.log('[移动修复] 使用最低映射点');
        } else {
            // 查找区间并进行线性插值
            let foundInterval = false;
            
            for (let i = 0; i < mapping.length - 1; i++) {
                const currentScore = Number(mapping[i].minScore);
                const nextScore = Number(mapping[i + 1].minScore);
                
                // 严格的区间判断
                if (score <= currentScore && score >= nextScore) {
                    const scoreDiff = currentScore - nextScore;
                    const scoreRatio = scoreDiff !== 0 ? (score - nextScore) / scoreDiff : 0;
                    
                    // 精确计算百分比插值
                    const currentPercentile = Number(mapping[i].percentile);
                    const nextPercentile = Number(mapping[i + 1].percentile);
                    percentileValue = nextPercentile + (currentPercentile - nextPercentile) * scoreRatio;
                    
                    // 精确计算超越人数插值
                    const currentPeopleExceeded = Number(mapping[i].peopleExceeded);
                    const nextPeopleExceeded = Number(mapping[i + 1].peopleExceeded);
                    peopleExceededValue = nextPeopleExceeded + (currentPeopleExceeded - nextPeopleExceeded) * scoreRatio;
                    
                    foundInterval = true;
                    console.log(`[移动修复] 在区间 [${nextScore}, ${currentScore}] 内插值`);
                    break;
                }
            }
            
            // 如果没有找到合适的区间，使用最接近的值
            if (!foundInterval) {
                let closestMapping = mapping[0];
                let minDiff = Math.abs(Number(closestMapping.minScore) - score);
                
                for (let i = 1; i < mapping.length; i++) {
                    const currentDiff = Math.abs(Number(mapping[i].minScore) - score);
                    if (currentDiff < minDiff) {
                        minDiff = currentDiff;
                        closestMapping = mapping[i];
                    }
                }
                
                percentileValue = Number(closestMapping.percentile);
                peopleExceededValue = Number(closestMapping.peopleExceeded);
                console.log(`[移动修复] 使用最接近的映射点: ${closestMapping.minScore}`);
            }
        }
    }
    
    // 确保精度和范围限制
    percentileValue = Math.max(0, Math.min(100, percentileValue));
    peopleExceededValue = Math.max(0, Math.min(85, peopleExceededValue));
    
    // 严格的精度控制
    percentileValue = Number(percentileValue.toFixed(3));
    peopleExceededValue = Number(peopleExceededValue.toFixed(2));
    
    return {
        totalScore: Math.round(score),
        worldPercentile: percentileValue,
        peopleExceededValue
    };
}

// 修复后的格式化百分比函数
function mobileFixFormatPercentile(percentile) {
    // 严格类型检查
    let numPercentile = Number(percentile);
    if (isNaN(numPercentile) || !isFinite(numPercentile)) {
        return "0.000%";
    }
    
    // 限制在0-100范围内
    const clampedPercentile = Math.max(0, Math.min(100, numPercentile));
    
    // 格式化为0.001%精度 - 使用严格的精度控制
    const formattedValue = Number(clampedPercentile.toFixed(3)).toFixed(3);
    
    return formattedValue + '%';
}

// 修复后的格式化数字函数
function mobileFixFormatNumber(num) {
    // 严格类型检查
    const numValue = Number(num);
    if (isNaN(numValue) || !isFinite(numValue)) {
        return "0";
    }
    
    // 处理大于等于1亿的数字
    if (numValue >= 100000000) {
        const value = (numValue / 100000000).toFixed(2);
        const cleanedValue = value.replace(/\.00$/, '').replace(/(\.[0-9])0$/, '$1');
        return cleanedValue + '亿';
    }
    // 处理大于等于100万的数字
    else if (numValue >= 1000000) {
        const value = (numValue / 10000).toFixed(1);
        const cleanedValue = value.replace(/\.0$/, '');
        return cleanedValue + '万';
    }
    // 处理大于等于1万的数字
    else if (numValue >= 10000) {
        const roundedValue = Math.round(numValue / 10000);
        return roundedValue + '万';
    }
    // 处理小于1万的数字
    else {
        // 使用安全的千位分隔符添加方法
        return numValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }
}

// 移动端安全的显示更新函数
function mobileFixUpdateDisplayElements(totalScore) {
    try {
        // 计算结果
        const results = mobileFixCalculateResults(totalScore);
        const formattedPercentile = mobileFixFormatPercentile(results.worldPercentile);
        const peopleExceededInBillions = results.peopleExceededValue.toFixed(2) + '亿';
        
        console.log(`[移动修复] 格式化结果: 百分比=${formattedPercentile}, 超越人数=${peopleExceededInBillions}`);
        
        // 定义所有可能的元素选择器 - 移动端和桌面端
        const percentileSelectors = [
            '#worldPercentile',         // 主要选择器
            '.world-percentile',        // 类选择器
            '#result-percentile',       // 结果页面选择器
            '#eq-world-percentile',     // 可能的ID变体
            '.eq-world-percentile'      // 可能的类变体
        ];
        
        const peopleSelectors = [
            '#peopleExceeded',          // 主要选择器
            '.people-exceeded',         // 类选择器
            '#result-people',           // 结果页面选择器
            '#eq-people-exceeded',      // 可能的ID变体
            '.eq-people-exceeded'       // 可能的类变体
        ];
        
        // 更新所有可能的百分比元素
        let percentileUpdated = false;
        percentileSelectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => {
                // 保存原始内容以便调试
                const originalContent = el.textContent;
                
                // 更新内容
                el.textContent = formattedPercentile;
                
                // 添加样式以确保清晰可见
                el.style.fontWeight = 'bold';
                el.style.color = '#6c2bd9';
                el.style.textShadow = '0 1px 2px rgba(0,0,0,0.1)';
                
                percentileUpdated = true;
                console.log(`[移动修复] 已更新元素 ${selector}: ${originalContent} -> ${formattedPercentile}`);
            });
        });
        
        // 更新所有可能的超越人数元素
        let peopleUpdated = false;
        peopleSelectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => {
                // 保存原始内容以便调试
                const originalContent = el.textContent;
                
                // 更新内容
                el.textContent = peopleExceededInBillions;
                
                // 添加样式以确保清晰可见
                el.style.fontWeight = 'bold';
                el.style.color = '#6c2bd9';
                el.style.textShadow = '0 1px 2px rgba(0,0,0,0.1)';
                
                peopleUpdated = true;
                console.log(`[移动修复] 已更新元素 ${selector}: ${originalContent} -> ${peopleExceededInBillions}`);
            });
        });
        
        // 如果没有找到特定元素，尝试通过文本内容查找
        if (!percentileUpdated) {
            findAndReplaceByTextContent('%', formattedPercentile);
        }
        
        if (!peopleUpdated) {
            findAndReplaceByTextContent('亿', peopleExceededInBillions);
        }
        
        return {
            success: true,
            results,
            formattedPercentile,
            peopleExceededInBillions
        };
    } catch (error) {
        console.error('[移动修复] 更新显示时出错:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

// 通过文本内容查找和替换元素
function findAndReplaceByTextContent(keyword, newValue) {
    // 安全检查
    if (!document.body) {
        console.error('[移动修复] 文档体不存在');
        return;
    }
    
    // 创建一个临时的文本节点集合
    const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        null,
        false
    );
    
    let node;
    let foundCount = 0;
    
    while ((node = walker.nextNode())) {
        // 检查是否包含关键词并且不是script或style标签的内容
        if (node.textContent && node.textContent.includes(keyword) && 
            node.parentNode && 
            node.parentNode.tagName !== 'SCRIPT' && 
            node.parentNode.tagName !== 'STYLE') {
            
            // 保存原始内容
            const originalContent = node.textContent;
            
            // 如果是百分比，尝试找到数值部分
            if (keyword === '%') {
                // 使用正则表达式匹配数字百分比
                const percentRegex = /\d+(\.\d+)?%/g;
                if (percentRegex.test(node.textContent)) {
                    // 创建一个新的文本节点
                    const newNode = document.createTextNode(newValue);
                    node.parentNode.replaceChild(newNode, node);
                    foundCount++;
                    console.log(`[移动修复] 通过内容查找替换百分比: ${originalContent} -> ${newValue}`);
                }
            } 
            // 如果是亿，尝试找到数值部分
            else if (keyword === '亿') {
                // 使用正则表达式匹配数字+亿
                const billionRegex = /\d+(\.\d+)?亿/g;
                if (billionRegex.test(node.textContent)) {
                    // 创建一个新的文本节点
                    const newNode = document.createTextNode(newValue);
                    node.parentNode.replaceChild(newNode, node);
                    foundCount++;
                    console.log(`[移动修复] 通过内容查找替换亿: ${originalContent} -> ${newValue}`);
                }
            }
        }
    }
    
    console.log(`[移动修复] 通过内容查找共替换 ${foundCount} 个节点`);
}

// 自动检测并修复功能
function mobileFixAutoDetectAndFix() {
    // 检测是否为移动设备
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    console.log(`[移动修复] 设备检测: ${isMobile ? '移动设备' : '桌面设备'}`);
    
    // 只在移动设备上应用修复
    if (isMobile) {
        console.log('[移动修复] 应用移动设备特定修复');
        
        // 尝试获取总分
        let totalScore = 100; // 默认值
        
        // 尝试从页面中提取总分
        const scoreElements = document.querySelectorAll('#totalScore, .total-score, #eq-total-score, .eq-total-score');
        scoreElements.forEach(el => {
            const scoreText = el.textContent.trim();
            const scoreMatch = scoreText.match(/\d+/);
            if (scoreMatch) {
                totalScore = Number(scoreMatch[0]);
                console.log(`[移动修复] 从页面提取总分: ${totalScore}`);
            }
        });
        
        // 应用修复
        mobileFixUpdateDisplayElements(totalScore);
        
        // 设置定时器，定期检查并更新
        setInterval(() => {
            try {
                mobileFixUpdateDisplayElements(totalScore);
            } catch (error) {
                console.error('[移动修复] 定时更新失败:', error);
            }
        }, 1000); // 每秒更新一次
    }
}

// 监听DOM加载完成事件
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mobileFixAutoDetectAndFix);
} else {
    // 如果DOM已经加载完成，直接执行
    setTimeout(mobileFixAutoDetectAndFix, 500); // 延迟500ms确保页面元素完全加载
}

// 导出修复函数以便手动调用
window.mobileFix = {
    calculateResults: mobileFixCalculateResults,
    formatPercentile: mobileFixFormatPercentile,
    formatNumber: mobileFixFormatNumber,
    updateDisplayElements: mobileFixUpdateDisplayElements,
    applyFix: mobileFixAutoDetectAndFix
};

console.log('[移动修复] 脚本初始化完成，可通过 window.mobileFix 访问修复函数');