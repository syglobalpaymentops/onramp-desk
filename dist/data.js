"use strict";

function paths(currency, rails, conditions = {}) {
  return rails.map((rail) => ({ currency, rail, ...conditions }));
}

const onrampData = {
  partners: [
    {
      name: "Bridge",
      entity: "Sentre Cloud Pty Ltd",
      coreProduct: ["Virtual Account & Fiat On-Ramp / Off-Ramp", "虚拟账户与法币入金／出金"],
      onboarding: true,
      account: "USD / EUR 虚拟账户在开户范围内，GBP VA 待确认。",
      payer: "EEA 条款列有第三方汇入虚拟 IBAN 的场景；其他通道待确认",
      settlement: "公开案例支持 USD 转 USDC；可用币、链与钱包类型按路径核对",
      capabilities: {
        onramp: { provider: { status: "supported", detail: ["Fiat funding with conversion to a configured destination", "支持法币入金后转换至指定目的地"] } },
        usdc: { provider: { status: "conditional", detail: ["Published USD-to-USDC use case; confirm corridor and network", "公开案例为 USD 转 USDC；路径及链待确认"] } },
      },
      next: "核对签约实体下可开的 VA、收款抬头、各通道第三方付款政策和稳定币交付配置。",
      routes: [
        ...paths("USD", ["ACH", "FedNow", "Wire"], { va: true }),
        ...paths("EUR", ["SEPA"], { va: true, note: "EEA 条款列有第三方来款场景，具体客户及权限待确认。" }),
        ...paths("GBP", ["Faster Payments"], { vaPending: true }),
      ],
      sources: [
        ["Bridge · 虚拟账户与支付通道", "https://bridge.xyz/learn/stablecoin-orchestration-how-to-exercise-fast-scalable-global-payments"],
        ["Bridge · EEA 服务条款", "https://bridge.xyz/legal/eea-user-terms/bridge-building-s-a"],
      ],
    },
    {
      name: "Clear Junction",
      entity: "Sentre Cloud Pty Ltd",
      onboarding: true,
      account: "GBP / EUR vIBAN 挂在机构名下的主账户",
      payer: "可按获准客户分配 vIBAN；实际付款人限制待确认",
      settlement: "公开资料列出合格链上结算选项；到账资产与链待确认",
      capabilities: {
        issuance: { provider: { status: "supported", detail: ["API-managed virtual IBANs", "可通过 API 管理虚拟 IBAN"] } },
      },
      next: "确认客户分配模式、允许付款人、SEPA Instant / FPS 可开通范围及稳定币交付责任。",
      routes: [
        ...paths("GBP", ["Faster Payments", "CHAPS", "SWIFT", "BACS"], { va: true, named: false }),
        ...paths("EUR", ["SEPA", "SEPA Instant"], { va: true, named: false }),
      ],
      sources: [
        ["Clear Junction · 虚拟 IBAN", "https://clearjunction.com/products/virtual-iban-accounts/"],
        ["Clear Junction · 多币种及 SWIFT", "https://clearjunction.com/products/multi-currency-payments-infrastructure/"],
        ["Clear Junction · 法币及链上能力", "https://clearjunction.com/products/capabilities/"],
      ],
    },
    {
      name: "BVNK",
      entity: "Sentre Cloud Pty Ltd",
      coreProduct: ["Virtual Account & Fiat On-Ramp", "虚拟账户与法币入金"],
      onboarding: true,
      account: "开户范围为 USD / EUR 虚拟账户。账户抬头、候选通道与实际启用范围待确认。",
      payer: "付款人和交易对手范围待确认。",
      settlement: "法币入金后的稳定币、交付链和钱包配置待确认。",
      next: "完成开户后逐项确认 USD / EUR 虚拟账户及入金通道的启用范围。",
      routes: [
        ...paths("USD", ["ACH", "Fedwire", "FedNow", "RTP"], { va: true }),
        ...paths("EUR", ["SEPA"], { va: true }),
        ...["USD", "EUR"].flatMap((currency) => paths(currency, ["SWIFT"], { va: true })),
      ],
      sources: [
        ["BVNK · VA 产品说明", "https://docs.bvnk.com/bvnk/use-cases/virtual-accounts/va-overview/"],
        ["BVNK · VA 来款", "https://docs.bvnk.com/bvnk/use-cases/virtual-accounts/receive-fiat-pay-ins"],
        ["BVNK · 支付通道", "https://docs.bvnk.com/bvnk/references/payment-methods/"],
      ],
    },
    {
      name: "Cybrid",
      entity: "Prime Centauri, Inc.",
      coreProduct: ["Named Virtual Account & Fiat On-Ramp / Off-Ramp", "同名虚拟账户与法币入金／出金"],
      onboarding: true,
      account: "USD / CAD 同名虚拟账户在开户范围内，具体开通权限待确认。",
      next: "逐项核对候选通道的币种、入金和出金权限。",
      routes: [
        ...paths("USD", ["ACH", "FedNow", "RTP", "Domestic Wire"], { va: true, named: true }),
        ...paths("CAD", ["EFT", "Interac e-Transfer"], { va: true, named: true }),
      ],
      sources: [["Cybrid · 用户协议", "https://cybrid.xyz/hubfs/Legal/Cybrid_User_Agreement.pdf"]],
    },
    {
      name: "Equals Money",
      account: "企业多币种 IBAN；终端客户 VA 待确认",
      next: "确认签约实体、EUR 账户与第三方经营款、可开终端客户 VA，以及能否与稳定币交付伙伴拼接。",
      routes: paths("EUR", ["SEPA Instant"], { note: "公开资料称企业多币种 IBAN 可实时接收 EUR 付款。" }),
      sources: [
        ["Equals · 多币种企业账户", "https://equalsmoney.com/business-accounts/multi-currency-business-account"],
        ["Equals · SEPA 入金说明", "https://equalsmoney.com/blog/equals-money-has-joined-sepa"],
      ],
    },
    {
      name: "GLDB",
      aliases: ["GLBank"],
      entity: "Sentre Cloud Pty Ltd",
      va: false,
      accountOpened: true,
      account: "已开户，支持 USD / SGD 的 SWIFT 收款。",
      routes: ["USD", "SGD"].flatMap((currency) => paths(currency, ["SWIFT"], { collectionConfirmed: true })),
      sources: [["GLDB · 企业开户与支持", "https://www.glbank.com/support"]],
    },
    {
      name: "Lorum",
      account: "公开提供具名虚拟账户、客户主账户及托管等账户结构",
      next: "确认客户账户命名规则、各币种启用条件、付款人模型及稳定币结算是否由另一伙伴负责。",
      routes: [
        ...paths("USD", ["ACH", "Fedwire"], { va: true, named: true, note: "具名账户；ACH / Fedwire 取决于启用范围。" }),
        ...paths("EUR", ["SEPA"], { va: true, named: true }),
        ...paths("GBP", ["Faster Payments", "SWIFT"], { va: true, named: true }),
        ...paths("AED", ["本地银行转账"], { va: true, named: true }),
      ],
      sources: [["Lorum · 虚拟 IBAN 与各币种入金通道", "https://www.lorum.com/virtual-ibans"]],
    },
    {
      name: "MetaComp",
      account: "StableX 公开资料列多币种结算能力；VA 待确认",
      rails: "公开列 SWIFT 与稳定币路由；逐币种入金组合待确认",
      settlement: "StableX 列法币与稳定币转换；具体币、链与托管安排待确认",
      next: "确认开户产品是 StableX 或 CAMP，索要按币种的收款通道、入金抬头及钱包交付配置。",
      routes: [],
      sources: [["MetaComp · StableX 与 CAMP", "https://www.mce.sg/"]],
    },
    {
      name: "Pave Bank",
      entity: "Sentre Cloud Pty Ltd",
      accountHolder: "Sentre Cloud Pty Ltd",
      va: false,
      account: "已确认的账户为多币种活期账户，支持 SWIFT 入金，无 VA。",
      otherAccountsOnboarding: true,
      settlement: "公开列数字资产银行能力；实际支持的资产、链和托管待确认",
      next: "补充在开户账户的币种，并核对第三方来款、客户准入以及稳定币交付条件。",
      routes: [
        "USD", "EUR", "AUD", "AED", "GEL", "AMD", "AZN", "CAD", "CHF", "CNY", "CZK", "DKK", "GBP",
        "HKD", "HUF", "JPY", "KWD", "KZT", "MXN", "PLN", "SEK", "SGD", "THB", "TRY", "ZAR",
      ].flatMap((currency) => paths(currency, ["SWIFT"], { currentAccount: true, collectionConfirmed: true })),
      sources: [["Pave Bank · 账户及结算", "https://pavebank.com/"]],
    },
    {
      name: "Ripple",
      account: "Collections 支持虚拟账户或独立充值地址",
      capabilities: {
        va: { provider: { status: "supported", detail: ["Ripple Collections", "Ripple Collections 产品"] } },
        api: { provider: { status: "supported", detail: ["Collections API", "Collections API"] } },
      },
      rails: "核对 Collections 的入金通道；Payments Direct 的资金配置单独确认",
      pobo: "Collections 有代收功能；COBO 签约模型及 POBO 权限待确认",
      settlement: "Collections 与 Payments Direct 路径分别核对资产、链与结算方向",
      next: "确认我方开户的是 Collections、Payments Direct 或两者，并索要币种、通道、账户抬头和结算配置。",
      routes: [],
      sources: [
        ["Ripple · Collections", "https://docs.ripple.com/products/collections"],
        ["Ripple · Payments Direct 资金配置", "https://docs.ripple.com/products/payments-direct-2/introduction/concepts/funding-methods"],
      ],
    },
    {
      name: "Victory Conquest",
      account: "公开列具名虚拟账户；各主体和市场的实开结构待确认",
      capabilities: {
        va: { provider: { status: "supported", detail: ["Named virtual accounts listed publicly", "公开资料列具名虚拟账户"] } },
      },
      rails: "公开列本地收付；币种与通道组合待确认",
      next: "确认签约主体、客户账户抬头、属地与币种清单、第三方资金权限及稳定币交付安排。",
      routes: [],
      sources: [["Victory Conquest · 虚拟账户", "https://www.victoryconquest.com/"]],
    },
  ],
  adjacent: [
    { name: "Stripe", note: "嵌入式法币入金。", url: "https://stripe.com/crypto-onramp" },
    { name: "Privy", note: "钱包及资金接入。", url: "https://www.privy.io/funding" },
    { name: "Circle Mint", note: "面向机构的稳定币铸造及赎回。", url: "https://www.circle.com/legal/user-agreement" },
  ],
};
