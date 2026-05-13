import { ssrRenderAttrs, ssrRenderStyle } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Kiến trúc hệ thống","description":"","frontmatter":{},"headers":[],"relativePath":"architecture/index.md","filePath":"architecture/index.md"}');
const _sfc_main = { name: "architecture/index.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="kien-truc-he-thong" tabindex="-1">Kiến trúc hệ thống <a class="header-anchor" href="#kien-truc-he-thong" aria-label="Permalink to &quot;Kiến trúc hệ thống&quot;">​</a></h1><h2 id="tong-quan" tabindex="-1">Tổng quan <a class="header-anchor" href="#tong-quan" aria-label="Permalink to &quot;Tổng quan&quot;">​</a></h2><p>Mô tả kiến trúc tổng thể của hệ thống, các module chính và cách chúng giao tiếp với nhau.</p><div class="language-mermaid vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">mermaid</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">flowchart LR</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">  Client[Client App] --&gt; API[Backend API]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">  API --&gt; DB[(Database)]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">  API --&gt; External[External Services]</span></span></code></pre></div><h2 id="thanh-phan-chinh" tabindex="-1">Thành phần chính <a class="header-anchor" href="#thanh-phan-chinh" aria-label="Permalink to &quot;Thành phần chính&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Thành phần</th><th>Trách nhiệm</th></tr></thead><tbody><tr><td>Frontend</td><td></td></tr><tr><td>Backend</td><td></td></tr><tr><td>Database</td><td></td></tr><tr><td>External Service</td><td></td></tr></tbody></table></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("architecture/index.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  index as default
};
