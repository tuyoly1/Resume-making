(function attachResumeTemplates(global) {
  const {
    OFFICE_TEMPLATE_NAMES,
    escapeHtml,
    getKeywords,
    getSkills,
    splitProjectDescriptionLines,
    splitOfficeExperiences,
    splitOfficeSummaryText,
    normalizeExperienceForPreview,
  } = global.ResumeState;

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

  function renderEducationEditors(educations) {
    return educations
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

  function renderExperienceEditors(experiences) {
    return experiences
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

  function renderProjectEditors(projects) {
    return projects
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

  function renderInfoCards(items) {
    return items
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

  function renderPreviewPaper(resume) {
    const content = isOfficeTemplate(resume.template)
      ? renderOfficeResume(resume, resume.template)
      : resume.template === "creative"
        ? renderCreativeResume(resume)
        : resume.template === "minimal"
          ? renderMinimalResume(resume)
          : renderExecutiveResume(resume);

    return `
      <div class="resume-fit-frame">
        <div class="resume-fit-content">
          ${content}
        </div>
      </div>
    `;
  }

  function renderExecutiveResume(resume) {
    return `
      <article class="resume resume-executive theme-${resume.theme}">
        <header class="resume-header">
          <div>
            <h1 class="resume-name">${escapeHtml(resume.basics.fullName)}</h1>
            <p class="resume-role">${escapeHtml(resume.basics.headline)}</p>
          </div>
          <aside class="resume-contact">
            ${renderContactList(resume)}
          </aside>
        </header>
        <div class="resume-grid">
          <div class="resume-main">
            ${renderSummarySection(resume)}
            ${renderEducationSection(resume)}
            ${renderExperienceSection(resume)}
            ${renderProjectSection(resume)}
          </div>
          <aside class="resume-side">
            ${renderSkillSection(resume)}
            ${renderFocusCard(resume)}
          </aside>
        </div>
      </article>
    `;
  }

  function renderCreativeResume(resume) {
    return `
      <article class="resume resume-creative theme-${resume.theme}">
        <aside class="creative-sidebar">
          <h1 class="resume-name">${escapeHtml(resume.basics.fullName)}</h1>
          <p class="resume-role">${escapeHtml(resume.basics.headline)}</p>
          ${renderMiniSection("联系信息", renderContactList(resume))}
          ${renderMiniSection("能力标签", renderSkillChips(resume))}
          ${renderMiniSection(
            "求职方向",
            `<p class="resume-meta-text">${escapeHtml(resume.basics.targetRole || "待补充目标岗位")}</p>`,
          )}
        </aside>
        <div class="creative-main">
          <header class="resume-header">
            <p class="resume-role">${escapeHtml(resume.basics.targetRole || resume.basics.headline)}</p>
          </header>
          ${renderSummarySection(resume)}
          ${renderEducationSection(resume)}
          ${renderExperienceSection(resume)}
          ${renderProjectSection(resume)}
        </div>
      </article>
    `;
  }

  function renderMinimalResume(resume) {
    return `
      <article class="resume resume-minimal theme-${resume.theme}">
        <header class="resume-header">
          <div>
            <h1 class="resume-name">${escapeHtml(resume.basics.fullName)}</h1>
            <p class="resume-role">${escapeHtml(resume.basics.headline)}</p>
          </div>
          <div class="resume-contact">
            ${renderContactList(resume)}
          </div>
        </header>
        <div class="resume-grid">
          <div class="resume-main">
            ${renderSummarySection(resume)}
            ${renderEducationSection(resume)}
            ${renderExperienceSection(resume)}
            ${renderProjectSection(resume)}
          </div>
          <aside class="resume-side">
            ${renderSkillSection(resume)}
            ${renderFocusCard(resume)}
          </aside>
        </div>
      </article>
    `;
  }

  function renderOfficeResume(resume, template) {
    const { internships, campus } = splitOfficeExperiences(resume.experiences);
    const officeHeadline =
      resume.basics.headline && resume.basics.headline !== resume.basics.targetRole
        ? `<p class="office-headline">${escapeHtml(resume.basics.headline)}</p>`
        : "";
    const officeSections = [
      renderOfficeEducationSection(resume),
      internships.length > 0
        ? renderOfficeExperienceSection("实习经历", internships, "experience")
        : "",
      resume.projects.length > 0
        ? renderOfficeExperienceSection("项目经历", resume.projects, "project")
        : "",
      campus.length > 0 ? renderOfficeExperienceSection("校园经历", campus, "campus") : "",
      renderOfficeSummarySection(resume),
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
                ${renderOfficeContactItems(resume)}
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

  function renderSummarySection(resume) {
    return `
      <section class="resume-section">
        <span class="resume-section-label">Profile</span>
        <h2 class="resume-section-title">职业摘要</h2>
        <p class="resume-summary">${escapeHtml(resume.basics.summary)}</p>
      </section>
    `;
  }

  function renderOfficeEducationSection(resume) {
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
              ${education.details ? `<p class="office-entry-text">${escapeHtml(education.details)}</p>` : ""}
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

  function renderOfficeSummarySection(resume) {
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
        ${extraLine ? `<p class="office-entry-text office-self-copy">${escapeHtml(extraLine)}</p>` : ""}
      `,
    );
  }

  function renderEducationSection(resume) {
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

  function renderExperienceSection(resume) {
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
                      [normalizedExperience.role, normalizedExperience.company]
                        .filter(Boolean)
                        .join(" · "),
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

  function renderProjectSection(resume) {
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

  function renderSkillSection(resume) {
    if (getSkills(resume.basics.skills).length === 0) return "";

    return `
      <section class="resume-side-card">
        <span class="resume-section-label">Skills</span>
        <h2 class="resume-section-title">核心技能</h2>
        <div class="resume-skill-list">
          ${renderSkillChips(resume)}
        </div>
      </section>
    `;
  }

  function renderFocusCard(resume) {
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

  function renderSkillChips(resume) {
    return getSkills(resume.basics.skills)
      .map((skill) => `<span class="resume-skill">${escapeHtml(skill)}</span>`)
      .join("");
  }

  function renderContactList(resume) {
    const contacts = [
      resume.basics.city,
      resume.basics.email,
      resume.basics.phone,
      resume.basics.website,
    ].filter(Boolean);

    return contacts.map((item) => `<p class="resume-meta-text">${escapeHtml(item)}</p>`).join("");
  }

  function renderProjectDescriptionLines(description) {
    const lines = splitProjectDescriptionLines(description);
    if (lines.length === 0) return "";

    return lines
      .map((line) => `<p class="resume-project-text">${escapeHtml(line)}</p>`)
      .join("");
  }

  function renderOfficeContactItems(resume) {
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

  global.ResumeTemplates = {
    isOfficeTemplate,
    getTemplateName,
    renderEducationEditors,
    renderExperienceEditors,
    renderProjectEditors,
    renderInfoCards,
    renderPreviewPaper,
  };
})(window);
