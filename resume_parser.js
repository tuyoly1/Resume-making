(function attachResumeParser(global) {
  const SECTION_ALIASES = {
    summary: [
      "个人简介",
      "个人评价",
      "自我评价",
      "个人总结",
      "个人陈述",
      "职业概述",
    ],
    education: ["教育背景", "教育经历", "学历背景"],
    experience: ["实习经历", "工作经历", "工作经验", "实习实践", "工作业绩"],
    projects: ["项目经历", "项目经验", "科研经历", "科研项目", "工程项目", "项目实践"],
    campus: ["校园经历", "校园实践", "校园项目", "学生工作", "社团经历", "在校经历", "社会实践"],
    skills: ["技能特长", "专业技能", "技能证书", "技能", "核心技能", "个人技能", "专业能力"],
  };

  const DATE_RANGE_PATTERN =
    /\d{4}[./年]\d{1,2}(?:[./月])?\s*[-—~至]+\s*(?:\d{4}[./年]\d{1,2}(?:[./月])?|至今|现在|Present|present)/;
  const PROJECT_STACK_PATTERN =
    /(STM32|ESP8266|MQTT|OneNET|Altium Designer|Cadence|Keil|C\+\+|Python|PCB|BMC|RAID|VMware|FusionCompute|MATLAB|SolidWorks)/gi;
  const AI_SCHEMA_PROMPT = `你是一个中文简历结构化抽取助手。请从用户提供的简历原文中提取信息，并只返回 JSON。

JSON Schema:
{
  "basics": {
    "fullName": "string",
    "headline": "string",
    "city": "string",
    "email": "string",
    "phone": "string",
    "website": "string",
    "targetRole": "string",
    "keywords": "string",
    "summary": "string",
    "skills": "string"
  },
  "educations": [
    {
      "school": "string",
      "degree": "string",
      "major": "string",
      "period": "string",
      "details": "string"
    }
  ],
  "experiences": [
    {
      "company": "string",
      "role": "string",
      "period": "string",
      "location": "string",
      "highlights": ["string"]
    }
  ],
  "projects": [
    {
      "name": "string",
      "stack": "string",
      "description": "string",
      "impact": "string"
    }
  ]
}

约束:
1. 缺失字段返回空字符串或空数组。
2. 不要编造时间、学校或公司。
3. 项目细节优先保留原文中的具体动作、指标和结果。`;

  async function parseResumeFile(file, options = {}) {
    const extension = file.name.split(".").pop()?.toLowerCase() || "";

    if (extension === "json") {
      return {
        ...(JSON.parse(await file.text()) || {}),
        meta: {
          source: "json",
          parserMode: "json",
        },
      };
    }

    const source =
      extension === "docx" ? await extractDocxSource(file) : await extractPlainTextSource(file);

    const aiConfig = normalizeAiConfig(options.aiConfig || global.CAREER_CANVAS_AI_CONFIG);
    let aiFallbackReason = "";
    if (aiConfig?.ready) {
      try {
        const semanticResult = await parseResumeWithAI(source.rawText, aiConfig);
        return {
          ...semanticResult,
          meta: {
            source: source.meta.source,
            parserMode: "semantic-ai",
            aiRequested: true,
            aiConfigured: aiConfig.configured,
            aiReady: aiConfig.ready,
            aiEndpoint: aiConfig.endpoint,
          },
        };
      } catch (error) {
        aiFallbackReason = error instanceof Error ? error.message : String(error || "");
        console.warn("AI resume extraction failed, falling back to structured parser.", error);
      }
    }

    return {
      ...parseResumeText(source.rawText, source.structuredLines),
      meta: {
        source: source.meta.source,
        parserMode: "structured-rules",
        aiRequested: Boolean(aiConfig?.enabled),
        aiConfigured: Boolean(aiConfig?.configured),
        aiReady: Boolean(aiConfig?.ready),
        aiEndpoint: aiConfig?.endpoint || "",
        aiFallbackReason,
      },
    };
  }

  async function extractPlainTextSource(file) {
    const rawText = await file.text();
    return {
      rawText,
      structuredLines: normalizeImportedLines(rawText),
      meta: {
        source: "plain-text",
      },
    };
  }

  async function extractDocxSource(file) {
    if (global.mammoth?.convertToHtml && global.mammoth?.extractRawText) {
      try {
        return await extractDocxWithMammoth(file);
      } catch (error) {
        console.warn("Mammoth parsing failed, falling back to XML extraction.", error);
      }
    }

    if (global.JSZip) {
      return extractDocxWithXml(file);
    }

    throw new Error("No DOCX parser is available");
  }

  async function extractDocxWithMammoth(file) {
    const arrayBuffer = await file.arrayBuffer();
    const [{ value: html = "" }, { value: rawText = "" }] = await Promise.all([
      global.mammoth.convertToHtml({ arrayBuffer }),
      global.mammoth.extractRawText({ arrayBuffer }),
    ]);

    const structuredLines = dedupeLines(extractStructuredLinesFromHtml(html));
    const normalizedFallback = normalizeImportedLines(rawText);
    const normalizedLines = structuredLines.length > 0 ? structuredLines : normalizedFallback;

    return {
      rawText: normalizedLines.join("\n"),
      structuredLines: normalizedLines,
      meta: {
        source: structuredLines.length > 0 ? "docx-mammoth-html" : "docx-mammoth-text",
      },
    };
  }

  function extractStructuredLinesFromHtml(html) {
    const parser = new DOMParser();
    const document = parser.parseFromString(`<body>${html || ""}</body>`, "text/html");
    const nodes = Array.from(document.body.querySelectorAll("h1, h2, h3, h4, p, li, tr"));

    return nodes
      .map((node) => {
        if (node.tagName.toLowerCase() === "tr") {
          return Array.from(node.querySelectorAll("th, td"))
            .map((cell) => cleanupInlineText(cell.textContent))
            .filter(Boolean)
            .join("  ");
        }

        const prefix = node.tagName.toLowerCase() === "li" ? "• " : "";
        return `${prefix}${cleanupInlineText(node.textContent)}`.trim();
      })
      .map((line) => line.replace(/^•\s*/, ""))
      .filter(Boolean);
  }

  async function extractDocxWithXml(file) {
    const zip = await global.JSZip.loadAsync(file);
    const documentFile = zip.file("word/document.xml");
    if (!documentFile) {
      throw new Error("document.xml was not found");
    }

    const xml = await documentFile.async("string");
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xml, "application/xml");
    const namespace = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
    const paragraphs = Array.from(xmlDoc.getElementsByTagNameNS(namespace, "p"))
      .filter((paragraph) => paragraph.getElementsByTagNameNS(namespace, "p").length === 0)
      .map((paragraph) =>
        Array.from(paragraph.getElementsByTagNameNS(namespace, "t"))
          .map((node) => node.textContent || "")
          .join(""),
      )
      .map((line) => line.replace(/\u00a0/g, " ").trim())
      .filter((line) => !isCompositeResumeLine(line))
      .filter(Boolean);

    const deduped = dedupeLines(paragraphs);
    return {
      rawText: deduped.join("\n"),
      structuredLines: deduped,
      meta: {
        source: "docx-xml",
      },
    };
  }

  function parseResumeText(rawText, structuredLines) {
    const lines = dedupeLines(
      Array.isArray(structuredLines) && structuredLines.length > 0
        ? structuredLines
        : normalizeImportedLines(rawText),
    );
    const sections = splitResumeSections(lines);
    const basics = parseBasics(lines);
    const educations = parseEducationSection(sections.education || []);
    const experiences = [
      ...parseTimelineSection(sections.experience || [], "experience"),
      ...parseTimelineSection(sections.campus || [], "campus"),
    ];
    const projects = parseTimelineSection(sections.projects || [], "project");
    const skills = parseSkillsSection(sections.skills || [], projects);
    const targetRole = basics.targetRole || inferTargetRole(lines.join("\n"), skills) || "目标岗位";

    return {
      basics: {
        fullName: basics.fullName || "",
        headline:
          basics.headline ||
          [targetRole, educations[0]?.major].filter(Boolean).join(" / ") ||
          targetRole,
        city: basics.city || "",
        email: basics.email || "",
        phone: basics.phone || "",
        website: basics.website || "",
        targetRole,
        keywords: inferKeywords(targetRole, skills, projects).join(", "),
        summary: parseSummary(sections.summary || [], targetRole, educations, experiences, projects, skills),
        skills: skills.join(", "),
      },
      educations,
      experiences,
      projects,
    };
  }

  function normalizeImportedLines(rawText) {
    const sectionPattern = new RegExp(`(${getAllSectionAliases().join("|")})`, "g");

    return String(rawText || "")
      .replace(/\r/g, "\n")
      .replace(/\t+/g, " ")
      .replace(sectionPattern, "\n$1\n")
      .replace(new RegExp(`(${DATE_RANGE_PATTERN.source})`, "g"), "\n$1\n")
      .replace(/[ ]{3,}/g, "  ")
      .split(/\n+/)
      .map((line) => cleanupInlineText(line))
      .filter(Boolean);
  }

  function splitResumeSections(lines) {
    const sections = {
      header: [],
    };
    let activeSection = "header";

    lines.forEach((line) => {
      const sectionKey = getSectionKey(line);
      if (sectionKey) {
        activeSection = sectionKey;
        if (!sections[activeSection]) sections[activeSection] = [];
        return;
      }

      if (!sections[activeSection]) sections[activeSection] = [];
      sections[activeSection].push(line);
    });

    return sections;
  }

  function getSectionKey(line) {
    const cleanLine = cleanupInlineText(line).replace(/[：:]$/, "");
    const shortLine = cleanLine.length <= 12;

    return Object.entries(SECTION_ALIASES).find(([, aliases]) =>
      aliases.some((alias) => cleanLine === alias || (shortLine && cleanLine.includes(alias))),
    )?.[0];
  }

  function parseBasics(lines) {
    const headerLines = lines.slice(0, 14);
    const headerText = headerLines.join(" | ");
    const fullText = lines.join("\n");
    const emailMatch = fullText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    const phoneMatch = fullText.match(/1[3-9]\d[-\s]?\d{4}[-\s]?\d{4}/);
    const cityMatch = fullText.match(/(?:现居城市|现居住地|现居|所在城市)[:：]?\s*([^\n|]+)/);
    const targetMatch = fullText.match(/(?:求职意向|目标岗位|应聘岗位)[:：]?\s*([^\n|]+)/);
    const websiteMatch = fullText.match(/(?:https?:\/\/|www\.)[^\s|]+/);
    const headlineMatch = fullText.match(/(?:当前头衔|职位概述|岗位方向|求职岗位)[:：]?\s*([^\n|]+)/);
    const nameMatch =
      headerText.match(/([\u4e00-\u9fa5]{2,4})(?=\s*(?:求职意向|电话|邮箱|微信|现居城市|所在城市))/) ||
      headerLines.map((line) => line.match(/^[\u4e00-\u9fa5]{2,4}$/)).find(Boolean);

    return {
      fullName: nameMatch ? nameMatch[1] || nameMatch[0] : "",
      headline: headlineMatch ? cleanupInlineText(headlineMatch[1]) : "",
      email: emailMatch ? emailMatch[0] : "",
      phone: phoneMatch ? phoneMatch[0].replace(/\s+/g, "") : "",
      city: cityMatch ? cleanupInlineText(cityMatch[1]) : "",
      website: websiteMatch ? websiteMatch[0] : "",
      targetRole: targetMatch ? cleanupInlineText(targetMatch[1]) : "",
    };
  }

  function parseEducationSection(lines) {
    if (!lines.length) return [];

    return splitTimelineBlocks(lines).map((block, index) => {
      const firstLine = cleanupInlineText(block[0]);
      const periodMatch = matchPeriod(block.join("\n"));
      const headerLine = cleanupInlineText(firstLine.replace(periodMatch?.raw || "", ""));
      const remainderLines = block.slice(1);
      const detailText = cleanupInlineText(remainderLines.join("；"));
      const sourceText = cleanupInlineText([headerLine, detailText].filter(Boolean).join("；"));
      const schoolMatch = sourceText.match(/([\u4e00-\u9fa5A-Za-z·()（）]{2,40}(?:大学|学院|学校))/);
      const degreeMatch = sourceText.match(/(本科|硕士|博士|专科|大专)/);
      const majorMatch = sourceText.match(/(?:专业|主修|方向)[:：]?\s*([^；。]+)/);

      return {
        school: schoolMatch ? schoolMatch[1] : headerLine || `教育经历 ${index + 1}`,
        degree: degreeMatch ? degreeMatch[1] : "",
        major: majorMatch ? cleanupInlineText(majorMatch[1]) : guessMajor(sourceText),
        period: periodMatch ? periodMatch.normalized : "起止时间",
        details: detailText || cleanupInlineText(sourceText.replace(schoolMatch?.[1] || "", "")),
      };
    });
  }

  function parseTimelineSection(lines, kind) {
    if (!lines.length) return [];

    return splitTimelineBlocks(lines).map((block, index) => {
      const periodMatch = matchPeriod(block.join("\n"));
      const rawHeaderLine = String(block[0] || "").replace(periodMatch?.raw || "", " ");
      const headerLine = cleanupInlineText(rawHeaderLine);
      const detailLines = block.slice(1);

      if (kind === "project") {
        const projectTitle = headerLine || `项目 ${index + 1}`;
        const normalizedDetailLines = splitDetailLines(detailLines.length > 0 ? detailLines : block.slice(1));
        const descriptionLines = normalizedDetailLines.filter(
          (line) => !/(项目成果|结果|成效|效果|指标|达成|完成|提升|降低|减少)/.test(line),
        );
        const impactLine =
          normalizedDetailLines.find((line) =>
            /(项目成果|结果|成效|效果|指标|达成|完成|提升|降低|减少|节省|满足)/.test(line),
          ) || inferImpact(normalizedDetailLines.join("；"));

        return {
          name: projectTitle,
          stack: inferProjectStack(block.join(" ")),
          description:
            (descriptionLines.length > 0 ? descriptionLines : normalizedDetailLines).join("\n") ||
            "补充项目目标、方案设计和关键动作。",
          impact: impactLine || "补充结果、指标或最终落地效果。",
        };
      }

      const headerParts = splitInlineColumns(rawHeaderLine);
      const company = headerParts[0] || headerLine || `经历 ${index + 1}`;
      const roleCandidate = headerParts[1] || "";
      const detailText = cleanupInlineText(detailLines.join("；"));
      const normalizedHighlights = splitDetailLines(detailLines.length > 0 ? detailLines : [detailText]);
      const role = looksLikeNarrativeRole(roleCandidate) ? "" : roleCandidate;
      const mergedHighlights =
        looksLikeNarrativeRole(roleCandidate) && stripDetailLabel(roleCandidate)
          ? [stripDetailLabel(roleCandidate), ...normalizedHighlights]
          : normalizedHighlights;

      return {
        company,
        role,
        period: periodMatch ? periodMatch.normalized : "起止时间",
        location: extractCity([headerLine, detailText].join(" ")),
        highlights: mergedHighlights.slice(0, 6),
      };
    });
  }

  function parseSkillsSection(lines, projects) {
    const source = lines.length > 0 ? lines.join("；") : projects.map((project) => project.stack).join(" / ");
    return Array.from(
      new Set(
        source
          .replace(/求职意向[:：]?[^\n；;]+/g, "")
          .replace(/电话[:：]?[^\n；;]+/g, "")
          .replace(/邮箱[:：]?[^\n；;]+/g, "")
          .replace(/微信[:：]?[^\n；;]+/g, "")
          .split(/[；;，,、/|]+/)
          .map((item) => cleanupInlineText(item))
          .filter(Boolean),
      ),
    ).slice(0, 18);
  }

  function parseSummary(summaryLines, targetRole, educations, experiences, projects, skills) {
    if (summaryLines.length > 0) {
      return cleanupInlineText(summaryLines.join("。"));
    }

    const education = educations[0];
    const strongestProject = projects[0]?.name;
    const strongestExperience = experiences[0]?.company;
    const skillPreview = skills.slice(0, 5).join("、");

    return [
      education ? `${education.school}${education.major ? ` ${education.major}` : ""}` : "",
      `求职方向为${targetRole}`,
      strongestExperience ? `具备${strongestExperience}等相关经历` : "",
      strongestProject ? `有${strongestProject}等项目经验` : "",
      skillPreview ? `熟悉${skillPreview}` : "",
    ]
      .filter(Boolean)
      .join("，");
  }

  function inferTargetRole(text, skills) {
    if (text.includes("硬件")) return "硬件工程师";
    if (text.includes("嵌入式")) return "嵌入式工程师";
    if (skills.some((skill) => /电源|PCB|单片机/.test(skill))) return "硬件工程师";
    if (skills.some((skill) => /产品|用户研究|增长/.test(skill))) return "产品经理";
    return "";
  }

  function inferKeywords(targetRole, skills, projects) {
    const projectTerms = projects
      .flatMap((project) => [project.name, project.stack])
      .join(" ")
      .split(/[，,\s/]+/)
      .map((item) => item.trim())
      .filter(Boolean);

    return Array.from(new Set([targetRole, ...skills, ...projectTerms])).slice(0, 12);
  }

  function inferProjectStack(text) {
    const matched = text.match(PROJECT_STACK_PATTERN);
    return matched ? Array.from(new Set(matched)).join(" / ") : "技术栈待补充";
  }

  function inferImpact(text) {
    return splitDetailLines([text]).find((line) =>
      /(提升|降低|减少|完成|实现|控制|支持|优化|落地|达成|缩短|节省|满足)/.test(line),
    );
  }

  function splitTimelineBlocks(lines) {
    const blocks = [];
    let currentBlock = [];

    lines.forEach((line) => {
      const cleanLine = cleanupInlineText(line);
      if (!cleanLine || getSectionKey(cleanLine)) return;

      if (DATE_RANGE_PATTERN.test(cleanLine) && currentBlock.length > 0) {
        blocks.push(currentBlock);
        currentBlock = [cleanLine];
        return;
      }

      currentBlock.push(cleanLine);
    });

    if (currentBlock.length > 0) {
      blocks.push(currentBlock);
    }

    return blocks.length > 0 ? blocks : [lines.map((line) => cleanupInlineText(line)).filter(Boolean)];
  }

  function splitDetailLines(lines) {
    const normalizedLines = Array.isArray(lines) ? lines : [lines];
    return normalizedLines
      .flatMap((line) => {
        const cleanLine = cleanupInlineText(line).replace(/^[-•·]\s*/, "");
        if (!cleanLine) return [];
        if (/^[^：:]{1,10}[：:]/.test(cleanLine)) return [cleanLine];
        return cleanLine
          .split(/[；;](?!\s*$)|(?<!\d)[。](?!\d)/)
          .map((item) => cleanupInlineText(item))
          .filter(Boolean);
      })
      .filter(Boolean);
  }

  function splitInlineColumns(line) {
    const parts = String(line || "")
      .split(/\s{2,}|\s\|\s|\t+/)
      .map((part) => cleanupInlineText(part))
      .filter(Boolean);

    if (parts.length > 1) {
      return parts;
    }

    const fallbackMatch = cleanupInlineText(line).match(
      /^(.+?(?:有限公司|公司|集团|大学|学院|学校|实验室|中心))\s+(.+)$/,
    );
    if (fallbackMatch) {
      return [cleanupInlineText(fallbackMatch[1]), cleanupInlineText(fallbackMatch[2])];
    }

    return parts;
  }

  function matchPeriod(text) {
    const match = String(text || "").match(DATE_RANGE_PATTERN);
    if (!match) return null;
    return {
      raw: match[0],
      normalized: normalizeDateText(match[0]),
    };
  }

  function normalizeDateText(value) {
    return String(value || "")
      .replaceAll("年", ".")
      .replaceAll("月", "")
      .replaceAll("—", "-")
      .replaceAll("~", "-")
      .replaceAll("至", "-")
      .replace(/\s+/g, "")
      .trim();
  }

  function guessMajor(text) {
    const matched = String(text || "").match(
      /(电子科学与技术|电子科学与工程|通信工程|自动化|计算机科学与技术|软件工程|信息管理与信息系统|机械电子工程|电子信息工程|测控技术与仪器)/,
    );
    return matched ? matched[1] : "";
  }

  function extractCity(text) {
    const match = String(text || "").match(
      /(北京|上海|深圳|广州|杭州|成都|南京|武汉|西安|苏州|天津|厦门|重庆|合肥|东莞)/,
    );
    return match ? match[1] : "";
  }

  function cleanupInlineText(value) {
    return String(value || "")
      .replace(/\s{2,}/g, " ")
      .replace(/[|]+/g, " | ")
      .replace(/\s+\|\s+/g, " | ")
      .trim();
  }

  function stripDetailLabel(value) {
    return cleanupInlineText(
      String(value || "").replace(/^(项目描述|工作内容|工作职责|职责描述|项目背景|负责内容)[:：]\s*/u, ""),
    );
  }

  function looksLikeNarrativeRole(value) {
    const cleanValue = cleanupInlineText(value);
    return cleanValue.length > 24 || /[:：；;。]/.test(cleanValue);
  }

  function isCompositeResumeLine(line) {
    const headingHits =
      (String(line).match(
        /(教育背景|实习经历|工作经历|项目经历|校园经历|技能特长|求职意向|电话[:：]|邮箱[:：])/g,
      ) || []).length;
    return line.length > 180 && headingHits >= 3;
  }

  function dedupeLines(lines) {
    const compact = [];
    lines.forEach((line) => {
      const normalized = cleanupInlineText(line).toLowerCase();
      const previous = compact[compact.length - 1];
      if (previous && cleanupInlineText(previous).toLowerCase() === normalized) return;
      compact.push(line);
    });

    const normalizedLines = compact.map((line) => cleanupInlineText(line).toLowerCase());
    const result = [];

    for (let index = 0; index < compact.length; ) {
      let skippedDuplicateBlock = false;
      for (let size = Math.min(24, Math.floor((compact.length - index) / 2)); size >= 1; size -= 1) {
        const firstBlock = normalizedLines.slice(index, index + size).join("\u0001");
        const secondBlock = normalizedLines.slice(index + size, index + size * 2).join("\u0001");
        if (firstBlock && firstBlock === secondBlock) {
          result.push(...compact.slice(index, index + size));
          index += size * 2;
          skippedDuplicateBlock = true;
          break;
        }
      }

      if (skippedDuplicateBlock) continue;
      result.push(compact[index]);
      index += 1;
    }

    return result;
  }

  function getAllSectionAliases() {
    return Object.values(SECTION_ALIASES).flat();
  }

  function normalizeAiConfig(config) {
    if (!config || typeof config !== "object") return null;
    const normalizedEndpoint = normalizeAiEndpoint(config.endpoint || "");
    return {
      configured: Boolean(config.endpoint || config.model || config.apiKey),
      enabled: Boolean(config.enabled),
      ready: Boolean(config.enabled && normalizedEndpoint && config.model),
      endpoint: normalizedEndpoint,
      rawEndpoint: config.endpoint || "",
      model: config.model || "",
      apiKey: config.apiKey || "",
      headers: config.headers || {},
    };
  }

  async function parseResumeWithAI(rawText, config) {
    const headers = {
      "Content-Type": "application/json",
      ...config.headers,
    };

    if (config.apiKey) {
      headers.Authorization = `Bearer ${config.apiKey}`;
    }

    const response = await fetch(config.endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: config.model,
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: AI_SCHEMA_PROMPT,
          },
          {
            role: "user",
            content: rawText,
          },
        ],
      }),
    });

    const contentType = response.headers.get("content-type") || "";
    const rawResponseText = await response.text();

    if (!response.ok) {
      throw new Error(extractAiErrorMessage(response.status, rawResponseText, contentType));
    }

    if (/text\/html/i.test(contentType) || /^\s*<!doctype html/i.test(rawResponseText) || /^\s*<html/i.test(rawResponseText)) {
      throw new Error("接口地址不是可用的 API 地址，请检查是否填成了网站页面地址");
    }

    const payload = safeJsonParse(rawResponseText);
    const content =
      payload?.choices?.[0]?.message?.content ||
      payload?.output_text ||
      payload?.text ||
      "";

    return JSON.parse(extractJsonPayload(content));
  }

  function normalizeAiEndpoint(value) {
    const rawValue = String(value || "").trim();
    if (!rawValue) return "";

    try {
      const url = new URL(rawValue);
      const path = url.pathname.replace(/\/+$/, "");

      if (!path || path === "/" || path === "/pricing" || path === "/models") {
        return `${url.origin}/v1/chat/completions`;
      }

      if (path === "/v1") {
        return `${url.origin}/v1/chat/completions`;
      }

      if (path === "/chat/completions") {
        return `${url.origin}/v1/chat/completions`;
      }

      return `${url.origin}${path}${url.search}`;
    } catch (error) {
      return rawValue;
    }
  }

  function extractAiErrorMessage(status, rawText, contentType) {
    const payload = safeJsonParse(rawText);
    const apiMessage =
      payload?.error?.message ||
      payload?.message ||
      payload?.error_message ||
      "";

    if (apiMessage) {
      return apiMessage;
    }

    if (/text\/html/i.test(contentType) || /^\s*<!doctype html/i.test(rawText) || /^\s*<html/i.test(rawText)) {
      return "接口地址不是可用的 API 地址，请检查是否填成了网站页面地址";
    }

    return `AI extraction failed with status ${status}`;
  }

  function safeJsonParse(value) {
    try {
      return JSON.parse(value);
    } catch (error) {
      return null;
    }
  }

  function extractJsonPayload(value) {
    const text = String(value || "").trim();
    if (text.startsWith("{")) return text;
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) {
      throw new Error("AI response did not contain valid JSON");
    }
    return match[0];
  }

  global.ResumeParser = {
    parseResumeFile,
  };
})(window);
