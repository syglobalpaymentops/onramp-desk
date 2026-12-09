"use strict";

const { partners, adjacent } = onrampData;
const corePartners = partners.filter((partner) => !partner.infrastructure);
const infrastructureProviders = [...partners.filter((partner) => partner.infrastructure), ...adjacent];
const byId = (id) => document.getElementById(id);
const allRoutes = partners.flatMap((partner) => partner.routes.map((route) => ({ va:partner.va, ...route, partner })));
const slug = (name) => name.toLowerCase().replaceAll(" ", "-");
const partnerUrl = (partner) => "#partners/" + slug(partner.name);
const productUrl = (product) => "#products/" + product.id;
const allCurrencies = [...new Set(allRoutes.map(({ currency }) => currency))].sort();
const state = {
  lang: "en",
  directory: "",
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
    ${title ? `<p class="eyebrow">${html(label(item))}</p>` : ""}
    <h1>${html(title || label(item))}</h1>
    ${description ? `<p>${html(description)}</p>` : ""}
  </div>`;
}

function table(headers, rows, matrix = false) {
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="${html(tr("Data table", "数据表"))}">
    <table class="${matrix ? "matrix-table" : ""}">
    <thead><tr>${headers.map((column) => `<th scope="col">${html(column)}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(([first, ...cells]) => `<tr><th scope="row">${first}</th>${cells.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody>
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

function card({ href, icon, title, description, action }) {
  return `<a class="card card-link" href="${html(href)}"><span class="glyph" aria-hidden="true">${icon}</span>
    <h3>${html(title)}</h3>${description ? `<p>${html(description)}</p>` : ""}${action ? `<span class="action-text">${html(action)}</span>` : ""}</a>`;
}

function overview() {
  const metrics = [
    [tr("Core partners", "核心合作方"), corePartners.length],
    [tr("Documented collection routes", "已录入收款路径"), allRoutes.length],
    [tr("Documented funding currencies", "已录入入金币种"), allCurrencies.length],
  ];
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="hero-inner"><p class="eyebrow">${tr("Sentre Cloud · Product Intelligence", "Sentre Cloud · 产品情报")}</p>
      <h1 id="hero-title">${tr("Global financial", "全球金融")}<br><em>${tr("infrastructure.", "基础设施。")}</em></h1>
      <p>${tr("Explore banking partners, payment rails and fiat-to-stablecoin solutions in one workspace.", "在一个平台查阅银行合作方、支付通道与法币入金到稳定币的解决方案。")}</p>
      <div class="actions">${link("#finder", tr("Open Collection Finder", "打开收款查询"), "primary")}</div>
    </div></section>
    <dl class="metrics">${metrics.map(([title, value]) => `<div><dt>${html(title)}</dt><dd>${value}</dd></div>`).join("")}</dl>
    <section><div class="section-head"><div><h2>${tr("Explore the platform", "查看平台内容")}</h2>
      <p>${tr("Start with a client requirement or review the evidence behind a partner capability.", "从客户需求查找方案，或核对合作方能力及其依据。")}</p></div></div>
      <div class="cards">${[
        {href:"#products",icon:"▤",title:tr("Product Catalogue","产品目录"),description:tr("Explore how fiat collection, virtual accounts and stablecoin settlement could be packaged for clients.","查看如何组合收款、虚拟账户与稳定币结算。"),action:tr("Browse products","浏览产品")},
        {href:"#partners",icon:"▦",title:tr("Partner Directory","合作方目录"),description:tr("Review each institution’s capabilities, source material and open questions.","查阅各机构的能力、依据和待确认事项。"),action:tr("Browse partners","浏览合作方")},
        {href:"#rails",icon:"⇄",title:tr("Payment Rails","支付通道"),description:tr("Compare documented currency and collection rail combinations.","对比已有资料支持的币种与收款通道组合。"),action:tr("Browse rails","浏览通道")},
      ].map(card).join("")}</div></section>`;
}

function catalogue() {
  return heading("products", tr("Sentre Cloud product concepts and the evidence required for sales readiness.", "Sentre Cloud 产品构想与对外销售需要确认的条件。")) +
    `<div class="cards">${productCatalogue.map((product) => card({
      href: productUrl(product), icon: product.currency ? "◇" : "▤", title: local(product.name),
      description: local(product.summary), action: tr("View product", "查看产品"),
    })).join("")}</div>`;
}

function productDetails(product) {
  const routes = allRoutes.filter((route) => product.currency ? route.currency === product.currency :
    product.account ? route.va : product.id === "other" && !["USD", "EUR", "GBP", "AUD"].includes(route.currency));
  const params = new URLSearchParams(product.currency ? { currency: product.currency } : product.account ? { account: product.account } : {});
  return heading("products", local(product.summary), local(product.name)) +
    `<div class="actions panel">${link("#finder" + (params.size ? "?" + params : ""), tr("Open in Collection Finder", "在收款查询中打开"), "primary")}
    ${link("#products", tr("All products", "所有产品"))}</div>
    <section class="panel"><h2>${tr("Product details", "产品详情")}</h2>${definitionList([
      [tr("Funding currencies","入金币种"), html(product.currency || [...new Set(routes.map((route) => route.currency))].join(", ") || pending())],
      [tr("Provider collection methods","合作方收款方式"), html(routeSummary(routes) || pending())],
      [tr("Virtual accounts and ownership","VA 与账户归属"), html(routes.some(({ va }) => va) ? tr("VA candidates recorded; confirm eligibility by route.", "已录入 VA 候选方案，适用条件需逐条确认。") : pending())],
      [tr("Supporting partners","候选合作方"), html([...new Set(routes.map(({ partner }) => partner.name))].join(", ") || pending())],
      [tr("Customer types and jurisdictions","客户类型及司法辖区"), badge()],
      [tr("Supported stablecoins and networks","稳定币及支持链"), badge()],
      [tr("Fees, limits and settlement time","费率、限额与结算时效"), badge()],
    ])}</section>`;
}

function directory() {
  return heading("partners", tr("Review banking and payment partners by account entity and collection capability.", "查看银行及支付合作方的账户主体和收款能力。")) +
    `<div class="controls"><label>${tr("Search partners", "搜索合作方")}
      <input id="partner-search" type="search" placeholder="${tr("Partner name or capability", "合作方名称或能力")}" value="${html(state.directory)}"></label></div>
    <div id="directory-results"></div>`;
}

function renderDirectory() {
  const term = state.directory.trim().toLowerCase();
  const core = corePartners.filter((partner) => [partner.name, ...(partner.aliases || []), partner.account, partnerText(partner,"account"), routeSummary(partner.routes)].join(" ").toLowerCase().includes(term));
  const additional = infrastructureProviders.filter((partner) =>
    [partner.name, partner.note, adjacentNotes[partner.name], routeSummary(partner.routes || []),
      ...(infrastructureCapabilities[partner.name] || []).flat(2)].join(" ").toLowerCase().includes(term));
  byId("directory-results").innerHTML = `<div class="table-meta" role="status">${core.length} ${tr("core partners", "家核心合作方")}</div>
    <div class="cards">${core.map((partner) => card({
      href: partnerUrl(partner), icon: "▦", title: partner.name,
      description: partner.coreProduct ? local(partner.coreProduct) : "",
      action: tr("View profile", "查看档案"),
    })).join("")}</div>
    ${additional.length ? `<div class="section-head"><h2>${tr("Infrastructure providers", "基础设施服务商")}</h2></div>
      <div class="cards">${additional.map((partner) => card({
        href: partnerUrl(partner), icon:"◇", title:partner.name, description:tr(adjacentNotes[partner.name], partner.note), action:tr("View profile", "查看档案"),
      })).join("")}</div>` : ""}
    ${!core.length && !additional.length ? `<p class="notice">${tr("No partners match this search.", "没有匹配此搜索的合作方。")}</p>` : ""}`;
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
  const documents = partner.requiredCustomerDocuments || [];
  const capabilities = infrastructureCapabilities[partner.name];
  return heading("partners",tr(adjacentNotes[partner.name] || "",partner.note || ""),partner.name) +
    `${capabilities ? `<section class="panel" aria-labelledby="capabilities-title">
      <h2 id="capabilities-title">${tr("Product capabilities","产品能力")}</h2>
      ${definitionList(capabilities.map(([name,description]) => [local(name),html(local(description))]))}
    </section>` : ""}
    ${routes.length || !capabilities ? `<section class="panel partner-profile">
      <div class="section-head partner-profile-header">
        <dl><dt>${tr("Account entity","开户主体")}</dt><dd>${html(partner.entity || pending())}</dd></dl>
        ${partner.customerTypes ? `<dl><dt>${tr("Customer types","客户类型")}</dt><dd>${html(local(partner.customerTypes))}</dd></dl>` : ""}
        ${noVA ? `<dl><dt>${tr("Account name","账户名")}</dt><dd>${html(partner.accountHolder || pending())}</dd></dl>` : ""}
        <div class="chips">${status}${noVA ? badge("neutral",tr("No VA","无 VA")) : ""}</div>
      </div>
      ${rows.length ? table([tr("Collection currency","收款币种"),tr("Payment methods","付款方式"),"VA"],rows) :
        `<p class="notice">${tr("No collection routes recorded.","暂无已录入的收款路径。")}</p>`}
    </section>` : ""}
    <section class="panel" aria-labelledby="compliance-title">
      <h2 id="compliance-title">${tr("Compliance requirements","合规要求")}</h2>
      <h3>${tr("Required customer documents","客户必交材料")}</h3>
      ${documents.length ? `<ul>${documents.map((document) => `<li>${html(local(document))}</li>`).join("")}</ul>` : ""}
    </section>`;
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
  const rows = routes.map((route) => [
    '<a href="' + partnerUrl(route.partner) + '">' + html(route.partner.name) + '</a>',
    html(route.currency),html(railText(route.rail)),
    html(accountStatus(route)) + (route.va === false ? `<div class="muted">${tr("Account name","账户名")} · ${html(route.partner.accountHolder || pending())}</div>` : ""),
    accountStageBadge(route.partner) || "—",
  ]);
  byId("finder-results").innerHTML = '<p class="table-meta" role="status">' + routes.length +
    tr(" collection routes"," 条收款路径") + '</p>' + (rows.length ?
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

const views = { overview, products:catalogue, finder, partners:directory, rails:railsPage, assets:assetsPage, pricing };

function render(focus = false) {
  const [segment, sub] = current();
  const [candidate,query] = segment.split("?");
  const requested = {query:"finder",matrix:"finder"}[candidate] || candidate;
  const id = Object.hasOwn(views,requested) ? requested : "overview";
  const item = navigation.find(([key]) => key === id);
  let view = views[id];
  const partner = id === "partners" && [...partners,...adjacent].find(({name,aliases = []}) =>
    [name,...aliases].some((value) => slug(value) === sub));
  const product = id === "products" && productCatalogue.find(({id:productId}) => productId === sub);
  if (partner) view = () => partnerDetails(partner);
  if (product) view = () => productDetails(product);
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
  byId("breadcrumb").textContent = partner?.name || (product ? local(product.name) : label(item));
  document.querySelector(".skip").textContent = tr("Skip to content","跳至正文");
  document.querySelectorAll('[data-label="workspace"]').forEach((node) => node.textContent = tr("Workspace","工作区"));
  document.querySelectorAll('[data-label="internal"]').forEach((node) => node.textContent = internal());
  byId("navigation").setAttribute("aria-label",tr("Main navigation","主导航"));
  byId("menu").setAttribute("aria-label",tr("Toggle navigation","展开或关闭导航"));
  byId("navigation").innerHTML = [navigation.slice(0,4),navigation.slice(4)].map((group) =>
    `<div class="nav-group">${group.map((entry) => `<a class="nav-link" href="#${entry[0]}"${id === entry[0] ? ' aria-current="page"' : ""}><span class="glyph" aria-hidden="true">${entry[1]}</span>${html(label(entry))}</a>`).join("")}</div>`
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
  if (language) {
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
