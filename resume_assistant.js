(function attachResumeAssistant(global) {
  const { getKeywords, getSkills } = global.ResumeState;

  function generateSummary(currentState) {
    const keywords = getKeywords(currentState.basics.keywords);
    const targetRole = currentState.basics.targetRole || currentState.basics.headline || "目标岗位";
    const leadingKeywords = keywords.slice(0, 3).join("、");
    const strongestProject = currentState.projects[0]?.impact || "持续推动项目结果落地";

    return `${targetRole}方向候选人，具备从需求洞察、方案设计到跨团队推进的完整执行经验，尤其关注${leadingKeywords || "业务增长与用户体验"}。擅长把复杂问题拆成明确的产品动作和数据指标，能够围绕岗位目标快速调整简历表达，突出结果导向与业务价值。近期项目中，${strongestProject}`;
  }

  function polishLine(line, keywords, index) {
    const verbs = ["主导", "推动", "搭建", "优化", "协同", "沉淀"];
    const verb = verbs[index % verbs.length];
    const keyword = keywords[index % Math.max(keywords.length, 1)] || "关键指标";
    const cleanLine = String(line || "").replace(/^[。；，,\s]+|[。；，,\s]+$/g, "");

    if (!cleanLine) {
      return `${verb}${keyword}相关工作，形成可复用的方法和可追踪的业务结果。`;
    }

    if (cleanLine.includes("提升") || cleanLine.includes("增长") || cleanLine.includes("优化")) {
      return `${verb}${cleanLine}，并围绕${keyword}持续迭代。`;
    }

    return `${verb}${cleanLine}，让${keyword}相关目标更容易被验证和复用。`;
  }

  function buildTips(currentState) {
    const keywords = getKeywords(currentState.basics.keywords);
    const skills = getSkills(currentState.basics.skills);
    const missingKeywords = keywords.filter((keyword) => {
      const fullText = JSON.stringify(currentState.experiences) + JSON.stringify(currentState.projects);
      return !fullText.includes(keyword);
    });

    return [
      {
        title: "摘要建议",
        body:
          currentState.basics.summary.length < 80
            ? "摘要偏短，建议补充你的方法论、业务场景和结果描述。"
            : "摘要长度合适，可以继续强化岗位关键词和量化结果。",
      },
      {
        title: "关键词缺口",
        body:
          missingKeywords.length > 0
            ? `这些关键词还没有在经历中出现：${missingKeywords.slice(0, 4).join("、")}。`
            : "关键词覆盖得不错，可以继续把成果写得更量化。",
      },
      {
        title: "技能面板",
        body:
          skills.length < 6
            ? "技能标签略少，可以补充工具、方法和领域经验。"
            : "技能标签比较完整，建议保留 8 到 12 个最强相关标签。",
      },
    ];
  }

  function calculateMatchScore(currentState) {
    let score = 46;
    if (currentState.basics.targetRole) score += 12;
    if (getKeywords(currentState.basics.keywords).length >= 4) score += 14;
    if (currentState.basics.summary.length >= 90) score += 10;
    if (currentState.educations.length >= 1) score += 6;
    if (currentState.experiences.length >= 2) score += 10;
    if (currentState.projects.length >= 2) score += 6;
    if (getSkills(currentState.basics.skills).length >= 8) score += 8;
    return Math.min(score, 98);
  }

  global.ResumeAssistant = {
    generateSummary,
    polishLine,
    buildTips,
    calculateMatchScore,
  };
})(window);
