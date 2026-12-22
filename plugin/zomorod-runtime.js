(() => {
  'use strict';

  const PREFIX = 'x-zomorod-';
  const SUPPORT_ID = 'zomorod-support-link';
  const THEME_STYLE_ID = 'zomorod-theme-style';
  const LAYOUT_STYLE_ID = 'zomorod-layout-style';
  const THEME_LAYOUTS = ['original', 'neon', 'atlas', 'glass'];
  const normalizeLayout = value => THEME_LAYOUTS.includes(value) ? value : 'original';
  // Layout styles deliberately never write color tokens. The existing scoped
  // palette engine below remains the single source of all brand colors.
  const LAYOUT_CSS = `
/* ── Shared RTL / typography & readable-chrome safeguards for scoped layouts ── */
html[data-zomorod-layout][dir="rtl"] .pro-shell :is(h1,h2,h3,.pro-eyebrow,.pro-edition,.pro-card-label,.pro-status,.pro-balance>strong,.pro-stat strong,.treasury-subscription-copy>span),
html[data-zomorod-layout][lang^="fa"] .pro-shell :is(h1,h2,h3,.pro-eyebrow,.pro-edition,.pro-card-label,.pro-status,.pro-balance>strong,.pro-stat strong,.treasury-subscription-copy>span),
html[data-zomorod-layout][lang^="ar"] .pro-shell :is(h1,h2,h3,.pro-eyebrow,.pro-edition,.pro-card-label,.pro-status,.pro-balance>strong,.pro-stat strong,.treasury-subscription-copy>span){
  letter-spacing:0;
}
html[data-zomorod-layout] .pro-shell :is(.pro-balance>strong,.pro-stat strong,.pro-orbit strong,.treasury-chart-total span,.pro-usage-metric>strong){
  font-variant-numeric:tabular-nums;
}
/* Keep both labels centered within the circular or square usage gauge. */
html[data-zomorod-layout] .pro-shell .pro-orbit .treasury-orbit-center{
  justify-content:center;
  text-align:center;
}
html[data-zomorod-layout] .pro-shell .pro-devices-icon{
  background:var(--muted);
  color:var(--foreground);
}
html[data-zomorod-layout] .pro-shell .treasury-subscription-card::after,
html[data-zomorod-layout] .pro-shell .treasury-config-rail{display:none}
html[data-zomorod-layout] .pro-shell .treasury-subscription-copy>span{font-size:.6875rem;line-height:1.4;letter-spacing:.04em}
html[data-zomorod-layout] .pro-shell .treasury-subscription-copy small{font-size:.75rem;line-height:1.55}
html[data-zomorod-layout] .pro-shell .pro-connect-button{
  border:1px solid color-mix(in srgb,var(--foreground) 14%,transparent);
  box-shadow:none;
}
html[data-zomorod-layout] .pro-shell .treasury-copy-all{
  background:var(--muted);
  color:var(--foreground);
  border:1px solid var(--border);
  box-shadow:none;
  font-size:.75rem;
  font-weight:600;
}
html[data-zomorod-layout] .pro-shell .treasury-copy-all.is-success{
  background:var(--success);
  color:#fff;
  border-color:var(--success);
}
html[data-zomorod-layout] .pro-shell .treasury-link-action{
  border-color:var(--border);
  background:var(--background);
  color:var(--foreground);
  box-shadow:none;
}
html[data-zomorod-layout] .pro-shell .treasury-link-action.is-selected{
  background:var(--success);
  border-color:var(--success);
  color:#fff;
}
@media (hover:hover){
  html[data-zomorod-layout] .pro-shell .treasury-link-action:hover{
    background:var(--muted);
    color:var(--foreground);
    border-color:color-mix(in srgb,var(--foreground) 24%,var(--border));
    box-shadow:none;
    transform:none;
  }
  html[data-zomorod-layout] .pro-shell .treasury-config-card:hover{
    transform:none;
    box-shadow:none;
    border-color:color-mix(in srgb,var(--foreground) 24%,var(--border));
  }
}

/* ── NEON: Precision telemetry console (Hero + 2x2 KPIs, wide chart, 2-col configs) ── */
html[data-zomorod-layout="neon"] .pro-shell{
  background-color:var(--background);
  background-image:
    linear-gradient(to right,color-mix(in srgb,var(--foreground) 4.5%,transparent) 1px,transparent 1px),
    linear-gradient(to bottom,color-mix(in srgb,var(--foreground) 4.5%,transparent) 1px,transparent 1px);
  background-size:24px 24px;
  background-position:top center;
}
html[data-zomorod-layout="neon"] .pro-shell .ios-container{max-width:1320px}
html[data-zomorod-layout="neon"] .pro-shell .pro-navigation{
  background:var(--card-solid);
  backdrop-filter:none;
  -webkit-backdrop-filter:none;
  border-bottom:1px solid var(--border);
  box-shadow:none;
}
html[data-zomorod-layout="neon"] .pro-shell .pro-edition{
  border-radius:4px;
  border:1px solid var(--border);
  background:var(--muted);
  color:var(--foreground);
}
html[data-zomorod-layout="neon"] .pro-shell :is(.pro-refresh,.pro-stat-icon,.pro-devices-icon,.treasury-link-action,.pro-config-search,.treasury-server-icon,.pro-connect-button,.pro-protocol-filters button,.treasury-copy-all,.pro-guide-title>span,.treasury-links-heading>span,.treasury-section-title>div>span,.pro-range-control,.pro-range-control .ios-segmented-item,.pro-usage-metric,.pro-breakdown-tabs,.pro-breakdown-tabs button,.pro-devices-activity,.pro-devices-unavailable,.pro-device-row,.pro-devices-badge){
  border-radius:4px;
}
html[data-zomorod-layout="neon"] .pro-shell :is(.pro-stat,.treasury-traffic-card,.treasury-links-section,.pro-connect-guide,.pro-detail-card,.pro-devices-card,.treasury-config-card,.treasury-subscription-card,.pro-notice){
  border-radius:4px;
  border:1px solid var(--border);
  background:var(--card-solid);
  box-shadow:none;
}
html[data-zomorod-layout="neon"] .pro-shell .pro-hero{
  border-radius:4px;
  background:var(--card-solid);
  color:var(--foreground);
  border:1px solid var(--border);
  border-inline-start:3px solid var(--primary);
  box-shadow:none;
  min-height:224px;
}
html[data-zomorod-layout="neon"] .pro-shell .pro-hero::before,
html[data-zomorod-layout="neon"] .pro-shell .pro-hero::after{display:none}
html[data-zomorod-layout="neon"] .pro-shell .pro-hero-meter{background:var(--muted);border-radius:2px;height:4px}
html[data-zomorod-layout="neon"] .pro-shell .pro-card-label,
html[data-zomorod-layout="neon"] .pro-shell .pro-balance>span,
html[data-zomorod-layout="neon"] .pro-shell .pro-balance p,
html[data-zomorod-layout="neon"] .pro-shell .pro-hero-bottom{color:var(--muted-foreground)}
html[data-zomorod-layout="neon"] .pro-shell .pro-hero-bottom{border-top-color:var(--border)}
html[data-zomorod-layout="neon"] .pro-shell .pro-status{
  border-radius:4px;
  border-color:var(--border);
  background:var(--muted);
  color:var(--foreground);
  font-size:.75rem;
  font-weight:600;
}
html[data-zomorod-layout="neon"] .pro-shell .pro-status-success{color:var(--success)}
html[data-zomorod-layout="neon"] .pro-shell .pro-status-warning{color:var(--warning)}
html[data-zomorod-layout="neon"] .pro-shell .pro-status-info{color:var(--info)}
html[data-zomorod-layout="neon"] .pro-shell .pro-status i{background:currentColor}
html[data-zomorod-layout="neon"] .pro-shell .pro-balance>strong{color:var(--foreground)}
html[data-zomorod-layout="neon"] .pro-shell .pro-orbit{
  background:conic-gradient(var(--primary) var(--progress),color-mix(in srgb,var(--foreground) 10%,transparent) 0deg);
  padding:4px;
  box-shadow:none;
}
html[data-zomorod-layout="neon"] .pro-shell .pro-orbit .treasury-orbit-center{
  background:var(--card-solid);
  color:var(--foreground);
  border:1px solid var(--border);
}
html[data-zomorod-layout="neon"] .pro-shell .pro-orbit strong{color:var(--foreground)}
html[data-zomorod-layout="neon"] .pro-shell .pro-orbit strong small,
html[data-zomorod-layout="neon"] .pro-shell .pro-orbit span{color:var(--muted-foreground)}
html[data-zomorod-layout="neon"] .pro-shell .pro-stat-grid{gap:12px}
html[data-zomorod-layout="neon"] .pro-shell .pro-stat{
  border-top:2px solid var(--primary);
  padding:16px;
  gap:8px;
}
html[data-zomorod-layout="neon"] .pro-shell .pro-stat-icon{
  background:var(--muted);
  color:var(--foreground);
}
html[data-zomorod-layout="neon"] .pro-shell .treasury-subscription-card{
  color:var(--foreground);
  border-inline-start:3px solid var(--primary);
  padding:16px;
}
html[data-zomorod-layout="neon"] .pro-shell .treasury-subscription-copy>span,
html[data-zomorod-layout="neon"] .pro-shell .treasury-subscription-copy small{color:var(--muted-foreground)}
html[data-zomorod-layout="neon"] .pro-shell .treasury-subscription-copy strong{color:var(--foreground)}
html[data-zomorod-layout="neon"] .pro-shell .treasury-subscription-orb{
  border-radius:4px;
  border-color:var(--border);
  background:var(--muted);
  color:var(--foreground);
  box-shadow:none;
}
html[data-zomorod-layout="neon"] .pro-shell .treasury-subscription-card .treasury-link-action{
  border-color:var(--border);
  background:var(--background);
  color:var(--foreground);
  backdrop-filter:none;
  -webkit-backdrop-filter:none;
  box-shadow:none;
}
html[data-zomorod-layout="neon"] .pro-shell .treasury-subscription-card .treasury-link-action.is-selected{
  background:var(--success);
  border-color:var(--success);
  color:#fff;
}
html[data-zomorod-layout="neon"] .pro-shell .treasury-config-card{
  border-inline-start:2px solid var(--primary);
  padding:12px;
}
html[data-zomorod-layout="neon"] .pro-shell .treasury-config-grid{gap:8px}
html[data-zomorod-layout="neon"] .pro-shell .pro-protocol-filters button[aria-pressed=true]{
  background:var(--primary-soft);
  color:var(--foreground);
  border-color:var(--primary);
}
html[data-zomorod-layout="neon"] .pro-shell .pro-connect-steps b{
  border-radius:4px;
  background:var(--muted);
  color:var(--foreground);
  border:1px solid var(--border);
}
html[data-zomorod-layout="neon"] .pro-shell .pro-range-control .ios-segmented-item.is-selected{
  background:var(--primary);
  color:var(--primary-foreground);
  box-shadow:none;
}
@media (min-width:851px){
  html[data-zomorod-layout="neon"] .pro-shell .pro-dashboard-grid{
    grid-template-columns:minmax(0,0.96fr) minmax(0,1.24fr);
    grid-template-rows:auto auto auto auto minmax(0,1fr);
    gap:16px;
    align-items:start;
  }
  html[data-zomorod-layout="neon"] .pro-shell :is(.pro-overview,.pro-connections){display:contents}
  html[data-zomorod-layout="neon"] .pro-shell .pro-overview>.pro-hero{grid-column:1;grid-row:1;padding:24px}
  html[data-zomorod-layout="neon"] .pro-shell .pro-overview>.pro-stat-grid{grid-column:2;grid-row:1;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  html[data-zomorod-layout="neon"] .pro-shell .pro-overview>.pro-devices-card{grid-column:1;grid-row:2}
  html[data-zomorod-layout="neon"] .pro-shell .pro-overview>.pro-detail-card{grid-column:2;grid-row:2}
  html[data-zomorod-layout="neon"] .pro-shell .pro-overview>.pro-notice{grid-column:1 / -1;grid-row:3}
  html[data-zomorod-layout="neon"] .pro-shell .pro-connect-guide{grid-column:1;grid-row:4}
  html[data-zomorod-layout="neon"] .pro-shell .pro-overview>.treasury-traffic-card{grid-column:1;grid-row:5;align-self:start}
  html[data-zomorod-layout="neon"] .pro-shell #connection-links{grid-column:2;grid-row:4 / 6;align-self:start;min-width:0}
  html[data-zomorod-layout="neon"] .pro-shell .treasury-config-grid{grid-template-columns:minmax(0,1fr);gap:10px}
  html[data-zomorod-layout="neon"] .pro-shell .treasury-server-icon{display:none}
}

/* ── ATLAS: Editorial Swiss dossier (4-col KPI ribbon, 360px sidebar + 1fr ledger) ── */
html[data-zomorod-layout="atlas"] .pro-shell{
  background:var(--background);
}
html[data-zomorod-layout="atlas"] .pro-shell .ios-container{max-width:1140px}
html[data-zomorod-layout="atlas"] .pro-shell .pro-navigation{
  background:var(--card-solid);
  backdrop-filter:none;
  -webkit-backdrop-filter:none;
  box-shadow:none;
  border-bottom:1px solid var(--border);
}
html[data-zomorod-layout="atlas"] .pro-shell .pro-page-heading{
  padding-bottom:16px;
  border-bottom:1px solid var(--border);
  margin-bottom:12px;
}
html[data-zomorod-layout="atlas"] .pro-shell .pro-page-heading h1{font-weight:700}
html[data-zomorod-layout="atlas"] .pro-shell .pro-sync{margin-bottom:16px}
html[data-zomorod-layout="atlas"] .pro-shell .pro-hero{
  border-radius:10px;
  background:var(--card-solid);
  color:var(--foreground);
  box-shadow:none;
  border:1px solid var(--border);
  border-top:3px solid var(--secondary);
  min-height:192px;
}
html[data-zomorod-layout="atlas"] .pro-shell .pro-hero::before,
html[data-zomorod-layout="atlas"] .pro-shell .pro-hero::after{display:none}
html[data-zomorod-layout="atlas"] .pro-shell .pro-hero-meter{background:var(--muted);border-radius:4px;height:5px}
html[data-zomorod-layout="atlas"] .pro-shell .pro-card-label,
html[data-zomorod-layout="atlas"] .pro-shell .pro-balance>span,
html[data-zomorod-layout="atlas"] .pro-shell .pro-balance p,
html[data-zomorod-layout="atlas"] .pro-shell .pro-hero-bottom{color:var(--muted-foreground)}
html[data-zomorod-layout="atlas"] .pro-shell .pro-hero-bottom{border-top-color:var(--border)}
html[data-zomorod-layout="atlas"] .pro-shell .pro-status{
  border-radius:6px;
  border-color:var(--border);
  background:var(--muted);
  color:var(--foreground);
  font-size:.75rem;
  font-weight:600;
}
html[data-zomorod-layout="atlas"] .pro-shell .pro-status-success{color:var(--success)}
html[data-zomorod-layout="atlas"] .pro-shell .pro-status-warning{color:var(--warning)}
html[data-zomorod-layout="atlas"] .pro-shell .pro-status-info{color:var(--info)}
html[data-zomorod-layout="atlas"] .pro-shell .pro-status i{background:currentColor}
html[data-zomorod-layout="atlas"] .pro-shell .pro-balance>strong{color:var(--foreground)}
html[data-zomorod-layout="atlas"] .pro-shell .pro-orbit{
  border-radius:10px;
  padding:4px;
  background:conic-gradient(var(--primary) var(--progress),var(--muted) 0deg);
  box-shadow:none;
}
html[data-zomorod-layout="atlas"] .pro-shell .pro-orbit .treasury-orbit-center{
  border-radius:6px;
  background:var(--card-solid);
  color:var(--foreground);
  border:1px solid var(--border);
}
html[data-zomorod-layout="atlas"] .pro-shell .pro-orbit strong{color:var(--foreground)}
html[data-zomorod-layout="atlas"] .pro-shell .pro-orbit strong small,
html[data-zomorod-layout="atlas"] .pro-shell .pro-orbit span{color:var(--muted-foreground)}
html[data-zomorod-layout="atlas"] .pro-shell :is(.treasury-traffic-card,.treasury-links-section,.pro-connect-guide,.pro-detail-card,.pro-devices-card,.treasury-subscription-card,.pro-notice,.pro-refresh,.pro-config-search){
  border-radius:8px;
  box-shadow:none;
  background:var(--card-solid);
  border:1px solid var(--border);
}
html[data-zomorod-layout="atlas"] .pro-shell .pro-stat-grid{
  gap:0;
  border:1px solid var(--border);
  border-radius:8px;
  overflow:hidden;
  background:var(--card-solid);
}
html[data-zomorod-layout="atlas"] .pro-shell .pro-stat{
  border:0;
  border-radius:0;
  box-shadow:none;
  background:transparent;
  border-inline-end:1px solid var(--border);
  border-bottom:1px solid var(--border);
  padding:16px;
  gap:6px;
}
html[data-zomorod-layout="atlas"] .pro-shell .pro-stat:nth-child(2n){border-inline-end:0}
html[data-zomorod-layout="atlas"] .pro-shell .pro-stat:nth-last-child(-n+2){border-bottom:0}
html[data-zomorod-layout="atlas"] .pro-shell .pro-stat-icon{
  border-radius:6px;
  background:var(--muted);
  color:var(--foreground);
}
html[data-zomorod-layout="atlas"] .pro-shell .pro-usage-summary{
  gap:0;
  border:1px solid var(--border);
  border-radius:8px;
  padding-top:0;
  overflow:hidden;
}
html[data-zomorod-layout="atlas"] .pro-shell .pro-usage-metric{
  border:0;
  border-radius:0;
  border-inline-end:1px solid var(--border);
  border-bottom:1px solid var(--border);
  background:var(--card-solid);
}
html[data-zomorod-layout="atlas"] .pro-shell .pro-connect-guide{
  border-top:2px solid var(--secondary);
  padding:20px;
}
html[data-zomorod-layout="atlas"] .pro-shell .pro-connect-button{border-radius:6px}
html[data-zomorod-layout="atlas"] .pro-shell .treasury-subscription-card{
  color:var(--foreground);
  padding:16px;
}
html[data-zomorod-layout="atlas"] .pro-shell .treasury-subscription-copy>span,
html[data-zomorod-layout="atlas"] .pro-shell .treasury-subscription-copy small{color:var(--muted-foreground)}
html[data-zomorod-layout="atlas"] .pro-shell .treasury-subscription-copy strong{color:var(--foreground)}
html[data-zomorod-layout="atlas"] .pro-shell .treasury-subscription-orb{
  border-radius:8px;
  border-color:var(--border);
  background:var(--muted);
  color:var(--foreground);
  box-shadow:none;
}
html[data-zomorod-layout="atlas"] .pro-shell .treasury-subscription-card .treasury-link-action{
  border-color:var(--border);
  background:var(--background);
  color:var(--foreground);
  backdrop-filter:none;
  -webkit-backdrop-filter:none;
  box-shadow:none;
}
html[data-zomorod-layout="atlas"] .pro-shell .treasury-subscription-card .treasury-link-action.is-selected{
  background:var(--success);
  border-color:var(--success);
  color:#fff;
}
html[data-zomorod-layout="atlas"] .pro-shell .treasury-config-grid{
  gap:0;
  border-top:1px solid var(--border);
  border-bottom:1px solid var(--border);
}
html[data-zomorod-layout="atlas"] .pro-shell .treasury-config-card{
  border:0;
  border-bottom:1px solid var(--border);
  border-radius:0;
  box-shadow:none;
  background:transparent;
  padding:12px 4px;
  min-height:68px;
}
html[data-zomorod-layout="atlas"] .pro-shell .treasury-config-card:last-child{border-bottom:0}
html[data-zomorod-layout="atlas"] .pro-shell :is(.treasury-server-icon,.treasury-link-action,.pro-protocol-filters button,.treasury-copy-all,.pro-range-control,.pro-range-control .ios-segmented-item,.pro-breakdown-tabs,.pro-breakdown-tabs button){
  border-radius:6px;
  box-shadow:none;
}
html[data-zomorod-layout="atlas"] .pro-shell .pro-range-control .ios-segmented-item.is-selected{
  background:var(--foreground);
  color:var(--background);
  box-shadow:none;
}
html[data-zomorod-layout="atlas"] .pro-shell .pro-protocol-filters button[aria-pressed=true]{
  background:var(--muted);
  color:var(--foreground);
  border-color:var(--foreground);
}
html[data-zomorod-layout="atlas"] .pro-shell .pro-apps-section{border-top-width:1px}
@media (min-width:640px){
  html[data-zomorod-layout="atlas"] .pro-shell .pro-usage-metric{border-bottom:0}
  html[data-zomorod-layout="atlas"] .pro-shell .pro-usage-metric:last-child{border-inline-end:0}
}
@media (min-width:851px){
  html[data-zomorod-layout="atlas"] .pro-shell .pro-dashboard-grid{
    grid-template-columns:minmax(0,360px) minmax(0,1fr);
    grid-template-rows:auto auto auto auto minmax(0,1fr);
    gap:16px 20px;
    align-items:start;
  }
  html[data-zomorod-layout="atlas"] .pro-shell :is(.pro-overview,.pro-connections){display:contents}
  html[data-zomorod-layout="atlas"] .pro-shell .pro-overview>.pro-stat-grid{grid-column:1 / -1;grid-row:1;grid-template-columns:repeat(4,minmax(0,1fr))}
  html[data-zomorod-layout="atlas"] .pro-shell .pro-stat{border-bottom:0;border-inline-end:1px solid var(--border)}
  html[data-zomorod-layout="atlas"] .pro-shell .pro-stat:nth-child(2n){border-inline-end:1px solid var(--border)}
  html[data-zomorod-layout="atlas"] .pro-shell .pro-stat:last-child{border-inline-end:0}
  html[data-zomorod-layout="atlas"] .pro-shell .pro-overview>.pro-hero{grid-column:1;grid-row:2;padding:20px}
  html[data-zomorod-layout="atlas"] .pro-shell .pro-hero-body{padding-block:16px}
  html[data-zomorod-layout="atlas"] .pro-shell .pro-orbit{width:88px;height:88px;flex-basis:88px}
  html[data-zomorod-layout="atlas"] .pro-shell .pro-balance>strong{font-size:28px}
  html[data-zomorod-layout="atlas"] .pro-shell .pro-overview>.pro-devices-card{grid-column:2;grid-row:2}
  html[data-zomorod-layout="atlas"] .pro-shell .pro-overview>.pro-detail-card{grid-column:2;grid-row:3}
  html[data-zomorod-layout="atlas"] .pro-shell .pro-overview>.pro-notice{grid-column:1;grid-row:3}
  html[data-zomorod-layout="atlas"] .pro-shell .pro-connect-guide{grid-column:1;grid-row:4}
  html[data-zomorod-layout="atlas"] .pro-shell .pro-overview>.treasury-traffic-card{grid-column:1;grid-row:5;align-self:start;min-width:0}
  html[data-zomorod-layout="atlas"] .pro-shell #connection-links{grid-column:2;grid-row:4 / 6;align-self:start;min-width:0}
}

/* ── GLASS: Calm readable layered frosted material (Hero+Stats | Chart above fold) ── */
html[data-zomorod-layout="glass"] .pro-shell{
  background:
    linear-gradient(145deg,color-mix(in srgb,var(--secondary) 14%,var(--background)),color-mix(in srgb,var(--background) 92%,var(--primary) 8%) 46%,color-mix(in srgb,var(--primary) 12%,var(--background)));
}
html.dark[data-zomorod-layout="glass"] .pro-shell{
  background:
    linear-gradient(145deg,color-mix(in srgb,var(--secondary) 22%,var(--background)),var(--background) 52%,color-mix(in srgb,var(--primary) 12%,var(--background)));
}
html[data-zomorod-layout="glass"] .pro-shell .ios-container{max-width:1220px}
html[data-zomorod-layout="glass"] .pro-shell .pro-navigation{
  background:var(--card-solid);
  border-bottom:1px solid color-mix(in srgb,var(--foreground) 10%,var(--border));
  box-shadow:var(--shadow);
}
html[data-zomorod-layout="glass"] .pro-shell :is(.pro-stat,.treasury-traffic-card,.treasury-links-section,.pro-connect-guide,.pro-detail-card,.pro-devices-card,.pro-notice){
  background:var(--card-solid);
  border:1px solid color-mix(in srgb,var(--foreground) 10%,var(--border));
  border-radius:20px;
  box-shadow:var(--shadow),inset 0 1px 0 rgba(255,255,255,.45);
}
html.dark[data-zomorod-layout="glass"] .pro-shell :is(.pro-stat,.treasury-traffic-card,.treasury-links-section,.pro-connect-guide,.pro-detail-card,.pro-devices-card,.pro-notice){
  box-shadow:var(--shadow),inset 0 1px 0 rgba(255,255,255,.10);
}
html[data-zomorod-layout="glass"] .pro-shell .pro-hero{
  border-radius:28px;
  background:linear-gradient(135deg,color-mix(in srgb,var(--secondary) 28%,#0c1215),color-mix(in srgb,var(--secondary) 16%,#0b1013));
  color:#fff;
  border:1px solid rgba(255,255,255,.16);
  box-shadow:var(--shadow-raised),inset 0 1px 0 rgba(255,255,255,.22);
}
html[data-zomorod-layout="glass"] .pro-shell .pro-hero::before,
html[data-zomorod-layout="glass"] .pro-shell .pro-hero::after{display:none}
html[data-zomorod-layout="glass"] .pro-shell .pro-orbit{
  padding:5px;
  background:conic-gradient(var(--primary) var(--progress),rgba(255,255,255,.18) 0deg);
  box-shadow:none;
}
html[data-zomorod-layout="glass"] .pro-shell .pro-orbit .treasury-orbit-center{
  background:color-mix(in srgb,var(--secondary) 24%,#0c1215);
  border:1px solid rgba(255,255,255,.14);
}
html[data-zomorod-layout="glass"] .pro-shell .pro-stat-grid{gap:12px}
html[data-zomorod-layout="glass"] .pro-shell .pro-stat{padding:16px}
html[data-zomorod-layout="glass"] .pro-shell .pro-stat-icon{
  border-radius:10px;
  background:var(--primary-soft);
  color:var(--foreground);
}
html[data-zomorod-layout="glass"] .pro-shell .treasury-subscription-card{
  border-radius:14px;
  border:1px solid var(--border);
  background:var(--card-solid);
  color:var(--foreground);
  box-shadow:none;
  padding:16px;
}
html[data-zomorod-layout="glass"] .pro-shell .treasury-subscription-copy>span,
html[data-zomorod-layout="glass"] .pro-shell .treasury-subscription-copy small{color:var(--muted-foreground)}
html[data-zomorod-layout="glass"] .pro-shell .treasury-subscription-copy strong{color:var(--foreground)}
html[data-zomorod-layout="glass"] .pro-shell .treasury-subscription-orb{
  border-radius:12px;
  border-color:var(--border);
  background:var(--muted);
  color:var(--foreground);
  box-shadow:none;
}
html[data-zomorod-layout="glass"] .pro-shell .treasury-subscription-card .treasury-link-action{
  border-color:var(--border);
  background:var(--background);
  color:var(--foreground);
  backdrop-filter:none;
  -webkit-backdrop-filter:none;
  box-shadow:none;
}
html[data-zomorod-layout="glass"] .pro-shell .treasury-subscription-card .treasury-link-action.is-selected{
  background:var(--success);
  border-color:var(--success);
  color:#fff;
}
html[data-zomorod-layout="glass"] .pro-shell :is(.treasury-config-card,.pro-usage-metric,.pro-devices-activity,.pro-devices-unavailable,.pro-device-row){
  border-radius:14px;
  border:1px solid var(--border);
  background:var(--card-solid);
  box-shadow:none;
}
html[data-zomorod-layout="glass"] .pro-shell .treasury-config-card{padding:12px 14px}
html[data-zomorod-layout="glass"] .pro-shell .treasury-config-grid{gap:8px}
html[data-zomorod-layout="glass"] .pro-shell :is(.pro-config-search,.pro-refresh,.treasury-link-action,.pro-connect-button,.pro-protocol-filters button,.treasury-copy-all){
  border-radius:10px;
}
html[data-zomorod-layout="glass"] .pro-shell .pro-protocol-filters button[aria-pressed=true]{
  background:var(--primary-soft);
  color:var(--foreground);
  border-color:color-mix(in srgb,var(--primary) 42%,var(--border));
}
@media (min-width:851px){
  html[data-zomorod-layout="glass"] .pro-shell .pro-dashboard-grid{
    grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);
    grid-template-rows:auto auto auto auto auto auto;
    gap:20px;
    align-items:start;
  }
  html[data-zomorod-layout="glass"] .pro-shell .pro-overview{display:contents}
  html[data-zomorod-layout="glass"] .pro-shell .pro-overview>.pro-hero{
    grid-column:1 / -1; grid-row:1; min-height:0;
  }
  html[data-zomorod-layout="glass"] .pro-shell .pro-overview>.pro-stat-grid{
    grid-column:1 / -1; grid-row:2;
    grid-template-columns:repeat(4,minmax(0,1fr));
  }
  html[data-zomorod-layout="glass"] .pro-shell .pro-overview>.treasury-traffic-card{
    grid-column:1 / -1; grid-row:3; min-width:0;
  }
  html[data-zomorod-layout="glass"] .pro-shell .pro-overview>.pro-devices-card{
    grid-column:1; grid-row:4; align-self:stretch; min-width:0;
  }
  html[data-zomorod-layout="glass"] .pro-shell .pro-overview>.pro-detail-card{
    grid-column:2; grid-row:4; align-self:stretch; min-width:0;
  }
  html[data-zomorod-layout="glass"] .pro-shell .pro-overview>.pro-notice{
    grid-column:1 / -1; grid-row:5;
  }
  html[data-zomorod-layout="glass"] .pro-shell .pro-connections{
    grid-column:1 / -1; grid-row:6; gap:20px;
  }
}
@media (min-width:851px){
  html:is([data-zomorod-layout="neon"],[data-zomorod-layout="atlas"]) .pro-shell .treasury-traffic-card {
    container-type:inline-size;
  }
  html:is([data-zomorod-layout="neon"],[data-zomorod-layout="atlas"]) .pro-shell .pro-usage-summary {
    grid-template-columns:repeat(2,minmax(0,1fr));
  }
}
@supports ((backdrop-filter:blur(12px)) or (-webkit-backdrop-filter:blur(12px))){
  html[data-zomorod-layout="glass"] .pro-shell :is(.pro-stat,.treasury-traffic-card,.treasury-links-section,.pro-connect-guide,.pro-detail-card,.pro-devices-card,.pro-notice,.pro-navigation){
    background:color-mix(in srgb,var(--card-solid) 68%,transparent);
    backdrop-filter:blur(22px) saturate(140%);
    -webkit-backdrop-filter:blur(22px) saturate(140%);
  }
  html[data-zomorod-layout="glass"] .pro-shell :is(.treasury-subscription-card,.treasury-config-card,.pro-usage-metric,.pro-devices-activity,.pro-devices-unavailable,.pro-device-row){
    background:color-mix(in srgb,var(--card-solid) 54%,transparent);
  }
}
@media (prefers-reduced-transparency:reduce){
  html[data-zomorod-layout="glass"] .pro-shell :is(.pro-stat,.treasury-traffic-card,.treasury-links-section,.pro-connect-guide,.pro-detail-card,.pro-devices-card,.treasury-subscription-card,.treasury-config-card,.pro-usage-metric,.pro-devices-activity,.pro-devices-unavailable,.pro-device-row,.pro-notice,.pro-navigation){
    background:var(--card-solid);
    backdrop-filter:none;
    -webkit-backdrop-filter:none;
  }
}
@media (max-width:400px){
  html[data-zomorod-layout] .pro-shell .treasury-link-action{min-width:36px;min-height:44px}
  html[data-zomorod-layout] .pro-shell .pro-stat{padding:12px}
  html[data-zomorod-layout] .pro-shell .pro-stat strong{font-size:15px}
  html[data-zomorod-layout="neon"] .pro-shell :is(.treasury-links-section,.pro-connect-guide,.pro-devices-card){padding:16px}
  html[data-zomorod-layout="atlas"] .pro-shell :is(.treasury-links-section,.pro-connect-guide,.pro-devices-card){padding:16px}
  html[data-zomorod-layout="glass"] .pro-shell .treasury-config-card{border-radius:12px}
}
`;
  const applyLayout = config => {
    const layout = normalizeLayout(config?.themeLayout);
    const root = document.documentElement;
    if (layout === 'original') {
      root.removeAttribute('data-zomorod-layout');
      document.getElementById(LAYOUT_STYLE_ID)?.remove();
      return;
    }
    root.setAttribute('data-zomorod-layout', layout);
    if (!document.getElementById(LAYOUT_STYLE_ID)) {
      const style = document.createElement('style');
      style.id = LAYOUT_STYLE_ID;
      style.textContent = LAYOUT_CSS;
      document.head.appendChild(style);
    }
  };
  const THEME_DEFAULTS = { primary: '#C9992D', secondary: '#064C38' };
  const DEFAULTS = {
    storeName: 'زمرد',
    supportId: '',
    showConfigs: true,
    showWireGuard: false,
    showPing: true,
    showApps: true,
    showAnnouncement: false,
    announcementMode: 'always',
    announcementTimes: '',
    announcementDuration: 60,
    themeLayout: "original",
    themePrimary: THEME_DEFAULTS.primary,
    themeSecondary: THEME_DEFAULTS.secondary,
  };

  const state = {
    config: { ...DEFAULTS },
    raw: null,
    loaded: false,
  };

  const finishBoot = () => {
    try {
      if (typeof window.__zomorodFinishBoot === 'function') {
        window.__zomorodFinishBoot();
        return;
      }
      document.documentElement.removeAttribute('data-zomorod-booting');
      document.getElementById('zomorod-boot-screen')?.remove();
      document.getElementById('zomorod-runtime-boot-style')?.remove();
    } catch (_) {}
  };

  let applyQueued = false;
  let refreshInFlight = false;
  let domObserver = null;
  const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

  const specialCss = `
    .zomorod-special-announcement{
      position:relative!important;
      isolation:isolate;
      overflow:hidden!important;
      border-color:color-mix(in srgb,var(--treasury-emerald-bright) 42%,transparent)!important;
      background:
        radial-gradient(circle at 8% 18%,color-mix(in srgb,var(--treasury-emerald-bright) 16%,transparent),transparent 34%),
        radial-gradient(circle at 92% 82%,color-mix(in srgb,var(--treasury-gold) 18%,transparent),transparent 36%),
        linear-gradient(135deg,color-mix(in srgb,var(--treasury-emerald) 10%,transparent),color-mix(in srgb,var(--treasury-emerald-bright) 5.5%,transparent) 48%,color-mix(in srgb,var(--treasury-gold) 9%,transparent))!important;
      box-shadow:0 12px 38px color-mix(in srgb,var(--treasury-emerald) 12%,transparent),0 0 0 1px color-mix(in srgb,var(--treasury-gold) 8%,transparent),inset 0 1px 0 rgba(255,255,255,.08)!important;
      animation:zomorodAnnBreathe 3.4s ease-in-out infinite;
    }
    .zomorod-special-announcement>*{position:relative;z-index:2}
    .zomorod-special-announcement:before{
      content:"";
      position:absolute;
      z-index:1;
      width:38%;
      height:220%;
      top:-60%;
      left:-52%;
      pointer-events:none;
      background:linear-gradient(90deg,transparent,rgba(255,255,255,.20),color-mix(in srgb,var(--treasury-gold-bright) 17%,transparent),transparent);
      transform:rotate(14deg);
      animation:zomorodAnnSweep 4.8s cubic-bezier(.3,.7,.2,1) infinite;
    }
    .zomorod-special-announcement .treasury-notice-icon{
      color:var(--treasury-gold-bright)!important;
      border-color:color-mix(in srgb,var(--treasury-gold) 26%,transparent)!important;
      background:linear-gradient(145deg,var(--treasury-emerald-deep),var(--treasury-emerald) 62%,var(--treasury-gold))!important;
      box-shadow:0 0 0 1px rgba(255,255,255,.08),0 0 24px color-mix(in srgb,var(--treasury-emerald-bright) 20%,transparent)!important;
      animation:zomorodAnnIcon 2.1s ease-in-out infinite;
    }
    .zomorod-special-announcement h2{
      color:var(--treasury-emerald)!important;
      text-shadow:0 0 18px color-mix(in srgb,var(--treasury-emerald-bright) 12%,transparent);
    }
    html.dark .zomorod-special-announcement h2{color:var(--treasury-emerald-bright)!important}
    #${SUPPORT_ID}{
      min-height:34px;
      display:inline-flex;
      align-items:center;
      gap:.4rem;
      padding:.42rem .62rem;
      border-radius:999px;
      border:1px solid color-mix(in srgb,var(--treasury-emerald-bright) 20%,transparent);
      color:inherit;
      background:linear-gradient(135deg,color-mix(in srgb,var(--treasury-emerald-bright) 8%,transparent),color-mix(in srgb,var(--treasury-gold) 8%,transparent));
      font-size:.72rem;
      font-weight:750;
      text-decoration:none;
      white-space:nowrap;
      transition:transform .16s ease,border-color .16s ease,background .16s ease;
    }
    #${SUPPORT_ID}:hover{transform:translateY(-1px);border-color:color-mix(in srgb,var(--treasury-emerald-bright) 38%,transparent);background:linear-gradient(135deg,color-mix(in srgb,var(--treasury-emerald-bright) 12%,transparent),color-mix(in srgb,var(--treasury-gold) 11%,transparent))}
    #${SUPPORT_ID} .zomorod-support-gem{color:var(--treasury-emerald-bright);font-size:.78rem;line-height:1}
    #${SUPPORT_ID} .zomorod-support-label{max-width:128px;overflow:hidden;text-overflow:ellipsis}
    @media(max-width:560px){ #${SUPPORT_ID}{padding:.42rem .52rem}#${SUPPORT_ID} .zomorod-support-value{display:none}}
    @keyframes zomorodAnnSweep{
      0%,12%{left:-52%;opacity:0}
      22%{opacity:1}
      58%{left:122%;opacity:.8}
      70%,100%{left:122%;opacity:0}
    }
    @keyframes zomorodAnnBreathe{
      0%,100%{transform:translateY(0);box-shadow:0 12px 38px color-mix(in srgb,var(--treasury-emerald) 12%,transparent),0 0 0 1px color-mix(in srgb,var(--treasury-gold) 8%,transparent)}
      50%{transform:translateY(-1px);box-shadow:0 16px 46px color-mix(in srgb,var(--treasury-emerald) 18%,transparent),0 0 0 1px color-mix(in srgb,var(--treasury-gold) 16%,transparent),0 0 30px color-mix(in srgb,var(--treasury-emerald-bright) 8%,transparent)}
    }
    @keyframes zomorodAnnIcon{
      0%,100%{transform:scale(1) rotate(0deg)}
      50%{transform:scale(1.06) rotate(-3deg)}
    }
    @media(prefers-reduced-motion:reduce){
      .zomorod-special-announcement,.zomorod-special-announcement:before,.zomorod-special-announcement .treasury-notice-icon{animation:none!important}
    }
  `;

  if (!document.getElementById('zomorod-runtime-style')) {
    const style = document.createElement('style');
    style.id = 'zomorod-runtime-style';
    style.textContent = specialCss;
    document.head.appendChild(style);
  }

  const bool = (value, fallback) => {
    if (value == null || value === '') return fallback;
    return !['0', 'false', 'off', 'no'].includes(String(value).trim().toLowerCase());
  };

  const normalizeHeaders = (headers) => Object.fromEntries(
    Object.entries(headers || {}).map(([key, value]) => [String(key).toLowerCase(), String(value ?? '')])
  );

  const header = (headers, name) => headers[`${PREFIX}${name}`] ?? '';

  const normalizeHex = (input, fallback) => {
    const value = String(input || '').trim().toUpperCase();
    return /^#[0-9A-F]{6}$/.test(value) ? value : fallback;
  };
  const hexToRgb = (hex) => {
    const value = normalizeHex(hex, '#000000').slice(1);
    return { r: parseInt(value.slice(0, 2), 16), g: parseInt(value.slice(2, 4), 16), b: parseInt(value.slice(4, 6), 16) };
  };
  const rgbToHex = (r, g, b) => '#' + [r, g, b]
    .map((value) => Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0'))
    .join('').toUpperCase();
  const mixHex = (hex, target, amount) => {
    const a = hexToRgb(hex), b = hexToRgb(target), t = Math.max(0, Math.min(1, amount));
    return rgbToHex(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t);
  };
  const rgbaHex = (hex, alpha) => {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r},${g},${b},${alpha})`;
  };
  const contrastText = (hex) => {
    const { r, g, b } = hexToRgb(hex);
    const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    return lum > 0.62 ? '#172015' : '#FFFFFF';
  };

  const applyTheme = (config) => {
    const primary = normalizeHex(config?.themePrimary, DEFAULTS.themePrimary);
    const secondary = normalizeHex(config?.themeSecondary, DEFAULTS.themeSecondary);
    const primaryChanged = primary !== THEME_DEFAULTS.primary;
    const secondaryChanged = secondary !== THEME_DEFAULTS.secondary;
    let style = document.getElementById(THEME_STYLE_ID);

    // Keep the stock palette untouched when the user has not customized it.
    if (!primaryChanged && !secondaryChanged) {
      style?.remove();
      return;
    }

    if (!style) {
      style = document.createElement('style');
      style.id = THEME_STYLE_ID;
      document.head.appendChild(style);
    }

    const light = [];
    const dark = [];

    const darkPrimary = mixHex(primary, '#FFFFFF', 0.18);
    const primaryBright = mixHex(primary, '#FFFFFF', 0.28);
    const darkPrimaryBright = mixHex(primary, '#FFFFFF', 0.4);
    const darkSecondary = mixHex(secondary, '#FFFFFF', 0.12);
    const secondaryDeep = mixHex(secondary, '#000000', 0.28);
    const secondaryBright = mixHex(secondary, '#FFFFFF', 0.12);
    const darkSecondaryBright = mixHex(secondary, '#FFFFFF', 0.24);

    // Once a custom theme is active, recolor the neutral canvas too. Previously
    // these variables stayed on the original green-tinted defaults, which left a
    // visible emerald haze behind blue/violet/custom palettes.
    const surfaceSeed = secondaryChanged ? secondary : primary;
    const lightBackground = mixHex(surfaceSeed, '#FFFFFF', 0.965);
    const lightCardSolid = mixHex(surfaceSeed, '#FFFFFF', 0.986);
    const lightMuted = mixHex(surfaceSeed, '#FFFFFF', 0.915);
    const lightAccent = mixHex(primary, '#FFFFFF', 0.92);
    const lightForeground = mixHex(surfaceSeed, '#121716', 0.9);

    const darkBackground = mixHex(surfaceSeed, '#050708', 0.84);
    const darkCardSolid = mixHex(surfaceSeed, '#111416', 0.76);
    const darkMuted = mixHex(surfaceSeed, '#1A1E20', 0.72);
    const darkAccent = mixHex(primary, '#20242A', 0.76);
    const darkForeground = mixHex(primary, '#F3F6F5', 0.965);

    light.push(
      `--background:${lightBackground}`,
      `--foreground:${lightForeground}`,
      `--card:${rgbaHex(lightCardSolid,.94)}`,
      `--card-solid:${lightCardSolid}`,
      `--card-foreground:${lightForeground}`,
      `--popover:${rgbaHex(lightCardSolid,.96)}`,
      `--popover-foreground:${lightForeground}`,
      `--muted:${lightMuted}`,
      `--muted-foreground:${mixHex(lightForeground, '#FFFFFF', 0.46)}`,
      `--accent:${lightAccent}`,
      `--accent-foreground:${lightForeground}`,
      `--border:${rgbaHex(surfaceSeed,.15)}`,
      `--input:${rgbaHex(surfaceSeed,.09)}`,
      `--separator:${rgbaHex(surfaceSeed,.12)}`,
      `--material:${rgbaHex(lightBackground,.82)}`,
      `--material-strong:${rgbaHex(lightCardSolid,.92)}`,
      `--shadow:0 1px 2px rgba(8,12,14,.04),0 12px 34px ${rgbaHex(surfaceSeed,.08)}`,
      `--shadow-raised:0 2px 4px rgba(8,12,14,.06),0 22px 54px ${rgbaHex(surfaceSeed,.12)}`,
      `--primary:${primary}`,
      `--primary-soft:${rgbaHex(primary,.12)}`,
      `--primary-foreground:${contrastText(primary)}`,
      `--ring:${primary}`,
      `--secondary:${secondary}`,
      `--secondary-foreground:${contrastText(secondary)}`,
      `--treasury-gold:${primary}`,
      `--treasury-gold-bright:${primaryBright}`,
      `--treasury-gold-foreground:${contrastText(primary)}`,
      `--treasury-emerald:${secondary}`,
      `--treasury-emerald-deep:${secondaryDeep}`,
      `--treasury-emerald-bright:${secondaryBright}`,
      `--treasury-emerald-foreground:${contrastText(secondary)}`,
    );

    dark.push(
      `--background:${darkBackground}`,
      `--foreground:${darkForeground}`,
      `--card:${rgbaHex(darkCardSolid,.91)}`,
      `--card-solid:${darkCardSolid}`,
      `--card-foreground:${darkForeground}`,
      `--popover:${rgbaHex(darkCardSolid,.96)}`,
      `--popover-foreground:${darkForeground}`,
      `--muted:${darkMuted}`,
      `--muted-foreground:${mixHex(darkForeground, '#000000', 0.36)}`,
      `--accent:${darkAccent}`,
      `--accent-foreground:${darkForeground}`,
      `--border:${rgbaHex(mixHex(surfaceSeed, '#FFFFFF', .28),.16)}`,
      `--input:${rgbaHex(mixHex(surfaceSeed, '#FFFFFF', .32),.10)}`,
      `--separator:${rgbaHex(mixHex(surfaceSeed, '#FFFFFF', .24),.13)}`,
      `--material:${rgbaHex(darkBackground,.80)}`,
      `--material-strong:${rgbaHex(darkCardSolid,.93)}`,
      `--shadow:0 1px 2px rgba(0,0,0,.22),0 16px 42px rgba(0,0,0,.26)`,
      `--shadow-raised:0 2px 4px rgba(0,0,0,.28),0 26px 64px rgba(0,0,0,.34)`,
      `--primary:${darkPrimary}`,
      `--primary-soft:${rgbaHex(darkPrimary,.14)}`,
      `--primary-foreground:${contrastText(darkPrimary)}`,
      `--ring:${darkPrimary}`,
      `--secondary:${darkSecondary}`,
      `--secondary-foreground:${contrastText(darkSecondary)}`,
      `--treasury-gold:${primary}`,
      `--treasury-gold-bright:${darkPrimaryBright}`,
      `--treasury-gold-foreground:${contrastText(primary)}`,
      `--treasury-emerald:${secondary}`,
      `--treasury-emerald-deep:${secondaryDeep}`,
      `--treasury-emerald-bright:${darkSecondaryBright}`,
      `--treasury-emerald-foreground:${contrastText(secondary)}`,
    );

    style.textContent = `
      :root{${light.join(';')}}
      .treasury-shell{${light.join(';')}}
      .dark{${dark.join(';')}}
      .dark .treasury-shell{${dark.join(';')}}`;
  };

  const decodeUtf8Base64 = (value) => {
    if (!value) return '';
    try {
      const binary = atob(value);
      return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
    } catch {
      return '';
    }
  };

  const supportLabelFromUrl = (value) => {
    const raw = String(value || '').trim();
    if (!raw) return '';
    try {
      const parsed = new URL(raw, window.location.origin);
      if (['t.me', 'www.t.me', 'telegram.me', 'www.telegram.me'].includes(parsed.hostname.toLowerCase())) {
        const path = parsed.pathname.replace(/^\/+|\/+$/g, '');
        if (path && !path.includes('/') && !path.startsWith('+')) return `@${path}`;
      }
    } catch (_) {}
    return raw;
  };

  const supportHref = (value) => {
    const raw = String(value || '').trim();
    if (!raw) return '';
    const username = raw.startsWith('@') ? raw.slice(1) : raw;
    if (/^[A-Za-z0-9_]{4,64}$/.test(username)) return `https://t.me/${username}`;
    if (/^(?:https?:\/\/|tg:\/\/)/i.test(raw)) return raw;
    return '';
  };

  const parseConfig = (raw) => {
    const headers = normalizeHeaders(raw?.headers);
    const encodedSupport = decodeUtf8Base64(header(headers, 'support-id-b64').trim());
    return {
      storeName: decodeUtf8Base64(header(headers, 'store-name-b64').trim()) || header(headers, 'store-name').trim() || DEFAULTS.storeName,
      supportId: encodedSupport || supportLabelFromUrl(headers['support-url']) || DEFAULTS.supportId,
      showConfigs: bool(header(headers, 'show-configs'), DEFAULTS.showConfigs),
      showWireGuard: bool(header(headers, 'show-wireguard'), DEFAULTS.showWireGuard),
      showPing: bool(header(headers, 'show-ping'), DEFAULTS.showPing),
      showApps: bool(header(headers, 'show-apps'), DEFAULTS.showApps),
      showAnnouncement: bool(header(headers, 'show-announcement'), DEFAULTS.showAnnouncement),
      announcementMode: header(headers, 'announcement-mode') === 'scheduled' ? 'scheduled' : 'always',
      announcementTimes: header(headers, 'announcement-times'),
      announcementDuration: Math.max(1, Math.min(1440, Number(header(headers, 'announcement-duration')) || DEFAULTS.announcementDuration)),
      themeLayout: normalizeLayout(header(headers, 'theme-layout')),
      themePrimary: normalizeHex(header(headers, 'theme-primary'), DEFAULTS.themePrimary),
      themeSecondary: normalizeHex(header(headers, 'theme-secondary'), DEFAULTS.themeSecondary),
    };
  };

  const basePath = () => window.location.pathname.replace(/\/+$/, '').replace(/\/(?:info|raw|apps|usage)$/, '');

  async function fetchRaw() {
    // Consume the early head request rather than starting a second fetch
    // after the full React application has been parsed and mounted.
    const early = window.__zomorodRawPromise;
    if (early) {
      window.__zomorodRawPromise = null;
      return await early;
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(`${window.location.origin}${basePath()}/raw`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`raw endpoint returned ${response.status}`);
      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  const setDisplay = (node, visible) => {
    if (!(node instanceof HTMLElement)) return;
    if (!node.hasAttribute('data-zomorod-original-display')) {
      node.setAttribute('data-zomorod-original-display', node.style.display || '');
    }
    const target = visible ? (node.getAttribute('data-zomorod-original-display') || '') : 'none';
    if (node.style.display !== target) node.style.display = target;
  };

  const updateBrand = (name) => {
    document.querySelectorAll('.treasury-brand').forEach((brand) => {
      const spans = brand.querySelectorAll(':scope > span');
      const label = spans[spans.length - 1];
      if (label && label.textContent !== name) label.textContent = name;
      if (brand.getAttribute('aria-label') !== name) brand.setAttribute('aria-label', name);
    });
  };

  const applySupport = (supportId) => {
    const href = supportHref(supportId);
    let link = document.getElementById(SUPPORT_ID);
    if (!href) {
      if (link) link.remove();
      return;
    }

    const controls = document.querySelector('.treasury-navigation .ios-container .flex.shrink-0')
      || document.querySelector('.treasury-navigation .ios-container > div:last-child');
    if (!(controls instanceof HTMLElement)) return;

    if (!(link instanceof HTMLAnchorElement)) {
      link = document.createElement('a');
      link.id = SUPPORT_ID;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.innerHTML = '<span class="zomorod-support-gem">◆</span><span class="zomorod-support-label">پشتیبانی</span><span class="zomorod-support-value"></span>';
      controls.insertBefore(link, controls.firstChild);
    }

    if (link.href !== new URL(href, window.location.origin).href) link.href = href;
    const valueNode = link.querySelector('.zomorod-support-value');
    const label = supportLabelFromUrl(supportId);
    if (valueNode && valueNode.textContent !== label) valueNode.textContent = label;
    const title = `پشتیبانی ${label}`.trim();
    if (link.title !== title) link.title = title;
  };

  const isWireGuardRow = (row) => {
    const protocol = row
      .querySelector('.treasury-config-protocol, .ios-protocol-badge')
      ?.textContent?.trim().toUpperCase();
    return protocol === 'WG' || protocol === 'WIREGUARD';
  };

  const applyConnections = (config) => {
    // Support both the legacy server rows and the current subscription card UI.
    const rows = [...document.querySelectorAll('.treasury-server-row, .treasury-config-card')]
      .filter((row) => row instanceof HTMLElement);
    const hasWireGuard = rows.some(isWireGuardRow);

    rows.forEach((row) => {
      const visible = isWireGuardRow(row) ? config.showWireGuard : config.showConfigs;
      setDisplay(row, visible);
    });

    // The dedicated archive action is rendered separately from the config rows.
    // Keep it in sync with the same WireGuard visibility switch.
    document.querySelectorAll('a[download][href$="/wireguard"]').forEach((node) => {
      setDisplay(node, config.showWireGuard);
    });

    const section = document.querySelector('.treasury-links-section');
    const showSection = config.showConfigs || (config.showWireGuard && hasWireGuard);
    const hasSubscriptionCard = Boolean(section?.querySelector('.treasury-subscription-card'));
    document.querySelectorAll('.treasury-config-toolbar, .treasury-copy-all, .treasury-config-counter').forEach(node => setDisplay(node, showSection));
    setDisplay(section, showSection || hasSubscriptionCard);
    document.querySelectorAll('.treasury-quick-action').forEach((node) => setDisplay(node, showSection || hasSubscriptionCard));

    return hasWireGuard;
  };

  const applyPing = (visible) => {
    document.querySelectorAll('.treasury-server-ping').forEach((node) => setDisplay(node, visible));
  };

  const applyApps = (visible) => {
    const groups = document.querySelectorAll('[data-zomorod-apps]');
    if (groups.length) { groups.forEach(node => setDisplay(node, visible)); return; }
    document.querySelectorAll('.treasury-section-title').forEach((title) => {
      const text = title.textContent || '';
      if (!/اپلیکیشن|application/i.test(text)) return;
      setDisplay(title, visible);
      setDisplay(title.nextElementSibling, visible);
    });
  };

  const nativeAnnouncement = () => {
    const headers = normalizeHeaders(state.raw?.headers);
    return String(headers.announce || '').trim();
  };

  const announcementIsInWindow = (config) => {
    if (config.announcementMode !== 'scheduled') return true;
    const times = String(config.announcementTimes || '')
      .split(',')
      .map((value) => value.trim())
      .filter((value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value));
    if (!times.length) return false;

    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    return times.some((time) => {
      const [hour, minute] = time.split(':').map(Number);
      const start = hour * 60 + minute;
      const diff = (nowMinutes - start + 1440) % 1440;
      return diff < config.announcementDuration;
    });
  };

  const applyAnnouncement = (config) => {
    const hasAnnouncement = nativeAnnouncement().length > 0;
    const visible = config.showAnnouncement && hasAnnouncement && announcementIsInWindow(config);

    document.querySelectorAll('.treasury-notice').forEach((notice) => {
      if (!(notice instanceof HTMLElement)) return;
      setDisplay(notice, visible);
      if (visible) notice.classList.add('zomorod-special-announcement');
      else notice.classList.remove('zomorod-special-announcement');
    });
  };

  const restoreOriginalUi = () => {
    document.querySelectorAll('[data-zomorod-original-display]').forEach((node) => {
      if (!(node instanceof HTMLElement)) return;
      node.style.display = node.getAttribute('data-zomorod-original-display') || '';
      node.removeAttribute('data-zomorod-original-display');
    });
    document.querySelectorAll('.zomorod-special-announcement').forEach((node) => node.classList.remove('zomorod-special-announcement'));
    document.getElementById(SUPPORT_ID)?.remove();
    document.getElementById(THEME_STYLE_ID)?.remove();
    applyLayout(DEFAULTS);
    document.documentElement.removeAttribute('data-zomorod');
  };

  const observeDom = () => {
    if (!domObserver || !document.documentElement) return;
    domObserver.observe(document.documentElement, { subtree: true, childList: true });
  };

  const apply = () => {
    applyQueued = false;
    if (!state.loaded) return;

    // Avoid observing DOM mutations produced by Zomorod itself. Without this,
    // our own updates can enqueue another animation-frame pass and cause a
    // self-sustaining render loop on dynamic subscription pages.
    domObserver?.disconnect();
    try {
      const config = state.config;
      applyTheme(config);
      applyLayout(config);
      updateBrand(config.storeName);
      applySupport(config.supportId);
      applyConnections(config);
      applyPing(config.showPing);
      applyApps(config.showApps);
      applyAnnouncement(config);

      if (document.documentElement.getAttribute('data-zomorod') !== 'active') {
        document.documentElement.setAttribute('data-zomorod', 'active');
      }
      finishBoot();
    } finally {
      observeDom();
    }
  };

  const scheduleApply = () => {
    if (applyQueued) return;
    applyQueued = true;
    requestAnimationFrame(apply);
  };

  const refreshSettings = async ({ initial = false } = {}) => {
    if (refreshInFlight) return;
    refreshInFlight = true;
    try {
      const raw = await fetchRaw();
      state.raw = raw;
      state.config = parseConfig(raw);
      state.loaded = true;
      scheduleApply();
    } catch (error) {
      if (initial) {
        console.warn('[Zomorod] runtime settings unavailable; original template remains untouched.', error);
        restoreOriginalUi();
        state.loaded = false;
        finishBoot();
      } else {
        console.warn('[Zomorod] runtime refresh failed; keeping last known settings.', error);
      }
    } finally {
      refreshInFlight = false;
    }
  };

  const start = async () => {
    await refreshSettings({ initial: true });
    domObserver = new MutationObserver(scheduleApply);
    observeDom();

    // Settings rarely change while a subscription page is open. Refresh less
    // often and never poll a background tab; DOM changes are already handled by
    // the observer, so the previous 30-second forced repaint is unnecessary.
    window.setInterval(() => {
      if (!document.hidden) void refreshSettings();
    }, REFRESH_INTERVAL_MS);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) void refreshSettings();
    });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
