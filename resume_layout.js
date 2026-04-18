(function attachResumeLayout(global) {
  function getFitPreferenceLabel(preference) {
    const labels = {
      preserve: "保留内容优先",
      strict: "严格单页优先",
    };
    return labels[preference] || labels.preserve;
  }

  function getLayoutModeLabel(mode) {
    const labels = {
      full: "标准排版",
      dense: "轻量压缩",
      compact: "紧凑模式",
    };
    return labels[mode] || labels.full;
  }

  function applyPreviewLayout(previewRoot, fitPreference) {
    const fitFrame = previewRoot.querySelector(".resume-fit-frame");
    const fitContent = previewRoot.querySelector(".resume-fit-content");
    if (!fitFrame || !fitContent) {
      return {
        estimatedPages: 1,
        mode: "full",
      };
    }

    const estimatePages = () =>
      Math.max(1, Math.ceil(fitContent.scrollHeight / Math.max(fitFrame.clientHeight, 1)));

    previewRoot.dataset.fitMode = "full";

    let estimatedPages = estimatePages();
    if (estimatedPages > 1) {
      previewRoot.dataset.fitMode = fitPreference === "strict" ? "compact" : "dense";
      estimatedPages = estimatePages();
    }

    previewRoot.dataset.pageCount = String(estimatedPages);

    return {
      estimatedPages,
      mode: previewRoot.dataset.fitMode || "full",
    };
  }

  global.ResumeLayout = {
    getFitPreferenceLabel,
    getLayoutModeLabel,
    applyPreviewLayout,
  };
})(window);
