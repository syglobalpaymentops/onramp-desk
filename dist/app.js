"use strict";

const { partners, adjacent } = onrampData;
const corePartners = partners.filter((partner) => !partner.infrastructure);
const infrastructureProviders = [...partners.filter((partner) => partner.infrastructure), ...adjacent];
const byId = (id) => document.getElementById(id);
const allRoutes = corePartners.flatMap((partner) => partner.routes.map((route) => ({ va:partner.va, ...route, partner })));
const slug = (name) => name.toLowerCase().replaceAll(" ", "-");
const partnerUrl = (partner) => "#partners/" + slug(partner.name);
const preferredCurrencies = ["USD", "EUR", "AUD", "GBP", "AED", "CAD"];
const availableCurrencies = new Set(allRoutes.map(({currency}) => currency));
const allCurrencies = [
  ...preferredCurrencies.filter((currency) => availableCurrencies.has(currency)),
  ...[...availableCurrencies].filter((currency) => !preferredCurrencies.includes(currency)).sort(),
];
const state = {
  lang: "en",
  directory: "",
  audience: "individual",
  finder: {},
};
try { if (localStorage.getItem("sc-language") === "zh") state.lang = "zh"; } catch { /* File previews may disable storage. */ }

const tr = (en, zh) => state.lang === "en" ? en : zh;
const local = (labels) => tr(...labels);
const pending = () => tr("Pending confirmation", "待确认");
const label = (item) => tr(item[2], item[3]);
const current = () => location.hash.slice(1).split("/");
const internal = () => tr("Internal use only", "仅供内部使用");

function html(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value ?? "").replace(/[&<>"']/g, (character) => entities[character]);
}

function partnerText(partner, field) {
  return tr(englishPartnerData[partner.name]?.[field], partner[field]) || "";
}

function railText(rail) {
  if (rail === "Faster Payments") return "Faster Payments (FPS)";
  return rail === "本地银行转账" ? tr("Local bank transfer", rail) : rail;
}

function canonicalRail(currency, rail) {
  if (/\bACH\b/i.test(rail)) return "ACH";
  if (currency === "USD" && rail === "Domestic Wire") return "Wire";
  if (currency === "EUR" && rail === "SEPA Instant") return "SEPA";
  return rail;
}

function statusText(value) {
  return {
    supported: tr("Supported", "支持"),
    conditional: tr("Conditional", "有条件支持"),
    unavailable: tr("Not supported", "不支持"),
    pending: pending(),
  }[value || "pending"];
}

function badge(status = "pending", text = statusText(status)) {
  return `<span class="status ${status}">${html(text)}</span>`;
}

function link(target, text, mode = "") {
  return `<a class="button ${mode}" href="${html(target)}">${html(text)}</a>`;
}

function heading(id, description, title) {
  const item = navigation.find(([key]) => key === id);
  return `<div class="page-heading">
    ${title ? `<a class="eyebrow back" href="#partners">← ${html(label(item))}</a>` : ""}
    <h1>${html(title || label(item))}</h1>
    ${description ? `<p>${html(description)}</p>` : ""}
  </div>`;
}

function table(headers, rows, matrix = false) {
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="${html(tr("Data table", "数据表"))}">
    <table class="${matrix ? "matrix-table" : ""}">
    <thead><tr>${headers.map((column) => `<th scope="col">${html(column)}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(([first, ...cells]) => `<tr><th scope="row">${first}</th>${cells.map((cell,i) => matrix ? `<td data-label="${html(headers[i+1])}"><div>${cell}</div></td>` : `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody>
    </table></div>`;
}

function definitionList(entries) {
  return `<dl class="details-grid">${entries.map(([key, value]) =>
    `<div><dt>${html(key)}</dt><dd>${value}</dd></div>`).join("")}</dl>`;
}

function select(name, title, options, selected = "", disabled = false) {
  return `<label>${html(title)}<select name="${name}"${disabled ? " disabled" : ""}>${options.map(([value, text]) =>
    `<option value="${html(value)}"${value === selected ? " selected" : ""}>${html(text)}</option>`).join("")}</select></label>`;
}

function optional(values, prompt = tr("Any", "不限")) {
  return [["", prompt], ...values];
}

function icon(key) {
  const paths = {
    overview:"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    finder:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6",
    partners:"M2 9l10-6 10 6H2z M5 12v6m5-6v6m4-6v6m5-6v6M2 21h20",
    compliance:"M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M8.5 11.5l2.5 2.5 5-5",
    rails:"M3 7h17l-4-4m5 14H4l4 4",
    assets:"M12 2l10 6-10 6L2 8z M2 12l10 6 10-6M2 16l10 6 10-6",
    pricing:"M5 3h14v19l-3-2-4 2-4-2-3 2zM9 8h6M9 12h6M9 16h3",
    arrow:"M4 12h16m-6-6 6 6-6 6",
  };
  return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
}

function overview() {
  const metrics = [
    [tr("Collection partners", "收款合作方"), corePartners.length],
    [tr("Funding currencies", "入金币种"), allCurrencies.length],
    [tr("Payment methods", "付款方式"), new Set(allRoutes.map(r => r.rail)).size],
  ];
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="hero-inner"><p class="eyebrow">Sentre Cloud &nbsp; / &nbsp; Product Intelligence</p>
      <h1 id="hero-title">${tr("Global financial", "全球金融")}<br><em>${tr("infrastructure", "基础设施")}</em></h1>
      <div class="actions">${link("#finder", tr("Find a collection route", "查询收款路径"), "primary")}</div>
    </div></section>
    <dl class="metrics">${metrics.map(([title, value]) => `<div><dt>${html(title)}</dt><dd>${value}</dd></div>`).join("")}</dl>
    <div class="overview-links">${[
      ["partners",tr("Partner directory","合作方目录"),tr("Account entities, currencies and payment methods","查看开户主体、币种及付款方式")],
      ["compliance",tr("Compliance","合规要求"),tr("Document checklists for individuals and businesses","按合作方查阅个人与企业客户材料")],
      ["rails",tr("Payment rails","支付通道"),tr("Currencies available on each payment rail","查看各付款方式对应的收款币种")],
    ].map(([key,title,copy])=>`<a class="feature" href="#${key}"><span>${icon(key)}${icon("arrow")}</span><h2>${title}</h2><p>${copy}</p></a>`).join("")}</div>`;
}

const providers = [...corePartners, ...infrastructureProviders];
const categories = {
  individual: [
    ["identity","Identity","身份信息"],["residence","Residential address","居住地址"],
    ["funds","Source of funds","资金来源"],["purpose","Transaction purpose","交易用途"],
  ],
  corporate: [
    ["company","Registration and business address","公司注册与经营地址"],["ownership","Ownership and beneficial owners","股权结构与实际受益人"],
    ["authority","Directors and authorised persons","董事与授权代表"],["business","Business activities","经营活动"],
    ["funds","Source of funds","资金来源"],["purpose","Transaction purpose","交易用途"],
  ],
};
// requiredCustomerDocuments[audience][category] holds bilingual [English, Chinese] pairs.
function documentRows(id) {
  const partner = providers.find(p => slug(p.name) === id);
  const docs = partner.requiredCustomerDocuments?.[state.audience] || {};
  const rows = categories[state.audience].map(([key,en,zh]) => {
    const items = docs[key] || [];
    return [tr(en,zh),items.length ? `<ul>${items.map(item => `<li>${html(local(item))}</li>`).join("")}</ul>` : '<span class="muted">—</span>'];
  });
  return table([tr("Document category","材料类别"),tr("Required customer documents","客户必交材料")],rows) +
    `<p class="legend">${tr("A dash means the checklist has yet to be entered. It does not indicate an exemption.","“—” 表示材料清单尚未录入，不能据此判断可免交。")}</p>`;
}

function compliancePanel(partner, full = false) {
  const id = slug(partner.name);
  return `<section class="panel documents" data-partner="${id}">
    <div class="doc-head"><h2>${full ? html(partner.name) : tr("Compliance requirements","合规要求")}</h2>
    <a href="${full ? partnerUrl(partner) : "#compliance/"+id}">${full ? tr("View partner","查看合作方") : tr("Open compliance","进入合规栏目")} ↗</a></div>
    <div class="segments" role="group" aria-label="${tr("Customer type","客户类型")}">
    ${[["individual",tr("Individual · KYC","个人客户 · KYC")],["corporate",tr("Business · KYB","企业客户 · KYB")]].map(([value,title]) =>
      `<button type="button" data-audience="${value}" aria-pressed="${state.audience === value}">${title}</button>`).join("")}</div>
    <div class="document-list" aria-live="polite">${documentRows(id)}</div>
  </section>`;
}

function compliancePage() {
  const active = providers.find(p => slug(p.name) === current()[1]) || providers[0];
  return heading("compliance") + `<div class="compliance-layout">
    <div class="partner-index"><label for="compliance-partner">${tr("Partner","合作方")}</label>
      <select id="compliance-partner">${providers.map(p=>`<option value="${slug(p.name)}"${p===active?" selected":""}>${html(p.name)}</option>`).join("")}</select>
      ${[corePartners,infrastructureProviders].map((group,i)=>`<div><h3>${i ? tr("Infrastructure","基础设施") : tr("Collection partners","收款合作方")}</h3>${group.map(p=>`<a href="#compliance/${slug(p.name)}"${p===active?' aria-current="page"':""}>${html(p.name)}</a>`).join("")}</div>`).join("")}
    </div>${compliancePanel(active,true)}</div>`;
}

function directory() {
  return `<div class="directory-head">${heading("partners")}
    <label class="search">${icon("finder")}<input id="partner-search" type="search" aria-label="${tr("Search partners","搜索合作方")}" placeholder="${tr("Search partners or currencies", "搜索合作方或币种")}" value="${html(state.directory)}"></label></div>
    <div id="directory-results" aria-live="polite"></div>`;
}

function renderDirectory() {
  const term = state.directory.trim().toLowerCase();
  const groups = [corePartners,infrastructureProviders].map(group=>group.filter(p =>
    [p.name,p.entity,...(p.aliases || []),p.account,partnerText(p,"account"),p.note,adjacentNotes[p.name],
      routeSummary(p.routes || []),...(infrastructureCapabilities[p.name] || []).flat(2)].join(" ").toLowerCase().includes(term)));
  byId("directory-results").innerHTML = groups.map((group,i)=>group.length ? `<section class="directory-group">
    <h2>${i ? tr("Infrastructure","基础设施") : tr("Collection partners","收款合作方")} <small>${group.length}</small></h2>
    <div class="partner-list">${group.map(p=>{
      const currencies = routesByCurrency(p.routes || []).map(([code])=>code);
      const detail = i ? local(infrastructureCapabilities[p.name][0][0]) :
        currencies.slice(0,4).join("  ·  ") + (currencies.length>4 ? "  +" + (currencies.length-4) : "");
      return `<a href="${partnerUrl(p)}"><div><h3>${html(p.name)}</h3><span>${html(detail)}</span></div>${accountStageBadge(p)}${icon("arrow")}</a>`;
    }).join("")}</div></section>` : "").join("") || `<p class="notice">${tr("No matching partners.","没有匹配的合作方。")}</p>`;
}

function routesByCurrency(routes) {
  const groups = new Map();
  for (const route of routes) {
    if (!groups.has(route.currency)) groups.set(route.currency, []);
    groups.get(route.currency).push(route);
  }
  return [...groups];
}

function paymentMethods(routes) {
  return [...new Set(routes.map(({rail}) => railText(rail)))].join(" / ");
}

function routeSummary(routes) {
  return routesByCurrency(routes).map(([currency, group]) => currency + " · " + paymentMethods(group)).join(tr("; ", "；"));
}

function currencyVAStatus(routes) {
  if (routes.every(({va}) => va === true)) return badge("supported",tr("Has VA","有 VA"));
  if (routes.every(({va}) => va === false)) return badge("neutral",tr("No VA","无 VA"));
  const withVA = routes.filter(({va}) => va === true);
  if (withVA.length) return badge("conditional",tr("VA on selected methods","部分方式有 VA")) +
    `<div class="muted">${html(paymentMethods(withVA))}</div>`;
  return badge("pending",tr("VA unconfirmed","VA 待确认"));
}

function partnerDetails(partner) {
  const routes = allRoutes.filter((route) => route.partner === partner);
  const rows = routesByCurrency(routes).map(([currency, group]) =>
    [html(currency),html(paymentMethods(group)),currencyVAStatus(group)]);
  const status = accountStageBadge(partner);
  const noVA = partner.va === false || routes.some((route) => route.va === false);

  const capabilities = infrastructureCapabilities[partner.name];
  return heading("partners","",partner.name) +
    (partner.entity ? `<section class="panel partner-profile">
      <div class="section-head partner-profile-header">
        <dl><dt>${tr("Account entity","开户主体")}</dt><dd>${html(partner.entity)}</dd></dl>
        ${partner.customerTypes ? `<dl><dt>${tr("Customer types","客户类型")}</dt><dd>${html(local(partner.customerTypes))}</dd></dl>` : ""}
        ${noVA ? `<dl><dt>${tr("Account name","账户名")}</dt><dd>${html(partner.accountHolder || pending())}</dd></dl>` : ""}
        <div class="chips">${status}</div>
      </div>
      ${rows.length ? table([tr("Collection currency","收款币种"),tr("Payment methods","付款方式"),"VA"],rows) : ""}
    </section>` : "") +
    (capabilities ? `<section class="panel capabilities">
      <h2>${tr("Product capabilities","产品能力")}</h2>
      ${definitionList(capabilities.map(([name,description]) => [local(name),html(local(description))]))}
    </section>` : "") + compliancePanel(partner);
}

function railsForCurrency(currency) {
  return [...new Set(allRoutes.filter((route) => route.currency === currency).map(({rail}) => rail))].sort();
}

function finder() {
  const filters = state.finder;
  const railOptions = filters.currency
    ? optional(railsForCurrency(filters.currency).map((value) => [value,railText(value)]))
    : [["",tr("Select a currency first","请先选择入金币种")]];
  return heading("finder",tr("Compare collection routes by currency, payment method and virtual account.", "按币种、付款方式和虚拟账户对比收款路径。")) +
    '<section class="panel"><form id="finder-form"><div class="filter-grid">' +
    select("currency",tr("Funding currency","入金币种"),optional(allCurrencies.map((value) => [value,value])),filters.currency) +
    select("rail",tr("Payment method","付款方式"),railOptions,filters.rail,!filters.currency) +
    select("account",tr("Virtual account","虚拟账户"),optional([["va",tr("VA required","需要 VA")]]),filters.account) +
    '</div><button class="button" type="button" data-finder-reset>' + tr("Reset filters","重置筛选") +
    '</button></form></section><div id="finder-results"></div>';
}

function accountStageBadge(partner) {
  if (partner.accountStage === "open") return badge("supported",tr("Account open","已开户"));
  if (partner.accountStage === "onboarding") return badge("conditional",tr("Under onboarding","开户中"));
  return "";
}

function accountStatus(route) {
  if (route.va === false) return tr("No VA","无 VA");
  if (route.currentAccount) return tr("Current account","活期账户");
  if (route.vaPending) return tr("VA pending confirmation","VA 待确认");
  if (!route.va) return pending();
  return route.named ? tr("Named VA","同名 VA") : tr("VA","虚拟账户");
}

function renderFinder() {
  const {currency,rail,account} = state.finder;
  const priority = (route) => Number(route.partner.accountStage === "open");
  const routes = allRoutes.filter((route) =>
    (!currency || currency === route.currency) &&
    (!rail || rail === route.rail) &&
    (account !== "va" || route.va)
  ).sort((left,right) => priority(right) - priority(left));
  const groups = new Map();
  for (const route of routes) {
    const key = [route.partner.name,route.currency,accountStatus(route)].join("|");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(route);
  }
  const rows = [...groups.values()].map(([route,...rest]) => [
    '<a href="' + partnerUrl(route.partner) + '">' + html(route.partner.name) + '</a>',
    html(route.currency),html(paymentMethods([route,...rest])),
    html(accountStatus(route)) + (route.va === false ? `<div class="muted">${tr("Account name","账户名")} · ${html(route.partner.accountHolder || pending())}</div>` : ""),
    accountStageBadge(route.partner) || "—",
  ]);
  byId("finder-results").innerHTML = '<p class="table-meta" role="status">' + routes.length +
    tr(" collection routes"," 条收款路径") + " · " + new Set(routes.map(r => r.partner)).size + tr(" partners"," 家合作方") + '</p>' + (rows.length ?
      table([tr("Provider","合作方"),tr("Currency","币种"),tr("Payment method","付款方式"),"VA",tr("Account status","开户状态")],rows,true) :
      '<p class="notice">' + tr("No collection routes match these filters.","没有符合这些条件的收款路径。") + '</p>');
}

function railsPage() {
  const rails = [...new Set(allRoutes.map(({rail}) => rail))].sort((a,b)=>railText(a).localeCompare(railText(b)));
  return heading("rails",tr("Compare collection rails by currency.","按币种查看收款通道。")) +
    table([tr("Rail","通道"),tr("Collection currencies","收款币种"),tr("Payout availability","付款可用性")],
      rails.map((rail) => {
        const currencies = [...new Set(allRoutes.filter((route) => route.rail === rail).map(({currency}) => currency))];
        const links = currencies.map((currency) => `<a href="#finder?${new URLSearchParams({currency,rail})}">${html(currency)}</a>`);
        return [html(railText(rail)),links.join(", "),badge()];
      }),true);
}

function assetsPage() {
  const documented = partners.flatMap((partner) => {
    const note = partner.stablecoins?.join(" / ") || partnerText(partner,"settlement");
    return note ? [[partner,note]] : [];
  });
  return heading("assets",tr("Review public conversion and settlement capabilities. Confirm each asset and network for the specific customer route.","查看公开兑换与结算能力，逐路径确认客户可用的资产与网络。")) +
    table([tr("Provider","服务商"),tr("Public documentation","公开能力说明"),tr("Route-level asset and network","具体路径的币与链")],
      [...documented,...adjacent.map((partner)=>[partner,tr(adjacentNotes[partner.name],partner.note)])]
        .map(([partner,note])=>[`<a href="${partnerUrl(partner)}">${html(partner.name)}</a>`,html(note),badge()]),true);
}

function pricing() {
  return heading("pricing",tr("Commercial terms depend on the contracted entity and the exact currency, rail and settlement route.","商业条件取决于签约主体以及具体币种、通道与结算路径。")) +
    table([tr("Commercial item","商业项目"),tr("SC confirmed value","SC 确认值")],
      pricingRows
        .map((item)=>[html(local(item)),badge()]),true);
}

const views = { overview, finder, partners:directory, compliance:compliancePage, rails:railsPage, assets:assetsPage, pricing };

function render(focus = false) {
  const [segment, sub] = current();
  const [candidate,query] = segment.split("?");
  const requested = {query:"finder",matrix:"finder"}[candidate] || candidate;
  const id = Object.hasOwn(views,requested) ? requested : "overview";
  const item = navigation.find(([key]) => key === id);
  let view = views[id];
  const partner = id === "partners" && [...partners,...adjacent].find(({name,aliases = []}) =>
    [name,...aliases].some((value) => slug(value) === sub));
  if (partner) view = () => partnerDetails(partner);
  if (id === "finder" && state.finderHash !== location.hash) {
    state.finderHash = location.hash;
    const params = new URLSearchParams(query);
    const account = params.get("account");
    const currency = allCurrencies.includes(params.get("currency")) ? params.get("currency") : "";
    const rail = canonicalRail(currency,params.get("rail") || "");
    state.finder = {currency, rail:railsForCurrency(currency).includes(rail) ? rail : "", account:["va","named"].includes(account) ? "va" : ""};
  }
  document.documentElement.lang = tr("en","zh-CN");
  document.title = label(item) + " | Sentre Cloud Product Intelligence";
  byId("breadcrumb").textContent = partner?.name || label(item);
  document.querySelector(".skip").textContent = tr("Skip to content","跳至正文");
  document.querySelectorAll('[data-label="workspace"]').forEach((node) => node.textContent = tr("Workspace","工作区"));
  document.querySelectorAll('[data-label="internal"]').forEach((node) => node.textContent = internal());
  byId("navigation").setAttribute("aria-label",tr("Main navigation","主导航"));
  byId("menu").setAttribute("aria-label",tr("Toggle navigation","展开或关闭导航"));
  byId("navigation").innerHTML = [navigation.slice(0,4),navigation.slice(4)].map((group) =>
    `<div class="nav-group">${group.map((entry) => `<a class="nav-link" href="#${entry[0]}"${id === entry[0] ? ' aria-current="page"' : ""}><span class="glyph" aria-hidden="true">${icon(entry[0])}</span>${html(label(entry))}</a>`).join("")}</div>`
  ).join("");
  for (const button of byId("language").children) button.setAttribute("aria-pressed", String(button.dataset.language === state.lang));
  byId("main").innerHTML = view();
  if (id === "partners" && !partner) renderDirectory();
  if (id === "finder") renderFinder();
  if (focus) {
    window.scrollTo(0,0);
    byId("main").focus({preventScroll:true});
  }
}

function closeMenu() {
  byId("sidebar").classList.remove("open");
  byId("menu").setAttribute("aria-expanded","false");
}

document.addEventListener("click",(event) => {
  if (byId("sidebar").classList.contains("open") && !event.target.closest("#sidebar, #menu")) closeMenu();
  if (event.target.closest(".skip")) {
    event.preventDefault();
    byId("main").focus();
    return;
  }
  const button = event.target.closest("button");
  if (!button) {
    if (event.target.closest(".nav-link, .brand")) closeMenu();
    return;
  }
  const { language, finderReset } = button.dataset;
  if (button.dataset.audience) {
    state.audience = button.dataset.audience;
    const panel = button.closest(".documents");
    panel.querySelectorAll("button").forEach((tab) => tab.setAttribute("aria-pressed", String(tab === button)));
    panel.querySelector(".document-list").innerHTML = documentRows(panel.dataset.partner);
  } else if (language) {
    state.lang = language;
    try { localStorage.setItem("sc-language",language); } catch { /* Optional preference persistence. */ }
    render();
  } else if (button.id === "menu") {
    button.setAttribute("aria-expanded",String(byId("sidebar").classList.toggle("open")));
  } else if (finderReset !== undefined) {
    state.finder = {};
    render();
    byId("finder-form").elements.currency.focus();
  }
});

document.addEventListener("input",(event) => {
  if (event.target.id === "partner-search") {
    state.directory = event.target.value;
    renderDirectory();
  }
});

document.addEventListener("change",(event) => {
  if (event.target.id === "compliance-partner") location.hash = "compliance/" + event.target.value;
  if (event.target.closest("#finder-form")) {
    const name = event.target.name;
    state.finder[name] = event.target.value;
    if (name === "currency") {
      if (!railsForCurrency(state.finder.currency).includes(state.finder.rail)) {
        state.finder.rail = "";
      }
      render();
      byId("finder-form").elements.currency.focus();
    } else renderFinder();
  }
});

document.addEventListener("submit",(event) => {
  if (event.target.id === "finder-form") event.preventDefault();
});
document.addEventListener("keydown",(event) => {
  if (event.key === "Escape" && byId("sidebar").classList.contains("open")) {
    closeMenu();
    byId("menu").focus();
  }
});
window.addEventListener("hashchange",() => {
  closeMenu();
  render(true);
});
render();
