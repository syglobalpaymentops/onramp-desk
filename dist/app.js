"use strict";

const { partners, adjacent } = onrampData;
const byId = (id) => document.getElementById(id);
const allRoutes = partners.flatMap((partner) => partner.routes.map((route) => ({ ...route, partner })));
const slug = (name) => name.toLowerCase().replaceAll(" ", "-");
const partnerUrl = (partner) => "#partners/" + slug(partner.name);
const productUrl = (product) => "#products/" + product.id;
const allCurrencies = [...new Set(allRoutes.map(({ currency }) => currency))].sort();
const researchCurrencies = [...new Set([...allCurrencies,"AUD","HKD","SGD","CAD","CHF","JPY","NZD"])].sort();
const reviewedOn = "2026-12-08";
const state = {
  lang: "en",
  matrix: { group: "accounts", search: "", scope: "provider", status: "", sort: "az" },
  directory: "",
  finder: {},
  profile: "overview",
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
  return rail === "本地银行转账" ? tr("Local bank transfer", rail) : rail;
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
    <p>${html(description)}</p>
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

function select(name, title, options, selected = "") {
  return `<label>${html(title)}<select name="${name}">${options.map(([value, text]) =>
    `<option value="${html(value)}"${value === selected ? " selected" : ""}>${html(text)}</option>`).join("")}</select></label>`;
}

function optional(values, prompt = tr("Any", "不限")) {
  return [["", prompt], ...values];
}

function tabs(control, options, currentValue) {
  return `<div class="tabs">${options.map(([value, title]) =>
    `<button class="tab" type="button" data-${control}="${html(value)}" aria-pressed="${value === currentValue}">${html(title)}</button>`).join("")}</div>`;
}

function card({ href, icon, title, description, action }) {
  return `<a class="card card-link" href="${html(href)}"><span class="glyph" aria-hidden="true">${icon}</span>
    <h3>${html(title)}</h3><p>${html(description)}</p>${action ? `<span class="action-text">${html(action)}</span>` : ""}</a>`;
}

function overview() {
  const metrics = [
    [tr("Core partners", "核心合作方"), partners.length],
    [tr("Documented collection routes", "已录入收款路径"), allRoutes.length],
    [tr("Documented funding currencies", "已录入入金币种"), allCurrencies.length],
    [tr("Confirmed for sales", "已确认可销售"), allRoutes.filter((route) => route.sales).length],
  ];
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="hero-inner"><p class="eyebrow">${tr("Sentre Cloud · Product Intelligence", "Sentre Cloud · 产品情报")}</p>
      <h1 id="hero-title">${tr("Global financial", "全球金融")}<br><em>${tr("infrastructure.", "基础设施。")}</em></h1>
      <p>${tr("Explore banking partners, payment rails and fiat-to-stablecoin solutions in one workspace.", "在一个平台查阅银行合作方、支付通道与法币入金到稳定币的解决方案。")}</p>
      <div class="actions">${link("#finder", tr("Open Product Finder", "打开产品查询"), "primary")}
      ${link("#matrix", tr("View Capability Matrix", "查看能力矩阵"))}</div>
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
    `<p class="notice">${tr("Product concept. Commercial, technical and compliance conditions are pending.", "产品构想。商务、技术及合规条件待确认。")}</p>
    <div class="actions panel">${link("#finder" + (params.size ? "?" + params : ""), tr("Open in Product Finder", "在产品查询中打开"), "primary")}
    ${link("#products", tr("All products", "所有产品"))}</div>
    <section class="panel"><h2>${tr("Product details", "产品详情")}</h2>${definitionList([
      [tr("Funding currencies","入金币种"), html(product.currency || [...new Set(routes.map((route) => route.currency))].join(", ") || pending())],
      [tr("Provider collection methods","合作方收款方式"), html(routeSummary(routes) || pending())],
      [tr("Virtual accounts and ownership","VA 与账户归属"), html(routes.some(({ va }) => va) ? tr("Public VA candidates identified; confirm eligibility by route.", "有公开 VA 候选方案，需逐条确认适用条件。") : pending())],
      [tr("Supporting partners","候选合作方"), html([...new Set(routes.map(({ partner }) => partner.name))].join(", ") || pending())],
      [tr("Customer types and jurisdictions","客户类型及司法辖区"), badge()],
      [tr("Supported stablecoins and networks","稳定币及支持链"), badge()],
      [tr("Fees, limits and settlement time","费率、限额与结算时效"), badge()],
      [tr("SC sales availability","SC 销售可用性"), badge()],
    ])}</section>`;
}

function directory() {
  return heading("partners", tr("Review bank and PSP profiles, source materials and onboarding scope.", "查阅银行和 PSP 档案、资料来源与开户范围。")) +
    `<div class="controls"><label>${tr("Search partners", "搜索合作方")}
      <input id="partner-search" type="search" placeholder="${tr("Partner name or capability", "合作方名称或能力")}" value="${html(state.directory)}"></label></div>
    <div id="directory-results"></div>`;
}

function renderDirectory() {
  const term = state.directory.trim().toLowerCase();
  const core = partners.filter((partner) => [partner.name, partner.account, partnerText(partner,"account"), routeSummary(partner.routes)].join(" ").toLowerCase().includes(term));
  const additional = adjacent.filter((partner) => [partner.name, partner.note, adjacentNotes[partner.name]].join(" ").toLowerCase().includes(term));
  byId("directory-results").innerHTML = `<div class="table-meta" role="status">${core.length} ${tr("core partners", "家核心合作方")}</div>
    <div class="cards">${core.map((partner) => card({
      href: partnerUrl(partner), icon: "▦", title: partner.name, description: partnerText(partner, "account"), action: tr("View profile", "查看档案"),
    })).join("")}</div>
    ${additional.length ? `<div class="section-head"><h2>${tr("Additional infrastructure providers", "其他基础设施服务商")}</h2></div>
      <div class="cards">${additional.map((partner) => card({
        href: partnerUrl(partner), icon:"◇", title:partner.name, description:tr(adjacentNotes[partner.name], partner.note), action:tr("View profile", "查看档案"),
      })).join("")}</div>` : ""}
    ${!core.length && !additional.length ? `<p class="notice">${tr("No partners match this search.", "没有匹配此搜索的合作方。")}</p>` : ""}`;
}

function routeSummary(routes) {
  const values = new Map();
  for (const { currency, rail } of routes) values.set(currency, [...(values.get(currency) || []), railText(rail)]);
  return [...values].map(([currency, rails]) => currency + " · " + [...new Set(rails)].join(" / ")).join(tr("; ", "；"));
}

function confirmedCollectionTable(partner, routes) {
  return `<section class="panel"><div class="section-head"><div>
    <h2>${tr("Confirmed collection accounts","已确认的收款账户")}</h2>
    <p>${tr(`${routes.length} currencies. Source: SC confirmation and ${html(partner.name)} account list.`, `${routes.length} 个币种，依据为 SC 确认及 ${html(partner.name)} 账户列表。`)}</p>
    </div></div>${table(
      [tr("Currency","币种"),tr("Account type","账户类型"),tr("Incoming rail","入金通道"),tr("Collection status","收款状态")],
      routes.map(({currency,rail,currentAccount}) => [
        html(currency),currentAccount ? tr("Current account","活期账户") : html(pending()),
        html(railText(rail)),badge("supported",tr("Confirmed for collection","入金已确认")),
      ])
    )}</section>`;
}

function partnerDetails(partner) {
  const isCore = Boolean(partner.routes);
  const options = [["overview",tr("Overview","总览")], ["accounts",tr("Accounts","账户")], ["currencies",tr("Currencies & Rails","币种与通道")],
    ["assets",tr("Digital Assets","数字资产")], ["restrictions",tr("Restrictions","业务限制")]];
  const confirmedRoutes = partner.routes?.filter(({collectionConfirmed}) => collectionConfirmed) || [];
  const collection = confirmedRoutes.length ? tr(`${confirmedRoutes.length} confirmed currencies; see the account list below.`, `${confirmedRoutes.length} 个已确认币种，见下方账户列表。`) :
    routeSummary(partner.routes || []) || partnerText(partner,"rails");
  const profile = state.profile;
  const fields = {
    overview: [
      [tr("Account structure","账户结构"), partnerText(partner,"account")],
      [tr("Collection combinations","收款组合"), collection],
      [tr("Potential SC product applications","SC 潜在产品用途"), partner.routes?.length ? tr("Evaluate these collection routes as possible On-Ramp inputs.","评估这些收款路径作为入金环节的可行性。") : ""],
      [tr("Next confirmation","下一轮确认事项"), partnerText(partner,"next")],
    ],
    accounts: [[tr("Account structure and ownership","账户结构与归属"),partnerText(partner,"account")],[tr("SC group entity","SC 集团签约实体"),""],[tr("Customer issuance eligibility","客户开立资格"),""]],
    currencies: [[tr("Collection currency and rail","收款币种与通道"),collection],[tr("Payout availability","付款可用性"),""],[tr("FX and VA availability by currency","各币种换汇及 VA 可用性"),""]],
    assets: [[tr("Settlement capability","结算能力"),partnerText(partner,"settlement")],[tr("USDC network","USDC 支持链"),""],[tr("USDT network","USDT 支持链"),""],[tr("Wallet model","钱包模式"),""]],
    restrictions: [[tr("Payer rules","来款规则"),partnerText(partner,"payer")],[tr("POBO / COBO","POBO／COBO"),partnerText(partner,"pobo")],[tr("Eligible customer jurisdictions","客户司法辖区"),""],[tr("KYC / customer funds","KYC／客户资金安排"),""]],
  };
  const sources = isCore ? partner.sources : [[tr("Official product information","官方产品资料"),partner.url]];
  return heading("partners", isCore ? partnerText(partner,"account") : tr(adjacentNotes[partner.name],partner.note),partner.name) +
    `<div class="panel"><div class="chips">${confirmedRoutes.length ? badge("supported",tr("SWIFT collection confirmed","SWIFT 入金已确认")) :
      isCore ? badge("conditional",tr("Onboarding in progress","开户中")) : ""}
      ${partner.otherAccountsOnboarding ? badge("conditional",tr("Other accounts in onboarding · currencies pending","另有账户开户中 · 币种待补")) : ""}
      ${badge("pending",confirmedRoutes.length ? tr("Other permissions pending","其他权限待确认") : tr("SC permissions pending","SC 权限待确认"))}${badge("pending",tr("Sales availability pending","销售可用性待确认"))}</div></div>
    ${isCore ? `<section class="panel">${tabs("profile",options,profile)}
      ${definitionList(fields[profile].map(([key,value]) => [key,value ? html(value) : badge()]))}</section>` : ""}
    ${confirmedRoutes.length && ["overview","accounts","currencies"].includes(profile) ? confirmedCollectionTable(partner,confirmedRoutes) : ""}
    <section class="panel"><h2>${tr("Sources and review","依据与审阅")}</h2>
      ${definitionList([[tr("Public research snapshot","公开资料核对日期"),reviewedOn],[tr("SC reviewer","SC 审阅人"),badge()]])}
      <ul class="sources">${sources.map(([name,url],index) => `<li><a href="${html(url)}" target="_blank" rel="noopener noreferrer">${html(tr(url.split("/")[2] + " · " + tr("Source","依据") + " " + (index+1),name))}</a></li>`).join("")}</ul>
    </section>`;
}

function matrixValue(partner, key, scope) {
  const recorded = partner.capabilities?.[key]?.[scope];
  if (recorded) return { status: recorded.status, value: local(recorded.detail || ["",""]) };
  const routes = scope === "approved" ? partner.routes.filter(({collectionConfirmed}) => collectionConfirmed) : partner.routes;
  const currencies = (items) => [...new Set(items.map(({currency}) => currency))].join(", ");
  const routeField = {
    currencies: () => currencies(routes),
    vaCurrencies: () => currencies(routes.filter(({va}) => va)),
    collection: () => new Set(routes.map(({rail}) => rail)).size === 1 ? railText(routes[0].rail) + " · " + currencies(routes) : routeSummary(routes),
  }[key];
  if (routeField) {
    const value = scope === "sales" ? "" : routeField();
    if (value && scope === "approved") return {status:"conditional",value:tr("Confirmed incoming accounts: ","已确认入金账户：") + value};
    return { status: value ? "supported" : "pending", value };
  }
  if (scope !== "provider") return { status:"pending", value:"" };
  if (["va","named","first","third"].includes(key)) {
    const evidence = partner.routes.map((route) => route[key]);
    if (evidence.includes(true)) return {status:"supported", value:tr("Selected documented routes", "部分公开路径")};
    if (evidence.includes(false)) return {status:"conditional", value:tr("Restrictions apply on documented routes", "公开路径中有明确限制")};
  }
  const value = partnerText(partner,key);
  return { status: value ? "conditional" : "pending", value };
}

function matrix() {
  const scopes = [["provider",tr("Provider capability","合作方能力")], ["approved",tr("SC approved capability","SC 已获批能力")], ["sales",tr("Sales availability","实际可销售性")]];
  return heading("matrix", tr("Compare documented capabilities and confirm which are approved for Sentre Cloud and available for sales.", "横向比较公开能力，并核对 Sentre Cloud 获批及可销售的范围。")) +
    `<section class="panel">
      ${tabs("matrix-group", matrixGroups.map(({id,name}) => [id,local(name)]),state.matrix.group)}
      <div class="controls" id="matrix-controls">
        <label>${tr("Search partners","搜索合作方")}<input id="matrix-search" name="search" type="search" value="${html(state.matrix.search)}" placeholder="${tr("Partner name","合作方名称")}"></label>
        ${select("scope",tr("Scope","能力口径"),scopes,state.matrix.scope)}
        ${select("status",tr("Status","状态"),optional(["supported","conditional","unavailable","pending"].map((value)=>[value,statusText(value)])),state.matrix.status)}
        ${select("sort",tr("Sort partners","合作方排序"),[["az","A–Z"],["za","Z–A"]],state.matrix.sort)}
      </div>
      <div id="matrix-results"></div></section>`;
}

function renderMatrix() {
  const { group, search, scope, status, sort } = state.matrix;
  const { columns } = matrixGroups.find(({ id }) => id === group);
  const found = partners.filter(({ name }) => name.toLowerCase().includes(search.trim().toLowerCase()))
    .map((partner) => ({partner, cells: columns.map(([key]) => matrixValue(partner,key,scope))}))
    .filter(({ cells }) => !status || cells.some((cell) => cell.status === status))
    .sort((a, b) => (sort === "za" ? -1 : 1) * a.partner.name.localeCompare(b.partner.name));
  byId("matrix-results").innerHTML = `<p class="table-meta" role="status">${found.length} ${tr("partners","家合作方")}</p>` +
    (found.length ? table([tr("Partner","合作方"),...columns.map((column) => tr(column[1],column[2]))],
      found.map(({partner,cells}) => [`<a href="${partnerUrl(partner)}">${html(partner.name)}</a>`,
        ...cells.map(({status:cellStatus,value}) => badge(cellStatus) + (value ? `<div class="muted">${html(value)}</div>` : ""))]),true)
      : `<p class="notice">${tr("No partners match these filters.","没有合作方符合这些筛选条件。")}</p>`) +
    `<div class="chips" style="margin-top:14px">${["supported","conditional","unavailable","pending"].map((value) => badge(value)).join("")}</div>`;
}

function finder() {
  const f = state.finder;
  const rails = [...new Set(allRoutes.filter(({currency}) => !f.currency || currency === f.currency).map(({rail}) => rail))].sort();
  const countries = [
    ["AU",tr("Australia","澳大利亚")],["US",tr("United States","美国")],["GB",tr("United Kingdom","英国")],
    ["EU",tr("European Union","欧盟")],["HK",tr("Hong Kong","香港")],["SG",tr("Singapore","新加坡")],
    ["TW",tr("Taiwan","台湾")],["CA",tr("Canada","加拿大")],["other",tr("Other jurisdiction","其他地区")],
  ];
  return heading("finder",tr("Match a client’s funding requirements to documented collection routes and review the open conditions.","根据客户入金需求匹配有公开依据的收款路径，并查看待确认条件。")) +
    `<section class="panel">
    <form id="finder-form">
      <div class="filter-grid">
        ${select("currency",tr("Funding currency","入金币种"),optional(researchCurrencies.map((value)=>[value,value])),f.currency)}
        ${select("rail",tr("Payment method","付款方式"),optional(rails.map((value)=>[value,railText(value)])),f.rail)}
        ${select("account",tr("Virtual account","虚拟账户"),optional([["va",tr("VA required","需要 VA")],["named",tr("Named customer VA","需要终端客户同名 VA")]]),f.account)}
        ${select("payer",tr("Payer","付款人"),optional([["first",tr("First party","第一方")],["third",tr("Third party","第三方")]]),f.payer)}
        ${select("country",tr("Customer jurisdiction","客户司法辖区"),optional(countries),f.country)}
        ${select("customer",tr("Customer type","客户类型"),optional([["individual",tr("Individual","个人")],["business",tr("Business","企业")]]),f.customer)}
        ${select("asset",tr("Target stablecoin","目标稳定币"),optional(["USDC","USDT","EURC"].map((value)=>[value,value])),f.asset)}
        ${select("chain",tr("Blockchain network","区块链网络"),optional(["Ethereum","Tron","Solana","Polygon","Base","Arbitrum","BNB Smart Chain","Avalanche","Stellar","Optimism"].map((value)=>[value,value])),f.chain)}
        ${select("sales",tr("Sales availability","销售状态"),optional([["confirmed",tr("Confirmed for sales","已确认可销售")]],tr("All candidates","所有候选")),f.sales)}
      </div>
      <div class="chips">
        <button class="button" type="button" data-finder-reset>${tr("Reset filters","重置筛选")}</button>
        ${[["USD","ACH"],["EUR","SEPA"],["GBP","Faster Payments"]].map(([currency,rail]) =>
          `<button class="chip" type="button" data-preset-currency="${currency}" data-preset-rail="${rail}">${currency} · ${rail}</button>`).join("")}
      </div>
    </form></section><div id="finder-results"></div>`;
}

function finderGroups(criteria) {
  const {currency,rail,account,payer,country,customer,asset,chain,sales} = criteria;
  const matches = [], conditional = [];
  for (const route of allRoutes) {
    if ((currency && currency !== route.currency) || (rail && rail !== route.rail) || (sales && !route.sales)) continue;
    const conditions = [
      account === "named" ? route.named : account === "va" ? route.va : true,
      payer ? route[payer] : true,
      country ? route.countries?.includes(country) : true,
      customer ? route.customerTypes?.includes(customer) : true,
      asset ? route.assets?.includes(asset) : true,
      chain ? (asset ? route.networks?.[asset]?.includes(chain) : route.networks && Object.values(route.networks).some((networks) => networks.includes(chain))) : true,
    ];
    if (conditions.includes(false)) continue;
    (conditions.every(Boolean) ? matches : conditional).push(route);
  }
  const confirmedFirst = (a,b) => Number(Boolean(b.collectionConfirmed)) - Number(Boolean(a.collectionConfirmed));
  return { matches:matches.sort(confirmedFirst), conditional:conditional.sort(confirmedFirst) };
}

function renderFinder() {
  const {matches,conditional} = finderGroups(state.finder);
  const confirmed = matches.filter((route) => route.sales);
  const rows = (routes) => `<div class="result-list">${routes.map((route) => {
    const note = route.note ? tr(routeNotes[route.note] || "",route.note) : "";
    return `<article class="result">
      <div><a href="${partnerUrl(route.partner)}"><strong>${html(route.partner.name)}</strong></a><p>${html(route.currency)} · ${html(railText(route.rail))}</p></div>
      <p>${html(note || partnerText(route.partner,"account"))}</p>
      <div class="chips">${route.collectionConfirmed ? badge("supported",tr("Collection confirmed","入金已确认")) : badge("supported",tr("Public route","公开路径"))}
      ${route.approved ? badge("supported",tr("SC approved","SC 已获批")) : badge("pending",route.collectionConfirmed ? tr("Other permissions pending","其他权限待确认") : tr("SC approval pending","SC 审批待确认"))}
      ${route.sales ? badge("supported",tr("Available for sales","可销售")) : badge("pending",tr("Sales pending","销售待确认"))}</div>
    </article>`;
  }).join("")}</div>`;
  byId("finder-results").innerHTML =
    `<div class="table-meta" role="status">${matches.length} ${tr("documented matches","条符合已有资料")} · ${conditional.length} ${tr("need confirmation","条需补充确认")}</div>
    ${!confirmed.length ? `<p class="notice">${tr("No confirmed sales-ready solution matches these filters.","当前筛选条件下没有已确认可销售的方案。")}</p>` : ""}
    ${matches.length ? `<section class="panel"><h2>${tr("Documented matches","符合已有资料的路径")}</h2>${rows(matches)}</section>` : ""}
    ${conditional.length ? `<section class="panel"><h2>${tr("Candidates requiring confirmation","需要补充确认的候选路径")}</h2>${rows(conditional)}</section>` : ""}`;
}

function coverage() {
  return heading("coverage",tr("Documented funding currencies and rails. End-customer geography requires separate confirmation.","列出已录入的入金币种与通道。终端客户可服务地区需另行确认。")) +
    table([tr("Funding currency","入金币种"),tr("Documented collection rails","已录入收款通道"),tr("Partners","合作方"),tr("Customer jurisdictions","客户司法辖区")],
      allCurrencies.map((currency) => {
        const routes = allRoutes.filter((route) => route.currency === currency);
        return [currency,html([...new Set(routes.map(({rail})=>railText(rail)))].join(" / ")),
          [...new Set(routes.map(({partner}) => partner))].map((partner)=>`<a href="${partnerUrl(partner)}">${html(partner.name)}</a>`).join(", "),badge()];
      }),true);
}

function railsPage() {
  const rails = [...new Set(allRoutes.map(({rail}) => rail))].sort((a,b)=>railText(a).localeCompare(railText(b)));
  return heading("rails",tr("Review collection routes documented by providers or confirmed for SC accounts.","查看合作方公开或 SC 账户已确认的币种与收款通道组合。")) +
    table([tr("Rail","通道"),tr("Collection currencies","收款币种"),tr("Payout availability","付款可用性"),tr("Check candidate routes","查询候选路径")],
      rails.map((rail) => {
        const currencies = [...new Set(allRoutes.filter((route) => route.rail === rail).map(({currency}) => currency))];
        return [html(railText(rail)),html(currencies.join(", ")),badge(),`<a href="#finder?${new URLSearchParams({rail})}">${tr("Open finder","打开查询")}</a>`];
      }),true);
}

function assetsPage() {
  const documented = partners.filter((partner) => partnerText(partner,"settlement"));
  return heading("assets",tr("Review public conversion and settlement capabilities. Confirm each asset and network for the specific customer route.","查看公开兑换与结算能力，逐路径确认客户可用的资产与网络。")) +
    table([tr("Provider","服务商"),tr("Public documentation","公开能力说明"),tr("Route-level asset and network","具体路径的币与链"),tr("Sales availability","销售可用性")],
      [...documented.map((partner)=>[partner,partnerText(partner,"settlement")]),...adjacent.map((partner)=>[partner,tr(adjacentNotes[partner.name],partner.note)])]
        .map(([partner,note])=>[`<a href="${partnerUrl(partner)}">${html(partner.name)}</a>`,html(note),badge(),badge()]),true);
}

function pricing() {
  return heading("pricing",tr("Commercial terms depend on the contracted entity and the exact currency, rail and settlement route.","商业条件取决于签约主体以及具体币种、通道与结算路径。")) +
    table([tr("Commercial item","商业项目"),tr("SC confirmed value","SC 确认值")],
      [...matrixGroups.find(({id}) => id === "pricing").columns,["eta","Settlement time and cut-off","到账时效与截单时间"]]
        .map((item)=>[html(tr(item[1],item[2])),badge()]),true);
}

function guide() {
  const steps = [
    [tr("Capture the customer requirement","确认客户需求"),tr("Record legal entity, jurisdiction, funding currency, payer name and relationship, required VA and target asset/network.","记录法人主体、司法辖区、币种、付款人及关系、VA 要求与目标币种和链。")],
    [tr("Find a documented route","查询有依据的路径"),tr("Use Product Finder to match currency and rail, then open the provider record to review ownership and payer restrictions.","使用产品查询匹配币种和通道，再查看合作方资料里的账户归属和来款限制。")],
    [tr("Confirm what can be promised","确认可对外承诺的内容"),tr("Check SC approval and Sales Availability for that specific route. Validate fees, limits, timing and wallet delivery before quoting.","查看该路径的 SC 获批及销售可用性。报价前确认费用、限额、时效及钱包交付。")],
  ];
  return heading("guide",tr("Use the same route record for sales, technical delivery and compliance review.","销售、技术交付及合规评审共同核对同一条路径。")) +
    `<section class="panel"><div class="cards">${steps.map(([title,text])=>`<article class="card"><h3>${title}</h3><p>${text}</p></article>`).join("")}</div>
    <div class="actions" style="margin-top:14px">${link("#finder",tr("Open Product Finder","打开产品查询"),"primary")}</div></section>`;
}

const views = { overview, products:catalogue, finder, partners:directory, matrix, coverage, rails:railsPage, assets:assetsPage, pricing, guide };

function render(focus = false) {
  const [segment, sub] = current();
  const [candidate,query] = segment.split("?");
  const requested = {query:"finder",review:"guide"}[candidate] || candidate;
  const id = Object.hasOwn(views,requested) ? requested : "overview";
  const item = navigation.find(([key]) => key === id);
  let view = views[id];
  const partner = id === "partners" && [...partners,...adjacent].find(({name}) => slug(name) === sub);
  const product = id === "products" && productCatalogue.find(({id:productId}) => productId === sub);
  if (partner) view = () => partnerDetails(partner);
  if (product) view = () => productDetails(product);
  if (id === "finder" && state.finderHash !== location.hash) {
    state.finderHash = location.hash;
    state.finder = Object.fromEntries(new URLSearchParams(query));
  }
  document.documentElement.lang = tr("en","zh-CN");
  document.title = label(item) + " | Sentre Cloud Product Intelligence";
  byId("breadcrumb").textContent = partner?.name || (product ? local(product.name) : label(item));
  document.querySelector(".skip").textContent = tr("Skip to content","跳至正文");
  document.querySelectorAll('[data-label="workspace"]').forEach((node) => node.textContent = tr("Workspace","工作区"));
  document.querySelectorAll('[data-label="internal"]').forEach((node) => node.textContent = internal());
  byId("navigation").setAttribute("aria-label",tr("Main navigation","主导航"));
  byId("menu").setAttribute("aria-label",tr("Toggle navigation","展开或关闭导航"));
  byId("navigation").innerHTML = [navigation.slice(0,5),navigation.slice(5)].map((group) =>
    `<div class="nav-group">${group.map((entry) => `<a class="nav-link" href="#${entry[0]}"${id === entry[0] ? ' aria-current="page"' : ""}><span class="glyph" aria-hidden="true">${entry[1]}</span>${html(label(entry))}</a>`).join("")}</div>`
  ).join("");
  for (const button of byId("language").children) button.setAttribute("aria-pressed", String(button.dataset.language === state.lang));
  byId("main").innerHTML = view();
  if (id === "matrix") renderMatrix();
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
  const { language, matrixGroup, profile, presetCurrency, presetRail, finderReset } = button.dataset;
  if (language) {
    state.lang = language;
    try { localStorage.setItem("sc-language",language); } catch { /* Optional preference persistence. */ }
    render();
  } else if (button.id === "menu") {
    button.setAttribute("aria-expanded",String(byId("sidebar").classList.toggle("open")));
  } else if (matrixGroup) {
    state.matrix.group = matrixGroup;
    render();
    document.querySelector('[data-matrix-group="' + matrixGroup + '"]').focus();
  } else if (profile) {
    state.profile = profile;
    render();
    document.querySelector('[data-profile="' + profile + '"]').focus();
  } else if (presetCurrency || finderReset !== undefined) {
    state.finder = presetCurrency ? {currency:presetCurrency,rail:presetRail} : {};
    render();
    byId("finder-form").elements.currency.focus();
  }
});

document.addEventListener("input",(event) => {
  if (event.target.id === "partner-search") {
    state.directory = event.target.value;
    renderDirectory();
  }
  if (event.target.id === "matrix-search") {
    state.matrix.search = event.target.value;
    renderMatrix();
  }
});

document.addEventListener("change",(event) => {
  if (event.target.closest("#matrix-controls") && event.target.tagName === "SELECT") {
    state.matrix[event.target.name] = event.target.value;
    renderMatrix();
  }
  if (event.target.closest("#finder-form")) {
    const name = event.target.name;
    state.finder[name] = event.target.value;
    if (name === "currency") {
      if (!allRoutes.some(({currency,rail}) => (!state.finder.currency || currency === state.finder.currency) && rail === state.finder.rail)) {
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
  state.profile = "overview";
  closeMenu();
  render(true);
});
render();
