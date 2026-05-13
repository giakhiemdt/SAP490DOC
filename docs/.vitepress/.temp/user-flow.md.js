import { ssrRenderAttrs, ssrRenderStyle } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"User Flow","description":"","frontmatter":{},"headers":[],"relativePath":"user-flow.md","filePath":"user-flow.md"}');
const _sfc_main = { name: "user-flow.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="user-flow" tabindex="-1">User Flow <a class="header-anchor" href="#user-flow" aria-label="Permalink to &quot;User Flow&quot;">​</a></h1><h2 id="luong-nguoi-dung-chinh" tabindex="-1">Luồng người dùng chính <a class="header-anchor" href="#luong-nguoi-dung-chinh" aria-label="Permalink to &quot;Luồng người dùng chính&quot;">​</a></h2><p>Mô tả các bước người dùng thực hiện trong hệ thống.</p><div class="language-mermaid vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">mermaid</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">flowchart TD</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">  A[Start] --&gt; B[Open application]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">  B --&gt; C[Login]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">  C --&gt; D[Use main feature]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">  D --&gt; E[Finish]</span></span></code></pre></div><h2 id="ghi-chu" tabindex="-1">Ghi chú <a class="header-anchor" href="#ghi-chu" aria-label="Permalink to &quot;Ghi chú&quot;">​</a></h2><ul><li>Có thể dùng Mermaid để vẽ flow trực tiếp trong Markdown.</li><li>Có thể đặt ảnh flow trong <code>docs/public/images/</code> và nhúng bằng Markdown.</li></ul></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("user-flow.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const userFlow = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  userFlow as default
};
