// 核心逻辑验证脚本
// 模拟原始代码中的关键数据结构和函数

// 模拟映射数据（与data.js中的新数据一致）
const resultAnalysis = {
  precisePercentileMapping: [
    { minScore: 174, percentile: 99.99, peopleExceeded: 83.99 },
    { minScore: 170, percentile: 99.95, peopleExceeded: 83.86 },
    { minScore: 165, percentile: 99.90, peopleExceeded: 83.91 },
    { minScore: 160, percentile: 99.6, peopleExceeded: 83.66 },
    { minScore: 155, percentile: 99.0, peopleExceeded: 83.16 },
    { minScore: 150, percentile: 98.00, peopleExceeded: 82.32 },
    { minScore: 145, percentile: 96.5, peopleExceeded: 81.06 },
    { minScore: 140, percentile: 94.0, peopleExceeded: 78.96 },
    { minScore: 135, percentile: 90.0, peopleExceeded: 75.60 },
    { minScore: 130, percentile: 85.00, peopleExceeded: 71.40 },
    { minScore: 125, percentile: 80.0, peopleExceeded: 67.20 },
    { minScore: 120, percentile: 73.0, peopleExceeded: 61.32 },
    { minScore: 115, percentile: 67.0, peopleExceeded: 56.28 },
    { minScore: 110, percentile: 60.00, peopleExceeded: 50.40 },
    { minScore: 105, percentile: 55.0, peopleExceeded: 46.20 },
    { minScore: 100, percentile: 48.0, peopleExceeded: 40.32 },
    { minScore: 95, percentile: 42.0, peopleExceeded: 35.28 },
    { minScore: 90, percentile: 35.00, peopleExceeded: 29.40 },
    { minScore: 85, percentile: 30.0, peopleExceeded: 25.20 },
    { minScore: 80, percentile: 24.0, peopleExceeded: 20.16 },
    { minScore: 75, percentile: 18.0, peopleExceeded: 15.12 },
    { minScore: 70, percentile: 15.00, peopleExceeded: 12.60 },
    { minScore: 65, percentile: 11.0, peopleExceeded: 9.24 },
    { minScore: 60, percentile: 8.0, peopleExceeded: 6.72 },
    { minScore: 55, percentile: 5.00, peopleExceeded: 4.20 },
    { minScore: 0, percentile: 0, peopleExceeded: 0 }
  ]
};

// 模拟题目数据
const eqQuestions = [
  // 这里只需要模拟section属性即可
  { section: 'selfAwareness', maxPoints: 5 },
  { section: 'selfAwareness', maxPoints: 5 },
  { section: 'selfManagement', maxPoints: 5 },
  { section: 'selfManagement', maxPoints: 5 },
  { section: 'socialAwareness', maxPoints: 5 },
  { section: 'socialAwareness', maxPoints: 5 },
  { section: 'relationshipManagement', maxPoints: 5 },
  { section: 'relationshipManagement', maxPoints: 5 }
];

// 模拟getAnswers函数
function getAnswers() {
  return [3, 4, 3, 4, 3, 4, 3, 4]; // 示例答案，返回固定分数
}

// 模拟updateProgressCircle函数
function updateProgressCircle(score) {
  console.log(`更新圆环进度: ${score}%`);
}

// 模拟createRadarChart函数
function createRadarChart(results) {
  console.log('创建雷达图');
}

// 模拟updateDimensionAnalysis函数
function updateDimensionAnalysis(results) {
  console.log('更新维度分析');
}

// 模拟displayDetailedReport函数
function displayDetailedReport(results) {
  console.log('显示详细报告');
}

// 格式化百分比函数
function formatPercentile(percentile) {
  const numPercentile = typeof percentile === 'number' ? percentile : parseFloat(percentile) || 0;
  const clampedPercentile = Math.max(0, Math.min(100, numPercentile));
  return clampedPercentile.toFixed(3) + '%';
}

// 核心calculateResults函数（使用优化后的逻辑）
function calculateResults(totalScoreOverride = null) {
  // 如果提供了覆盖分数，直接使用它
  if (totalScoreOverride !== null) {
    const totalScore = totalScoreOverride;
    
    // 计算总体评估等级
    let overallLevel = "";
    if (totalScore >= 90) {
      overallLevel = "卓越";
    } else if (totalScore >= 80) {
      overallLevel = "优秀";
    } else if (totalScore >= 70) {
      overallLevel = "良好";
    } else if (totalScore >= 60) {
      overallLevel = "一般";
    } else if (totalScore >= 50) {
      overallLevel = "待提高";
    } else {
      overallLevel = "需要加强";
    }
    
    // 初始化默认值
    let percentileValue = 50.000;
    let peopleExceededValue = 42.00;
    
    // 检查映射数据
    if (resultAnalysis.precisePercentileMapping && Array.isArray(resultAnalysis.precisePercentileMapping) && resultAnalysis.precisePercentileMapping.length > 0) {
      // 将标准分转换为原始分
      const rawScore = (totalScore / 100) * 174;
      
      // 排序映射数据
      const sortedMappings = [...resultAnalysis.precisePercentileMapping].sort((a, b) => b.minScore - a.minScore);
      
      // 检查精确匹配
      const exactMatch = sortedMappings.find(mapping => Math.abs(mapping.minScore - rawScore) < 0.1);
      if (exactMatch) {
        percentileValue = exactMatch.percentile;
        peopleExceededValue = exactMatch.peopleExceeded;
      } else {
        // 特殊处理边界情况
        if (rawScore > sortedMappings[0].minScore) {
          percentileValue = sortedMappings[0].percentile;
          peopleExceededValue = sortedMappings[0].peopleExceeded;
        } else if (rawScore < sortedMappings[sortedMappings.length - 1].minScore) {
          percentileValue = sortedMappings[sortedMappings.length - 1].percentile;
          peopleExceededValue = sortedMappings[sortedMappings.length - 1].peopleExceeded;
        } else {
          // 查找区间并线性插值
          let lowerBound = null;
          let upperBound = null;
          
          for (let i = 0; i < sortedMappings.length - 1; i++) {
            if (rawScore < sortedMappings[i].minScore && rawScore >= sortedMappings[i + 1].minScore) {
              upperBound = sortedMappings[i];
              lowerBound = sortedMappings[i + 1];
              break;
            }
          }
          
          // 精确线性插值
          if (upperBound && lowerBound && upperBound.minScore > lowerBound.minScore) {
            const scoreRatio = (rawScore - lowerBound.minScore) / (upperBound.minScore - lowerBound.minScore);
            percentileValue = lowerBound.percentile + (upperBound.percentile - lowerBound.percentile) * scoreRatio;
            peopleExceededValue = lowerBound.peopleExceeded + (upperBound.peopleExceeded - lowerBound.peopleExceeded) * scoreRatio;
          }
        }
      }
    }
    
    // 确保精度
    percentileValue = parseFloat(percentileValue.toFixed(3));
    peopleExceededValue = parseFloat(peopleExceededValue.toFixed(2));
    
    return {
      totalScore: Math.round(totalScore),
      sectionScores: {},
      sectionTotals: {},
      overallLevel: overallLevel,
      worldPercentile: percentileValue,
      peopleExceededValue: peopleExceededValue
    };
  }
  
  // 原始计算逻辑（如果没有提供覆盖分数）
  const answers = getAnswers();
  
  // 各部分分数权重
  const sectionWeights = {
    selfAwareness: 0.25,
    selfManagement: 0.25,
    socialAwareness: 0.25,
    relationshipManagement: 0.25
  };

  // 计算各部分得分
  let sectionScores = {
    selfAwareness: 0,
    selfManagement: 0,
    socialAwareness: 0,
    relationshipManagement: 0
  };

  let sectionTotals = {
    selfAwareness: 0,
    selfManagement: 0,
    socialAwareness: 0,
    relationshipManagement: 0
  };

  // 遍历题目
  answers.forEach((answer, index) => {
    if (answer !== null) {
      const question = eqQuestions[index];
      const section = question.section;
      
      sectionScores[section] += parseInt(answer);
      sectionTotals[section] += question.maxPoints;
    }
  });

  // 计算加权总分
  let totalScore = 0;
  Object.keys(sectionScores).forEach(section => {
    const normalizedScore = (sectionScores[section] / sectionTotals[section]) * 100;
    totalScore += normalizedScore * sectionWeights[section];
  });

  totalScore = Math.max(0, Math.min(100, totalScore));

  // 计算总体评估等级
  let overallLevel = "";
  if (totalScore >= 90) {
    overallLevel = "卓越";
  } else if (totalScore >= 80) {
    overallLevel = "优秀";
  } else if (totalScore >= 70) {
    overallLevel = "良好";
  } else if (totalScore >= 60) {
    overallLevel = "一般";
  } else if (totalScore >= 50) {
    overallLevel = "待提高";
  } else {
    overallLevel = "需要加强";
  }

  // 初始化默认值
  let percentileValue = 50.000;
  let peopleExceededValue = 42.00;
  
  // 检查映射数据
  if (resultAnalysis.precisePercentileMapping && Array.isArray(resultAnalysis.precisePercentileMapping) && resultAnalysis.precisePercentileMapping.length > 0) {
    // 将标准分转换为原始分
    const rawScore = (totalScore / 100) * 174;
    
    // 排序映射数据
    const sortedMappings = [...resultAnalysis.precisePercentileMapping].sort((a, b) => b.minScore - a.minScore);
    
    // 检查精确匹配
    const exactMatch = sortedMappings.find(mapping => Math.abs(mapping.minScore - rawScore) < 0.1);
    if (exactMatch) {
      percentileValue = exactMatch.percentile;
      peopleExceededValue = exactMatch.peopleExceeded;
    } else {
      // 特殊处理边界情况
      if (rawScore > sortedMappings[0].minScore) {
        percentileValue = sortedMappings[0].percentile;
        peopleExceededValue = sortedMappings[0].peopleExceeded;
      } else if (rawScore < sortedMappings[sortedMappings.length - 1].minScore) {
        percentileValue = sortedMappings[sortedMappings.length - 1].percentile;
        peopleExceededValue = sortedMappings[sortedMappings.length - 1].peopleExceeded;
      } else {
        // 查找区间并线性插值
        let lowerBound = null;
        let upperBound = null;
        
        for (let i = 0; i < sortedMappings.length - 1; i++) {
          if (rawScore < sortedMappings[i].minScore && rawScore >= sortedMappings[i + 1].minScore) {
            upperBound = sortedMappings[i];
            lowerBound = sortedMappings[i + 1];
            break;
          }
        }
        
        // 精确线性插值
        if (upperBound && lowerBound && upperBound.minScore > lowerBound.minScore) {
          const scoreRatio = (rawScore - lowerBound.minScore) / (upperBound.minScore - lowerBound.minScore);
          percentileValue = lowerBound.percentile + (upperBound.percentile - lowerBound.percentile) * scoreRatio;
          peopleExceededValue = lowerBound.peopleExceeded + (upperBound.peopleExceeded - lowerBound.peopleExceeded) * scoreRatio;
        }
      }
    }
  }

  // 确保精度
  percentileValue = parseFloat(percentileValue.toFixed(3));
  peopleExceededValue = parseFloat(peopleExceededValue.toFixed(2));

  return {
    totalScore: Math.round(totalScore),
    sectionScores: sectionScores,
    sectionTotals: sectionTotals,
    overallLevel: overallLevel,
    worldPercentile: percentileValue,
    peopleExceededValue: peopleExceededValue
  };
}

// 模拟displayResults函数
function displayResults(results) {
  console.log('===== 显示结果 =====');
  console.log(`总分: ${results.totalScore}`);
  console.log(`总体评估: ${results.overallLevel}`);
  
  // 格式化并显示世界人群占比
  const percentileValue = typeof results.worldPercentile === 'number' ? results.worldPercentile : parseFloat(results.worldPercentile) || 0;
  const formattedPercentile = formatPercentile(percentileValue);
  console.log(`世界人群占比: ${formattedPercentile}`);
  
  // 显示超越人数
  const peopleExceeded = typeof results.peopleExceededValue === 'number' ? results.peopleExceededValue : parseFloat(results.peopleExceededValue) || 0;
  console.log(`超越人数: ${peopleExceeded.toFixed(2)}亿`);
  console.log('==================\n');
  
  // 模拟HTML元素更新
  return {
    percentileBarWidth: formattedPercentile,
    percentileText: formattedPercentile,
    populationCount: peopleExceeded.toFixed(2) + '亿'
  };
}

// 测试函数 - 测试多个关键分数点
function runKeyScoreTests() {
  console.log('\n开始关键分数点测试...\n');
  
  const testScores = [0, 50, 75, 85, 100];
  const results = [];
  
  testScores.forEach(score => {
    console.log(`测试分数: ${score}`);
    const calculationResult = calculateResults(score);
    const displayResult = displayResults(calculationResult);
    results.push({
      score: score,
      percentile: calculationResult.worldPercentile,
      peopleExceeded: calculationResult.peopleExceededValue,
      displayValues: displayResult
    });
  });
  
  console.log('关键分数点测试完成！');
  return results;
}

// 测试函数 - 测试所有映射分数点
function runMappingScoreTests() {
  console.log('\n开始映射点精确测试...\n');
  
  const results = [];
  
  // 遍历所有映射点
  resultAnalysis.precisePercentileMapping.forEach(mapping => {
    // 转换原始分到标准分
    const standardScore = (mapping.minScore / 174) * 100;
    console.log(`测试映射点: 原始分=${mapping.minScore}, 标准分=${standardScore.toFixed(2)}`);
    
    const calculationResult = calculateResults(standardScore);
    const displayResult = displayResults(calculationResult);
    
    // 验证结果
    const percentileMatch = Math.abs(calculationResult.worldPercentile - mapping.percentile) < 0.001;
    const peopleMatch = Math.abs(calculationResult.peopleExceededValue - mapping.peopleExceeded) < 0.01;
    
    console.log(`验证结果: 百分比${percentileMatch ? '✓ 匹配' : '✗ 不匹配'} | 人数${peopleMatch ? '✓ 匹配' : '✗ 不匹配'}`);
    
    results.push({
      rawScore: mapping.minScore,
      standardScore: standardScore,
      expectedPercentile: mapping.percentile,
      actualPercentile: calculationResult.worldPercentile,
      expectedPeople: mapping.peopleExceeded,
      actualPeople: calculationResult.peopleExceededValue,
      percentileMatch: percentileMatch,
      peopleMatch: peopleMatch
    });
  });
  
  console.log('\n映射点测试摘要:');
  const totalTests = results.length;
  const percentilePass = results.filter(r => r.percentileMatch).length;
  const peoplePass = results.filter(r => r.peopleMatch).length;
  
  console.log(`总测试数: ${totalTests}`);
  console.log(`百分比计算正确: ${percentilePass}/${totalTests}`);
  console.log(`人数计算正确: ${peoplePass}/${totalTests}`);
  console.log(`全部通过: ${percentilePass === totalTests && peoplePass === totalTests ? '✓ 是' : '✗ 否'}`);
  
  return results;
}

// 运行所有测试
function runAllTests() {
  console.log('========== EQ测评计算验证 ==========\n');
  
  const keyScoreResults = runKeyScoreTests();
  const mappingTestResults = runMappingScoreTests();
  
  console.log('\n========== 验证完成 ==========');
  
  return {
    keyScoreResults: keyScoreResults,
    mappingTestResults: mappingTestResults,
    allPass: mappingTestResults.every(r => r.percentileMatch && r.peopleMatch)
  };
}

// 执行测试并导出结果
const testResults = runAllTests();
console.log('\n测试完成！结果:', testResults.allPass ? '所有计算正确' : '存在计算错误');

// 将结果保存到localStorage，以便在HTML中使用
if (typeof localStorage !== 'undefined') {
  localStorage.setItem('eqValidationResults', JSON.stringify(testResults));
  console.log('\n测试结果已保存到localStorage');
}