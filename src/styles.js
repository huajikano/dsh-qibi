/**
 * 面板样式。
 *
 * 控件使用语义主题 token（--dsw-alias-*）；局部主题仅在 .qibi-theme-scope 内绑定。
 * 类名统一 `qibi-` 前缀，跟随宿主时不覆盖其令牌，也不改变 DSH 全局界面。
 */
export const STYLES = `
.qibi-theme-scope {
  position: relative; display: flex; flex-direction: column;
  width: 100%; height: 100%; min-width: 0; min-height: 0;
  color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-base); font-size: 13px;
  --qibi-prose-font: "Source Han Serif SC", "Noto Serif SC", "STSong", "Songti SC", "Microsoft YaHei", serif;
  --qibi-prose-size: 16px;
  --qibi-prose-line: 1.9;
  --qibi-prose-width: 48em;
  container: qibi-root / inline-size;
}
.qibi-theme-scope > .qibi-root { flex: 1 1 auto; min-width: 0; }
.qibi-theme-scope ::-webkit-scrollbar { width: 8px; height: 8px; }
.qibi-theme-scope ::-webkit-scrollbar-track { background: transparent; }
.qibi-theme-scope ::-webkit-scrollbar-thumb {
  background: var(--dsw-alias-border-l2); border-radius: 999px;
  border: 2px solid transparent; background-clip: content-box; opacity: .55;
}
.qibi-theme-scope ::-webkit-scrollbar-thumb:hover { background: var(--dsw-alias-label-secondary); border: 2px solid transparent; background-clip: content-box; }

.qibi-root {
  box-sizing: border-box;
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  padding-top: var(--dsh-frame-top-clearance, 0px);
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  font-size: 13px;
}

/* ---- 极简单层顶栏 ---- */
.qibi-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 6px 14px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
  flex: 0 0 auto;
  flex-wrap: wrap;
}
.qibi-bar-left, .qibi-bar-center, .qibi-bar-right {
  display: flex; align-items: center; gap: 6px; min-width: 0;
}
.qibi-bar-center { flex: 1 1 180px; justify-content: flex-start; overflow: hidden; }
.qibi-bar-right { flex: 0 0 auto; margin-left: auto; }
.qibi-title { font-weight: 600; font-size: 13px; letter-spacing: .01em; }
.qibi-sub { color: var(--dsw-alias-label-secondary); font-size: 12px; }
.qibi-spacer { flex: 1 1 auto; }

/* ---- 作品下拉切换器 ---- */
.qibi-novel-switcher-wrap { position: relative; display: inline-flex; min-width: 0; }
.qibi-novel-switcher {
  display: inline-flex; align-items: center; gap: 6px;
  max-width: 240px; height: 28px; padding: 0 9px;
  border-radius: 7px; border: 1px solid transparent;
  background: transparent; color: var(--dsw-alias-label-primary);
  font: inherit; font-size: 13px; font-weight: 600; cursor: pointer;
  transition: background .15s ease, border-color .15s ease;
}
.qibi-novel-switcher:hover { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l1); }
.qibi-novel-switcher[aria-expanded="true"] { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2); }
.qibi-novel-switcher-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.qibi-novel-popover {
  position: absolute; top: calc(100% + 6px); left: 0; z-index: 950;
  width: 300px; max-width: calc(100vw - 32px);
  display: flex; flex-direction: column; gap: 6px;
  padding: 8px; border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-base));
  box-shadow: 0 14px 36px rgba(0, 0, 0, .2);
  animation: qibi-pop .14s ease-out;
}
.qibi-novel-popover-list { max-height: 280px; overflow: auto; display: flex; flex-direction: column; gap: 2px; }
.qibi-novel-popover-actions { display: flex; align-items: center; gap: 6px; padding-top: 6px; border-top: 1px solid var(--dsw-alias-border-l1); }

/* ---- 通用徽章与按钮 ---- */
.qibi-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 24px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-secondary);
  background: var(--dsw-alias-bg-layer-1);
  font-size: 11px;
  white-space: nowrap;
  transition: background .15s ease, border-color .15s ease, color .15s ease;
}
.qibi-chip-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-idle-primary); flex: 0 0 auto; }
.qibi-chip-dot.on { background: var(--dsw-alias-state-success-primary); }
.qibi-chip.save-pill { height: 22px; padding: 0 8px; font-size: 11px; }
.qibi-chip.save-pill.saved { color: var(--dsw-alias-state-success-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 35%, transparent); }
.qibi-chip.save-pill.unsaved { color: var(--dsw-alias-state-warn-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 40%, transparent); }
.qibi-chip.save-pill.error { color: var(--dsw-alias-state-error-primary); border-color: var(--dsw-alias-state-error-primary); }
.qibi-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 28px;
  padding: 0 11px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
  transition: background .15s ease, border-color .15s ease, color .15s ease, opacity .15s ease, transform .08s ease;
}
.qibi-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2); }
.qibi-btn:active:not(:disabled) { transform: translateY(.5px); }
.qibi-btn:disabled { opacity: .45; cursor: default; }
.qibi-btn.primary { background: var(--dsw-alias-brand-primary); border-color: transparent; color: var(--qibi-on-accent, #fff); }
.qibi-btn.primary:hover:not(:disabled) { background: var(--dsw-alias-brand-primary); border-color: transparent; filter: brightness(.95); }
.qibi-btn.ghost { background: transparent; border-color: transparent; color: var(--dsw-alias-label-secondary); }
.qibi-btn.ghost:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); border-color: transparent; color: var(--dsw-alias-label-primary); }
.qibi-btn.ghost.active { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l1); }
.qibi-btn.icon-only { width: 28px; padding: 0; }
.qibi-btn.small { height: 24px; padding: 0 8px; font-size: 11px; }
.qibi-btn.small.icon-only { width: 24px; padding: 0; }
.qibi-btn.danger { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 55%, transparent); }
.qibi-btn.danger:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); border-color: var(--dsw-alias-state-error-primary); }

/* ---- 主体三栏书房布局 ---- */
.qibi-body { display: flex; flex: 1 1 auto; min-height: 0; min-width: 0; position: relative; }

/* ---- 左栏：可调宽、可折叠章节树 ---- */
.qibi-side {
  width: var(--qibi-side-w, 248px);
  flex: 0 0 var(--qibi-side-w, 248px);
  border-right: 1px solid var(--dsw-alias-border-l1);
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  position: relative;
  background: var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-layer-1));
}
.qibi-side-resizer {
  position: absolute; top: 0; right: -3px; bottom: 0; width: 6px; z-index: 20;
  cursor: col-resize; background: transparent;
  transition: background .15s ease;
}
.qibi-side-resizer:hover, .qibi-side-resizer.dragging { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, transparent); }
.qibi-side-head {
  display: flex; align-items: center; gap: 6px;
  padding: 8px 10px;
  font-size: 11px; letter-spacing: .04em;
  color: var(--dsw-alias-label-secondary);
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.qibi-side-subhead {
  display: flex; align-items: center; gap: 5px;
  padding: 8px 10px 4px 12px;
  color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 500;
}
.qibi-side-block { display: flex; flex-direction: column; min-height: 0; flex: 1 1 auto; }
.qibi-side-block.chapters { flex: 1 1 auto; }
.qibi-side-search { padding: 4px 10px 6px; }
.qibi-side-search .qibi-input { width: 100%; box-sizing: border-box; height: 26px; background: var(--dsw-alias-bg-base); }
.qibi-side-note { padding: 12px 12px; color: var(--dsw-alias-label-secondary); font-size: 12px; text-align: center; }
.qibi-list { flex: 1 1 auto; min-height: 0; overflow: auto; padding: 4px 8px 10px; }

.qibi-novel {
  display: block; width: 100%; text-align: left;
  padding: 8px 10px; border-radius: 7px; border: 1px solid transparent;
  background: transparent; color: inherit; cursor: pointer; font: inherit;
  transition: background .14s ease, border-color .14s ease;
}
.qibi-novel:hover { background: var(--dsw-alias-bg-layer-2); }
.qibi-novel.active { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2); }
.qibi-novel-name { display: block; font-weight: 600; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.qibi-novel-meta { display: block; color: var(--dsw-alias-label-secondary); font-size: 11px; margin-top: 2px; }

.qibi-volume-group { margin-bottom: 4px; }
.qibi-volume-toggle {
  display: flex; align-items: center; gap: 5px;
  width: 100%; text-align: left; border: 0; border-radius: 6px;
  padding: 5px 6px; background: transparent;
  color: var(--dsw-alias-label-secondary); font: inherit; font-size: 11px; font-weight: 600;
  cursor: pointer; transition: background .12s ease, color .12s ease;
}
.qibi-volume-toggle:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.qibi-volume-title { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.qibi-volume-meta { font-weight: 400; font-variant-numeric: tabular-nums; flex: 0 0 auto; opacity: .85; }
.qibi-volume-items { padding-left: 8px; }

.qibi-chapter {
  display: flex; align-items: center; gap: 7px;
  width: 100%; text-align: left; border: 1px solid transparent; border-radius: 7px;
  padding: 6px 8px; margin-bottom: 1px;
  background: transparent; color: inherit; cursor: pointer; font: inherit;
  transition: background .12s ease, border-color .12s ease;
}
.qibi-chapter:hover { background: var(--dsw-alias-bg-layer-2); }
.qibi-chapter.active {
  background: var(--dsw-alias-bg-base);
  border-color: var(--dsw-alias-border-l2);
  box-shadow: 0 1px 2px rgba(0, 0, 0, .05);
  font-weight: 500;
}
.qibi-chapter-name { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; }
.qibi-chapter-words { color: var(--dsw-alias-label-secondary); font-size: 11px; flex: 0 0 auto; font-variant-numeric: tabular-nums; }
.qibi-dot { width: 6px; height: 6px; border-radius: 50%; flex: 0 0 auto; background: var(--dsw-alias-state-idle-primary); opacity: .7; }
.qibi-dot.published { background: var(--dsw-alias-state-success-primary); opacity: 1; }
.qibi-dot.revising { background: var(--dsw-alias-state-warn-primary); opacity: 1; }

.qibi-side-foot {
  display: flex; flex-direction: column; gap: 3px;
  padding: 7px 10px;
  border-top: 1px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-secondary); font-size: 11px;
  flex: 0 0 auto;
}
.qibi-side-foot-row { display: flex; align-items: center; gap: 6px; min-width: 0; }
.qibi-side-foot-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1 1 auto; opacity: .85; }
.qibi-foot-version { font-variant-numeric: tabular-nums; white-space: nowrap; opacity: .85; }
.qibi-foot-warn {
  display: block; padding: 3px 7px; border-radius: 6px; white-space: normal; line-height: 1.45;
  border: 1px solid var(--dsw-alias-state-warn-primary);
  color: var(--dsw-alias-state-warn-primary); font-size: 11px;
}

/* ---- 中栏：工作区与纸面编辑器 ---- */
.qibi-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; min-height: 0; background: var(--dsw-alias-bg-layer-1); }
.qibi-chapter-title { font-weight: 600; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 320px; }

/* ---- 紧凑分组页签条 ---- */
.qibi-tabs {
  box-sizing: border-box;
  display: flex; align-items: center; flex: 0 0 auto; min-height: 36px; gap: 2px;
  padding: 0 12px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
  overflow-x: auto; overflow-y: hidden; white-space: nowrap;
}
.qibi-tab {
  box-sizing: border-box; flex: 0 0 auto;
  display: inline-flex; align-items: center; gap: 5px;
  height: 36px; padding: 0 10px;
  border: 0; border-bottom: 2px solid transparent;
  background: transparent; color: var(--dsw-alias-label-secondary);
  cursor: pointer; font: inherit; font-size: 12px;
  transition: color .14s ease, border-color .14s ease, background .14s ease;
}
.qibi-tab:hover { color: var(--dsw-alias-label-primary); background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 55%, transparent); }
.qibi-tab.active { color: var(--dsw-alias-label-primary); border-bottom-color: var(--dsw-alias-brand-primary); font-weight: 600; }
.qibi-tab-sep { width: 1px; height: 16px; margin: 0 6px; background: var(--dsw-alias-border-l1); flex: 0 0 auto; }

/* ---- 编辑器轻工具 strip ---- */
.qibi-editor-toolbar {
  display: flex; align-items: center; gap: 4px; flex-wrap: wrap;
  padding: 5px 14px; flex: 0 0 auto;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
}
.qibi-editor-toolbar-sep { width: 1px; height: 16px; margin: 0 4px; background: var(--dsw-alias-border-l1); flex: 0 0 auto; }

/* ---- 正文纸面区域 ---- */
.qibi-desk-row { display: flex; flex: 1 1 0; min-height: 0; min-width: 0; position: relative; }
.qibi-desk-center { display: flex; flex-direction: column; flex: 1 1 auto; min-width: 0; min-height: 0; }
.qibi-editor-wrap {
  flex: 1 1 auto; min-height: 0; overflow: auto;
  display: flex; justify-content: center; align-items: stretch;
  padding: 18px 20px 18px;
  background: var(--dsw-alias-bg-layer-1);
}
.qibi-paper {
  box-sizing: border-box;
  width: 100%; max-width: var(--qibi-prose-width, 48em);
  min-height: 100%;
  display: flex; flex-direction: column;
  background: transparent;
  transition: background .2s ease, box-shadow .2s ease, border-color .2s ease;
}
.qibi-theme-scope[data-qibi-paper="on"] .qibi-paper {
  background: var(--dsw-alias-bg-base);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, .04), 0 1px 2px rgba(0, 0, 0, .03);
}
.qibi-theme-scope[data-qibi-appearance="dark"][data-qibi-paper="on"] .qibi-paper {
  box-shadow: 0 4px 20px rgba(0, 0, 0, .24);
}
.qibi-editor {
  box-sizing: border-box;
  flex: 1 1 auto; min-height: 0; width: 100%; resize: none;
  border: 0; outline: 0;
  padding: 28px 34px 72px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: var(--qibi-prose-font);
  font-size: var(--qibi-prose-size);
  line-height: var(--qibi-prose-line);
  letter-spacing: .015em;
}
.qibi-editor:disabled { color: var(--dsw-alias-label-secondary); }
.qibi-editor[readonly] { color: var(--dsw-alias-label-secondary); cursor: default; }
.qibi-editor:focus-visible { outline: none; }
.qibi-theme-scope[data-qibi-paper="on"] .qibi-paper:focus-within {
  border-color: var(--dsw-alias-border-l2);
}

/* ---- 编辑器底部状态条 ---- */
.qibi-editor-status {
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
  min-height: 28px; padding: 3px 16px; flex: 0 0 auto;
  border-top: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px; font-variant-numeric: tabular-nums;
}
.qibi-goal-wrap { display: inline-flex; align-items: center; gap: 7px; }
.qibi-goal-bar { width: 68px; height: 5px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); overflow: hidden; }
.qibi-goal-fill { height: 100%; border-radius: 999px; background: var(--dsw-alias-brand-primary); transition: width .25s ease; }

/* ---- 可停靠右侧参考栏（细纲/出场/伏笔） ---- */
.qibi-ref-dock {
  width: 300px; flex: 0 0 300px; min-height: 0;
  display: flex; flex-direction: column;
  border-left: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
  animation: qibi-slide-left .16s ease-out;
}
.qibi-ref-head {
  display: flex; align-items: center; gap: 4px;
  padding: 6px 8px; border-bottom: 1px solid var(--dsw-alias-border-l1);
  flex: 0 0 auto;
}
.qibi-ref-tabs { display: flex; align-items: center; gap: 2px; flex: 1 1 auto; }
.qibi-ref-tab {
  height: 24px; padding: 0 8px; border: 0; border-radius: 6px;
  background: transparent; color: var(--dsw-alias-label-secondary);
  font: inherit; font-size: 11.5px; cursor: pointer;
}
.qibi-ref-tab:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.qibi-ref-tab.active { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-weight: 600; }
.qibi-ref-body { flex: 1 1 auto; min-height: 0; overflow: auto; padding: 12px; display: flex; flex-direction: column; gap: 10px; }
.qibi-ref-prose {
  font-family: var(--qibi-prose-font); font-size: 13.5px; line-height: 1.75;
  white-space: pre-wrap; color: var(--dsw-alias-label-primary);
}

/* ---- 通用内容页 ---- */
.qibi-pane { flex: 1 1 auto; min-height: 0; overflow: auto; padding: 18px 22px 48px; background: var(--dsw-alias-bg-base); }
.qibi-card {
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 9px; padding: 12px 14px; margin-bottom: 10px;
  background: var(--dsw-alias-bg-layer-1);
  transition: border-color .14s ease, background .14s ease;
}
.qibi-card:hover { border-color: var(--dsw-alias-border-l2); }
.qibi-card h4 { margin: 0 0 4px 0; font-size: 13px; }
.qibi-card p { margin: 0; color: var(--dsw-alias-label-secondary); white-space: pre-wrap; font-size: 12px; line-height: 1.7; }
.qibi-empty {
  margin: auto; max-width: 440px; padding: 32px 24px; text-align: center;
  color: var(--dsw-alias-label-secondary); line-height: 1.8;
}
.qibi-empty strong { display: block; color: var(--dsw-alias-label-primary); font-size: 15px; margin-bottom: 6px; }
.qibi-code {
  display: block; margin-top: 8px; padding: 6px 8px; border-radius: 6px;
  background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px;
  word-break: break-all;
}
.qibi-setup-root { overflow: auto; }
.qibi-setup-root > .qibi-card {
  box-sizing: border-box; flex: 0 0 auto;
  width: min(560px, calc(100% - 32px)); margin: 0 auto 16px;
}
.qibi-data-settings { min-width: 0; }
.qibi-data-settings-current { display: flex; flex-direction: column; gap: 6px; }
.qibi-data-settings-current > span { overflow-wrap: anywhere; }
.qibi-banner {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  margin: 8px 14px 0; padding: 8px 12px; border-radius: 8px;
  border: 1px solid var(--dsw-alias-state-warn-primary);
  background: var(--dsw-alias-bg-base); font-size: 12px;
}
.qibi-banner.error { border-color: var(--dsw-alias-state-error-primary); }
.qibi-newrow { display: flex; gap: 6px; padding: 6px 10px; border-top: 1px solid var(--dsw-alias-border-l1); }
.qibi-input {
  flex: 1 1 auto; min-width: 0; height: 26px; padding: 0 8px; border-radius: 6px;
  border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px;
  transition: border-color .14s ease;
}
.qibi-input:focus { border-color: var(--dsw-alias-border-l2); }
.qibi-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.qibi-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.qibi-section-title { display: block; font-weight: 600; font-size: 12.5px; margin: 16px 0 8px 0; }
.qibi-pane > .qibi-section-title:first-child { margin-top: 0; }
.qibi-form-title { margin: 10px 0 0 0; font-size: 12px; }
.qibi-form-lock { display: block; min-width: 0; margin: 0; padding: 0; border: 0; }
.qibi-form { display: flex; flex-direction: column; gap: 10px; margin: 10px 0 14px 0; }
.qibi-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 0 0 auto; }
.qibi-row > .qibi-field { flex: 1 1 160px; }
.qibi-field > .qibi-input, .qibi-field > .qibi-select { flex: 0 0 auto; }
.qibi-label { color: var(--dsw-alias-label-secondary); font-size: 11px; }
.qibi-select, .qibi-textarea {
  width: 100%; box-sizing: border-box; padding: 6px 9px; border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary); font: inherit; font-size: 12.5px;
}
.qibi-select { height: 28px; padding: 0 8px; }
.qibi-textarea { resize: vertical; min-height: 48px; line-height: 1.7; }
.qibi-textarea.mono, .qibi-code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
.qibi-textarea.preview { flex: 1 1 auto; min-height: 240px; white-space: pre-wrap; }
.qibi-tag {
  display: inline-flex; align-items: center; height: 20px; padding: 0 7px;
  border-radius: 999px; background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary); font-size: 11px; white-space: nowrap;
}
.qibi-tag.danger { color: var(--dsw-alias-state-error-primary); }
.qibi-check { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--dsw-alias-label-secondary); cursor: pointer; }
.qibi-check input[type="checkbox"], .qibi-check input[type="radio"] { accent-color: var(--dsw-alias-brand-primary); }
.qibi-result {
  display: flex; flex-direction: column; gap: 3px; width: 100%;
  margin-bottom: 8px; padding: 10px 12px; border-radius: 9px;
  border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1);
  color: inherit; font: inherit; text-align: left; cursor: pointer;
  transition: background .14s ease, border-color .14s ease;
}
.qibi-result:hover { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2); }
.qibi-snippet {
  color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.65;
  white-space: pre-wrap; max-height: 4.95em; overflow: hidden;
}
.qibi-mark {
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 28%, transparent);
  color: var(--dsw-alias-label-primary);
  border-radius: 3px; padding: 0 2px;
}

/* The selected pane gets the remaining height; its inner .qibi-pane owns scrolling. */
.qibi-tabpane { flex: 1 1 0; min-height: 0; min-width: 0; display: flex; flex-direction: column; }

/* ---- 弹窗与确认框 ---- */
.qibi-overlay {
  position: absolute; top: var(--dsh-frame-top-clearance, 0px); left: 0; right: 0; bottom: 0; z-index: 1000;
  display: flex; align-items: center; justify-content: center;
  padding: 24px; background: rgba(0, 0, 0, .42);
  backdrop-filter: blur(2px);
  animation: qibi-fade .14s ease-out;
}
.qibi-dialog {
  width: min(560px, 100%); max-height: min(82vh, 760px);
  display: flex; flex-direction: column;
  border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px;
  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-base));
  box-shadow: 0 20px 56px rgba(0, 0, 0, .28);
  animation: qibi-pop .16s ease-out;
}
.qibi-confirm-dialog { width: min(440px, 100%); }
.qibi-confirm-message { margin: 0; font-size: 13px; line-height: 1.7; color: var(--dsw-alias-label-primary); }
.qibi-dialog-head {
  display: flex; align-items: center; gap: 8px;
  padding: 12px 16px; border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.qibi-dialog-body { padding: 16px; overflow: auto; min-height: 0; }
.qibi-dialog-foot {
  display: flex; align-items: center; gap: 8px;
  padding: 12px 16px; border-top: 1px solid var(--dsw-alias-border-l1);
}

/* ---- 快速跳章面板 (Ctrl+K) ---- */
.qibi-quickjump-overlay { align-items: flex-start; padding-top: min(14vh, 110px); }
.qibi-quickjump-dialog { width: min(520px, 100%); overflow: hidden; }
.qibi-quickjump-input-wrap {
  display: flex; align-items: center; gap: 8px;
  padding: 12px 14px; border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.qibi-quickjump-input {
  flex: 1 1 auto; border: 0; outline: 0; background: transparent;
  color: var(--dsw-alias-label-primary); font: inherit; font-size: 14px;
}
.qibi-quickjump-list { max-height: 340px; overflow: auto; padding: 6px; }
.qibi-quickjump-item {
  display: flex; align-items: center; gap: 8px; width: 100%;
  padding: 8px 10px; border: 0; border-radius: 7px;
  background: transparent; color: var(--dsw-alias-label-primary);
  font: inherit; text-align: left; cursor: pointer;
}
.qibi-quickjump-item:hover, .qibi-quickjump-item.active { background: var(--dsw-alias-bg-layer-2); }
.qibi-quickjump-foot { padding: 8px 14px; border-top: 1px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-secondary); font-size: 11px; }

/* ---- Diff 对比视图 ---- */
.qibi-diff {
  display: flex; flex-direction: column; min-height: 0; flex: 1 1 auto;
  border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; overflow: hidden;
  background: var(--dsw-alias-bg-base);
}
.qibi-diff-summary {
  display: flex; align-items: center; gap: 8px;
  padding: 6px 10px; border-bottom: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1); font-size: 11.5px;
}
.qibi-diff-stat { font-weight: 600; font-variant-numeric: tabular-nums; }
.qibi-diff-stat.add { color: var(--dsw-alias-state-success-primary); }
.qibi-diff-stat.remove { color: var(--dsw-alias-state-error-primary); }
.qibi-diff-body { overflow: auto; flex: 1 1 auto; max-height: 460px; padding: 6px 0; }
.qibi-diff-line {
  display: flex; align-items: flex-start; gap: 8px;
  padding: 2px 10px; font-family: var(--qibi-prose-font); font-size: 13.5px; line-height: 1.75;
  white-space: pre-wrap; word-break: break-word;
}
.qibi-diff-line.add { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 13%, transparent); }
.qibi-diff-line.remove {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 11%, transparent);
  text-decoration: line-through;
  text-decoration-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 55%, transparent);
}
.qibi-diff-gutter { width: 14px; flex: 0 0 14px; text-align: center; opacity: .7; user-select: none; }
.qibi-diff-text { flex: 1 1 auto; min-width: 0; }
.qibi-diff-skip {
  padding: 4px 12px; margin: 4px 0; text-align: center;
  font-size: 11px; color: var(--dsw-alias-label-secondary);
  background: var(--dsw-alias-bg-layer-1);
}
.qibi-segmented {
  display: inline-flex; padding: 2px; border-radius: 7px;
  background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--dsw-alias-border-l1);
  gap: 2px;
}
.qibi-segmented button {
  height: 22px; padding: 0 9px; border: 0; border-radius: 5px;
  background: transparent; color: var(--dsw-alias-label-secondary);
  font: inherit; font-size: 11.5px; cursor: pointer;
  transition: background .12s ease, color .12s ease;
}
.qibi-segmented button.active {
  background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary);
  font-weight: 600; box-shadow: 0 1px 2px rgba(0, 0, 0, .08);
}

/* ---- 版本预览面板 ---- */
.qibi-rev-preview { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-l1); display: flex; flex-direction: column; gap: 8px; }
.qibi-rev-prose {
  max-height: 400px; overflow: auto; padding: 12px 14px;
  border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px;
  background: var(--dsw-alias-bg-base);
  font-family: var(--qibi-prose-font); font-size: 14px; line-height: 1.85; white-space: pre-wrap;
}

.qibi-character-batch-range { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(190px, 100%), 1fr)); gap: 10px; margin: 12px 0; }
.qibi-character-batch-range > .qibi-field { min-width: 0; }
.qibi-character-batch-range .qibi-select { width: 100%; max-width: 100%; box-sizing: border-box; }
.qibi-character-batch-reset { padding: 10px; margin: 10px 0; border: 1px solid var(--dsw-alias-state-warn-primary); border-radius: 7px; font-size: 12px; }
.qibi-character-batch-reset .qibi-btn { margin: 6px 6px 0 0; }
.qibi-character-ai-dialog {
  box-sizing: border-box; width: min(900px, 100%);
  max-height: calc(100dvh - var(--dsh-frame-top-clearance, 0px) - 48px);
  display: flex; flex-direction: column; overflow: hidden;
}
.qibi-character-ai-body { min-height: 0; overflow: auto; overscroll-behavior: contain; }
.qibi-character-ai-dialog > .qibi-dialog-head, .qibi-character-ai-footer { flex: 0 0 auto; }
.qibi-character-ai-footer { flex-wrap: wrap; }
.qibi-character-ai-candidate {
  min-width: 0; margin: 12px 0; padding: 12px; border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1);
}
.qibi-character-ai-fields .qibi-field { min-width: 0; }
.qibi-character-ai-fields :is(input, textarea) { width: 100%; box-sizing: border-box; }
.qibi-character-ai-selection { display: inline-flex; align-items: center; gap: 6px; }
.qibi-character-ai-error { color: var(--dsw-alias-state-error-primary); font-size: 12px; }
.qibi-character-ai-status { font-size: 12px; }
.qibi-character-ai-model-settings > .qibi-field > span { overflow-wrap: anywhere; }

/* ---- 蒸馏 ---- */
.qibi-distill { display: flex; flex: 1 1 auto; min-height: 0; }
.qibi-distill-list {
  width: 210px; flex: 0 0 210px; min-height: 0;
  display: flex; flex-direction: column;
  border-right: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
}
.qibi-distill-list .qibi-list { flex: 1 1 auto; overflow: auto; padding: 6px; }
.qibi-author-btn {
  display: block; width: 100%; text-align: left;
  padding: 7px 9px; border-radius: 7px; border: 1px solid transparent;
  background: transparent; color: inherit; cursor: pointer; font: inherit;
  transition: background .12s ease, border-color .12s ease;
}
.qibi-author-btn:hover { background: var(--dsw-alias-bg-layer-2); }
.qibi-author-btn.active { background: var(--dsw-alias-bg-base); border-color: var(--dsw-alias-border-l2); }
.qibi-author-name { display: block; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.qibi-author-meta { display: block; margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
.qibi-distill-main { flex: 1 1 auto; min-width: 0; overflow: auto; padding: 16px 20px 44px; background: var(--dsw-alias-bg-base); }
.qibi-distill-title { margin: 0; font-size: 15px; }
.qibi-binding {
  margin: 8px 0 12px; padding: 9px 12px; border-radius: 9px;
  border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1);
}
.qibi-progress {
  position: relative; height: 22px; margin: 8px 0; overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px;
  background: var(--dsw-alias-bg-layer-2);
}
.qibi-progress-bar {
  position: absolute; top: 0; bottom: 0; left: 0;
  background: var(--dsw-alias-brand-primary); opacity: .35; transition: width .2s;
}
.qibi-progress span {
  position: relative; z-index: 1; display: flex; align-items: center;
  height: 100%; padding: 0 8px; font-size: 11px; color: var(--dsw-alias-label-primary);
}
.qibi-pre {
  margin: 8px 0 0; padding: 12px; max-height: 320px; overflow: auto;
  border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px; line-height: 1.65; white-space: pre-wrap; word-break: break-word;
}
.qibi-error-text { margin: 6px 0 0; color: var(--dsw-alias-state-error-primary); font-size: 12px; white-space: pre-wrap; }

/* ---- 查找替换栏 ---- */
.qibi-find {
  display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
  padding: 6px 14px; flex: 0 0 auto;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
}
.qibi-find .qibi-input { flex: 0 1 160px; height: 24px; }
.qibi-find-count { min-width: 44px; text-align: center; font-variant-numeric: tabular-nums; }
.qibi-find-opt {
  height: 24px; padding: 0 6px; border-radius: 5px;
  border: 1px solid var(--dsw-alias-border-l1); background: transparent;
  color: var(--dsw-alias-label-secondary); font: inherit; font-size: 11px;
  cursor: pointer; font-family: ui-monospace, Menlo, monospace;
}
.qibi-find-opt.active { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l2); font-weight: 600; }

/* ---- 右键菜单与下拉菜单 ---- */
.qibi-context {
  position: fixed; z-index: 1100; min-width: 164px;
  padding: 6px; border-radius: 9px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-base));
  box-shadow: 0 14px 36px rgba(0, 0, 0, .24);
  font-size: 12px;
  animation: qibi-pop .12s ease-out;
}
.qibi-context-label {
  padding: 3px 8px 6px; margin-bottom: 4px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-secondary); font-size: 11px;
  max-width: 190px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.qibi-context button {
  display: flex; align-items: center; gap: 7px; width: 100%; text-align: left;
  padding: 6px 8px; border: 0; border-radius: 6px;
  background: transparent; color: var(--dsw-alias-label-primary);
  font: inherit; cursor: pointer;
}
.qibi-context button:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.qibi-context button:disabled { opacity: .45; cursor: default; }
.qibi-context button.danger { color: var(--dsw-alias-state-error-primary); }
.qibi-context-sep { height: 1px; margin: 4px 0; background: var(--dsw-alias-border-l1); }

/* ---- AI 抽屉（浮层 + 宽屏并排停靠） ---- */
.qibi-ai-overlay {
  position: absolute; inset: 0; z-index: 1040;
  background: rgba(0, 0, 0, .18);
  animation: qibi-fade .14s ease-out;
}
.qibi-ai-overlay.docked { display: none; pointer-events: none; }
.qibi-ai-drawer {
  position: absolute; top: var(--dsh-frame-top-clearance, 0px); right: 0; bottom: 0; z-index: 1050;
  width: min(460px, 100%); display: flex; flex-direction: column; gap: 10px;
  padding: 0 16px 18px; overflow: auto;
  border-left: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
  box-shadow: -12px 0 32px rgba(0, 0, 0, .18);
  animation: qibi-slide-left .18s ease-out;
}
.qibi-ai-drawer.docked {
  position: relative; top: auto; right: auto; bottom: auto; z-index: 10;
  width: min(440px, 44%); flex: 0 0 min(440px, 44%);
  box-shadow: none; animation: none;
}
.qibi-ai-head {
  position: sticky; top: 0; z-index: 2;
  display: flex; align-items: center; gap: 6px;
  padding: 10px 0 8px; margin: 0;
  background: var(--dsw-alias-bg-base);
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.qibi-ai-close { min-width: 40px; }
.qibi-ai-model-settings { align-items: flex-start; flex: 0 0 auto; }
.qibi-ai-model { display: block; min-width: 0; overflow-wrap: anywhere; line-height: 1.6; }
.qibi-ai-selection {
  padding: 8px 10px; border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
}
.qibi-ai-selected { margin-top: 4px; font-family: var(--qibi-prose-font); font-size: 13px; line-height: 1.75; color: var(--dsw-alias-label-primary); }
.qibi-ai-modes { display: flex; flex-direction: column; gap: 8px; }
.qibi-ai-mode-group { display: flex; flex-direction: column; gap: 4px; }
.qibi-ai-preview { flex: 1 1 auto; min-height: 180px; display: flex; flex-direction: column; gap: 6px; }
/* AI 输出小说正文用与编辑器一致的衬线/正文字体，不再用 11px 等宽字体。 */
.qibi-ai-preview .qibi-pre {
  margin: 0; max-height: none; flex: 1 1 auto;
  padding: 14px 16px;
  background: var(--dsw-alias-bg-layer-1);
  font-family: var(--qibi-prose-font);
  font-size: 14.5px; line-height: 1.85;
  letter-spacing: .01em;
}
.qibi-ai-preview .qibi-pre.report {
  font-family: inherit;
  font-size: 13px; line-height: 1.75;
}
.qibi-presets { display: flex; flex-wrap: wrap; gap: 6px; }
.qibi-presets .qibi-chip { cursor: pointer; }
.qibi-presets .qibi-chip:hover { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2); }
.qibi-ai-note {
  padding: 8px 11px; border-radius: 8px; font-size: 12px; line-height: 1.65;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 55%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 6%, var(--dsw-alias-bg-layer-1));
  color: var(--dsw-alias-label-secondary);
}
.qibi-drafts {
  display: flex; flex-direction: column; gap: 5px;
  padding-top: 8px; border-top: 1px solid var(--dsw-alias-border-l1);
}
.qibi-drafts > summary {
  cursor: pointer; list-style: none; display: flex; align-items: center; gap: 6px;
  padding: 4px 0; font-size: 12px; color: var(--dsw-alias-label-secondary); user-select: none;
}
.qibi-drafts > summary::-webkit-details-marker { display: none; }
.qibi-draft { display: flex; align-items: center; gap: 4px; }
.qibi-draft-main {
  flex: 1 1 auto; min-width: 0;
  display: flex; align-items: center; gap: 8px;
  padding: 6px 9px; border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1); color: inherit; font: inherit;
  text-align: left; cursor: pointer;
}
.qibi-draft-main:hover { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2); }
.qibi-draft-main > span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* ---- 键盘焦点 ---- */
.qibi-btn:focus-visible, .qibi-tab:focus-visible, .qibi-input:focus-visible,
.qibi-select:focus-visible, .qibi-textarea:focus-visible, .qibi-chip:focus-visible,
.qibi-novel:focus-visible, .qibi-chapter:focus-visible, .qibi-context button:focus-visible,
.qibi-menu button:focus-visible, .qibi-author-btn:focus-visible, .qibi-novel-switcher:focus-visible,
.qibi-volume-toggle:focus-visible, .qibi-ref-tab:focus-visible, .qibi-quickjump-item:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px;
}

/* ---- 菜单 ---- */
.qibi-menu-wrap { position: relative; display: inline-flex; }
.qibi-menu {
  position: absolute; top: calc(100% + 5px); right: 0; z-index: 920; min-width: 164px;
  padding: 5px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-base));
  box-shadow: 0 12px 32px rgba(0, 0, 0, .22);
  animation: qibi-pop .12s ease-out;
}
.qibi-menu button {
  display: flex; align-items: center; gap: 7px; width: 100%; text-align: left; padding: 6px 9px;
  border: 0; border-radius: 6px; background: transparent;
  color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; cursor: pointer;
}
.qibi-menu button:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.qibi-menu button:disabled { opacity: .45; cursor: default; }
.qibi-menu button.danger { color: var(--dsw-alias-state-error-primary); }
.qibi-menu-sep { height: 1px; margin: 4px 0; background: var(--dsw-alias-border-l1); }
.qibi-menu-kbd { margin-left: auto; color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-family: ui-monospace, Menlo, monospace; }

/* ---- 通知浮层 ---- */
.qibi-notice {
  position: absolute; top: 52px; right: 16px; z-index: 1060;
  max-width: min(420px, calc(100% - 32px));
  display: flex; align-items: center; gap: 8px;
  padding: 9px 12px; border-radius: 9px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-base));
  box-shadow: 0 12px 32px rgba(0, 0, 0, .22);
  font-size: 12px;
  animation: qibi-pop .14s ease-out;
}
.qibi-notice.error { border-color: var(--dsw-alias-state-error-primary); }
.qibi-notice > span:first-child { flex: 1 1 auto; line-height: 1.5; }
.qibi-notice .qibi-btn { flex: 0 0 auto; }

/* ---- 写入开关 ---- */
.qibi-chip[aria-pressed] { cursor: pointer; }
.qibi-chip[aria-pressed]:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2); }
.qibi-chip[aria-pressed="false"] { color: var(--dsw-alias-state-warn-primary); border-color: var(--dsw-alias-state-warn-primary); }

/* ---- 本章出场人物与细纲锚点（合并为紧凑可折叠条） ---- */
.qibi-hints-strip {
  display: flex; align-items: center; gap: 6px 10px; flex-wrap: wrap;
  padding: 5px 14px; flex: 0 0 auto;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
}
.qibi-hints-group { display: inline-flex; align-items: center; gap: 5px; flex-wrap: wrap; }
.qibi-hints-strip .qibi-chip { cursor: pointer; height: 22px; font-size: 11px; }
.qibi-hints-strip .qibi-chip:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2); }
.qibi-hints-strip .qibi-chip.done { color: var(--dsw-alias-state-success-primary); }
.qibi-anchor { display: inline-flex; align-items: center; gap: 1px; }
.qibi-anchor-edit {
  height: 22px; padding: 0 4px; border: 0; border-radius: 5px;
  background: transparent; color: var(--dsw-alias-label-secondary);
  font: inherit; font-size: 11px; cursor: pointer; display: inline-flex; align-items: center;
}
.qibi-anchor-edit:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.qibi-anchor-form { display: inline-flex; align-items: center; gap: 4px; }
.qibi-anchor-form .qibi-input { flex: 0 1 140px; height: 22px; }

.qibi-readonly-bar {
  display: flex; align-items: center; gap: 8px;
  padding: 6px 14px; font-size: 12px; color: var(--dsw-alias-label-secondary);
  background: var(--dsw-alias-bg-layer-1);
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}

.qibi-backups { margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--dsw-alias-border-l1); }
.qibi-backups > summary { cursor: pointer; font-size: 13px; padding: 4px 0; width: fit-content; }
.qibi-backups > summary:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; border-radius: 3px; }
.qibi-backups > .qibi-sub { margin: 6px 0; line-height: 1.7; }
.qibi-backups > .qibi-card { margin-top: 8px; }

/* ---- Continuity ---- */
.qibi-continuity-pane { min-width: 0; }
.qibi-continuity-organizer { min-width: 0; margin-bottom: 16px; }
.qibi-continuity-organizer-header { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 16px; }
.qibi-continuity-organizer-header .qibi-continuity-organizer-title { margin: 0; font-size: 16px; }
.qibi-continuity-organizer-chapter { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 8px; min-width: 0; margin: 8px 0; }
.qibi-continuity-organizer-chapter-title { min-width: 0; overflow-wrap: anywhere; font-size: 13px; }
.qibi-continuity-organizer-actions { margin: 12px 0; }
.qibi-continuity-organizer-actions > .qibi-btn { min-height: 34px; height: auto; padding: 7px 12px; white-space: normal; }
.qibi-continuity-organizer-status { flex: 1 1 220px; line-height: 1.7; margin: 0; }
.qibi-continuity-organizer-auto { display: flex; align-items: flex-start; gap: 8px; max-width: 100%; width: fit-content; font-size: 12px; line-height: 1.7; cursor: pointer; }
.qibi-continuity-organizer-auto input { flex: 0 0 auto; margin-top: 4px; accent-color: var(--dsw-alias-brand-primary); }
.qibi-continuity-organizer-auto > span { min-width: 0; overflow-wrap: anywhere; }
.qibi-continuity-organizer-feedback { min-width: 0; margin: 12px 0 0; }
.qibi-continuity-organizer-task { min-width: 0; padding-left: 12px; border-left: 2px solid var(--dsw-alias-border-l2); }
.qibi-continuity-organizer-task[data-phase="error"] { border-color: var(--dsw-alias-state-error-primary); }
.qibi-continuity-organizer-task[data-phase="done"] { border-color: var(--dsw-alias-state-success-primary); }
.qibi-continuity-organizer-task-heading { font-size: 13px; }
.qibi-continuity-organizer-message { overflow-wrap: anywhere; line-height: 1.7; margin: 6px 0; }
.qibi-continuity-organizer-stats { display: flex; flex-wrap: wrap; gap: 6px 18px; padding: 0; margin: 6px 0; list-style: none; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.qibi-continuity-organizer-divider, .qibi-continuity-divider { border: 0; border-top: 1px solid var(--dsw-alias-border-l1); margin: 18px 0; }
.qibi-continuity-organizer-auto:focus-within { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 3px; border-radius: 3px; }
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-continuity-organizer-auto,
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-continuity-organizer-stats { font-size: 13px; }

/* ---- Outline and manuscript settings ---- */
.qibi-outline-workspace { display: flex; flex-direction: column; gap: 16px; min-width: 0; container: qibi-outline / inline-size; }
.qibi-outline-header { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 10px 16px; flex: 0 0 auto; }
.qibi-outline-header > div:first-child { flex: 1 1 240px; min-width: 0; }
.qibi-outline-heading { margin: 0; font-size: 16px; font-weight: 600; }
.qibi-outline-header p { line-height: 1.7; margin: 5px 0 0; }
.qibi-outline-columns { display: flex; flex-direction: column; gap: 16px; min-width: 0; min-height: 0; }
.qibi-outline-editor { box-sizing: border-box; padding: 18px; min-width: 0; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); }
.qibi-outline-editor h3, .qibi-outline-list h3 { font-size: 14px; margin: 0; overflow-wrap: anywhere; }
.qibi-outline-form { margin: 0; gap: 12px; }
.qibi-outline-fields { display: flex; flex-direction: column; gap: 12px; }
.qibi-outline-editor .qibi-input { width: 100%; box-sizing: border-box; }
.qibi-outline-textarea { min-height: 230px; resize: vertical; line-height: 1.8; }
/* 只读细纲阅读态：去除灰色输入框外观，呈现干净的文档纸面。 */
.qibi-outline-reader .qibi-outline-textarea[readonly] {
  border-color: transparent; background: var(--dsw-alias-bg-base);
  border-radius: 8px; padding: 16px 18px; min-height: 280px;
  font-family: var(--qibi-prose-font); font-size: 15px; line-height: 1.9;
  color: var(--dsw-alias-label-primary); resize: none; cursor: text;
  box-shadow: 0 1px 4px rgba(0, 0, 0, .04);
}
.qibi-outline-reader .qibi-outline-textarea[readonly]:disabled { opacity: .65; }
.qibi-outline-form > .qibi-sub { line-height: 1.65; margin: 0; }
.qibi-outline-form-actions { padding-top: 12px; border-top: 1px solid var(--dsw-alias-border-l1); }
.qibi-outline-form-actions .qibi-outline-reload { margin-left: auto; }
.qibi-outline-reader { display: flex; flex-direction: column; gap: 10px; }
.qibi-outline-reader > p { margin: 0; }
.qibi-outline-reader-empty { text-align: left; padding: 22px 0; max-width: none; }
.qibi-outline-reader-empty h3 { font-size: 14px; margin-bottom: 6px; color: var(--dsw-alias-label-primary); }
.qibi-outline-list { min-width: 0; }
.qibi-outline-list-heading { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
.qibi-outline-count { margin-left: auto; }
.qibi-outline-filters { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr) auto; align-items: end; gap: 8px; padding-bottom: 12px; }
.qibi-outline-filters .qibi-input { width: 100%; box-sizing: border-box; }
.qibi-outline-group { margin-top: 14px; }
.qibi-outline-group-heading { color: var(--dsw-alias-label-secondary); font-weight: 500; font-size: 12px; margin: 0 0 8px; overflow-wrap: anywhere; }
.qibi-outline-card { min-width: 0; padding: 12px; }
.qibi-outline-card-selected { border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-bg-base); }
.qibi-outline-card-heading { display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px; }
.qibi-outline-card-heading > h4 { flex: 1 1 120px; min-width: 0; overflow-wrap: anywhere; }
.qibi-outline-card-heading .qibi-tag { max-width: 100%; height: auto; white-space: normal; overflow-wrap: anywhere; }
.qibi-outline-card .qibi-outline-preview { margin: 8px 0 10px; overflow-wrap: anywhere; }
.qibi-outline-delete { margin-left: auto; }
.qibi-outline-conflict, .qibi-outline-error { margin: 10px 0; padding: 10px; border-radius: 6px; font-size: 12px; line-height: 1.7; overflow-wrap: anywhere; }
.qibi-outline-conflict { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-state-warn-primary); }
.qibi-outline-error { color: var(--dsw-alias-state-error-primary); border: 1px solid var(--dsw-alias-state-error-primary); }
@container qibi-outline (min-width: 820px) {
  .qibi-outline-columns { display: grid; grid-template-columns: minmax(250px, .85fr) minmax(0, 1.15fr); flex: 1 1 0; overflow: hidden; }
  .qibi-outline-editor { grid-column: 2; grid-row: 1; min-height: 0; overflow: auto; overscroll-behavior: contain; }
  .qibi-outline-list { grid-column: 1; grid-row: 1; min-height: 0; overflow: auto; overscroll-behavior: contain; padding-right: 4px; }
}
@container qibi-outline (max-width: 480px) {
  .qibi-outline-filters { grid-template-columns: minmax(0, 1fr); }
  .qibi-outline-editor { padding: 12px; }
  .qibi-outline-form-actions .qibi-outline-reload { margin-left: 0; }
}

.qibi-novel-settings-dialog { box-sizing: border-box; width: min(720px, 100%); max-height: 100%; min-height: 0; overflow: hidden; container: qibi-novel-settings / inline-size; }
.qibi-novel-settings-dialog > .qibi-dialog-head, .qibi-novel-settings-dialog > .qibi-dialog-foot { flex: 0 0 auto; }
.qibi-novel-settings-dialog > .qibi-dialog-body { padding: 0 20px; flex: 1 1 auto; min-height: 0; overflow: auto; overscroll-behavior: contain; }
.qibi-novel-settings-dialog > .qibi-dialog-foot { flex-wrap: wrap; gap: 8px; }
.qibi-settings-context { display: flex; align-items: flex-start; gap: 12px; flex-wrap: wrap; padding: 18px 0; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.qibi-settings-context > div { flex: 1 1 220px; min-width: 0; }
.qibi-settings-context strong { display: block; font-size: 15px; overflow-wrap: anywhere; }
.qibi-settings-context p { margin: 5px 0 0; line-height: 1.7; }
.qibi-settings-bookmark { display: flex; flex: 0 0 auto; align-items: center; justify-content: center; width: 38px; height: 44px; color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-bg-layer-1); border-radius: 7px; }
.qibi-settings-form { min-width: 0; margin: 0; }
.qibi-settings-section { display: flex; flex-direction: column; gap: 12px; padding: 18px 0; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.qibi-settings-section-head { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.qibi-settings-section-head > h3 { font-size: 13px; margin: 0; flex: 1 1 auto; }
.qibi-settings-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; align-items: start; }
.qibi-novel-settings .qibi-input { width: 100%; box-sizing: border-box; }
.qibi-setting-hint { font-size: 11px; line-height: 1.6; }
.qibi-novel-intro { min-height: 150px; max-height: 40dvh; }
.qibi-settings-error { padding: 10px 12px; margin: 10px 0; border: 1px solid var(--dsw-alias-state-error-primary); border-radius: 6px; }
.qibi-settings-danger { padding: 14px 0 18px; }
.qibi-settings-danger > summary { width: fit-content; color: var(--dsw-alias-state-error-primary); cursor: pointer; font-size: 12px; padding: 5px 0; }
.qibi-settings-danger > summary:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; border-radius: 3px; }
.qibi-settings-danger > p { margin: 8px 0 12px; line-height: 1.7; }
.qibi-settings-save-state { flex: 1 1 160px; }
@container qibi-novel-settings (max-width: 520px) {
  .qibi-settings-grid { grid-template-columns: minmax(0, 1fr); }
  .qibi-novel-settings-dialog > .qibi-dialog-body { padding: 0 14px; }
}

/* ---- Writer-friendly continuity and author guidance ---- */
.qibi-foreshadow-editor { min-width: 0; }
.qibi-foreshadow-list { display: flex; flex-direction: column; gap: 10px; min-width: 0; border: 0; margin: 0; padding: 0; }
.qibi-foreshadow-entry { min-width: 0; margin: 0; padding: 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); }
.qibi-foreshadow-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 10px; }
.qibi-foreshadow-fields > .qibi-field { min-width: 0; }
.qibi-foreshadow-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 8px; }
.qibi-foreshadow-advanced { margin-top: 12px; }
.qibi-foreshadow-advanced > summary { cursor: pointer; min-height: 28px; line-height: 28px; font-size: 13px; }
.qibi-foreshadow-raw { width: 100%; box-sizing: border-box; }
.qibi-foreshadow-json { width: 100%; box-sizing: border-box; font-family: ui-monospace, Consolas, monospace; }
.qibi-foreshadow-error { color: var(--dsw-alias-state-error-primary); font-size: 12px; }
.qibi-distill-guide { padding: 14px; margin-bottom: 16px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); }
.qibi-distill-guide > .qibi-sub { line-height: 1.65; }
.qibi-distill-steps { display: flex; flex-wrap: wrap; gap: 10px 16px; margin: 12px 0; padding: 0; list-style: none; }
.qibi-distill-steps > li { display: flex; align-items: center; gap: 6px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.qibi-distill-steps > li.current { color: var(--dsw-alias-label-primary); font-weight: 600; }
.qibi-distill-step-number { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; flex: 0 0 auto; border: 1px solid var(--dsw-alias-border-l2); border-radius: 50%; }
.qibi-distill-steps > li.current .qibi-distill-step-number { background: var(--dsw-alias-brand-primary); color: var(--qibi-on-accent, #fff); border-color: transparent; }
.qibi-distill-step-status { color: var(--dsw-alias-state-success-primary); font-size: 11px; }
.qibi-distill-guide-next { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; }
.qibi-distill-guide-next > .qibi-sub { flex: 1 1 220px; line-height: 1.7; }
.qibi-distill-instruction .qibi-textarea { width: 100%; box-sizing: border-box; }

/* ---- Readable density, confined to QiBi ---- */
.qibi-theme-scope[data-qibi-density="comfortable"] { font-size: 14px; }
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-root { font-size: 14px; }
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-btn { min-height: 32px; height: auto; padding: 5px 12px; font-size: 13px; }
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-btn.icon-only { width: 32px; padding: 0; }
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-btn.small { min-height: 28px; padding: 4px 9px; font-size: 12px; }
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-btn.small.icon-only { width: 28px; padding: 0; }
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-sub,
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-label,
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-card p { font-size: 13px; }
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-chip { min-height: 26px; height: auto; font-size: 12px; }
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-novel,
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-chapter { min-height: 34px; padding: 7px 9px; }
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-novel-meta,
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-chapter-words,
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-author-meta { font-size: 12px; }
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-input,
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-select { min-height: 32px; height: auto; font-size: 13.5px; }
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-textarea { font-size: 14px; line-height: 1.7; }
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-tabs { min-height: 40px; }
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-tab { height: 40px; padding: 0 11px; font-size: 13px; }
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-menu button,
.qibi-theme-scope[data-qibi-density="comfortable"] .qibi-context button { min-height: 32px; font-size: 13px; }

/* ---- Local appearance & typography settings ---- */
.qibi-theme-trigger { flex: 0 0 auto; }
.qibi-theme-dialog {
  box-sizing: border-box; width: min(820px, 100%); max-height: min(760px, 100%);
  min-width: 0; min-height: 0; overflow: hidden; container: qibi-appearance / inline-size;
}
.qibi-theme-dialog > .qibi-dialog-head, .qibi-theme-dialog > .qibi-dialog-foot { flex: 0 0 auto; }
.qibi-theme-content { display: grid; grid-template-columns: 184px minmax(0, 1fr); gap: 20px; padding: 16px; min-height: 0; overflow: auto; overscroll-behavior: contain; }
.qibi-theme-options, .qibi-theme-mode-options { min-width: 0; margin: 0; padding: 0; border: 0; }
.qibi-theme-options > legend, .qibi-theme-mode-options > legend { padding: 0; margin-bottom: 8px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.qibi-theme-option {
  display: flex; align-items: center; gap: 8px; box-sizing: border-box;
  min-height: 57px; margin-bottom: 6px; padding: 8px 10px; border-radius: 8px;
  border: 1px solid transparent; cursor: pointer; background: transparent;
  transition: background .12s ease, border-color .12s ease;
}
.qibi-theme-option:hover { background: var(--dsw-alias-bg-layer-1); }
.qibi-theme-option.selected { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2); }
.qibi-theme-option input, .qibi-theme-mode input { accent-color: var(--dsw-alias-brand-primary); flex: 0 0 auto; margin: 0; }
.qibi-theme-option-content { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.qibi-theme-option-name { display: flex; align-items: center; gap: 6px; font-size: 12px; }
.qibi-theme-default { color: var(--dsw-alias-label-secondary); font-size: 11px; }
.qibi-theme-swatches { display: inline-flex; gap: 3px; }
.qibi-theme-swatches > span { width: 12px; height: 12px; border-radius: 50%; box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l1); }
.qibi-theme-host-mark { color: var(--dsw-alias-label-secondary); font-size: 10px; letter-spacing: .08em; }
.qibi-theme-details { min-width: 0; }
.qibi-theme-details > h3 { margin: 0 0 6px; font-size: 16px; }
.qibi-theme-details > p { line-height: 1.7; margin: 0 0 14px; }
.qibi-theme-mode-options { display: flex; flex-wrap: wrap; gap: 6px; margin: 14px 0; }
.qibi-theme-mode { display: inline-flex; align-items: center; gap: 6px; min-height: 30px; box-sizing: border-box; padding: 4px 9px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; cursor: pointer; font-size: 12px; }
.qibi-theme-mode.selected { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2); }
.qibi-theme-mode-options[disabled] { opacity: .55; }
.qibi-theme-mode-options[disabled] .qibi-theme-mode { cursor: default; }
.qibi-theme-specimens { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 14px; }
.qibi-theme-specimen { min-width: 0; overflow: hidden; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-base); }
.qibi-theme-specimen-head { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px; padding: 8px 10px; border-bottom: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-specific-sidebar-fill); font-size: 11px; }
.qibi-theme-specimen-state { color: var(--dsw-alias-label-secondary); }
.qibi-theme-specimen-prose { padding: 14px 12px; line-height: 1.8; }
.qibi-theme-specimen-prose > strong { font-size: 13px; }
.qibi-theme-specimen-prose > p { font-size: 12px; margin: 6px 0 0; }
.qibi-theme-specimen-actions { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px; padding: 0 10px 10px; font-size: 11px; }
.qibi-theme-specimen-tag { padding: 3px 5px; border-radius: 4px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); }
.qibi-theme-specimen-primary { padding: 4px 8px; border-radius: 5px; background: var(--dsw-alias-brand-primary); color: var(--qibi-on-accent); }
.qibi-theme-save-error { color: var(--dsw-alias-state-error-primary); }
.qibi-theme-option:focus-within, .qibi-theme-mode:focus-within { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.qibi-typo-section { margin: 14px 0; padding: 12px 14px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.qibi-typo-section .qibi-theme-mode-options { margin: 8px 0 12px; }
.qibi-typo-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 10px; align-items: end; }
.qibi-typo-grid input[type="range"] { width: 100%; accent-color: var(--dsw-alias-brand-primary); }
.qibi-typo-paper { margin-top: 4px; }
@container qibi-appearance (max-width: 560px) {
  .qibi-theme-content { grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .qibi-theme-options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 6px; }
  .qibi-typo-grid { grid-template-columns: minmax(0, 1fr); }
}
@container qibi-appearance (max-width: 320px) {
  .qibi-theme-content { padding: 12px; }
  .qibi-theme-specimens { grid-template-columns: minmax(0, 1fr); }
  .qibi-theme-options { grid-template-columns: minmax(0, 1fr); }
}

/* ---- 真正沉浸的专注模式（Alt+F） ---- */
.qibi-root.zen .qibi-bar,
.qibi-root.zen .qibi-side,
.qibi-root.zen .qibi-side-resizer,
.qibi-root.zen .qibi-tabs,
.qibi-root.zen .qibi-editor-toolbar,
.qibi-root.zen .qibi-hints-strip,
.qibi-root.zen .qibi-ref-dock { display: none; }
.qibi-root.zen .qibi-editor-wrap { padding: 36px 28px 24px; background: var(--dsw-alias-bg-base); }
.qibi-root.zen .qibi-paper { border-color: transparent; box-shadow: none; background: transparent; }
.qibi-root.zen .qibi-editor { font-size: calc(var(--qibi-prose-size, 16px) + 1.5px); line-height: 2; padding: 24px 20px 80px; }
.qibi-root.zen .qibi-editor-status { border-top-color: transparent; opacity: .55; transition: opacity .2s ease; justify-content: center; }
.qibi-root.zen .qibi-editor-status:hover { opacity: 1; }
.qibi-zen-float {
  position: absolute; top: calc(var(--dsh-frame-top-clearance, 0px) + 12px); right: 16px; z-index: 60;
  display: inline-flex; align-items: center; gap: 6px;
  padding: 5px 8px; border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 88%, transparent);
  backdrop-filter: blur(8px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, .12);
  opacity: .35; transition: opacity .18s ease;
}
.qibi-zen-float:hover, .qibi-zen-float:focus-within { opacity: 1; }

/* ---- 窄屏自适应 ---- */
@container qibi-root (max-width: 760px) {
  .qibi-editor-wrap { padding: 10px 10px 14px; }
  .qibi-editor { padding: 18px 16px 60px; }
  .qibi-ref-dock { position: absolute; top: 0; right: 0; bottom: 0; z-index: 80; box-shadow: -10px 0 28px rgba(0, 0, 0, .2); }
}

@keyframes qibi-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes qibi-pop { from { opacity: 0; transform: translateY(-4px) scale(.985); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes qibi-slide-left { from { opacity: 0; transform: translateX(18px); } to { opacity: 1; transform: translateX(0); } }

/* ---- 专注柔化周边界面 ---- */
.qibi-theme-scope[data-qibi-dim="on"] .qibi-side,
.qibi-theme-scope[data-qibi-dim="on"] .qibi-tabs,
.qibi-theme-scope[data-qibi-dim="on"] .qibi-editor-toolbar,
.qibi-theme-scope[data-qibi-dim="on"] .qibi-editor-status,
.qibi-theme-scope[data-qibi-dim="on"] .qibi-ref-dock { opacity: .45; transition: opacity .22s ease; }
.qibi-theme-scope[data-qibi-dim="on"] .qibi-side:hover,
.qibi-theme-scope[data-qibi-dim="on"] .qibi-tabs:hover,
.qibi-theme-scope[data-qibi-dim="on"] .qibi-editor-toolbar:hover,
.qibi-theme-scope[data-qibi-dim="on"] .qibi-editor-status:hover,
.qibi-theme-scope[data-qibi-dim="on"] .qibi-ref-dock:hover,
.qibi-theme-scope[data-qibi-dim="on"] .qibi-side:focus-within,
.qibi-theme-scope[data-qibi-dim="on"] .qibi-editor-toolbar:focus-within,
.qibi-theme-scope[data-qibi-dim="on"] .qibi-ref-dock:focus-within { opacity: 1; }
.qibi-typo-toggles { display: flex; flex-wrap: wrap; gap: 8px 16px; margin-top: 4px; }

/* ---- AI 局部采纳 / 追问微调 / A/B 对比 ---- */
.qibi-diff-hunk-bar {
  display: flex; align-items: center; padding: 3px 8px;
  background: var(--dsw-alias-bg-layer-1); border-top: 1px solid var(--dsw-alias-border-l1);
}
.qibi-diff-hunk-toggle {
  border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-secondary); border-radius: 999px; font-size: 11px;
  padding: 2px 8px; cursor: pointer;
}
.qibi-diff-hunk-toggle.on { color: var(--dsw-alias-state-success-primary); border-color: var(--dsw-alias-state-success-primary); }
.qibi-diff-line.rejected { opacity: .45; text-decoration: line-through; }
.qibi-diff-hunk-count { margin-left: auto; }
.qibi-ai-refine {
  display: flex; align-items: center; gap: 8px; flex: 0 0 auto;
  padding-top: 8px; border-top: 1px solid var(--dsw-alias-border-l1);
}
.qibi-ai-refine .qibi-input { flex: 1 1 auto; }
.qibi-ab-compare { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.qibi-ab-col { display: flex; flex-direction: column; gap: 6px; min-width: 0; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; padding: 10px; background: var(--dsw-alias-bg-layer-1); }

/* ---- 情绪基调 & 伏笔提醒 & 角色出场 ---- */
.qibi-mood-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.qibi-chip-btn {
  border: 1px solid var(--dsw-alias-border-l2); background: transparent; color: var(--dsw-alias-label-secondary);
  border-radius: 999px; padding: 3px 10px; font: inherit; font-size: 12px; cursor: pointer;
}
.qibi-chip-btn.on { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-bg-layer-1); font-weight: 500; }
.qibi-mood-dot { font-size: 10.5px; opacity: .88; flex: 0 0 auto; padding: 0 4px; border-radius: 4px; border: 1px solid currentColor; line-height: 1.35; }
.qibi-mood-pill { font-style: normal; font-size: 10.5px; margin-left: 6px; padding: 0 5px; border-radius: 999px; border: 1px solid; }
.qibi-card.stale { border-color: var(--dsw-alias-state-warn-primary); }
.qibi-stale-badge { font-size: 11px; color: var(--dsw-alias-state-warn-primary); border: 1px solid var(--dsw-alias-state-warn-primary); border-radius: 999px; padding: 1px 7px; }
.qibi-appearances-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; padding-top: 8px; border-top: 1px dashed var(--dsw-alias-border-l1); }

/* ---- 书房（Studio） ---- */
.qibi-studio { display: flex; flex-direction: column; gap: 14px; padding: 18px 20px 32px; overflow: auto; flex: 1 1 0; min-height: 0; }
.qibi-studio-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px 20px; flex-wrap: wrap; }
.qibi-studio-title { margin: 0 0 4px; font-size: 18px; font-weight: 600; }
.qibi-studio-genre { display: inline-flex; align-items: center; gap: 8px; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.qibi-studio-tabs { display: flex; flex-wrap: wrap; gap: 6px; padding-bottom: 10px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.qibi-studio-tab {
  border: 1px solid transparent; background: transparent; color: var(--dsw-alias-label-secondary);
  padding: 5px 12px; border-radius: 999px; font: inherit; font-size: 12.5px; cursor: pointer;
}
.qibi-studio-tab:hover { background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); }
.qibi-studio-tab.on { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l2); font-weight: 500; }
.qibi-studio-grid { display: grid; grid-template-columns: minmax(280px, 340px) minmax(0, 1fr); gap: 16px; align-items: start; }
.qibi-studio-grid > .qibi-card { display: flex; flex-direction: column; gap: 10px; margin: 0; }
.qibi-studio-grid h3 { margin: 0; font-size: 14px; }
.qibi-studio-list { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.qibi-form-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.qibi-row-end { display: flex; justify-content: flex-end; align-items: center; gap: 8px; }
.qibi-entry-card { border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; padding: 12px 14px; background: var(--dsw-alias-bg-layer-1); }
.qibi-entry-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.qibi-entry-actions { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; }
.qibi-entry-body { margin: 8px 0 0; font-size: 13px; line-height: 1.75; white-space: pre-wrap; color: var(--dsw-alias-label-primary); }
.qibi-empty-card { padding: 24px 18px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 10px; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.7; text-align: center; }
.qibi-link-btn { border: 0; background: transparent; color: var(--dsw-alias-brand-primary); font: inherit; font-size: 12px; cursor: pointer; padding: 0; display: inline-flex; align-items: center; gap: 4px; }
.qibi-link-btn:hover { text-decoration: underline; }
.qibi-icon-btn { border: 0; background: transparent; color: var(--dsw-alias-label-secondary); border-radius: 6px; width: 26px; height: 26px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
.qibi-icon-btn:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.qibi-rel-arrow { color: var(--dsw-alias-brand-primary); font-weight: 600; }
.qibi-rel-calls { display: flex; flex-direction: column; gap: 4px; margin-top: 8px; font-size: 12.5px; color: var(--dsw-alias-label-secondary); }
.qibi-rel-calls b { color: var(--dsw-alias-label-primary); font-weight: 500; }
.qibi-timeline { list-style: none; margin: 0; padding: 0 0 0 18px; border-left: 2px solid var(--dsw-alias-border-l2); display: flex; flex-direction: column; gap: 12px; }
.qibi-timeline-item { position: relative; }
.qibi-timeline-dot { position: absolute; left: -24px; top: 16px; width: 10px; height: 10px; border-radius: 50%; background: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 3px var(--dsw-alias-bg-base); }

/* ---- 写作统计与热力图 ---- */
.qibi-stats-wrap { display: flex; flex-direction: column; gap: 14px; }
.qibi-stats-kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.qibi-kpi { display: flex; flex-direction: column; gap: 6px; margin: 0; padding: 14px; }
.qibi-kpi span { font-size: 12px; color: var(--dsw-alias-label-secondary); }
.qibi-kpi strong { font-size: 22px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.qibi-heatmap { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 5px; margin-top: 10px; max-width: 440px; }
.qibi-heat-cell { aspect-ratio: 1 / 1; border-radius: 4px; background: var(--dsw-alias-bg-layer-2); }
.qibi-heat-cell.l1 { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 26%, var(--dsw-alias-bg-layer-2)); }
.qibi-heat-cell.l2 { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 48%, var(--dsw-alias-bg-layer-2)); }
.qibi-heat-cell.l3 { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 72%, var(--dsw-alias-bg-layer-2)); }
.qibi-heat-cell.l4 { background: var(--dsw-alias-brand-primary); }
.qibi-chapter-bars { display: flex; flex-direction: column; gap: 7px; margin-top: 10px; }
.qibi-bar-row { display: grid; grid-template-columns: minmax(120px, 220px) minmax(0, 1fr) 74px; align-items: center; gap: 10px; border: 0; background: transparent; color: inherit; font: inherit; font-size: 12px; padding: 4px 6px; border-radius: 6px; cursor: pointer; text-align: left; }
.qibi-bar-row:hover { background: var(--dsw-alias-bg-layer-1); }
.qibi-bar-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.qibi-bar-track { height: 8px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); overflow: hidden; }
.qibi-bar-fill { display: block; height: 100%; border-radius: 999px; background: var(--dsw-alias-brand-primary); }
.qibi-bar-num { text-align: right; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }

/* ---- 右栏批注 & 文本健康体检 ---- */
.qibi-health-panel, .qibi-notes-panel { display: flex; flex-direction: column; gap: 12px; }
.qibi-health-hero { display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.qibi-health-score { width: 56px; height: 56px; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 2px solid var(--dsw-alias-state-success-primary); flex: 0 0 auto; }
.qibi-health-score.mid { border-color: var(--dsw-alias-state-warn-primary); }
.qibi-health-score.warn { border-color: var(--dsw-alias-state-error-primary); }
.qibi-health-score strong { font-size: 18px; line-height: 1.1; }
.qibi-health-score span { font-size: 10px; color: var(--dsw-alias-label-secondary); }
.qibi-health-kpis { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 10px; flex: 1 1 auto; font-size: 11.5px; }
.qibi-health-kpis > div { display: flex; justify-content: space-between; gap: 6px; color: var(--dsw-alias-label-secondary); }
.qibi-health-kpis b { color: var(--dsw-alias-label-primary); font-weight: 500; }
.qibi-health-block { display: flex; flex-direction: column; gap: 6px; }
.qibi-health-title { font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.qibi-health-pills, .qibi-health-tags { display: flex; flex-wrap: wrap; gap: 5px; }
.qibi-health-tag { border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); border-radius: 999px; font-size: 11.5px; padding: 2px 8px; cursor: pointer; }
.qibi-health-tag em { font-style: normal; color: var(--dsw-alias-state-warn-primary); margin-left: 3px; font-weight: 600; }
.qibi-health-list { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 5px; font-size: 12px; }
.qibi-health-list li { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.qibi-health-fix { width: 100%; justify-content: center; }
.qibi-notes-compose { display: flex; flex-direction: column; gap: 6px; }
.qibi-notes-compose .qibi-btn { align-self: flex-end; }
.qibi-notes-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 7px; }
.qibi-note-item { display: flex; align-items: flex-start; gap: 7px; padding: 8px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.qibi-note-item.done .qibi-note-text { opacity: .55; text-decoration: line-through; }
.qibi-note-check { width: 18px; height: 18px; flex: 0 0 auto; border-radius: 50%; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-base); display: inline-flex; align-items: center; justify-content: center; cursor: pointer; margin-top: 2px; color: var(--qibi-on-accent, #fff); }
.qibi-note-check.on { background: var(--dsw-alias-state-success-primary); border-color: transparent; }
.qibi-note-text { flex: 1 1 auto; font-size: 12.5px; line-height: 1.6; white-space: pre-wrap; overflow-wrap: anywhere; }

/* ---- 金句卡片弹窗 & 导出增强 ---- */
.qibi-modal-backdrop { position: fixed; inset: 0; z-index: 1100; background: rgba(0, 0, 0, .42); display: flex; align-items: center; justify-content: center; padding: 20px; }
.qibi-modal { width: min(520px, 100%); max-height: 90dvh; overflow: auto; border-radius: 14px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); box-shadow: 0 18px 48px rgba(0, 0, 0, .28); padding: 18px; display: flex; flex-direction: column; gap: 14px; }
.qibi-modal-head { display: flex; align-items: center; justify-content: space-between; }
.qibi-modal-head h3 { margin: 0; font-size: 15px; }
.qibi-modal-foot { display: flex; justify-content: flex-end; gap: 8px; }
.qibi-share-tones { display: flex; flex-wrap: wrap; gap: 8px; }
.qibi-share-preview { display: flex; justify-content: center; }
.qibi-share-card { width: 100%; border: 1.5px solid; border-radius: 14px; padding: 22px 24px 18px; font-family: "LXGW WenKai", "Noto Serif SC", "STSong", serif; }
.qibi-share-mark { font-size: 38px; line-height: .8; opacity: .55; margin-bottom: 6px; }
.qibi-share-body { font-size: 16px; line-height: 1.9; min-height: 60px; }
.qibi-share-foot { margin-top: 18px; padding-top: 10px; border-top: 1px solid; display: flex; justify-content: space-between; font-size: 12px; }
.qibi-export-bar { flex-wrap: wrap; gap: 8px 12px; }
.qibi-export-binary { padding: 20px; text-align: center; }

@container qibi-root (max-width: 820px) {
  .qibi-studio-grid { grid-template-columns: minmax(0, 1fr); }
  .qibi-stats-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .qibi-ab-compare { grid-template-columns: minmax(0, 1fr); }
}

/* ---- 自由原创模式（创作公约 / 风格观察 / 白名单 / 支线年表） ---- */
.qibi-genre-suggest {
  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
  padding: 9px 12px; border-radius: 9px; font-size: 12.5px; line-height: 1.6;
  border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
}
.qibi-ai-freeform-badge {
  font-size: 11.5px; padding: 5px 10px; border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
}
.qibi-rule-starters { display: flex; flex-wrap: wrap; gap: 6px; }
.qibi-custom-labels > summary { cursor: pointer; font-size: 13px; font-weight: 600; }
.qibi-labels-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 10px; margin-top: 10px; }
.qibi-mood-custom-row { display: flex; gap: 8px; margin-top: 8px; align-items: center; }
.qibi-mood-custom-row .qibi-input { flex: 1 1 auto; }
.qibi-health-score.neutral { border-color: var(--dsw-alias-border-l2); color: var(--dsw-alias-label-secondary); }
.qibi-health-score.neutral strong { font-size: 13px; color: var(--dsw-alias-label-primary); }
.qibi-health-disclaimer { line-height: 1.55; }
.qibi-health-tag-wrap { display: inline-flex; align-items: center; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-base); overflow: hidden; }
.qibi-health-tag-wrap .qibi-health-tag { border: 0; border-radius: 0; background: transparent; padding-right: 4px; }
.qibi-health-tag-wrap.muted { background: var(--dsw-alias-bg-layer-1); opacity: .9; }
.qibi-health-ignore { border: 0; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 12px; padding: 1px 6px 1px 2px; line-height: 1.2; }
.qibi-health-ignore:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
.qibi-chip.strand { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }
.qibi-chip.major { border-color: var(--dsw-alias-state-warn-primary); color: var(--dsw-alias-state-warn-primary); font-weight: 600; }
.qibi-entry-card.major { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 55%, var(--dsw-alias-border-l1)); }
.qibi-timeline-dot.major { background: var(--dsw-alias-state-warn-primary); transform: scale(1.2); }
.qibi-map-board { display: flex; flex-direction: column; gap: 14px; }
.qibi-map-region { display: flex; flex-direction: column; gap: 8px; padding: 12px; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); }
.qibi-map-region-title { margin: 0; font-size: 13px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.qibi-map-nodes { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 10px; }
.qibi-map-node { margin: 0; display: flex; flex-direction: column; gap: 6px; }
.qibi-scope-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding-top: 4px; border-top: 1px dashed var(--dsw-alias-border-l1); font-size: 12px; }
.qibi-scope-from { display: inline-flex; align-items: center; gap: 6px; color: var(--dsw-alias-label-secondary); }
.qibi-scope-from .qibi-input { width: 72px; height: 26px; padding: 2px 6px; }
.qibi-chip.secret { border-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-state-error-primary); }
.qibi-chip.unlock { border-color: var(--dsw-alias-border-l2); color: var(--dsw-alias-label-secondary); }
.qibi-entry-card.secret { border-style: dashed; opacity: .88; }
`
