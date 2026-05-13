import { ssrRenderAttrs, ssrRenderStyle } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Database","description":"","frontmatter":{},"headers":[],"relativePath":"database.md","filePath":"database.md"}');
const _sfc_main = { name: "database.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="database" tabindex="-1">Database <a class="header-anchor" href="#database" aria-label="Permalink to &quot;Database&quot;">​</a></h1><h2 id="erd" tabindex="-1">ERD <a class="header-anchor" href="#erd" aria-label="Permalink to &quot;ERD&quot;">​</a></h2><p>Đặt ảnh ERD trong <code>docs/public/images/</code> rồi nhúng tại đây.</p><div class="language-md vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">md</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">![</span><span style="${ssrRenderStyle({ "--shiki-light": "#032F62", "--shiki-light-text-decoration": "underline", "--shiki-dark": "#DBEDFF", "--shiki-dark-text-decoration": "underline" })}">ERD</span><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">](</span><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-light-text-decoration": "underline", "--shiki-dark": "#E1E4E8", "--shiki-dark-text-decoration": "underline" })}">/images/erd.png</span><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">)</span></span></code></pre></div><h2 id="danh-sach-bang" tabindex="-1">Danh sách bảng <a class="header-anchor" href="#danh-sach-bang" aria-label="Permalink to &quot;Danh sách bảng&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Bảng</th><th>Mô tả</th></tr></thead><tbody><tr><td>users</td><td></td></tr><tr><td>roles</td><td></td></tr></tbody></table><h2 id="chi-tiet-bang" tabindex="-1">Chi tiết bảng <a class="header-anchor" href="#chi-tiet-bang" aria-label="Permalink to &quot;Chi tiết bảng&quot;">​</a></h2><h3 id="users" tabindex="-1">users <a class="header-anchor" href="#users" aria-label="Permalink to &quot;users&quot;">​</a></h3><table tabindex="0"><thead><tr><th>Cột</th><th>Kiểu dữ liệu</th><th>Ràng buộc</th><th>Mô tả</th></tr></thead><tbody><tr><td>id</td><td></td><td>Primary key</td><td></td></tr><tr><td>created_at</td><td></td><td></td><td></td></tr></tbody></table></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("database.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const database = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  database as default
};
