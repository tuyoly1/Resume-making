const {
  DEMO_STATE,
  FORM_MAP,
  clone,
  loadState,
  loadAiSettings,
  saveAiSettings,
  sanitizeAiSettings,
  DEFAULT_AI_SETTINGS,
  sanitizeImportedState,
  createEducationEntry,
  createExperienceEntry,
  createProjectEntry,
  getKeywords,
} = window.ResumeState;
const { generateSummary, polishLine, buildTips, calculateMatchScore } = window.ResumeAssistant;
const { getTemplateName, renderEducationEditors, renderExperienceEditors, renderProjectEditors, renderInfoCards, renderPreviewPaper } =
  window.ResumeTemplates;
const { getFitPreferenceLabel, getLayoutModeLabel, applyPreviewLayout } = window.ResumeLayout;
const FUTUREPPO_PRESET = {
  endpoint: "https://91vip.futureppo.top/v1/chat/completions",
  model: "claude-haiku-4-5-20251001",
};

const state = loadState();
let aiSettings = loadAiSettings();
let previewState = clone(state);
let layoutSnapshot = {
  estimatedPages: 1,
  mode: "full",
};

const educationList = document.querySelector("#educationList");
const experienceList = document.querySelector("#experienceList");
const projectList = document.querySelector("#projectList");
const previewRoot = document.querySelector("#previewRoot");
const tipsList = document.querySelector("#tipsList");
const lastUpdated = document.querySelector("#lastUpdated");
const previewTemplateName = document.querySelector("#previewTemplateName");
const matchScore = document.querySelector("#matchScore");
const resumeImport = document.querySelector("#resumeImport");
const importStatus = document.querySelector("#importStatus");
const importInsights = document.querySelector("#importInsights");
const enableAiImport = document.querySelector("#enableAiImport");
const aiEndpoint = document.querySelector("#aiEndpoint");
const aiModel = document.querySelector("#aiModel");
const aiApiKey = document.querySelector("#aiApiKey");
const aiConfigStatus = document.querySelector("#aiConfigStatus");

initialize();

function initialize() {
  bindStaticFields();
  bindButtons();
  renderAll();
  window.addEventListener("resize", handleWindowResize);
}

function bindStaticFields() {
  Object.entries(FORM_MAP).forEach(([id, key]) => {
    const element = document.getElementById(id);
    if (!element) return;

    element.addEventListener("input", (event) => {
      state.basics[key] = event.target.value;
      persistAndRefresh();
    });
  });

  [enableAiImport, aiEndpoint, aiModel, aiApiKey].forEach((element) => {
    if (!element) return;

    const eventName = element.type === "checkbox" ? "change" : "input";
    element.addEventListener(eventName, () => {
      aiSettings = collectAiSettingsFromForm();
      renderAiConfig();
    });
  });

  educationList.addEventListener("input", handleEducationInput);
  educationList.addEventListener("click", handleEducationClick);
  experienceList.addEventListener("input", handleExperienceInput);
  experienceList.addEventListener("click", handleExperienceClick);
  projectList.addEventListener("input", handleProjectInput);
  projectList.addEventListener("click", handleProjectClick);
}

function bindButtons() {
  document.querySelectorAll("[data-template]").forEach((button) => {
    button.addEventListener("click", () => {
      state.template = button.dataset.template;
      persistAndRender();
      scrollIntoViewIfNeeded("#previewRoot");
    });
  });

  document.querySelectorAll("[data-theme]").forEach((button) => {
    button.addEventListener("click", () => {
      state.theme = button.dataset.theme;
      persistAndRender();
    });
  });

  document.querySelectorAll("[data-fit-preference]").forEach((button) => {
    button.addEventListener("click", () => {
      state.fitPreference = button.dataset.fitPreference;
      persistAndRender();
    });
  });

  document.querySelectorAll("[data-template-jump]").forEach((button) => {
    button.addEventListener("click", () => {
      state.template = button.dataset.templateJump;
      persistAndRender();
      document.querySelector("#studio")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  document.querySelector("#addEducation")?.addEventListener("click", () => {
    state.educations.push(createEducationEntry());
    persistAndRender();
  });

  document.querySelector("#addExperience")?.addEventListener("click", () => {
    state.experiences.push(createExperienceEntry());
    persistAndRender();
  });

  document.querySelector("#addProject")?.addEventListener("click", () => {
    state.projects.push(createProjectEntry());
    persistAndRender();
  });

  document.querySelector("#generateSummary")?.addEventListener("click", () => {
    state.basics.summary = generateSummary(state);
    persistAndRender();
  });

  document.querySelector("#polishHighlights")?.addEventListener("click", () => {
    const keywords = getKeywords(state.basics.keywords);
    state.experiences = state.experiences.map((experience) => ({
      ...experience,
      highlights: experience.highlights.map((line, index) => polishLine(line, keywords, index)),
    }));
    persistAndRender();
  });

  document.querySelector("#refreshTips")?.addEventListener("click", () => {
    renderTips();
  });

  document.querySelector("#resetDemo")?.addEventListener("click", () => {
    Object.assign(state, clone(DEMO_STATE));
    persistAndRender();
  });

  document.querySelector("#exportPdf")?.addEventListener("click", () => {
    window.print();
  });

  document.querySelector("#applyFuturePpoPreset")?.addEventListener("click", () => {
    const currentSettings = collectAiSettingsFromForm();
    aiSettings = sanitizeAiSettings({
      ...currentSettings,
      enabled: true,
      endpoint: FUTUREPPO_PRESET.endpoint,
      model: currentSettings.model || FUTUREPPO_PRESET.model,
    });
    renderAiConfig();
  });

  document.querySelector("#saveAiConfig")?.addEventListener("click", () => {
    aiSettings = saveAiSettings(collectAiSettingsFromForm());
    renderAiConfig();
  });

  document.querySelector("#clearAiConfig")?.addEventListener("click", () => {
    aiSettings = saveAiSettings(clone(DEFAULT_AI_SETTINGS));
    renderAiConfig();
  });

  resumeImport?.addEventListener("change", handleResumeImport);
}

function handleEducationInput(event) {
  const card = event.target.closest("[data-education-id]");
  if (!card) return;

  const education = state.educations.find((item) => item.id === card.dataset.educationId);
  if (!education) return;

  education[event.target.dataset.field] = event.target.value;
  persistAndRefresh();
}

function handleEducationClick(event) {
  const button = event.target.closest("[data-remove-education]");
  if (!button) return;

  state.educations = state.educations.filter((item) => item.id !== button.dataset.removeEducation);
  persistAndRender();
}

function handleExperienceInput(event) {
  const card = event.target.closest("[data-experience-id]");
  if (!card) return;

  const experience = state.experiences.find((item) => item.id === card.dataset.experienceId);
  if (!experience) return;

  if (event.target.dataset.field === "highlights") {
    experience.highlights = event.target.value
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  } else {
    experience[event.target.dataset.field] = event.target.value;
  }

  persistAndRefresh();
}

function handleExperienceClick(event) {
  const button = event.target.closest("[data-remove-experience]");
  if (!button) return;

  state.experiences = state.experiences.filter((item) => item.id !== button.dataset.removeExperience);
  persistAndRender();
}

function handleProjectInput(event) {
  const card = event.target.closest("[data-project-id]");
  if (!card) return;

  const project = state.projects.find((item) => item.id === card.dataset.projectId);
  if (!project) return;

  project[event.target.dataset.field] = event.target.value;
  persistAndRefresh();
}

function handleProjectClick(event) {
  const button = event.target.closest("[data-remove-project]");
  if (!button) return;

  state.projects = state.projects.filter((item) => item.id !== button.dataset.removeProject);
  persistAndRender();
}

function renderAll() {
  syncStaticFields();
  renderAiConfig();
  renderEditorLists();
  renderSelections();
  renderTips();
  renderPreview();
}

function renderAiConfig() {
  const normalized = sanitizeAiSettings(aiSettings);
  aiSettings = normalized;

  if (enableAiImport && enableAiImport !== document.activeElement) {
    enableAiImport.checked = normalized.enabled;
  }
  if (aiEndpoint && aiEndpoint !== document.activeElement) {
    aiEndpoint.value = normalized.endpoint;
  }
  if (aiModel && aiModel !== document.activeElement) {
    aiModel.value = normalized.model;
  }
  if (aiApiKey && aiApiKey !== document.activeElement) {
    aiApiKey.value = normalized.apiKey;
  }

  if (!aiConfigStatus) return;

  const status = getAiConfigStatus(normalized);
  aiConfigStatus.textContent = status.message;
  aiConfigStatus.classList.toggle("is-enabled", status.level === "enabled");
  aiConfigStatus.classList.toggle("is-warning", status.level === "warning");
}

function collectAiSettingsFromForm() {
  return sanitizeAiSettings({
    enabled: enableAiImport?.checked,
    endpoint: aiEndpoint?.value,
    model: aiModel?.value,
    apiKey: aiApiKey?.value,
  });
}

function getAiConfigStatus(settings) {
  if (!settings.enabled) {
    return {
      level: "",
      message: "当前未启用 AI 语义导入。",
    };
  }

  if (!settings.endpoint || !settings.model) {
    return {
      level: "warning",
      message: "AI 已开启，但配置不完整；导入时会自动回退到结构化解析。",
    };
  }

  return {
    level: "enabled",
    message: "AI 语义导入已就绪，支持直接粘贴站点首页或 pricing 页面地址。",
  };
}

function getParserLabel(meta = {}) {
  if (meta.parserMode === "semantic-ai") {
    return "已使用 AI 语义解析";
  }

  if (meta.aiRequested && !meta.aiReady) {
    return "AI 已开启但配置不完整，已回退到结构化解析";
  }

  if (meta.aiRequested && meta.aiReady && meta.aiFallbackReason) {
    return `AI 语义解析失败，已回退到结构化解析（${formatFallbackReason(meta.aiFallbackReason)}）`;
  }

  if (meta.source?.startsWith("docx-mammoth")) {
    return "已使用 Mammoth 结构化导入";
  }

  return "已使用规则解析导入";
}

function formatFallbackReason(reason) {
  const cleanReason = String(reason || "").replace(/^Error:\s*/i, "").trim();
  if (!cleanReason) return "请求未成功";
  if (cleanReason.length > 48) {
    return `${cleanReason.slice(0, 47)}…`;
  }
  return cleanReason;
}

function renderEditorLists() {
  educationList.innerHTML = renderEducationEditors(state.educations);
  experienceList.innerHTML = renderExperienceEditors(state.experiences);
  projectList.innerHTML = renderProjectEditors(state.projects);
}

function renderSelections() {
  renderActiveSelection("[data-template]", "template", state.template);
  renderActiveSelection("[data-theme]", "theme", state.theme);
  renderActiveSelection("[data-fit-preference]", "fitPreference", state.fitPreference);
}

function renderActiveSelection(selector, datasetKey, currentValue) {
  document.querySelectorAll(selector).forEach((button) => {
    button.classList.toggle("is-active", button.dataset[datasetKey] === currentValue);
  });
}

function persistAndRender() {
  persistState();
  renderAll();
}

function persistAndRefresh() {
  persistState();
  renderTips();
  renderPreview();
}

function persistState() {
  localStorage.setItem(window.ResumeState.STORAGE_KEY, JSON.stringify(state));
}

function syncStaticFields() {
  Object.entries(FORM_MAP).forEach(([id, key]) => {
    const element = document.getElementById(id);
    if (!element || element === document.activeElement) return;
    element.value = state.basics[key] || "";
  });
}

function renderTips() {
  tipsList.innerHTML = renderInfoCards(buildTips(state));
}

function renderPreview() {
  previewState = buildPreviewState(state);
  previewTemplateName.textContent = getTemplateName(state.template);
  previewRoot.innerHTML = renderPreviewPaper(previewState);
  previewRoot.dataset.fitPreference = state.fitPreference;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      applyLayoutSnapshot();
      updateStatus();
    });
  });
}

function buildPreviewState(currentState) {
  return clone(currentState);
}

function applyLayoutSnapshot() {
  layoutSnapshot = applyPreviewLayout(previewRoot, state.fitPreference);
}

function updateStatus() {
  const score = calculateMatchScore(state);
  matchScore.textContent = `匹配度 ${score}`;
  lastUpdated.textContent = `预计 ${layoutSnapshot.estimatedPages} 页 · ${getLayoutModeLabel(
    layoutSnapshot.mode,
  )} · ${getFitPreferenceLabel(state.fitPreference)} · ${new Date().toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}

async function handleResumeImport(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  setImportStatus(`正在导入 ${file.name}…`);
  renderImportInsights([]);

  try {
    if (!window.ResumeParser?.parseResumeFile) {
      throw new Error("ResumeParser is not available");
    }

    const importedState = await window.ResumeParser.parseResumeFile(file, {
      aiConfig: aiSettings,
    });
    const parserLabel = getParserLabel(importedState.meta);

    applyImportedState(importedState);
    setImportStatus(`已导入 ${file.name}`);
    renderImportInsights([
      {
        title: "导入完成",
        body: `识别到教育 ${state.educations.length} 条、工作经历 ${state.experiences.length} 条、项目 ${state.projects.length} 条，导入内容已尽量按原文保留。`,
      },
      {
        title: "解析方式",
        body: `${parserLabel}。建议先核对标题、时间和项目细节，再根据需要切换模板或排版策略。`,
      },
    ]);
  } catch (error) {
    console.error(error);
    setImportStatus("导入失败，请尝试 docx / txt / md / json");
    renderImportInsights([
      {
        title: "导入失败",
        body: "当前文件没有被成功解析。你可以尝试导出为 docx 或 txt，再重新导入。",
      },
    ]);
  } finally {
    event.target.value = "";
  }
}

function applyImportedState(importedState) {
  const presentationState = {
    template: state.template,
    theme: state.theme,
    fitPreference: state.fitPreference,
  };
  const normalizedState = sanitizeImportedState(importedState);
  Object.assign(state, normalizedState, presentationState);
  persistAndRender();
}

function setImportStatus(message) {
  importStatus.textContent = message;
}

function renderImportInsights(items) {
  importInsights.innerHTML = renderInfoCards(items);
}

function handleWindowResize() {
  requestAnimationFrame(() => {
    applyLayoutSnapshot();
    updateStatus();
  });
}

function scrollIntoViewIfNeeded(selector) {
  const element = document.querySelector(selector);
  if (!element) return;

  const box = element.getBoundingClientRect();
  if (box.top < 0 || box.bottom > window.innerHeight) {
    element.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}
