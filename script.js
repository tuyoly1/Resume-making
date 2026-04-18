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

const state = loadState();
let previewState = state;

const formMap = {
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
let lastFitScale = 1;
const OFFICE_TEMPLATE_NAMES = {
  "steady-black": "沉稳黑",
  "soft-pink": "淡雅粉",
  "premium-blue": "高级蓝",
  "business-blue": "商务蓝",
};

initialize();

function initialize() {
  bindStaticFields();
  bindButtons();
  renderAll();
  window.addEventListener("resize", handleWindowResize);
}

function bindStaticFields() {
  Object.entries(formMap).forEach(([id, key]) => {
    const element = document.getElementById(id);
    if (!element) return;
    element.addEventListener("input", (event) => {
      state.basics[key] = event.target.value;
      persistAndRefresh();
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

  document.querySelector("#addEducation").addEventListener("click", () => {
    state.educations.push({
      id: uid("edu"),
      school: "学校名称",
      degree: "学历",
      major: "专业名称",
      period: "起止时间",
      details: "补充课程、方向或奖项信息。",
    });
    persistAndRender();
  });

  document.querySelector("#addExperience").addEventListener("click", () => {
    state.experiences.push({
      id: uid("exp"),
      company: "新公司",
      role: "职位名称",
      period: "起止时间",
      location: "城市",
      highlights: ["在这里描述结果、动作和影响。"],
    });
    persistAndRender();
  });

  document.querySelector("#addProject").addEventListener("click", () => {
    state.projects.push({
      id: uid("proj"),
      name: "新项目",
      stack: "技术 / 能力标签",
      description: "补充项目目标、你负责的部分和关键动作。",
      impact: "写出能证明价值的结果。",
    });
    persistAndRender();
  });

  document.querySelector("#generateSummary").addEventListener("click", () => {
    state.basics.summary = generateSummary(state);
    persistAndRender();
  });

  document.querySelector("#polishHighlights").addEventListener("click", () => {
    const keywords = getKeywords(state.basics.keywords);
    state.experiences = state.experiences.map((experience) => ({
      ...experience,
      highlights: experience.highlights.map((line, index) => polishLine(line, keywords, index)),
    }));
    persistAndRender();
  });

  document.querySelector("#refreshTips").addEventListener("click", () => {
    renderTips();
  });

  document.querySelector("#resetDemo").addEventListener("click", () => {
    Object.assign(state, clone(DEMO_STATE));
    persistAndRender();
  });

  document.querySelector("#exportPdf").addEventListener("click", () => {
    window.print();
  });

  resumeImport.addEventListener("change", handleResumeImport);
}

function handleEducationInput(event) {
  const card = event.target.closest("[data-education-id]");
  if (!card) return;
  const target = event.target;
  const education = state.educations.find((item) => item.id === card.dataset.educationId);
  if (!education) return;
  education[target.dataset.field] = target.value;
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
  const target = event.target;
  const experience = state.experiences.find((item) => item.id === card.dataset.experienceId);
  if (!experience) return;
  if (target.dataset.field === "highlights") {
    experience.highlights = target.value
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  } else {
    experience[target.dataset.field] = target.value;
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
  const target = event.target;
  const project = state.projects.find((item) => item.id === card.dataset.projectId);
  if (!project) return;
  project[target.dataset.field] = target.value;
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
  renderEducationEditors();
  renderExperienceEditors();
  renderProjectEditors();
  renderTemplateSelection();
  renderThemeSelection();
  renderFitPreferenceSelection();
  renderTips();
  renderPreview();
  updateStatus();
}

function persistAndRender() {
  persistState();
  renderAll();
}

function persistAndRefresh() {
  persistState();
  refreshDerived();
}

function persistState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function refreshDerived() {
  renderTips();
  renderPreview();
  updateStatus();
}

function syncStaticFields() {
  Object.entries(formMap).forEach(([id, key]) => {
    const element = document.getElementById(id);
    if (!element || element === document.activeElement) return;
    element.value = state.basics[key] || "";
  });
}

function renderEducationEditors() {
  educationList.innerHTML = state.educations
    .map(
      (education, index) => `
        <article class="entry-card" data-education-id="${education.id}">
          <div class="entry-head">
            <strong>教育 ${index + 1}</strong>
            <button class="entry-remove" type="button" data-remove-education="${education.id}">
              删除
            </button>
          </div>
          <div class="field-grid">
            <label class="field">
              <span>学校</span>
              <input type="text" data-field="school" value="${escapeHtml(education.school)}" />
            </label>
            <label class="field">
              <span>学历</span>
              <input type="text" data-field="degree" value="${escapeHtml(education.degree)}" />
            </label>
            <label class="field">
              <span>专业</span>
              <input type="text" data-field="major" value="${escapeHtml(education.major)}" />
            </label>
            <label class="field">
              <span>时间</span>
              <input type="text" data-field="period" value="${escapeHtml(education.period)}" />
            </label>
            <label class="field field-full">
              <span>补充说明</span>
              <textarea rows="3" data-field="details">${escapeHtml(education.details)}</textarea>
            </label>
          </div>
        </article>
      `,
    )
    .join("");
}

function renderExperienceEditors() {
  experienceList.innerHTML = state.experiences
    .map(
      (experience, index) => `
        <article class="entry-card" data-experience-id="${experience.id}">
          <div class="entry-head">
            <strong>经历 ${index + 1}</strong>
            <button class="entry-remove" type="button" data-remove-experience="${experience.id}">
              删除
            </button>
          </div>
          <div class="field-grid">
            <label class="field">
              <span>公司</span>
              <input type="text" data-field="company" value="${escapeHtml(experience.company)}" />
            </label>
            <label class="field">
              <span>职位</span>
              <input type="text" data-field="role" value="${escapeHtml(experience.role)}" />
            </label>
            <label class="field">
              <span>时间</span>
              <input type="text" data-field="period" value="${escapeHtml(experience.period)}" />
            </label>
            <label class="field">
              <span>地点</span>
              <input type="text" data-field="location" value="${escapeHtml(experience.location)}" />
            </label>
            <label class="field field-full">
              <span>亮点，每行一条</span>
              <textarea rows="4" data-field="highlights">${escapeHtml(experience.highlights.join("\n"))}</textarea>
            </label>
          </div>
        </article>
      `,
    )
    .join("");
}

function renderProjectEditors() {
  projectList.innerHTML = state.projects
    .map(
      (project, index) => `
        <article class="entry-card" data-project-id="${project.id}">
          <div class="entry-head">
            <strong>项目 ${index + 1}</strong>
            <button class="entry-remove" type="button" data-remove-project="${project.id}">
              删除
            </button>
          </div>
          <div class="field-grid">
            <label class="field">
              <span>项目名</span>
              <input type="text" data-field="name" value="${escapeHtml(project.name)}" />
            </label>
            <label class="field">
              <span>标签</span>
              <input type="text" data-field="stack" value="${escapeHtml(project.stack)}" />
            </label>
            <label class="field field-full">
              <span>项目说明</span>
              <textarea rows="3" data-field="description">${escapeHtml(project.description)}</textarea>
            </label>
            <label class="field field-full">
              <span>成果描述</span>
              <textarea rows="2" data-field="impact">${escapeHtml(project.impact)}</textarea>
            </label>
          </div>
        </article>
      `,
    )
    .join("");
}

function renderTemplateSelection() {
  document.querySelectorAll("[data-template]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.template === state.template);
  });
}

function renderThemeSelection() {
  document.querySelectorAll("[data-theme]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.theme === state.theme);
  });
}

function renderFitPreferenceSelection() {
  document.querySelectorAll("[data-fit-preference]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.fitPreference === state.fitPreference);
  });
}

function renderTips() {
  const tips = buildTips(state);
  tipsList.innerHTML = tips
    .map(
      (tip) => `
        <article class="tip-item">
          <strong>${escapeHtml(tip.title)}</strong>
          <span>${escapeHtml(tip.body)}</span>
        </article>
      `,
    )
    .join("");
}

function renderPreview() {
  previewState = buildPreviewState(state);
  previewTemplateName.textContent = getTemplateName(state.template);
  const content =
    isOfficeTemplate(state.template)
      ? renderOfficeResume(state.template)
      : state.template === "creative"
      ? renderCreativeResume()
      : state.template === "minimal"
        ? renderMinimalResume()
        : renderExecutiveResume();
  previewRoot.innerHTML = `
    <div class="resume-fit-frame">
      <div class="resume-fit-content">
        ${content}
      </div>
    </div>
  `;
  previewRoot.dataset.fitPreference = state.fitPreference;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      applySinglePageFit();
      updateStatus();
    });
  });
}

function renderExecutiveResume() {
  const resume = getRenderState();
  return `
    <article class="resume resume-executive theme-${resume.theme}">
      <header class="resume-header">
        <div>
          <h1 class="resume-name">${escapeHtml(resume.basics.fullName)}</h1>
          <p class="resume-role">${escapeHtml(resume.basics.headline)}</p>
        </div>
        <aside class="resume-contact">
          ${renderContactList()}
        </aside>
      </header>
      <div class="resume-grid">
        <div class="resume-main">
          ${renderSummarySection()}
          ${renderEducationSection()}
          ${renderExperienceSection()}
          ${renderProjectSection()}
        </div>
        <aside class="resume-side">
          ${renderSkillSection()}
          ${renderFocusCard()}
        </aside>
      </div>
    </article>
  `;
}

function renderCreativeResume() {
  const resume = getRenderState();
  return `
    <article class="resume resume-creative theme-${resume.theme}">
      <aside class="creative-sidebar">
        <h1 class="resume-name">${escapeHtml(resume.basics.fullName)}</h1>
        <p class="resume-role">${escapeHtml(resume.basics.headline)}</p>
        ${renderMiniSection("联系信息", renderContactList())}
        ${renderMiniSection("能力标签", renderSkillChips())}
        ${renderMiniSection(
          "求职方向",
          `<p class="resume-meta-text">${escapeHtml(resume.basics.targetRole || "待补充目标岗位")}</p>`,
        )}
      </aside>
      <div class="creative-main">
        <header class="resume-header">
          <p class="resume-role">${escapeHtml(resume.basics.targetRole || resume.basics.headline)}</p>
        </header>
        ${renderSummarySection()}
        ${renderEducationSection()}
        ${renderExperienceSection()}
        ${renderProjectSection()}
      </div>
    </article>
  `;
}

function renderMinimalResume() {
  const resume = getRenderState();
  return `
    <article class="resume resume-minimal theme-${resume.theme}">
      <header class="resume-header">
        <div>
          <h1 class="resume-name">${escapeHtml(resume.basics.fullName)}</h1>
          <p class="resume-role">${escapeHtml(resume.basics.headline)}</p>
        </div>
        <div class="resume-contact">
          ${renderContactList()}
        </div>
      </header>
      <div class="resume-grid">
        <div class="resume-main">
          ${renderSummarySection()}
          ${renderEducationSection()}
          ${renderExperienceSection()}
          ${renderProjectSection()}
        </div>
        <aside class="resume-side">
          ${renderSkillSection()}
          ${renderFocusCard()}
        </aside>
      </div>
    </article>
  `;
}

function renderOfficeResume(template) {
  const resume = getRenderState();
  const { internships, campus } = splitOfficeExperiences(resume.experiences);
  const officeHeadline =
    resume.basics.headline && resume.basics.headline !== resume.basics.targetRole
      ? `<p class="office-headline">${escapeHtml(resume.basics.headline)}</p>`
      : "";
  const officeSections = [
    renderOfficeEducationSection(),
    internships.length > 0 ? renderOfficeExperienceSection("实习经历", internships, "experience") : "",
    resume.projects.length > 0 ? renderOfficeExperienceSection("项目经历", resume.projects, "project") : "",
    campus.length > 0 ? renderOfficeExperienceSection("校园经历", campus, "campus") : "",
    renderOfficeSummarySection(),
  ].filter(Boolean);

  return `
    <article class="resume resume-office resume-office-${template}">
      <header class="office-header">
        <div class="office-header-top">
          <div class="office-header-copy">
            <h1 class="resume-name">${escapeHtml(resume.basics.fullName)}</h1>
            <p class="resume-role">${escapeHtml(
              resume.basics.targetRole || resume.basics.headline || "目标岗位待补充",
            )}</p>
            ${officeHeadline}
            <div class="office-contact-grid">
              ${renderOfficeContactItems()}
            </div>
          </div>
          <div class="office-photo-slot" aria-hidden="true">
            <span>PHOTO</span>
          </div>
        </div>
      </header>
      <div class="office-body">
        ${officeSections.join("")}
      </div>
    </article>
  `;
}

function renderSummarySection() {
  const resume = getRenderState();
  return `
    <section class="resume-section">
      <span class="resume-section-label">Profile</span>
      <h2 class="resume-section-title">职业摘要</h2>
      <p class="resume-summary">${escapeHtml(resume.basics.summary)}</p>
    </section>
  `;
}

function renderOfficeEducationSection() {
  const resume = getRenderState();
  if (resume.educations.length === 0) return "";

  return renderOfficeSection(
    "教育背景",
    resume.educations
      .map(
        (education) => `
          <article class="office-entry">
            <div class="office-entry-row office-entry-row-education">
              <span class="office-period">${escapeHtml(education.period)}</span>
              <strong class="office-entry-title">${escapeHtml(education.school)}</strong>
              <span class="office-entry-meta">${escapeHtml(education.degree || "学历")}</span>
              <span class="office-entry-side">${escapeHtml(education.major)}</span>
            </div>
            ${
              education.details
                ? `<p class="office-entry-text">${escapeHtml(education.details)}</p>`
                : ""
            }
          </article>
        `,
      )
      .join(""),
  );
}

function renderOfficeExperienceSection(title, items, kind) {
  return renderOfficeSection(
    title,
    items
      .map((item) => {
        if (kind === "project") {
          const descriptionLines = splitProjectDescriptionLines(item.description).slice(0, 2);
          return `
            <article class="office-entry">
              <div class="office-entry-row office-entry-row-project">
                <span class="office-period office-period-tag">项目</span>
                <strong class="office-entry-title office-entry-title-project">${escapeHtml(item.name)}</strong>
                <span class="office-entry-side">${escapeHtml(item.stack)}</span>
              </div>
              ${descriptionLines
                .map((line, index) =>
                  renderOfficeDetailLine(index === 0 ? "项目说明" : "关键细节", line),
                )
                .join("")}
              ${renderOfficeDetailLine("项目成果", item.impact)}
            </article>
          `;
        }

        const normalizedItem = normalizeExperienceForPreview(item);
        const sideText = [normalizedItem.role, normalizedItem.location].filter(Boolean).join(" · ");
        const rowClass = sideText ? "office-entry-row-standard" : "office-entry-row-simple";
        const detailLabels =
          kind === "campus"
            ? ["工作内容", "负责事项", "实践结果"]
            : ["工作内容", "关键动作", "工作产出"];

        return `
          <article class="office-entry">
            <div class="office-entry-row ${rowClass}">
              <span class="office-period">${escapeHtml(normalizedItem.period)}</span>
              <strong class="office-entry-title">${escapeHtml(normalizedItem.company)}</strong>
              ${sideText ? `<span class="office-entry-side">${escapeHtml(sideText)}</span>` : ""}
            </div>
            ${normalizedItem.highlights
              .slice(0, 3)
              .map((line, index) => renderOfficeDetailLine(detailLabels[index], line))
              .join("")}
          </article>
        `;
      })
      .join(""),
  );
}

function renderOfficeSummarySection() {
  const resume = getRenderState();
  const summaryLines = splitOfficeSummaryText(resume.basics.summary);
  const skillLine = getSkills(resume.basics.skills).slice(0, 12).join("、");
  const extraLine =
    skillLine.length > 0
      ? `专业技能：${skillLine}`
      : resume.basics.keywords
        ? `关键词：${getKeywords(resume.basics.keywords).slice(0, 6).join("、")}`
        : "";

  return renderOfficeSection(
    "自我评价",
    `
      ${summaryLines
        .map((line) => `<p class="office-entry-text office-self-copy">${escapeHtml(line)}</p>`)
        .join("")}
      ${
        extraLine
          ? `<p class="office-entry-text office-self-copy">${escapeHtml(extraLine)}</p>`
          : ""
      }
    `,
  );
}

function renderEducationSection() {
  const resume = getRenderState();
  if (resume.educations.length === 0) return "";
  return `
    <section class="resume-section">
      <span class="resume-section-label">Education</span>
      <h2 class="resume-section-title">教育经历</h2>
      <div class="resume-experience-list">
        ${resume.educations
          .map(
            (education) => `
              <article class="resume-experience">
                <div class="resume-line">
                  <strong>${escapeHtml(education.school)}</strong>
                  <span>${escapeHtml(education.period)}</span>
                </div>
                <p class="resume-meta-text">${escapeHtml(
                  [education.degree, education.major].filter(Boolean).join(" · "),
                )}</p>
                <p class="resume-summary">${escapeHtml(education.details)}</p>
              </article>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderExperienceSection() {
  const resume = getRenderState();
  if (resume.experiences.length === 0) return "";
  return `
    <section class="resume-section">
      <span class="resume-section-label">Experience</span>
      <h2 class="resume-section-title">工作经历</h2>
      <div class="resume-experience-list">
        ${resume.experiences
          .map((experience) => {
            const normalizedExperience = normalizeExperienceForPreview(experience);
            return `
              <article class="resume-experience">
                <div class="resume-line">
                  <strong>${escapeHtml(
                    [normalizedExperience.role, normalizedExperience.company].filter(Boolean).join(" · "),
                  )}</strong>
                  <span>${escapeHtml(normalizedExperience.period)}</span>
                </div>
                <p class="resume-meta-text">${escapeHtml(normalizedExperience.location)}</p>
                <ul class="resume-bullets">
                  ${normalizedExperience.highlights
                    .map((line) => `<li class="resume-bullet">${escapeHtml(line)}</li>`)
                    .join("")}
                </ul>
              </article>
            `;
          })
          .join("")}
      </div>
    </section>
  `;
}

function renderProjectSection() {
  const resume = getRenderState();
  if (resume.projects.length === 0) return "";
  return `
    <section class="resume-section">
      <span class="resume-section-label">Projects</span>
      <h2 class="resume-section-title">项目经历</h2>
      <div class="resume-project-list">
        ${resume.projects
          .map(
            (project) => `
              <article class="resume-project">
                <strong>${escapeHtml(project.name)}</strong>
                <p class="resume-project-meta">${escapeHtml(project.stack)}</p>
                <div class="resume-project-copy">
                  ${renderProjectDescriptionLines(project.description)}
                </div>
                ${
                  project.impact
                    ? `
                        <div class="resume-metric">
                          <span class="resume-metric-label">Impact</span>
                          <span>${escapeHtml(project.impact)}</span>
                        </div>
                      `
                    : ""
                }
              </article>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderSkillSection() {
  const resume = getRenderState();
  if (getSkills(resume.basics.skills).length === 0) return "";
  return `
    <section class="resume-side-card">
      <span class="resume-section-label">Skills</span>
      <h2 class="resume-section-title">核心技能</h2>
      <div class="resume-skill-list">
        ${renderSkillChips()}
      </div>
    </section>
  `;
}

function renderFocusCard() {
  const resume = getRenderState();
  return `
    <section class="resume-side-card">
      <span class="resume-section-label">Target</span>
      <h2 class="resume-section-title">岗位聚焦</h2>
      <p class="resume-summary">${escapeHtml(resume.basics.targetRole || "待补充")}</p>
      <p class="resume-meta-text">${escapeHtml(getKeywords(resume.basics.keywords).join(" / "))}</p>
    </section>
  `;
}

function renderMiniSection(title, body) {
  return `
    <section class="resume-section">
      <span class="resume-section-label">${escapeHtml(title)}</span>
      <div>${body}</div>
    </section>
  `;
}

function renderSkillChips() {
  const resume = getRenderState();
  return getSkills(resume.basics.skills)
    .map((skill) => `<span class="resume-skill">${escapeHtml(skill)}</span>`)
    .join("");
}

function renderContactList() {
  const resume = getRenderState();
  const contacts = [
    resume.basics.city,
    resume.basics.email,
    resume.basics.phone,
    resume.basics.website,
  ].filter(Boolean);
  return contacts
    .map((item) => `<p class="resume-meta-text">${escapeHtml(item)}</p>`)
    .join("");
}

function renderProjectDescriptionLines(description) {
  const lines = splitProjectDescriptionLines(description);
  if (lines.length === 0) return "";

  return lines
    .map((line) => `<p class="resume-project-text">${escapeHtml(line)}</p>`)
    .join("");
}

function renderOfficeContactItems() {
  const resume = getRenderState();
  const contactItems = [
    ["求职方向", resume.basics.targetRole || resume.basics.headline],
    ["所在城市", resume.basics.city],
    ["电话", resume.basics.phone],
    ["邮箱", resume.basics.email],
    ["网站", resume.basics.website],
  ].filter(([, value]) => Boolean(value));

  return contactItems
    .slice(0, 4)
    .map(
      ([label, value]) => `
        <div class="office-contact-item">
          <span class="office-contact-label">${escapeHtml(label)}</span>
          <span class="office-contact-value">${escapeHtml(value)}</span>
        </div>
      `,
    )
    .join("");
}

function renderOfficeSection(title, body) {
  return `
    <section class="office-section">
      <div class="office-section-heading">
        <span class="office-section-tag">${escapeHtml(title)}</span>
        <span class="office-section-line"></span>
      </div>
      <div class="office-section-body">
        ${body}
      </div>
    </section>
  `;
}

function renderOfficeDetailLine(label, value) {
  if (!value) return "";
  return `<p class="office-entry-text"><strong>${escapeHtml(label)}：</strong>${escapeHtml(value)}</p>`;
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

function getRenderState() {
  return previewState || state;
}

function buildPreviewState(currentState) {
  return currentState.fitPreference === "strict"
    ? buildStrictPreviewState(currentState)
    : currentState;
}

function buildStrictPreviewState(currentState) {
  const preview = clone(currentState);

  return {
    ...preview,
    basics: {
      ...preview.basics,
      headline: shortenText(preview.basics.headline, 28),
      summary: shortenText(preview.basics.summary, 108),
      keywords: getKeywords(preview.basics.keywords).slice(0, 8).join(", "),
      skills: getSkills(preview.basics.skills).slice(0, 8).join(", "),
    },
    educations: preview.educations.slice(0, 1).map((education) => ({
      ...education,
      details: shortenText(education.details, 74),
    })),
    experiences: preview.experiences.slice(0, 2).map((experience) => ({
      ...experience,
      company: shortenText(experience.company, 22),
      role: shortenText(experience.role, 20),
      highlights: experience.highlights.map((line) => shortenText(line, 46)).slice(0, 2),
    })),
    projects: preview.projects.slice(0, 3).map((project) => ({
      ...project,
      name: shortenText(project.name, 26),
      stack: shortenText(project.stack, 28),
      description: splitProjectDescriptionLines(project.description)
        .map((line) => shortenText(line, 44))
        .slice(0, 2)
        .join("\n"),
      impact: shortenText(project.impact, 40),
    })),
  };
}

function updateStatus() {
  const score = calculateMatchScore(state);
  matchScore.textContent = `匹配度 ${score}`;
  lastUpdated.textContent = `A4 单页适配 ${Math.round(lastFitScale * 100)}% · ${getFitPreferenceLabel(
    state.fitPreference,
  )} · ${new Date().toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}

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
  const cleanLine = line.replace(/^[。；，,\s]+|[。；，,\s]+$/g, "");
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

function isOfficeTemplate(template) {
  return Object.prototype.hasOwnProperty.call(OFFICE_TEMPLATE_NAMES, template);
}

function getTemplateName(template) {
  const names = {
    executive: "Executive",
    creative: "Creative",
    minimal: "Minimal",
    ...OFFICE_TEMPLATE_NAMES,
  };
  return names[template] || "Executive";
}

function getFitPreferenceLabel(preference) {
  const labels = {
    preserve: "保留内容优先",
    strict: "严格单页优先",
  };
  return labels[preference] || labels.preserve;
}

function getKeywords(value) {
  return value
    .split(/[\n,，、/]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function getSkills(value) {
  return value
    .split(/[\n,，、/]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function uid(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return clone(DEMO_STATE);
    return mergeState(clone(DEMO_STATE), JSON.parse(stored));
  } catch (error) {
    return clone(DEMO_STATE);
  }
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

async function handleResumeImport(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  setImportStatus(`正在导入 ${file.name}…`);
  renderImportInsights([]);

  try {
    const importedState = await parseResumeFile(file);
    applyImportedState(importedState);
    setImportStatus(`已导入 ${file.name}`);
    renderImportInsights([
      {
        title: "导入完成",
        body: `识别到教育 ${state.educations.length} 条、工作经历 ${state.experiences.length} 条、项目 ${state.projects.length} 条，导入内容已尽量按原文保留。`,
      },
      {
        title: "下一步建议",
        body: "建议检查自动拆分后的标题、时间和项目细节，再根据需要切模板或手动微调。",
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

async function parseResumeFile(file) {
  const extension = file.name.split(".").pop()?.toLowerCase() || "";

  if (extension === "json") {
    return sanitizeImportedState(JSON.parse(await file.text()));
  }

  const rawText =
    extension === "docx" ? await extractDocxText(file) : await file.text();

  return sanitizeImportedState(parseResumeText(rawText));
}

async function extractDocxText(file) {
  if (!window.JSZip) {
    throw new Error("JSZip is not available");
  }

  const zip = await window.JSZip.loadAsync(file);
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

  return dedupeDocxParagraphs(paragraphs).join("\n");
}

function dedupeDocxParagraphs(paragraphs) {
  const compact = [];
  paragraphs.forEach((line) => {
    const current = normalizeLineKey(line);
    const previous = compact[compact.length - 1];
    if (previous && normalizeLineKey(previous) === current) return;
    compact.push(line);
  });

  const normalized = compact.map(normalizeLineKey);
  const result = [];

  for (let index = 0; index < compact.length; ) {
    let skippedDuplicateBlock = false;
    for (let size = Math.min(24, Math.floor((compact.length - index) / 2)); size >= 1; size -= 1) {
      const firstBlock = normalized.slice(index, index + size).join("\u0001");
      const secondBlock = normalized.slice(index + size, index + size * 2).join("\u0001");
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

function parseResumeText(rawText) {
  const preparedText = prepareResumeText(rawText);
  const sections = splitResumeSections(preparedText);
  const educationText = sections.education || "";
  const experienceText = sections.experience || "";
  const campusText = sections.campus || "";
  const projectText = sections.projects || "";
  const skillText = sections.skills || "";
  const basics = parseBasics(preparedText);
  const educations = parseEducationSection(educationText);
  const experiences = [
    ...parseTimelineSection(experienceText, "experience"),
    ...parseTimelineSection(campusText, "experience"),
  ];
  const projects = parseTimelineSection(projectText, "project");
  const skills = parseSkillsSection(skillText, projects);
  const targetRole =
    basics.targetRole ||
    inferTargetRole(preparedText, skills) ||
    "目标岗位";

  return {
    basics: {
      ...clone(DEMO_STATE).basics,
      ...basics,
      headline:
        basics.headline ||
        targetRole ||
        [educations[0]?.major, targetRole].filter(Boolean).join(" / "),
      targetRole,
      keywords: inferKeywords(targetRole, skills, projects).join(", "),
      summary: parseSummary(sections.summary, targetRole, educations, projects, skills),
      skills: skills.join(", "),
    },
    educations,
    experiences,
    projects,
  };
}

function prepareResumeText(rawText) {
  const sectionPattern =
    /(教育背景|教育经历|实习经历|工作经历|工作经验|项目经历|项目经验|科研经历|校园经历|校园实践|校园项目|技能特长|专业技能|技能证书|技能|个人简介|个人评价|自我评价|个人总结)/g;

  return String(rawText || "")
    .replace(/\r/g, "\n")
    .replace(sectionPattern, "\n$1\n")
    .replace(/(\d{4}[./年]\d{1,2}(?:[./月])?\s*[-—~至]+\s*(?:\d{4}[./年]\d{1,2}(?:[./月])?|至今|现在|Present|present))/g, "\n$1\n")
    .replace(/[ \t]{3,}/g, "  ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function splitResumeSections(text) {
  const sectionDefinitions = [
    { key: "summary", pattern: /^(个人简介|个人评价|自我评价|个人总结)$/ },
    { key: "education", pattern: /^(教育背景|教育经历)$/ },
    { key: "experience", pattern: /^(实习经历|工作经历|工作经验)$/ },
    { key: "projects", pattern: /^(项目经历|项目经验|科研经历)$/ },
    { key: "campus", pattern: /^(校园经历|校园实践|校园项目)$/ },
    { key: "skills", pattern: /^(技能特长|专业技能|技能证书|技能)$/ },
  ];

  const lines = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const sections = {};
  let activeSection = "header";

  lines.forEach((line) => {
    const matchedSection = sectionDefinitions.find(({ pattern }) => pattern.test(line));
    if (matchedSection) {
      activeSection = matchedSection.key;
      if (!sections[activeSection]) sections[activeSection] = [];
      return;
    }

    if (isBasicInfoLine(line)) {
      if (!sections.basics) sections.basics = [];
      sections.basics.push(line);
      return;
    }

    if (!sections[activeSection]) sections[activeSection] = [];
    sections[activeSection].push(line);
  });

  return Object.fromEntries(
    Object.entries(sections).map(([key, value]) => [key, value.join("\n")]),
  );
}

function parseBasics(text) {
  const lines = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const headerText = lines.slice(0, 8).join(" | ");
  const emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const phoneMatch = text.match(/1[3-9]\d[-\s]?\d{4}[-\s]?\d{4}/);
  const cityMatch = text.match(/(?:现居城市|现居住地|现居|所在城市)[:：]?\s*([^\n|]+)/);
  const targetMatch = text.match(/(?:求职意向|目标岗位|应聘岗位)[:：]?\s*([^\n|]+)/);
  const websiteMatch = text.match(/(?:https?:\/\/|www\.)[^\s|]+/);
  const nameMatch =
    headerText.match(/([\u4e00-\u9fa5]{2,4})(?=\s*(?:求职意向|电话|邮箱|微信|现居城市))/) ||
    lines
      .map((line) => line.match(/^[\u4e00-\u9fa5]{2,4}$/))
      .find(Boolean);

  return {
    fullName: nameMatch ? nameMatch[1] || nameMatch[0] : "",
    email: emailMatch ? emailMatch[0] : "",
    phone: phoneMatch ? phoneMatch[0].replace(/\s+/g, "") : "",
    city: cityMatch ? cityMatch[1].trim() : "",
    website: websiteMatch ? websiteMatch[0] : "",
    targetRole: targetMatch ? cleanupInlineText(targetMatch[1]) : "",
  };
}

function parseEducationSection(sectionText) {
  if (!sectionText.trim()) return [];

  return splitTimelineBlocks(sectionText).map((block, index) => {
    const period = extractPeriod(block);
    const body = block.replace(period, "").trim();
    const schoolMatch = body.match(/([\u4e00-\u9fa5A-Za-z·()（）]{2,30}(?:大学|学院|学校))/);
    const degreeMatch = body.match(/(本科|硕士|博士|专科|大专)/);
    const majorMatch = body.match(/(?:专业|主修|方向)[:：]?\s*([^；。\n]+)/);
    const detailsMatch = body.match(/(?:主修课程|课程|研究方向)[:：]?\s*([\s\S]+)/);

    return {
      id: uid("edu"),
      school: schoolMatch ? schoolMatch[1] : `教育经历 ${index + 1}`,
      degree: degreeMatch ? degreeMatch[1] : "",
      major: majorMatch ? cleanupInlineText(majorMatch[1]) : guessMajor(body),
      period,
      details: detailsMatch ? cleanupInlineText(detailsMatch[1]) : cleanupInlineText(body),
    };
  });
}

function parseTimelineSection(sectionText, kind) {
  if (!sectionText.trim()) return [];

  return splitTimelineBlocks(sectionText).map((block, index) => {
    const period = extractPeriod(block);
    const body = block.replace(period, "").trim();
    const lines = body
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
    const headerLine = lines[0] || body;
    const detailTextFromLines = lines.slice(1).join("\n");
    const headerParts = headerLine
      .split(/\s{2,}/)
      .map((part) => part.trim())
      .filter(Boolean);

    if (kind === "project") {
      const title = headerLine || `项目 ${index + 1}`;
      const detailText = cleanupInlineText(detailTextFromLines || body.replace(title, ""));
      const detailLines = splitDetailLines(detailText);
      const matchedImpactIndex = findImpactLineIndex(detailLines);
      const fallbackImpactIndex =
        matchedImpactIndex >= 0 ? matchedImpactIndex : detailLines.length > 1 ? detailLines.length - 1 : -1;
      const impact =
        fallbackImpactIndex >= 0
          ? detailLines[fallbackImpactIndex]
          : inferImpact(detailText) || "";
      const descriptionLines = detailLines.filter((_, lineIndex) => lineIndex !== fallbackImpactIndex);

      return {
        id: uid("proj"),
        name: title,
        stack: inferProjectStack(body),
        description:
          descriptionLines.join("\n") || detailText || "补充项目目标、方案设计和关键动作。",
        impact: impact || "补充结果、指标或最终落地效果。",
      };
    }

    const company = headerParts[0] || headerLine || `经历 ${index + 1}`;
    const role = headerParts[1] || "";
    const trailingHeaderText = headerParts.slice(2).join(" ");
    const detailText = cleanupInlineText([trailingHeaderText, detailTextFromLines].filter(Boolean).join("\n"));
    const narrativeRole = looksLikeNarrativeRole(role) ? stripDetailLabel(role) : "";
    const mergedDetailText = cleanupInlineText([narrativeRole, detailText].filter(Boolean).join("\n"));

    return {
      id: uid("exp"),
      company,
      role,
      period,
      location: extractCity(mergedDetailText),
      highlights: splitDetailLines(mergedDetailText),
    };
  });
}

function parseSkillsSection(sectionText, projects) {
  const source = sectionText || projects.map((project) => project.stack).join(" / ");
  const cleaned = source
    .replace(/求职意向[:：]?[^\n]+/g, "")
    .replace(/电话[:：]?[^\n]+/g, "")
    .replace(/邮箱[:：]?[^\n]+/g, "")
    .replace(/微信[:：]?[^\n]+/g, "")
    .replace(/出生年月[:：]?[^\n]+/g, "")
    .replace(/现居城市[:：]?[^\n]+/g, "")
    .replace(/计算机网络[:：]?/g, "")
    .replace(/编程与工具[:：]?/g, "")
    .replace(/证书[:：]?/g, "")
    .replace(/\n+/g, "；");

  return Array.from(
    new Set(
      cleaned
        .split(/[；;，,、/|]+/)
        .map((item) => cleanupInlineText(item))
        .filter(Boolean),
    ),
  ).slice(0, 18);
}

function parseSummary(summarySection, targetRole, educations, projects, skills) {
  if (summarySection && summarySection.trim()) {
    return cleanupInlineText(summarySection);
  }

  const education = educations[0];
  const projectNames = projects.slice(0, 2).map((project) => project.name).join("、");
  const skillPreview = skills.slice(0, 5).join("、");
  const introParts = [
    education ? `${education.school}${education.major ? ` ${education.major}` : ""}` : "",
    `求职方向为${targetRole}`,
    projectNames ? `有 ${projectNames} 等项目经历` : "",
    skillPreview ? `熟悉 ${skillPreview}` : "",
  ].filter(Boolean);

  return `${introParts.join("，")}。`;
}

function inferTargetRole(text, skills) {
  if (text.includes("硬件")) return "硬件工程师";
  if (text.includes("嵌入式")) return "嵌入式工程师";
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

  return Array.from(new Set([targetRole, ...skills, ...projectTerms])).slice(0, 10);
}

function inferProjectStack(text) {
  const matched = text.match(/(STM32|ESP8266|MQTT|OneNET|Altium Designer|Cadence|Keil|C\+\+|Python|PCB|BMC|RAID|VMware|FusionCompute)/gi);
  return matched ? Array.from(new Set(matched)).join(" / ") : "技术栈待补充";
}

function inferImpact(text) {
  const lines = splitDetailLines(text);
  return lines.find((line) => /提升|降低|减少|完成|实现|控制|支持|优化|落地/.test(line)) || "";
}

function findImpactLineIndex(lines) {
  return lines.findIndex((line) =>
    /提升|降低|减少|完成|实现|控制|支持|优化|落地|达成|缩短|节省|通过|满足/.test(line),
  );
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
  return cleanupInlineText(String(value || "").replace(/^(项目描述|工作内容|工作职责|职责描述|项目背景|负责内容)[:：]\s*/u, ""));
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

function isCampusExperience(experience) {
  const fullText = cleanupInlineText(`${experience.company} ${experience.role}`);
  return /(大学|学院|学校|学生会|社团|协会|团委|班级|实验室|校园|志愿|辅导员|研究生会|党支部)/.test(fullText);
}

function splitOfficeSummaryText(summary) {
  const lines = String(summary || "")
    .split(/[。；]/)
    .map((line) => cleanupInlineText(line))
    .filter(Boolean)
    .slice(0, 2);

  return lines.length > 0 ? lines : ["请补充与目标岗位相关的自我评价。"];
}

function splitTimelineBlocks(sectionText) {
  const blocks = sectionText
    .split(/(?=\d{4}[./年]\d{1,2}(?:[./月])?\s*[-—~至]+\s*(?:\d{4}[./年]\d{1,2}(?:[./月])?|至今|现在|Present|present))/)
    .map((block) => block.trim())
    .filter(Boolean);

  return blocks.length > 0 ? blocks : [sectionText.trim()];
}

function extractPeriod(text) {
  const match = text.match(/\d{4}[./年]\d{1,2}(?:[./月])?\s*[-—~至]+\s*(?:\d{4}[./年]\d{1,2}(?:[./月])?|至今|现在|Present|present)/);
  return match ? normalizeDateText(match[0]) : "起止时间";
}

function normalizeDateText(value) {
  return value
    .replaceAll("年", ".")
    .replaceAll("月", "")
    .replaceAll("—", "-")
    .replaceAll("~", "-")
    .replaceAll("至", "-")
    .replace(/\s+/g, " ")
    .trim();
}

function splitDetailLines(text) {
  const lines = text
    .split(/(?:[；;。]\s*|\n+)/)
    .map((line) => cleanupInlineText(line))
    .filter(Boolean);
  return lines;
}

function guessMajor(text) {
  const matched = text.match(/(电子科学与技术|通信工程|自动化|计算机科学与技术|软件工程|信息管理与信息系统|机械电子工程)/);
  return matched ? matched[1] : "";
}

function extractCity(text) {
  const match = text.match(/(北京|上海|深圳|广州|杭州|成都|南京|武汉|西安|苏州|天津|厦门|重庆|合肥|东莞)/);
  return match ? match[1] : "";
}

function cleanupInlineText(value) {
  return String(value || "")
    .replace(/\s{2,}/g, " ")
    .replace(/[|]+/g, " | ")
    .replace(/\s+\|\s+/g, " | ")
    .trim();
}

function shortenText(value, maxLength) {
  const cleanValue = cleanupInlineText(value);
  if (cleanValue.length <= maxLength) return cleanValue;
  return `${cleanValue.slice(0, Math.max(0, maxLength - 1)).trim()}…`;
}

function normalizeLineKey(line) {
  return cleanupInlineText(line).toLowerCase();
}

function isCompositeResumeLine(line) {
  const headingHits = (String(line).match(/(教育背景|实习经历|项目经历|校园经历|技能特长|求职意向|电话：|邮箱：)/g) || []).length;
  return line.length > 180 && headingHits >= 3;
}

function isBasicInfoLine(line) {
  if (/^(教育背景|教育经历|实习经历|工作经历|工作经验|项目经历|项目经验|科研经历|校园经历|校园实践|校园项目|技能特长|专业技能|技能证书|技能)$/.test(line)) {
    return false;
  }

  return (
    /^[\u4e00-\u9fa5]{2,4}$/.test(line) ||
    /(?:求职意向|电话：|邮箱：|微信：|出生年月|现居城市)/.test(line)
  );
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

function applyImportedState(importedState) {
  const presentationState = {
    template: state.template,
    theme: state.theme,
  };
  const normalizedState = sanitizeImportedState(importedState);
  Object.assign(state, normalizedState, presentationState);
  persistAndRender();
}

function setImportStatus(message) {
  importStatus.textContent = message;
}

function renderImportInsights(items) {
  importInsights.innerHTML = items
    .map(
      (item) => `
        <article class="tip-item">
          <strong>${escapeHtml(item.title)}</strong>
          <span>${escapeHtml(item.body)}</span>
        </article>
      `,
    )
    .join("");
}

function applySinglePageFit() {
  const fitFrame = previewRoot.querySelector(".resume-fit-frame");
  const fitContent = previewRoot.querySelector(".resume-fit-content");
  if (!fitFrame || !fitContent) return;
  const minimumScale = state.fitPreference === "strict" ? 0.42 : 0.56;

  const fitsAtScale = (scale) => {
    previewRoot.style.setProperty("--fit-scale", String(scale));
    return fitContent.getBoundingClientRect().height <= fitFrame.getBoundingClientRect().height + 1;
  };

  if (fitsAtScale(1)) {
    lastFitScale = 1;
    previewRoot.dataset.fitMode = "full";
    return;
  }

  if (!fitsAtScale(minimumScale)) {
    lastFitScale = minimumScale;
    previewRoot.style.setProperty("--fit-scale", String(lastFitScale));
    previewRoot.dataset.fitMode = "compact";
    return;
  }

  let low = minimumScale;
  let high = 1;
  for (let index = 0; index < 12; index += 1) {
    const middle = (low + high) / 2;
    if (fitsAtScale(middle)) {
      low = middle;
    } else {
      high = middle;
    }
  }

  lastFitScale = Number(low.toFixed(3));
  previewRoot.style.setProperty("--fit-scale", String(lastFitScale));
  previewRoot.dataset.fitMode =
    lastFitScale < 0.68 ? "compact" : lastFitScale < 0.82 ? "dense" : "full";
}

function handleWindowResize() {
  requestAnimationFrame(() => {
    applySinglePageFit();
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
