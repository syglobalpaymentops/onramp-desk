"use strict";

const { partners, adjacent } = onrampData;
const byId = (id) => document.getElementById(id);
const filters = byId("filters");
const dialog = byId("detail");
const allRoutes = partners.flatMap((partner) =>
  partner.routes.map((route) => ({ ...route, partner }))
);

function escapeHtml(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value).replace(/[&<>"']/g, (character) => entities[character]);
}

function badge(label, kind) {
  return `<span class="badge ${kind}">${label}</span>`;
}

function statusBadges(route) {
  return [
    badge("合作方公开支持", "verified"),
    route.approved ? badge("我方已获批", "verified") : badge("我方待确认", "pending"),
    route.sales ? badge("可承诺", "verified") : badge("销售未确认", "unknown"),
  ].join("");
}

function partnerButton(partner, label, className) {
  return `<button type="button" class="${className}" data-partner="${escapeHtml(partner.name)}">${escapeHtml(label)}</button>`;
}

function fillOptions(select, values) {
  select.replaceChildren(select.options[0], ...values.map((value) => new Option(value, value)));
}

function updateRailOptions() {
  const selectedRail = filters.elements.rail.value;
  const selectedCurrency = filters.elements.currency.value;
  const rails = allRoutes
    .filter((route) => !selectedCurrency || route.currency === selectedCurrency)
    .map((route) => route.rail);
  fillOptions(filters.elements.rail, [...new Set(rails)].sort());
  if (rails.includes(selectedRail)) filters.elements.rail.value = selectedRail;
}

function renderRoute(route) {
  const { partner, currency, rail } = route;
  return `<article class="result-row">
    <div><strong class="route-title">${escapeHtml(partner.name)}</strong><span>${escapeHtml(currency)} · ${escapeHtml(rail)}</span></div>
    <span class="route-note">${escapeHtml(route.note || partner.account)}</span>
    <div class="badges">${statusBadges(route)}</div>
    ${partnerButton(partner, "查看详情", "quiet")}
  </article>`;
}

function renderResults() {
  const { currency, rail, account, payer, sales } = Object.fromEntries(new FormData(filters));
  const matches = [];
  const conditional = [];
  for (const route of allRoutes) {
    if ((currency && currency !== route.currency) || (rail && rail !== route.rail) || (sales && !route.sales)) continue;
    const accountState = account === "named" ? route.named : account === "va" ? route.va : true;
    const payerState = payer ? route[payer] : true;
    if (accountState === false || payerState === false) continue;
    (accountState && payerState ? matches : conditional).push(route);
  }
  byId("result-count").textContent = `${matches.length} 条符合已知条件的路径 · ${conditional.length} 条需要补充确认`;
  const empty = sales ? "当前暂无已确认可承诺的路径。" : "当前筛选没有公开资料可匹配的路径。可清除部分条件后重试。";
  const main = matches.length
    ? `<div class="result-group">${matches.map(renderRoute).join("")}</div>`
    : `<p class="empty">${empty}</p>`;
  const more = conditional.length
    ? `<details class="supplementary" open><summary>查看 ${conditional.length} 条条件待确认路径</summary><div class="result-group">${conditional.map(renderRoute).join("")}</div></details>`
    : "";
  byId("results").innerHTML = main + more;
}

function routeSummary(routes) {
  const currencies = Map.groupBy(routes, (route) => route.currency);
  return [...currencies].map(([currency, paths]) =>
    `${currency} ${paths.map(({ rail }) => rail).join(" / ")}`
  ).join("；");
}

function renderPartners() {
  byId("partners").innerHTML = partners.map((partner) => `<tr>
    <th scope="row">${partnerButton(partner, partner.name, "partner-link")}</th>
    <td>${escapeHtml(partner.account)}</td>
    <td>${escapeHtml(routeSummary(partner.routes) || partner.rails || "具体组合待确认")}</td>
    <td>${escapeHtml(partner.payer || "待确认")}</td>
    <td>${escapeHtml(partner.pobo || "待确认")}</td>
    <td>${escapeHtml(partner.settlement || "待确认")}</td>
    <td>${badge("开户中", "pending")}</td>
  </tr>`).join("");
  byId("adjacent").innerHTML = adjacent.map((item) =>
    `<article><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.note)}</p><a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">官方产品资料</a></article>`
  ).join("");
}

function showDetails(partner) {
  const fields = {
    "VA / 账户": partner.account,
    "入金组合": routeSummary(partner.routes) || partner.rails || "待确认",
    "付款人": partner.payer || "第一方与第三方权限待确认",
    "POBO / COBO": partner.pobo || "待确认",
    "稳定币 / 链": partner.settlement || "待确认",
    "我方获批": "开户中，具体已获批权限待录入",
    "销售口径": "待内部确认",
    "下一轮确认": partner.next,
  };
  const sources = partner.sources.map(([label, url]) =>
    `<li><a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a></li>`
  ).join("");
  byId("detail-body").innerHTML = `<h2 id="detail-title">${escapeHtml(partner.name)}</h2>
    <dl class="detail-list">${Object.entries(fields).map(([key, value]) =>
      `<dt>${key}</dt><dd>${escapeHtml(value)}</dd>`).join("")}</dl>
    <h3>公开依据</h3><ul class="sources">${sources}</ul>`;
  dialog.showModal();
}

const presets = {
  usd: ["USD", "ACH"],
  eur: ["EUR", "SEPA"],
  gbp: ["GBP", "Faster Payments"],
};

fillOptions(filters.elements.currency, [...new Set(allRoutes.map(({ currency }) => currency))].sort());
updateRailOptions();
byId("partner-count").textContent = partners.length;
byId("route-count").textContent = allRoutes.length;
byId("sales-count").textContent = allRoutes.filter((route) => route.sales).length;
renderPartners();
renderResults();

filters.addEventListener("change", (event) => {
  if (event.target.name === "currency") updateRailOptions();
  renderResults();
});
filters.addEventListener("submit", (event) => event.preventDefault());
byId("reset").addEventListener("click", () => {
  filters.reset();
  updateRailOptions();
  renderResults();
});
document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.partner) showDetails(partners.find(({ name }) => name === button.dataset.partner));
  if (button.dataset.preset) {
    filters.reset();
    const [currency, rail] = presets[button.dataset.preset];
    filters.elements.currency.value = currency;
    updateRailOptions();
    filters.elements.rail.value = rail;
    renderResults();
  }
});
