/**
 * EQ情商测评题库数据
 * 欧洲流行的EQ国际标准版33题测试内容
 */

const questions = [
  // 第一部分 (1-9题)
  {
    id: 1,
    section: 1,
    text: "我有能力克服各种困难",
    options: ["是的", "不一定", "不是的"],
    scores: [6, 3, 0]
  },
  {
    id: 2,
    section: 1,
    text: "如果我能到一个新的环境，我要把生活安排得",
    options: ["和从前相仿", "不一定", "和从前不一样"],
    scores: [6, 3, 0]
  },
  {
    id: 3,
    section: 1,
    text: "一生中，我觉得自己能达到我所预想的目标",
    options: ["是的", "不一定", "不是的"],
    scores: [6, 3, 0]
  },
  {
    id: 4,
    section: 1,
    text: "不知为什么，有些人总是回避或冷淡我",
    options: ["不是的", "不一定", "是的"],
    scores: [6, 3, 0]
  },
  {
    id: 5,
    section: 1,
    text: "在大街上，我常常避开我不愿打招呼的人",
    options: ["从未如此", "偶然如此", "有时如此"],
    scores: [6, 3, 0]
  },
  {
    id: 6,
    section: 1,
    text: "当我集中精力工作时，假使有人在旁边高谈阔论",
    options: ["我仍能用心工作", "介于A、C之间", "我不能专心且感到愤怒"],
    scores: [6, 3, 0]
  },
  {
    id: 7,
    section: 1,
    text: "我不论到什么地方，都能清晰地辨别方向",
    options: ["是的", "不一定", "不是的"],
    scores: [6, 3, 0]
  },
  {
    id: 8,
    section: 1,
    text: "我热爱所学的专业和所从事的工作",
    options: ["是的", "不一定", "不是的"],
    scores: [6, 3, 0]
  },
  {
    id: 9,
    section: 1,
    text: "气候的变化不会影响我的情绪",
    options: ["是的", "介于A、C之间", "不是的"],
    scores: [6, 3, 0]
  },
  
  // 第二部分 (10-16题)
  {
    id: 10,
    section: 2,
    text: "我从不因流言蜚语而气愤",
    options: ["是的", "介于A、C之间", "不是的"],
    scores: [5, 2, 0]
  },
  {
    id: 11,
    section: 2,
    text: "我善于控制自己的面部表情",
    options: ["是的", "不太确定", "不是的"],
    scores: [5, 2, 0]
  },
  {
    id: 12,
    section: 2,
    text: "在就寝时，我常常",
    options: ["极易入睡", "介于A、C之间", "不易入睡"],
    scores: [5, 2, 0]
  },
  {
    id: 13,
    section: 2,
    text: "有人侵扰我时，我",
    options: ["不露声色", "介于A、C之间", "大声抗议，以泄己愤"],
    scores: [5, 2, 0]
  },
  {
    id: 14,
    section: 2,
    text: "在和人争辩或工作出现失误后，我常常感到震颤，精疲力竭，而不能继续安心工作",
    options: ["不是的", "介于A、C之间", "是的"],
    scores: [5, 2, 0]
  },
  {
    id: 15,
    section: 2,
    text: "我常常被一些无谓的小事困扰",
    options: ["不是的", "介于A、C之间", "是的"],
    scores: [5, 2, 0]
  },
  {
    id: 16,
    section: 2,
    text: "我宁愿住在僻静的郊区，也不愿住在嘈杂的市区",
    options: ["不是的", "不太确定", "是的"],
    scores: [5, 2, 0]
  },
  
  // 第三部分 (17-25题)
  {
    id: 17,
    section: 3,
    text: "我被朋友、同事起过绰号、讥讽过",
    options: ["从来没有", "偶尔有过", "这是常有的事"],
    scores: [5, 2, 0]
  },
  {
    id: 18,
    section: 3,
    text: "有一种食物使我吃后呕吐",
    options: ["没有", "记不清", "有"],
    scores: [5, 2, 0]
  },
  {
    id: 19,
    section: 3,
    text: "除去看见的世界外，我的心中没有另外的世界",
    options: ["没有", "记不清", "有"],
    scores: [5, 2, 0]
  },
  {
    id: 20,
    section: 3,
    text: "我会想到若干年后有什么使自己极为不安的事",
    options: ["从来没有想过", "偶尔想到过", "经常想到"],
    scores: [5, 2, 0]
  },
  {
    id: 21,
    section: 3,
    text: "我常常觉得自己的家庭对自己不好，但是我又确切地认识他们的确对我好",
    options: ["否", "说不清楚", "是"],
    scores: [5, 2, 0]
  },
  {
    id: 22,
    section: 3,
    text: "每天我一回家就马上把门关上",
    options: ["否", "不清楚", "是"],
    scores: [5, 2, 0]
  },
  {
    id: 23,
    section: 3,
    text: "我坐在小房间里把门关上，但我仍觉得心里不安",
    options: ["否", "偶尔是", "是"],
    scores: [5, 2, 0]
  },
  {
    id: 24,
    section: 3,
    text: "当一件事需要我作决定时，我常觉得很难",
    options: ["否", "偶尔是", "是"],
    scores: [5, 2, 0]
  },
  {
    id: 25,
    section: 3,
    text: "我常常用抛硬币、翻纸、抽签之类的游戏来猜测凶吉",
    options: ["否", "偶尔是", "是"],
    scores: [5, 2, 0]
  },
  
  // 第四部分 (26-29题)
  {
    id: 26,
    section: 4,
    text: "为了工作我早出晚归，早晨起床我常常感到疲劳不堪",
    options: ["是", "否"],
    scores: [0, 5]
  },
  {
    id: 27,
    section: 4,
    text: "在某种心境下我会因为困惑陷入空想将工作搁置下来",
    options: ["是", "否"],
    scores: [0, 5]
  },
  {
    id: 28,
    section: 4,
    text: "我的神经脆弱稍有刺激就会使我战栗",
    options: ["是", "否"],
    scores: [0, 5]
  },
  {
    id: 29,
    section: 4,
    text: "睡梦中我常常被噩梦惊醒",
    options: ["是", "否"],
    scores: [0, 5]
  },
  
  // 第五部分 (30-33题)
  {
    id: 30,
    section: 5,
    text: "工作中我愿意挑战艰巨的任务",
    options: ["从不", "几乎不", "一半时间", "大多数时间", "总是"],
    scores: [1, 2, 3, 4, 5]
  },
  {
    id: 31,
    section: 5,
    text: "我常发现别人好的意愿",
    options: ["从不", "几乎不", "一半时间", "大多数时间", "总是"],
    scores: [1, 2, 3, 4, 5]
  },
  {
    id: 32,
    section: 5,
    text: "能听取不同的意见，包括对自己的批评",
    options: ["从不", "几乎不", "一半时间", "大多数时间", "总是"],
    scores: [1, 2, 3, 4, 5]
  },
  {
    id: 33,
    section: 5,
    text: "我时常勉励自己，对未来充满希望",
    options: ["从不", "几乎不", "一半时间", "大多数时间", "总是"],
    scores: [1, 2, 3, 4, 5]
  }
];

// 有效的兑换码列表
const validCodes = [
  "8Rj4Sk6Vb", "5Xp7Dm3Yn", "Q2z6Ht8Gk", "3Wf5Lq7Ec", "9Bn4Vr6Zs",
  "E7x3Fd9Tp", "4Mc6Jw8Qh", "Z3k5Rt7Dp", "6Yv4Ns8Bj", "G8t3Xc5Lm"
];

// 结果分析和建议
const resultAnalysis = {
  // 总体情商水平分析
  overall: {
    low: {
      range: [0, 89],
      title: "情商发展阶段",
      description: "您的EQ较低，您常常不能控制自己，您极易被自己的情绪所影响。很多时候，您轻易被击怒、动火、发脾气，这是非常危险的信号──您的事业可能会毁于您的暴躁。对于此最好的解决办法是能够给不好的东西一个好的解释，保持头脑冷静，使自己心情开朗。正如富兰克林所说：'任何人生气都是有理的，但很少有令人信服的理由。'"
    },
    medium: {
      range: [90, 129],
      title: "情商一般阶段",
      description: "您的EQ一般，对于一件事，您不同时候的表现可能不一，这与您的意识有关，您比前者更具有EQ意识，但这种意识不是常常都有，因此需要您多加注重、时时提醒。"
    },
    high: {
      range: [130, 149],
      title: "情商良好阶段",
      description: "您的EQ较高，您是一个快乐的人，不易恐惊担忧，对于工作您热情投入、敢于负责，您为人更是正义正直、同情关怀，这是您的长处，应该努力保持。"
    },
    very_high: {
      range: [150, 174],
      title: "情商卓越阶段",
      description: "您是个EQ高手，您的情绪智慧不仅不是您事业的阻碍，更是您事业有成的一个重要前提条件。您具有出色的情绪管理能力和人际交往技巧，能够在各种情境中保持积极的心态和良好的人际关系。"
    }
  },
  
  // 世界人群占比分布（精确映射）
  worldPercentiles: [
    { range: [0, 89], percentile: "低于10%" },
    { range: [90, 129], percentile: "10%-50%" },
    { range: [130, 149], percentile: "50%-85%" },
    { range: [150, 174], percentile: "高于85%" }
  ],
  
  // 精确得分-百分比映射数据（全球人口84亿）
  precisePercentileMapping: [
    { minScore: 174, percentile: 99.99, peopleExceeded: 83.99 }, // 亿人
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
  ],
  
  // 各部分分析和建议
  sections: {
    section1: {
      title: "自我认知与目标设定",
      description: "这部分评估您对自己能力的认知、目标设定和适应能力。",
      suggestions: {
        low: "尝试设定一些小目标并努力实现它们，逐步建立自信心。学习从失败中汲取经验，而不是被挫折打败。",
        medium: "继续发展您的自我认知能力，更清晰地了解自己的优势和不足。尝试设定更具挑战性的目标，并制定实现这些目标的具体计划。",
        high: "您具有很强的自我认知和目标设定能力。可以将这种能力扩展到更广泛的领域，帮助他人建立自信和明确目标。"
      }
    },
    section2: {
      title: "情绪管理与稳定性",
      description: "这部分评估您管理情绪、应对压力和保持情绪稳定的能力。",
      suggestions: {
        low: "学习基本的情绪调节技巧，如深呼吸、冥想和积极的自我对话。当遇到压力时，尝试暂停并选择建设性的应对方式。",
        medium: "继续发展您的情绪管理能力，学习识别情绪触发因素，并在情绪升级前采取干预措施。尝试将压力转化为动力。",
        high: "您在情绪管理方面表现出色。可以探索如何利用自己的情绪智慧来帮助他人应对压力和情绪挑战。"
      }
    },
    section3: {
      title: "社交认知与自我接纳",
      description: "这部分评估您对社交环境的认知、自我接纳和心理韧性。",
      suggestions: {
        low: "尝试更开放地看待自己和他人，培养自我接纳的态度。学习识别并挑战消极的自我对话和信念。",
        medium: "继续发展您的社交认知能力，更深入地理解社会互动的动态。尝试增强自我接纳，减少对他人评价的过度关注。",
        high: "您具有很强的社交认知和自我接纳能力。可以将这种能力应用于帮助他人建立健康的自我形象和社交关系。"
      }
    },
    section4: {
      title: "心理韧性与应对能力",
      description: "这部分评估您的心理韧性、应对压力和保持心理健康的能力。",
      suggestions: {
        low: "建立健康的生活习惯，包括充足的睡眠、均衡的饮食和适度的运动。学习简单的放松技巧，如深呼吸和渐进性肌肉放松。",
        medium: "继续发展您的心理韧性，学习更有效地应对压力和挑战。尝试将困难视为成长的机会，而不是威胁。",
        high: "您具有很强的心理韧性和应对能力。可以探索如何利用这种能力来帮助他人应对生活中的困难和挑战。"
      }
    },
    section5: {
      title: "积极心态与自我激励",
      description: "这部分评估您的积极心态、自我激励和面对挑战的意愿。",
      suggestions: {
        low: "尝试培养更积极的心态，关注生活中的积极方面。设定小的、可实现的目标，逐步建立自我激励的能力。",
        medium: "继续发展您的积极心态和自我激励能力，学习从失败中汲取教训，并保持对未来的希望。尝试接受更多的挑战，扩展自己的舒适区。",
        high: "您具有很强的积极心态和自我激励能力。可以将这种能力应用于激励他人，帮助团队保持积极的工作氛围。"
      }
    }
  }
};

// 导出数据
const assessmentData = {
  questions,
  validCodes,
  resultAnalysis
};
