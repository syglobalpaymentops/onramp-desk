"use strict";

const navigation = [
  ["overview", "◈", "Overview", "总览"],
  ["finder", "⌕", "Collection Finder", "收款查询"],
  ["partners", "▦", "Partner Directory", "合作方目录"],
  ["rails", "⇄", "Payment Rails", "支付通道"],
  ["assets", "◇", "Digital Assets", "数字资产"],
  ["pricing", "≡", "Pricing & Limits", "费用与限额"],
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
    account: "USD and EUR virtual accounts. GBP VA is unconfirmed.",
    payer: "EEA terms describe payments from third parties into a virtual IBAN. Confirm applicability by corridor and customer.",
    settlement: "A published use case shows USD to USDC. Validate assets, networks and wallet types per route.",
  },
  "Clear Junction": {
    account: "GBP / EUR vIBANs associated with an institutional master account.",
    payer: "vIBAN allocation to eligible customers. Exact payer restrictions require confirmation.",
    settlement: "Public material describes eligible on-chain settlement options. Confirm assets and chains.",
  },
  BVNK: {
    account: "USD and EUR virtual accounts.",
    payer: "Payer and counterparty scope is pending confirmation.",
    settlement: "Stablecoin, settlement network and wallet configuration for each route are pending confirmation.",
  },
  Cybrid: {
    account: "USD and CAD named virtual accounts.",
  },
  "Equals Money": {
    account: "Multi-currency business IBAN. End-customer VA issuance is pending.",
  },
  GLDB: {
    account: "USD and SGD collection via SWIFT.",
  },
  Lorum: {
    account: "Named virtual accounts in USD, EUR, GBP and AED.",
  },
  "Pave Bank": {
    account: "Multi-currency current accounts receive funds via SWIFT without virtual accounts.",
    settlement: "Public materials describe digital-asset banking. Asset, network and custody permissions are pending.",
  },
  "Victory Conquest": {
    account: "USD dedicated virtual accounts with an omnibus or master account structure.",
  },
};

const adjacentNotes = {
  "Equals Money": "Card issuing and business payments",
  Privy: "Embedded wallet infrastructure",
};

const infrastructureCapabilities = {
  Privy: [
    [["In-app wallets", "应用内钱包"], ["Create and use blockchain wallets directly inside a web or mobile app.", "在网页或移动应用内创建和使用链上钱包。"]],
    [["Login and transaction signing", "登录与交易签名"], ["Integrate user authentication, key management, transaction signing and programmable wallet policies.", "接入用户登录、密钥管理、交易签名和可编程的钱包权限策略。"]],
    [["Wallet control", "钱包控制"], ["Configure user self-custody, service-controlled wallets or multi-party approvals.", "可配置用户自托管、应用方控制或多方审批。"]],
  ],
  "Equals Money": [
    [["Embedded card issuing", "嵌入式发卡"], ["Issue branded physical or virtual payment cards through an API and set spending limits.", "通过 API 发行自有品牌的实体卡或虚拟卡，并设置消费限额。"]],
    [["Multi-currency business accounts", "多币种企业账户"], ["Use multi-currency IBANs to hold balances and send or receive business payments.", "通过多币种 IBAN 管理余额及企业收付款。"]],
    [["Cross-border payments and FX", "跨境付款与换汇"], ["Send international payments through SWIFT or SEPA and convert currencies.", "通过 SWIFT 或 SEPA 发起跨境付款，并进行外汇兑换。"]],
  ],
};
