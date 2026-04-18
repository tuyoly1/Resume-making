(function () {
  const data = window.WANG_XIAOMING_RESUME;
  const params = new URLSearchParams(window.location.search);
  const template = params.get("template") || "executive";
  const page = document.getElementById("resumePage");

  page.innerHTML = renderTemplate(template, data);
  document.title = `${data.basics.name} - ${template} - PDF`;

  function renderTemplate(currentTemplate, resume) {
    if (currentTemplate === "creative") {
      return renderCreative(resume);
    }
    if (currentTemplate === "minimal") {
      return renderMinimal(resume);
    }
    return renderExecutive(resume);
  }

  function renderExecutive(resume) {
    return `
      <article class="sheet executive">
        <header class="top">
          <div class="name-row">
            <div>
              <h1 class="name">${escapeHtml(resume.basics.name)}</h1>
              <p class="role">${escapeHtml(resume.basics.targetRole)}</p>
            </div>
            <div class="chip-list">
              ${resume.highlights.map((item) => `<span class="chip">${escapeHtml(item)}</span>`).join("")}
            </div>
          </div>
          <div class="contact-line">
            <span>${escapeHtml(resume.basics.phone)}</span>
            <span>${escapeHtml(resume.basics.email)}</span>
            <span>${escapeHtml(resume.basics.city)}</span>
            <span>${escapeHtml(resume.basics.period)}</span>
          </div>
          <div class="divider"></div>
          <p class="summary">${escapeHtml(resume.summary)}</p>
        </header>
        <div class="grid">
          <section>
            <div class="main-section">
              <p class="section-label">Selected Projects</p>
              <h2 class="section-title">硬件相关项目</h2>
              ${resume.projects.map(renderEntry).join("")}
            </div>
            <div class="main-section">
              <p class="section-label">Experience</p>
              <h2 class="section-title">经历概览</h2>
              ${resume.experience.map(renderEntry).join("")}
            </div>
          </section>
          <aside>
            <section class="side-card">
              <p class="mini-title">教育背景</p>
              <p class="small-copy"><strong>${escapeHtml(resume.education.title)}</strong></p>
              <p class="small-copy">${escapeHtml(resume.education.detail)}</p>
            </section>
            <section class="side-card">
              <p class="mini-title">核心技能</p>
              <ul class="skill-list">
                ${resume.skills.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
              </ul>
            </section>
            <section class="side-card">
              <p class="mini-title">证书</p>
              <div class="cert-list">
                ${resume.certifications.map((item) => `<span class="cert-item">${escapeHtml(item)}</span>`).join("")}
              </div>
            </section>
            <p class="footer-note">${escapeHtml(resume.meta.note)}</p>
          </aside>
        </div>
      </article>
    `;
  }

  function renderCreative(resume) {
    return `
      <article class="sheet creative">
        <aside class="sidebar">
          <h1 class="name">${escapeHtml(resume.basics.name)}</h1>
          <p class="role">${escapeHtml(resume.basics.targetRole)}</p>
          <section class="side-card">
            <p class="mini-title">联系信息</p>
            <p class="small-copy">${escapeHtml(resume.basics.phone)}</p>
            <p class="small-copy">${escapeHtml(resume.basics.email)}</p>
            <p class="small-copy">${escapeHtml(resume.basics.city)}</p>
            <p class="small-copy">${escapeHtml(resume.basics.period)}</p>
          </section>
          <section class="side-card">
            <p class="mini-title">教育背景</p>
            <p class="small-copy"><strong>${escapeHtml(resume.education.title)}</strong></p>
            <p class="small-copy">${escapeHtml(resume.education.detail)}</p>
          </section>
          <section class="side-card">
            <p class="mini-title">硬件关键词</p>
            <div class="chip-list">
              ${resume.highlights.map((item) => `<span class="chip">${escapeHtml(item)}</span>`).join("")}
            </div>
          </section>
          <section class="side-card">
            <p class="mini-title">技能</p>
            <ul class="skill-list">
              ${resume.skills.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
            </ul>
          </section>
          <section class="side-card">
            <p class="mini-title">证书</p>
            <div class="cert-list">
              ${resume.certifications.map((item) => `<span class="cert-item">${escapeHtml(item)}</span>`).join("")}
            </div>
          </section>
        </aside>
        <section class="main">
          <div class="summary-box">
            <p class="section-label">Profile</p>
            <p class="summary">${escapeHtml(resume.summary)}</p>
          </div>
          <div class="main-section">
            <p class="section-label">Projects First</p>
            <h2 class="section-title">重点项目</h2>
            ${resume.projects.map(renderEntry).join("")}
          </div>
          <div class="main-section">
            <p class="section-label">Experience</p>
            <h2 class="section-title">相关经历</h2>
            ${resume.experience.map(renderEntry).join("")}
          </div>
          <p class="footer-note">${escapeHtml(resume.meta.note)}</p>
        </section>
      </article>
    `;
  }

  function renderMinimal(resume) {
    return `
      <article class="sheet minimal">
        <header class="header">
          <div>
            <h1 class="name">${escapeHtml(resume.basics.name)}</h1>
            <p class="role">${escapeHtml(resume.basics.targetRole)}</p>
            <div class="contact-line">
              <span>${escapeHtml(resume.basics.phone)}</span>
              <span>${escapeHtml(resume.basics.email)}</span>
              <span>${escapeHtml(resume.basics.city)}</span>
            </div>
          </div>
          <div class="chip-list">
            ${resume.highlights.map((item) => `<span class="chip">${escapeHtml(item)}</span>`).join("")}
          </div>
        </header>
        <div class="layout">
          <section>
            <section class="section-block">
              <p class="section-label">Summary</p>
              <p class="summary">${escapeHtml(resume.summary)}</p>
            </section>
            <section class="section-block">
              <p class="section-label">Projects</p>
              <h2 class="section-title">项目经历</h2>
              ${resume.projects.map(renderEntry).join("")}
            </section>
            <section class="section-block">
              <p class="section-label">Experience</p>
              <h2 class="section-title">实习 / 校园经历</h2>
              ${resume.experience.map(renderEntry).join("")}
            </section>
          </section>
          <aside>
            <section class="section-block">
              <p class="section-label">Education</p>
              <h2 class="section-title">教育背景</h2>
              <p class="small-copy"><strong>${escapeHtml(resume.education.title)}</strong></p>
              <p class="small-copy">${escapeHtml(resume.education.detail)}</p>
            </section>
            <section class="section-block">
              <p class="section-label">Skills</p>
              <h2 class="section-title">技能概览</h2>
              <ul class="skill-list">
                ${resume.skills.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
              </ul>
            </section>
            <section class="section-block">
              <p class="section-label">Certifications</p>
              <h2 class="section-title">证书</h2>
              <div class="cert-list">
                ${resume.certifications.map((item) => `<span class="cert-item">${escapeHtml(item)}</span>`).join("")}
              </div>
            </section>
            <p class="footer-note">${escapeHtml(resume.meta.note)}</p>
          </aside>
        </div>
      </article>
    `;
  }

  function renderEntry(item) {
    return `
      <article class="entry">
        <div class="entry-head">
          <h3 class="entry-title">${escapeHtml(item.title || item.org)}</h3>
          <span class="entry-period">${escapeHtml(item.period)}</span>
        </div>
        <p class="entry-subtitle">${escapeHtml(item.tech || item.role || "")}</p>
        <ul class="bullet-list">
          ${(item.bullets || []).map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join("")}
        </ul>
      </article>
    `;
  }

  function escapeHtml(value) {
    return String(value || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }
})();
