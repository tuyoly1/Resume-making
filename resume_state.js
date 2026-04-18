(function attachResumeState(global) {
  const DEMO_STATE = {
    template: "executive",
    theme: "amber",
    fitPreference: "preserve",
    basics: {
      fullName: "林知遥",
      headline: "增长型产品经理 / AI 应用策划",
      city: "上海",
      email: "zhiyao.lin@email.com",
      phone: "+86 138 0000 0000",
      website: "portfolio.example.com",
      targetRole: "AI 产品经理",
      keywords: "AIGC, 用户增长, 数据分析, Agent, B端 SaaS",
      summary:
        "3 年产品与增长协同经验，擅长把复杂需求拆成可验证的产品动作，熟悉 AI 工作流设计、用户研究、实验迭代与跨团队推进。希望加入强调产品落地速度和业务结果的团队，持续推动 AI 工具从功能走向可规模化使用。",
      skills:
        "产品策略, 用户研究, Prompt 设计, SQL, Figma, 埋点分析, 增长实验, PRD, 数据看板, 跨团队协作",
    },
    educations: [
      {
        id: "edu-1",
        school: "华东理工大学",
        degree: "本科",
        major: "信息管理与信息系统",
        period: "2018.09 - 2022.06",
        details: "主修用户研究、数据分析、信息系统设计与管理统计学等课程。",
      },
    ],
    experiences: [
      {
        id: "exp-1",
        company: "星流智能",
        role: "高级产品经理",
        period: "2024.03 - 至今",
        location: "上海",
        highlights: [
          "负责 AI 内容工作台从 0 到 1 的产品规划与落地，服务市场和销售团队。",
          "与算法、前端、运营协作，上线智能素材生成与版本管理流程。",
          "建立功能漏斗和埋点指标，持续跟踪激活率与留存变化。",
        ],
      },
      {
        id: "exp-2",
        company: "青禾科技",
        role: "产品经理",
        period: "2022.06 - 2024.02",
        location: "杭州",
        highlights: [
          "搭建招聘 SaaS 的候选人跟进模块，梳理销售和招聘顾问的关键动作。",
          "主导 12 次增长实验，优化线索分配和任务提醒机制。",
          "输出用户访谈洞察，把高频抱怨转化成可落地的体验优化清单。",
        ],
      },
    ],
    projects: [
      {
        id: "proj-1",
        name: "AI 面试助手",
        stack: "LLM, Prompt, 工作流设计",
        description:
          "设计面向校招场景的面试问答助手，覆盖岗位理解、简历提问和模拟反馈。",
        impact: "试点阶段帮助顾问节省 35% 候选人沟通准备时间。",
      },
      {
        id: "proj-2",
        name: "简历诊断仪表盘",
        stack: "B 端产品, 数据分析",
        description:
          "为招聘团队设计简历查看和标注面板，支持候选人分层、评估记录和模板复用。",
        impact: "推动顾问日活提升 21%，复用模板效率明显提高。",
      },
    ],
  };

  const STORAGE_KEY = "career-canvas-demo-state";
  const AI_SETTINGS_KEY = "career-canvas-ai-settings";

  const FORM_MAP = {
    fullName: "fullName",
    headline: "headline",
    city: "city",
    email: "email",
    phone: "phone",
    website: "website",
    targetRole: "targetRole",
    keywords: "keywords",
    summary: "summary",
    skills: "skills",
  };

  const OFFICE_TEMPLATE_NAMES = {
    "steady-black": "沉稳黑",
    "soft-pink": "淡雅粉",
    "premium-blue": "高级蓝",
    "business-blue": "商务蓝",
  };

  const DEFAULT_AI_SETTINGS = {
    enabled: false,
    endpoint: "",
    model: "",
    apiKey: "",
  };

  function uid(prefix) {
    return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function cleanupInlineText(value) {
    return String(value || "")
      .replace(/\s{2,}/g, " ")
      .replace(/[|]+/g, " | ")
      .replace(/\s+\|\s+/g, " | ")
      .trim();
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function getKeywords(value) {
    return String(value || "")
      .split(/[\n,，、/]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function getSkills(value) {
    return String(value || "")
      .split(/[\n,，、/]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function splitProjectDescriptionLines(description) {
    return String(description || "")
      .split(/\n+/)
      .flatMap((line) => line.split(/[；;](?!\s*$)/))
      .map((line) => cleanupInlineText(line))
      .filter(Boolean);
  }

  function looksLikeNarrativeRole(value) {
    const cleanValue = cleanupInlineText(value);
    return cleanValue.length > 24 || /[:：；;。]/.test(cleanValue);
  }

  function stripDetailLabel(value) {
    return cleanupInlineText(
      String(value || "").replace(/^(项目描述|工作内容|工作职责|职责描述|项目背景|负责内容)[:：]\s*/u, ""),
    );
  }

  function isCampusExperience(experience) {
    const fullText = cleanupInlineText(`${experience.company} ${experience.role}`);
    return /(大学|学院|学校|学生会|社团|协会|团委|班级|实验室|校园|志愿|辅导员|研究生会|党支部)/.test(
      fullText,
    );
  }

  function splitOfficeExperiences(experiences) {
    return experiences.reduce(
      (groups, experience) => {
        if (isCampusExperience(experience)) {
          groups.campus.push(experience);
        } else {
          groups.internships.push(experience);
        }
        return groups;
      },
      { internships: [], campus: [] },
    );
  }

  function splitOfficeSummaryText(summary) {
    const lines = String(summary || "")
      .split(/[。；]/)
      .map((line) => cleanupInlineText(line))
      .filter(Boolean)
      .slice(0, 2);

    return lines.length > 0 ? lines : ["请补充与目标岗位相关的自我评价。"];
  }

  function normalizeExperienceForPreview(experience) {
    const normalized = {
      ...experience,
      company: cleanupInlineText(experience.company),
      role: cleanupInlineText(experience.role),
      period: cleanupInlineText(experience.period),
      location: cleanupInlineText(experience.location),
      highlights: Array.isArray(experience.highlights)
        ? experience.highlights.map((line) => cleanupInlineText(line)).filter(Boolean)
        : [],
    };

    if (looksLikeNarrativeRole(normalized.role)) {
      const narrative = stripDetailLabel(normalized.role);
      if (narrative && !normalized.highlights.includes(narrative)) {
        normalized.highlights.unshift(narrative);
      }
      normalized.role = "";
    }

    return normalized;
  }

  function createEducationEntry() {
    return {
      id: uid("edu"),
      school: "学校名称",
      degree: "学历",
      major: "专业名称",
      period: "起止时间",
      details: "补充课程、方向或奖项信息。",
    };
  }

  function createExperienceEntry() {
    return {
      id: uid("exp"),
      company: "新公司",
      role: "职位名称",
      period: "起止时间",
      location: "城市",
      highlights: ["在这里描述结果、动作和影响。"],
    };
  }

  function createProjectEntry() {
    return {
      id: uid("proj"),
      name: "新项目",
      stack: "技术 / 能力标签",
      description: "补充项目目标、你负责的部分和关键动作。",
      impact: "写出能证明价值的结果。",
    };
  }

  function mergeState(base, override) {
    return {
      ...base,
      ...override,
      basics: {
        ...base.basics,
        ...(override?.basics || {}),
      },
      educations: Array.isArray(override?.educations) ? override.educations : base.educations,
      experiences: Array.isArray(override?.experiences) ? override.experiences : base.experiences,
      projects: Array.isArray(override?.projects) ? override.projects : base.projects,
    };
  }

  function loadState() {
    try {
      const stored = global.localStorage.getItem(STORAGE_KEY);
      if (!stored) return clone(DEMO_STATE);
      return mergeState(clone(DEMO_STATE), JSON.parse(stored));
    } catch (error) {
      return clone(DEMO_STATE);
    }
  }

  function sanitizeAiSettings(settings) {
    return {
      enabled: Boolean(settings?.enabled),
      endpoint: cleanupInlineText(settings?.endpoint || ""),
      model: cleanupInlineText(settings?.model || ""),
      apiKey: String(settings?.apiKey || "").trim(),
    };
  }

  function loadAiSettings() {
    try {
      const stored = global.localStorage.getItem(AI_SETTINGS_KEY);
      if (!stored) return clone(DEFAULT_AI_SETTINGS);
      return {
        ...clone(DEFAULT_AI_SETTINGS),
        ...sanitizeAiSettings(JSON.parse(stored)),
      };
    } catch (error) {
      return clone(DEFAULT_AI_SETTINGS);
    }
  }

  function saveAiSettings(settings) {
    const normalized = sanitizeAiSettings(settings);
    global.localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(normalized));
    return normalized;
  }

  function sanitizeImportedState(payload) {
    const merged = mergeState(clone(DEMO_STATE), payload || {});
    return {
      ...merged,
      educations: (merged.educations || []).map((education) => ({
        id: education.id || uid("edu"),
        school: education.school || "",
        degree: education.degree || "",
        major: education.major || "",
        period: education.period || "起止时间",
        details: education.details || "",
      })),
      experiences: (merged.experiences || []).map((experience) => ({
        id: experience.id || uid("exp"),
        company: experience.company || "",
        role: experience.role || "",
        period: experience.period || "起止时间",
        location: experience.location || "",
        highlights:
          Array.isArray(experience.highlights) && experience.highlights.length > 0
            ? experience.highlights
            : ["补充这段经历的职责和成果。"],
      })),
      projects: (merged.projects || []).map((project) => ({
        id: project.id || uid("proj"),
        name: project.name || "",
        stack: project.stack || "",
        description: project.description || "",
        impact: project.impact || "",
      })),
    };
  }

  global.ResumeState = {
    DEMO_STATE,
    STORAGE_KEY,
    AI_SETTINGS_KEY,
    DEFAULT_AI_SETTINGS,
    FORM_MAP,
    OFFICE_TEMPLATE_NAMES,
    uid,
    clone,
    cleanupInlineText,
    escapeHtml,
    getKeywords,
    getSkills,
    splitProjectDescriptionLines,
    looksLikeNarrativeRole,
    stripDetailLabel,
    splitOfficeExperiences,
    splitOfficeSummaryText,
    normalizeExperienceForPreview,
    createEducationEntry,
    createExperienceEntry,
    createProjectEntry,
    mergeState,
    loadState,
    sanitizeAiSettings,
    loadAiSettings,
    saveAiSettings,
    sanitizeImportedState,
  };
})(window);
