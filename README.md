# CareerCanvas

一个可直接打开使用的原创简历制作网站原型，灵感来自 AI 简历工作台产品形态，但页面结构、文案和实现均为当前项目单独编写。

## 功能

- 营销首页与模板展示
- 在线编辑基础信息、工作经历、项目经历
- 支持导入 `docx`、`txt`、`md`、`json` 简历文件并自动预填
- `docx` 默认优先走 `Mammoth.js` 结构化提取，失败时回退到 XML 解析
- 教育经历编辑与预览
- 本地规则模拟的岗位关键词建议与摘要生成
- 模板与主题切换
- 实时简历预览
- 浏览器打印导出 PDF
- 打印导出采用自然分页，卡片/区块会尽量避免被分页截断
- `严格单页优先` 改为紧凑排版策略，不再通过全局缩放压缩字体
- `localStorage` 自动保存当前编辑内容

## 使用方式

1. 直接用浏览器打开 [index.html](./index.html)
2. 在“在线简历制作工作台”中编辑内容
3. 点击“导出 PDF”使用浏览器打印保存

## 导入架构

- `resume_state.js`：数据结构、默认示例、`localStorage`、状态清洗和通用文本工具
- `resume_parser.js`：文件读取、DOCX 提取、结构化分段和可选的 AI 语义抽取
- `resume_assistant.js`：摘要生成、经历润色、匹配度和提示建议
- `resume_templates.js`：模板与编辑器的 HTML 拼接逻辑
- `resume_layout.js`：预览排版模式与页数估算
- `script.js`：界面事件绑定和模块编排
- `print.css`：打印媒体样式和分页控制

## 可选 AI 语义解析

现在页面左侧“导入简历”面板里已经有 `AI 语义导入增强` 配置区，可以直接填写：

- 接口地址
- 模型名
- API Key

配置会保存在当前浏览器本地。启用但配置不完整时，系统会自动回退到结构化解析。
如果你填的是站点首页或 `pricing` 页面地址，系统会自动尝试纠正为标准的 `/v1/chat/completions` 接口地址。

如果你更想在页面加载前统一注入，也仍然支持挂一个全局配置：

```html
<script>
  window.CAREER_CANVAS_AI_CONFIG = {
    enabled: true,
    endpoint: "https://your-openai-compatible-endpoint/v1/chat/completions",
    model: "your-model-name",
    apiKey: "your-api-key"
  };
</script>
```

未配置时，系统会自动使用本地结构化解析器。
