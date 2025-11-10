// 移动端EQ测评修复验证脚本
// 此脚本用于快速验证修复函数的正确性

console.log('====== 移动端EQ测评修复验证开始 ======');

// 测试分数数组 - 覆盖各种情况
const testScores = [0, 50, 80, 90, 100, 110, 120, 130, 140, 150, 165, 174];

// 预期结果对照（根据精确映射数据）
const expectedResults = {
    0: { percentile: '0.001%', people: '0.00亿' },
    50: { percentile: '0.010%', people: '0.01亿' },
    80: { percentile: '5.000%', people: '4.25亿' },
    90: { percentile: '15.000%', people: '12.75亿' },
    100: { percentile: '30.000%', people: '25.50亿' },
    110: { percentile: '50.000%', people: '42.50亿' },
    120: { percentile: '70.000%', people: '59.50亿' },
    130: { percentile: '85.000%', people: '72.25亿' },
    140: { percentile: '95.000%', people: '80.75亿' },
    150: { percentile: '99.000%', people: '84.15亿' },
    165: { percentile: '99.990%', people: '84.99亿' },
    174: { percentile: '99.999%', people: '85.00亿' }
};

// 模拟修复函数（从mobile_fix.js提取核心逻辑）
function verifyCalculateResults(totalScore) {
    const MAPPING_DATA = [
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
    
    let score = Number(totalScore);
    if (isNaN(score) || !isFinite(score)) score = 0;
    if (score < 0) score = 0;
    if (score > 174) score = 174;
    
    const mapping = [...MAPPING_DATA];
    mapping.sort((a, b) => Number(b.minScore) - Number(a.minScore));
    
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
        percentileValue = Number(exactMatch.percentile);
        peopleExceededValue = Number(exactMatch.peopleExceeded);
    } else {
        if (score >= Number(mapping[0].minScore)) {
            percentileValue = Number(mapping[0].percentile);
            peopleExceededValue = Number(mapping[0].peopleExceeded);
        } else if (score <= Number(mapping[mapping.length - 1].minScore)) {
            percentileValue = Number(mapping[mapping.length - 1].percentile);
            peopleExceededValue = Number(mapping[mapping.length - 1].peopleExceeded);
        } else {
            let foundInterval = false;
            
            for (let i = 0; i < mapping.length - 1; i++) {
                const currentScore = Number(mapping[i].minScore);
                const nextScore = Number(mapping[i + 1].minScore);
                
                if (score <= currentScore && score >= nextScore) {
                    const scoreDiff = currentScore - nextScore;
                    const scoreRatio = scoreDiff !== 0 ? (score - nextScore) / scoreDiff : 0;
                    
                    const currentPercentile = Number(mapping[i].percentile);
                    const nextPercentile = Number(mapping[i + 1].percentile);
                    percentileValue = nextPercentile + (currentPercentile - nextPercentile) * scoreRatio;
                    
                    const currentPeopleExceeded = Number(mapping[i].peopleExceeded);
                    const nextPeopleExceeded = Number(mapping[i + 1].peopleExceeded);
                    peopleExceededValue = nextPeopleExceeded + (currentPeopleExceeded - nextPeopleExceeded) * scoreRatio;
                    
                    foundInterval = true;
                    break;
                }
            }
            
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
            }
        }
    }
    
    percentileValue = Math.max(0, Math.min(100, percentileValue));
    peopleExceededValue = Math.max(0, Math.min(85, peopleExceededValue));
    
    percentileValue = Number(percentileValue.toFixed(3));
    peopleExceededValue = Number(peopleExceededValue.toFixed(2));
    
    return {
        totalScore: Math.round(score),
        worldPercentile: percentileValue,
        peopleExceededValue
    };
}

// 模拟格式化函数
function verifyFormatPercentile(percentile) {
    let numPercentile = Number(percentile);
    if (isNaN(numPercentile) || !isFinite(numPercentile)) {
        return "0.000%";
    }
    
    const clampedPercentile = Math.max(0, Math.min(100, numPercentile));
    const formattedValue = Number(clampedPercentile.toFixed(3)).toFixed(3);
    
    return formattedValue + '%';
}

// 运行所有测试
function runAllTests() {
    console.log('开始测试计算和格式化函数...');
    console.log('====================================');
    
    let passedTests = 0;
    let totalTests = testScores.length * 2; // 每个分数测试两个值
    
    testScores.forEach(score => {
        console.log(`\n测试分数: ${score}`);
        
        // 计算结果
        const result = verifyCalculateResults(score);
        const formattedPercentile = verifyFormatPercentile(result.worldPercentile);
        const formattedPeople = result.peopleExceededValue.toFixed(2) + '亿';
        
        console.log(`计算结果: 百分比=${result.worldPercentile}, 超越人数=${result.peopleExceededValue}`);
        console.log(`格式化结果: 百分比=${formattedPercentile}, 超越人数=${formattedPeople}`);
        
        // 验证结果
        const expected = expectedResults[score];
        if (expected) {
            // 验证百分比
            const percentileMatch = formattedPercentile === expected.percentile;
            console.log(`百分比验证: ${percentileMatch ? '✓ 正确' : '✗ 错误'} (得到: ${formattedPercentile}, 期望: ${expected.percentile})`);
            
            // 验证超越人数
            const peopleMatch = formattedPeople === expected.people;
            console.log(`超越人数验证: ${peopleMatch ? '✓ 正确' : '✗ 错误'} (得到: ${formattedPeople}, 期望: ${expected.people})`);
            
            if (percentileMatch) passedTests++;
            if (peopleMatch) passedTests++;
        } else {
            console.log('⚠️  未找到预期结果，跳过验证');
        }
    });
    
    console.log('\n====================================');
    console.log(`测试完成: ${passedTests}/${totalTests} 测试通过`);
    console.log(`通过率: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
    
    if (passedTests === totalTests) {
        console.log('🎉 所有测试通过！修复函数工作正常。');
    } else {
        console.log('❌ 有测试未通过，需要检查修复函数。');
    }
    
    console.log('====== 移动端EQ测评修复验证结束 ======');
    
    return {
        passed: passedTests,
        total: totalTests,
        success: passedTests === totalTests
    };
}

// 运行边界测试
function runBoundaryTests() {
    console.log('\n====== 边界测试开始 ======');
    
    const boundaryCases = [
        { name: '负数输入', score: -10 },
        { name: '超大输入', score: 9999 },
        { name: '非数字输入', score: 'abc' },
        { name: '空值输入', score: '' },
        { name: 'undefined输入', score: undefined },
        { name: 'null输入', score: null },
        { name: 'NaN输入', score: NaN },
        { name: '区间中间值', score: 115 }
    ];
    
    boundaryCases.forEach(caseItem => {
        console.log(`\n测试: ${caseItem.name} (${caseItem.score})`);
        const result = verifyCalculateResults(caseItem.score);
        const formattedPercentile = verifyFormatPercentile(result.worldPercentile);
        const formattedPeople = result.peopleExceededValue.toFixed(2) + '亿';
        
        console.log(`结果: 分数=${result.totalScore}, 百分比=${formattedPercentile}, 超越人数=${formattedPeople}`);
        
        // 验证结果是否有效
        const isValidScore = result.totalScore >= 0 && result.totalScore <= 174;
        const isValidPercentile = formattedPercentile.includes('%') && !isNaN(parseFloat(formattedPercentile));
        const isValidPeople = formattedPeople.includes('亿') && !isNaN(parseFloat(formattedPeople));
        
        console.log(`验证: 分数有效=${isValidScore}, 百分比有效=${isValidPercentile}, 超越人数有效=${isValidPeople}`);
    });
    
    console.log('\n====== 边界测试结束 ======');
}

// 运行性能测试
function runPerformanceTest() {
    console.log('\n====== 性能测试开始 ======');
    
    const iterations = 1000;
    const startTime = performance.now();
    
    for (let i = 0; i < iterations; i++) {
        const randomScore = Math.floor(Math.random() * 175);
        const result = verifyCalculateResults(randomScore);
        verifyFormatPercentile(result.worldPercentile);
    }
    
    const endTime = performance.now();
    const totalTime = endTime - startTime;
    const avgTime = totalTime / iterations;
    
    console.log(`执行 ${iterations} 次计算和格式化耗时: ${totalTime.toFixed(2)}ms`);
    console.log(`平均每次耗时: ${avgTime.toFixed(4)}ms`);
    console.log(`====== 性能测试结束 ======`);
}

// 执行所有测试
const mainTestResults = runAllTests();
runBoundaryTests();
runPerformanceTest();

// 导出测试结果以便在其他脚本中使用
window.fixVerificationResults = mainTestResults;

// 如果在浏览器环境中，显示测试结果
if (typeof document !== 'undefined') {
    const resultDiv = document.createElement('div');
    resultDiv.style.cssText = `
        position: fixed;
        top: 20px;
        left: 20px;
        right: 20px;
        background: ${mainTestResults.success ? '#d4edda' : '#f8d7da'};
        color: ${mainTestResults.success ? '#155724' : '#721c24'};
        padding: 20px;
        border-radius: 8px;
        font-family: monospace;
        z-index: 9999;
        box-shadow: 0 4px 20px rgba(0,0,0,0.15);
        max-height: 80vh;
        overflow-y: auto;
    `;
    
    resultDiv.innerHTML = `
        <h3>移动端EQ测评修复验证结果</h3>
        <p>测试通过率: ${mainTestResults.passed}/${mainTestResults.total} (${((mainTestResults.passed / mainTestResults.total) * 100).toFixed(1)}%)</p>
        <p>状态: ${mainTestResults.success ? '✅ 所有测试通过' : '❌ 测试未通过'}</p>
        <pre style="background: rgba(255,255,255,0.8); padding: 10px; border-radius: 4px; margin-top: 10px;">详细结果请查看控制台</pre>
    `;
    
    document.body.appendChild(resultDiv);
}