"use strict";

const navigation = [
  ["overview", "◈", "Overview", "总览"],
  ["products", "▤", "Product Catalogue", "产品目录"],
  ["finder", "⌕", "Collection Finder", "收款查询"],
  ["partners", "▦", "Partner Directory", "合作方目录"],
  ["rails", "⇄", "Payment Rails", "支付通道"],
  ["assets", "◇", "Digital Assets", "数字资产"],
  ["pricing", "≡", "Pricing & Limits", "费用与限额"],
];

const productCatalogue = [
  { id: "usd", currency: "USD", name: ["USD On-Ramp", "美元入金"], summary: ["Evaluate local USD collection via ACH or wire and subsequent stablecoin delivery.", "评估 ACH 或电汇美元收款及后续稳定币交付。"] },
  { id: "eur", currency: "EUR", name: ["EUR On-Ramp", "欧元入金"], summary: ["Compare SEPA and SEPA Instant with the available virtual IBAN structures.", "对比 SEPA、SEPA Instant 及对应的虚拟 IBAN 结构。"] },
  { id: "gbp", currency: "GBP", name: ["GBP On-Ramp", "英镑入金"], summary: ["Evaluate UK local funding via Faster Payments and account ownership requirements.", "评估 Faster Payments 本地入金及账户持有人要求。"] },
  { id: "aud", currency: "AUD", name: ["AUD On-Ramp", "澳元入金"], summary: ["Research local account issuance, NPP / PayID and eligible settlement paths.", "研究本地账户开立、NPP / PayID 和符合条件的结算路径。"] },
  { id: "other", name: ["Other Currency On-Ramp", "其他币种入金"], summary: ["Review additional public collection routes and confirm relevant markets.", "核对其他已公开的收款路径并确认适用市场。"] },
  { id: "va", account: "va", name: ["Virtual Account Solutions", "虚拟账户方案"], summary: ["Compare named, pooled and master-account virtual account models.", "比较同名、归集及主账户下的虚拟账户模式。"] },
  { id: "payments", name: ["Global Payment Solutions", "全球支付方案"], summary: ["Evaluate local collection, cross-border payment and international routing requirements.", "评估本地收款、跨境付款及国际转账路径要求。"] },
  { id: "settlement", name: ["Stablecoin Settlement", "稳定币结算"], summary: ["Map conversion, settlement assets and the delivery chain for each fiat route.", "按法币路径梳理兑换、结算资产与交付链。"] },
  { id: "wallets", name: ["Digital Wallet Solutions", "数字钱包方案"], summary: ["Assess external wallet delivery, embedded wallets and custody models.", "评估外部钱包交付、嵌入式钱包及托管模式。"] },
  { id: "embedded", name: ["Embedded Finance", "嵌入式金融"], summary: ["Evaluate API integration, onboarding responsibilities and operating models.", "评估 API 接入、开户责任及合作模式。"] },
];

const pricingRows = [
  ["Account opening", "开户费"],
  ["VA issuance", "VA 开立费"],
  ["Maintenance / minimum monthly", "月费／最低月费"],
  ["Collection / payout", "收付费用"],
  ["FX spread", "外汇点差"],
  ["Conversion / network fees", "兑换／网络费用"],
  ["Minimum balance", "最低余额"],
  ["Transaction and period limits", "单笔及周期限额"],
  ["Settlement time and cut-off", "到账时效与截单时间"],
];

// English notes mirror the existing research data. Missing evidence stays pending.
const englishPartnerData = {
  Bridge: {
    account: "Customer-specific VA. Beneficiary name varies by rail and needs confirmation.",
    payer: "EEA terms describe payments from third parties into a virtual IBAN. Confirm applicability by corridor and customer.",
    settlement: "A published use case shows USD to USDC. Validate assets, networks and wallet types per route.",
    next: "Confirm the contracting entity, VA account name, third-party rules by rail, and stablecoin delivery configuration.",
  },
  "Clear Junction": {
    account: "GBP / EUR vIBANs associated with an institutional master account.",
    payer: "vIBAN allocation to eligible customers. Exact payer restrictions require confirmation.",
    settlement: "Public material describes eligible on-chain settlement options. Confirm assets and chains.",
    next: "Confirm customer allocation, payer permissions, eligible SEPA Instant / FPS access and stablecoin settlement responsibilities.",
  },
  BVNK: {
    account: "USD and EUR virtual accounts are in scope for onboarding. Account title, potential rails and enablement remain pending.",
    payer: "Payer and counterparty scope is pending confirmation.",
    settlement: "Stablecoin, settlement network and wallet configuration for each route are pending confirmation.",
    next: "Confirm enablement of USD and EUR virtual accounts and each incoming rail after onboarding.",
  },
  Cybrid: {
    account: "Public terms describe a deposit account structure. VA issuance and account name are pending.",
    rails: "Public terms mention ACH and wire; production configuration is pending.",
    next: "Confirm the onboarding entity, FBO structure or named VA, ACH funding mode, third-party wire and USDC delivery networks.",
  },
  "Equals Money": {
    account: "Multi-currency business IBAN. End-customer VA issuance is pending.",
    next: "Confirm the contracting entity, EUR collection from third parties, end-customer VAs and potential stablecoin integration.",
  },
  GLBank: {
    account: "Public reference under Green Link Digital Bank (GLDB). Exact entity and sub-account model are pending.",
    next: "Match the entity against onboarding records, then confirm business accounts, VAs, client funds handling and stablecoin restrictions.",
  },
  Lorum: {
    account: "Public offering includes named virtual, client master and escrow accounts.",
    next: "Confirm beneficiary naming, currency-specific activation, payer arrangements and responsibility for stablecoin settlement.",
  },
  MetaComp: {
    account: "StableX lists multi-currency settlement. VA issuance is pending.",
    rails: "Public material lists SWIFT and stablecoin routing. Confirm collection combinations per currency.",
    settlement: "StableX describes fiat and stablecoin conversion. Assets, chains and custody are pending.",
    next: "Confirm whether the onboarding is for StableX or CAMP. Request collection details by currency, account title and wallet configuration.",
  },
  "Pave Bank": {
    account: "Confirmed multi-currency current accounts receive funds via SWIFT. Virtual account and sub-account issuance are pending confirmation.",
    settlement: "Public materials describe digital-asset banking. Asset, network and custody permissions are pending.",
    next: "Add the currencies for accounts still in onboarding. Confirm third-party funding, customer eligibility and stablecoin delivery conditions.",
  },
  Ripple: {
    account: "Collections lists virtual accounts or dedicated deposit addresses.",
    rails: "Confirm Collections funding rails. Check Payments Direct funding separately.",
    pobo: "Collections offers collection on behalf of customers. Confirm the COBO contract model and POBO scope.",
    settlement: "Confirm assets, networks and settlement directions separately for Collections and Payments Direct.",
    next: "Confirm which Ripple products are in scope and request currency, rail, beneficiary name and settlement configuration.",
  },
  "Victory Conquest": {
    account: "Public material lists named VAs. Confirm issuance by entity and market.",
    rails: "Local collection and payout are listed. Specific currency and rail pairs are pending.",
    next: "Confirm contracting entity, account title, market and currency coverage, third-party limits and stablecoin delivery.",
  },
};

const adjacentNotes = {
  Stripe: "Embedded fiat-to-crypto entry point. Confirm payment methods, assets and wallet delivery by market.",
  Privy: "Wallet and funding interface. Confirm underlying providers, wallet control and supported chains.",
  "Circle Mint": "Institutional minting and redemption. Confirm linked same-name bank accounts, rails and assets.",
};
