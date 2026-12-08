"use strict";

const navigation = [
  ["overview", "◈", "Overview", "总览"],
  ["products", "▤", "Product Catalogue", "产品目录"],
  ["finder", "⌕", "Product Finder", "产品查询"],
  ["partners", "▦", "Partner Directory", "合作方目录"],
  ["matrix", "▥", "Capability Matrix", "能力矩阵"],
  ["coverage", "◎", "Global Coverage", "全球覆盖"],
  ["rails", "⇄", "Payment Rails", "支付通道"],
  ["assets", "◇", "Digital Assets", "数字资产"],
  ["pricing", "≡", "Pricing & Limits", "费用与限额"],
  ["guide", "▣", "Sales Guide", "销售指引"],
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

const matrixGroups = [
  { id: "accounts", name: ["Accounts", "账户"], columns: [
    ["account", "VA structure", "VA 结构"], ["va", "Virtual account", "虚拟账户"], ["named", "Named end-customer VA", "终端客户同名 VA"],
    ["individual", "Individual VA", "个人 VA"], ["corporate", "Corporate VA", "企业 VA"], ["multiAccount", "Multi-currency account", "多币种账户"],
    ["iban", "Dedicated IBAN", "独立 IBAN"], ["localDetails", "Local bank details", "本地账户资料"], ["fbo", "FBO account", "FBO 账户"],
    ["pooled", "Pooled account", "归集账户"], ["issuance", "API account issuance", "API 开户"],
  ] },
  { id: "currencies", name: ["Currencies", "币种"], columns: [
    ["currencies", "Collection currencies", "收款币种"], ["payoutCurrencies", "Payout currencies", "付款币种"],
    ["vaCurrencies", "VA currencies", "VA 币种"], ["fxCurrencies", "FX availability", "换汇币种"],
  ] },
  { id: "rails", name: ["Payment Rails", "支付通道"], columns: [
    ["collection", "Collection rails", "收款通道"], ["payout", "Payout rails", "付款通道"],
  ] },
  { id: "assets", name: ["Digital Assets", "数字资产"], columns: [
    ["settlement", "Settlement capability", "结算能力"], ["onramp", "Fiat on-ramp", "法币入金"], ["offramp", "Fiat off-ramp", "法币出金"],
    ["usdc", "USDC", "USDC"], ["usdt", "USDT", "USDT"], ["conversion", "Stablecoin conversion", "稳定币兑换"],
    ["automatic", "Automatic conversion", "自动兑换"], ["external", "External wallet transfer", "外部钱包转账"],
    ["embeddedWallet", "Embedded wallet", "嵌入式钱包"], ["custody", "Custodial wallet", "托管钱包"], ["nonCustody", "Non-custodial wallet", "非托管钱包"],
  ] },
  { id: "chains", name: ["Networks", "区块链网络"], columns: [
    ["usdcChain", "USDC networks", "USDC 支持链"], ["usdtChain", "USDT networks", "USDT 支持链"], ["otherChain", "Other asset networks", "其他资产支持链"],
  ] },
  { id: "eligibility", name: ["Customer Eligibility", "客户准入"], columns: [
    ["individualCustomer", "Individuals", "个人客户"], ["businessCustomer", "Businesses", "企业客户"],
    ["wholesaleCustomer", "Wholesale / HNW", "批发／高净值"], ["jurisdiction", "Eligible jurisdictions", "客户司法管辖区"],
    ["restrictedIndustry", "Restricted industries", "限制行业"], ["onboarding", "KYC / onboarding model", "KYC／开户模式"],
    ["holding", "Customer funds holding", "客户资金保管"],
  ] },
  { id: "restrictions", name: ["Payment Restrictions", "付款限制"], columns: [
    ["payer", "Collection rules", "来款规则"], ["first", "First-party collection", "第一方收款"], ["third", "Third-party collection", "第三方收款"],
    ["firstPayout", "First-party payout", "第一方付款"], ["thirdPayout", "Third-party payout", "第三方付款"],
    ["pobo", "POBO / COBO scope", "POBO／COBO 范围"],
  ] },
  { id: "pricing", name: ["Commercial Terms", "商业条件"], columns: [
    ["openingFee", "Account opening", "开户费"], ["vaFee", "VA issuance", "VA 开立费"], ["maintenanceFee", "Maintenance / minimum monthly", "月费／最低月费"],
    ["collectionFee", "Collection / payout", "收付费用"], ["fxSpread", "FX spread", "外汇点差"],
    ["cryptoFee", "Conversion / network fees", "兑换／网络费用"], ["balance", "Minimum balance", "最低余额"], ["limits", "Transaction and period limits", "单笔及周期限额"],
  ] },
  { id: "operations", name: ["Operations", "运营"], columns: [
    ["processing", "Processing / settlement time", "处理及结算时效"], ["cutoff", "Cut-off / weekends", "截单／周末"],
    ["tracking", "Tracking / confirmation", "追踪／凭证"], ["statements", "Statements", "对账单"],
    ["refund", "Returns / refunds / recalls", "退汇／退款／追回"],
  ] },
  { id: "integration", name: ["Integration", "集成"], columns: [
    ["api", "API / webhooks", "API／Webhook"], ["portal", "Portal", "操作后台"],
    ["whiteLabel", "White label / embedded", "白标／嵌入式"], ["model", "Referral / direct model", "推荐／直签模式"],
    ["sandbox", "Sandbox", "测试环境"], ["subAccount", "Sub-account management", "子账户管理"],
  ] },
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
    account: "VAs can be issued in the business or customer's name. Some SWIFT flows use pooled accounts.",
    payer: "Counterparty funding is documented. Confirm payer types and industry restrictions by rail.",
    settlement: "Public documentation describes fiat-to-crypto conversion. Confirm assets and chains per route.",
    next: "Confirm the embedded model, issuance markets, named versus pooled SWIFT structure, and eligible counterparties.",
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
    account: "Multi-currency operational and nominal accounts. VA naming and hierarchy are pending.",
    rails: "On-us settlement is described publicly. External funding currencies and rails are pending.",
    settlement: "Public materials describe digital-asset banking. Asset, network and custody permissions are pending.",
    next: "Confirm the contracting entity, nominal account beneficiary and funds ownership, external funding rails and digital asset permissions.",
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

const routeNotes = {
  "EEA 条款列有第三方来款场景，具体客户及权限待确认。": "EEA terms cover certain third-party payments. Confirm eligibility and permissions.",
  "公开多币种服务列有机构同名账户；USD vIBAN 需另行确认。": "Institution-named accounts are listed. Confirm USD vIBAN separately.",
  "存在独立与汇总 SWIFT 结构，终端客户抬头需按方案确认。": "Named and pooled SWIFT structures exist. Confirm the end-customer beneficiary title.",
  "公开资料称企业多币种 IBAN 可实时接收 EUR 付款。": "Public materials describe instant EUR receipt into business multi-currency IBANs.",
  "具名账户；ACH / Fedwire 取决于启用范围。": "Named account. ACH and Fedwire are subject to activation.",
};

const adjacentNotes = {
  Stripe: "Embedded fiat-to-crypto entry point. Confirm payment methods, assets and wallet delivery by market.",
  Privy: "Wallet and funding interface. Confirm underlying providers, wallet control and supported chains.",
  "Circle Mint": "Institutional minting and redemption. Confirm linked same-name bank accounts, rails and assets.",
};

const research = [
  ["Kevin", "Product & Commercial", "产品与商务", "Validate customer use cases, currency and rail combinations, beneficiary names, pricing, limits and sales language.", "确认客户场景、币种通道组合、账户抬头、费率、限额及销售话术。"],
  ["QQ", "IT, Cybersecurity & Wallet", "IT、网防与钱包", "Confirm API and production access, webhooks, reconciliation, returns, wallet controls and stablecoin delivery.", "确认 API 与生产权限、通知、对账、退汇、钱包控制和稳定币交付。"],
  ["David", "Legal, Regulatory & Compliance", "法务、监管与合规", "Confirm contracting entity, eligible regions, KYC/KYB, third-party payments, POBO/COBO and responsibilities for funds.", "确认签约主体、适用地区、KYC/KYB、第三方来款、POBO/COBO 及资金流责任。"],
];
