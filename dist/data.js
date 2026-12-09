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
      accountStage: "onboarding",
      account: "USD / EUR 虚拟账户，GBP VA 待确认。",
      payer: "EEA 条款列有第三方汇入虚拟 IBAN 的场景；其他通道待确认",
      settlement: "公开案例支持 USD 转 USDC；可用币、链与钱包类型按路径核对",
      capabilities: {
        onramp: { provider: { status: "supported", detail: ["Fiat funding with conversion to a configured destination", "支持法币入金后转换至指定目的地"] } },
        usdc: { provider: { status: "conditional", detail: ["Published USD-to-USDC use case; confirm corridor and network", "公开案例为 USD 转 USDC；路径及链待确认"] } },
      },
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
      accountStage: "onboarding",
      account: "GBP / EUR vIBAN 挂在机构名下的主账户",
      payer: "可按获准客户分配 vIBAN；实际付款人限制待确认",
      settlement: "公开资料列出合格链上结算选项；到账资产与链待确认",
      capabilities: {
        issuance: { provider: { status: "supported", detail: ["API-managed virtual IBANs", "可通过 API 管理虚拟 IBAN"] } },
      },
      routes: [
        ...paths("GBP", ["Faster Payments", "CHAPS", "SWIFT", "BACS"], { va: true, named: false }),
        ...paths("EUR", ["SEPA"], { va: true, named: false }),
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
      accountStage: "onboarding",
      account: "USD / EUR 虚拟账户。",
      payer: "付款人和交易对手范围待确认。",
      settlement: "法币入金后的稳定币、交付链和钱包配置待确认。",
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
      accountStage: "onboarding",
      account: "USD / CAD 同名虚拟账户。",
      routes: [
        ...paths("USD", ["ACH", "FedNow", "RTP", "Wire"], { va: true, named: true }),
        ...paths("CAD", ["EFT", "Interac e-Transfer"], { va: true, named: true }),
      ],
      sources: [["Cybrid · 用户协议", "https://cybrid.xyz/hubfs/Legal/Cybrid_User_Agreement.pdf"]],
    },
    {
      name: "Equals Money",
      infrastructure: true,
      accountStage: "onboarding",
      note: "发卡与企业支付",
      account: "企业多币种 IBAN；终端客户 VA 待确认",
      routes: paths("EUR", ["SEPA"], { note: "公开资料称企业多币种 IBAN 可实时接收 EUR 付款。" }),
      sources: [
        ["Equals · 嵌入式发卡", "https://equalsmoney.com/embedded/cards/card-issuing"],
        ["Equals · 多币种企业账户", "https://equalsmoney.com/business-accounts/multi-currency-business-account"],
        ["Equals · SEPA 入金说明", "https://equalsmoney.com/blog/equals-money-has-joined-sepa"],
      ],
    },
    {
      name: "GLDB",
      aliases: ["GLBank"],
      entity: "Sentre Cloud Pty Ltd",
      accountHolder: "Sentre Cloud Pty Ltd",
      va: false,
      accountStage: "open",
      account: "支持 USD / SGD 的 SWIFT 收款。",
      routes: ["USD", "SGD"].flatMap((currency) => paths(currency, ["SWIFT"])),
      sources: [["GLDB · 企业开户与支持", "https://www.glbank.com/support"]],
    },
    {
      name: "Lorum",
      entity: "Sentre Cloud Pty Ltd",
      coreProduct: ["Named Virtual Account & Fiat Collection", "同名虚拟账户与法币收款"],
      customerTypes: ["Individual / Corporate", "个人／企业"],
      accountStage: "onboarding",
      account: "USD、EUR、GBP、AED 同名虚拟账户。",
      routes: [
        ...paths("USD", ["ACH", "Fedwire"], { va: true, named: true }),
        ...paths("EUR", ["SEPA"], { va: true, named: true }),
        ...paths("GBP", ["Faster Payments", "CHAPS"], { va: true, named: true }),
        ...paths("AED", ["FTS", "IPP"], { va: true, named: true }),
      ],
      sources: [["Lorum · 虚拟 IBAN 与各币种入金通道", "https://www.lorum.com/virtual-ibans"]],
    },
    {
      name: "Pave Bank",
      entity: "Sentre Cloud Pty Ltd",
      accountHolder: "Sentre Cloud Pty Ltd",
      va: false,
      accountStage: "open",
      account: "多币种活期账户，支持 SWIFT 入金，无 VA。",
      settlement: "公开列数字资产银行能力；实际支持的资产、链和托管待确认",
      routes: [
        "USD", "EUR", "AUD", "AED", "GEL", "AMD", "AZN", "CAD", "CHF", "CNY", "CZK", "DKK", "GBP",
        "HKD", "HUF", "JPY", "KWD", "KZT", "MXN", "PLN", "SEK", "SGD", "THB", "TRY", "ZAR",
      ].flatMap((currency) => paths(currency, ["SWIFT"], { currentAccount: true })),
      sources: [["Pave Bank · 账户及结算", "https://pavebank.com/"]],
    },
    {
      name: "Victory Conquest",
      entity: "Sentre Cloud Pty Ltd",
      coreProduct: ["Dedicated Virtual Account & Fiat On-Ramp / Off-Ramp", "专属虚拟账户与法币入金／出金"],
      customerTypes: ["Individual / Corporate", "个人／企业"],
      accountStage: "open",
      account: "USD 专属虚拟账户，采用归集／主账户结构。",
      accountStructure: "Omnibus / Master Account",
      stablecoins: ["USDT", "USDC"],
      routes: paths("USD", ["ACH", "Fedwire"], { va: true }),
      sources: [["Victory Conquest · 虚拟账户", "https://www.victoryconquest.com/"]],
    },
  ],
  adjacent: [
    { name: "Privy", note: "嵌入式钱包基础设施", url: "https://www.privy.io/user-wallets" },
  ],
};
