import { useState, useEffect, useRef, useCallback, useMemo } from "react";

// ═══════════════════════════════════════════
// WealthHQ v6 — Multi-Market Investment Platform
// ═══════════════════════════════════════════

const PROVERBS = [
  "A tree is straightened while it is still young. — Akan proverb",
  "Little by little, the bird builds its nest. — Igbo proverb",
  "If you want to go fast, go alone. If you want to go far, go together. — African proverb",
  "The best time to plant a tree was 20 years ago. The second best time is now. — African proverb",
  "Patience can cook a stone. — Hausa proverb",
  "However long the night, the dawn will break. — African proverb",
  "Wealth, if you use it, comes to an end; learning, if you use it, increases. — Swahili proverb",
];

const NGN_TO_EUR = 0.00055;

// ═══════════════════════════════════════════
// PORTFOLIO DATA
// ═══════════════════════════════════════════
const GLOBAL_POSITIONS = [
  { ticker: "VWRP", name: "Vanguard FTSE All-World", value: 470.66, pnl: -1.32, category: "ETF", sector: "Global Equity", pe: null, mcap: "N/A", div: "1.8%", range52: "€85-€115", fcf: "N/A", rev: "N/A", desc: "Tracks the FTSE All-World Index covering 90%+ of global investable market cap.", about: "Vanguard flagship global equity ETF. 3,700+ holdings across developed and emerging markets." },
  { ticker: "VUAG", name: "Vanguard S&P 500 ACC", value: 294.23, pnl: -2.42, category: "ETF", sector: "US Equity", pe: null, mcap: "N/A", div: "0%", range52: "€70-€95", fcf: "N/A", rev: "N/A", desc: "Accumulating S&P 500 tracker. Reinvests dividends automatically.", about: "Low-cost access to the 500 largest US companies. Accumulating share class." },
  { ticker: "VFEG", name: "Vanguard FTSE EM", value: 76.07, pnl: -2.26, category: "ETF", sector: "Emerging Markets", pe: null, mcap: "N/A", div: "2.5%", range52: "€42-€56", fcf: "N/A", rev: "N/A", desc: "Emerging markets equity exposure across China, India, Brazil, and more.", about: "Covers large and mid-cap stocks across 25+ emerging markets." },
  { ticker: "SGLN", name: "iShares Physical Gold", value: 221.28, pnl: 1.96, category: "Commodity", sector: "Precious Metals", pe: null, mcap: "N/A", div: "0%", range52: "€38-€52", fcf: "N/A", rev: "N/A", desc: "Physical gold-backed ETC. Inflation hedge and safe haven asset.", about: "Each share represents ownership of allocated gold bars stored in JP Morgan vaults." },
  { ticker: "SSLN", name: "iShares Physical Silver", value: 114.21, pnl: -12.01, category: "Commodity", sector: "Precious Metals", pe: null, mcap: "N/A", div: "0%", range52: "€10-€16", fcf: "N/A", rev: "N/A", desc: "Physical silver-backed ETC. Industrial and monetary metal exposure.", about: "Tracks the silver spot price. More volatile than gold with industrial demand drivers." },
  { ticker: "RGLD", name: "Royal Gold", value: 170.96, pnl: 8.34, category: "Stock", sector: "Precious Metals", pe: 32, mcap: "$9.8B", div: "1.1%", range52: "$115-$172", fcf: "$320M", rev: "$605M", desc: "Gold royalty and streaming company. Asset-light exposure to gold mining.", about: "Owns royalties on 40+ producing mines globally. No direct mining costs." },
  { ticker: "SOFI", name: "SoFi Technologies", value: 173.04, pnl: -7.74, category: "Stock", sector: "Fintech", pe: 95, mcap: "$15B", div: "0%", range52: "$7-$18", fcf: "-$50M", rev: "$2.1B", desc: "Digital financial services platform. Banking, lending, investing, insurance.", about: "Neobank growing deposits rapidly. Student loan refinancing roots, now full banking charter." },
  { ticker: "NVDA", name: "NVIDIA Corporation", value: 210.02, pnl: -2.27, category: "Stock", sector: "AI/Semiconductors", pe: 55, mcap: "$2.8T", div: "0.03%", range52: "$75-$153", fcf: "$28B", rev: "$80B", desc: "Dominant AI chip maker. Data centre GPUs power most AI training globally.", about: "Controls 80%+ of AI training GPU market. Blackwell architecture driving next growth wave." },
  { ticker: "PLTR", name: "Palantir Technologies", value: 120.87, pnl: -6.0, category: "Stock", sector: "AI/Software", pe: 200, mcap: "$150B", div: "0%", range52: "$20-$125", fcf: "$800M", rev: "$2.8B", desc: "AI-powered data analytics for government and enterprise. AIP platform.", about: "Founded by Peter Thiel. Government intelligence roots. Commercial AI platform (AIP) accelerating." },
  { ticker: "CRWD", name: "CrowdStrike Holdings", value: 25.99, pnl: 0.43, category: "Stock", sector: "Cybersecurity", pe: 700, mcap: "$75B", div: "0%", range52: "$200-$400", fcf: "$1B", rev: "$3.6B", desc: "Cloud-native cybersecurity leader. Falcon platform for endpoint protection.", about: "Leader in endpoint detection and response. Post-outage recovery showing resilience." },
  { ticker: "AAPL", name: "Apple Inc.", value: 68.59, pnl: -3.05, category: "Stock", sector: "Big Tech", pe: 28, mcap: "$3.4T", div: "0.5%", range52: "$165-$237", fcf: "$110B", rev: "$390B", desc: "Consumer electronics, software, services. iPhone, Mac, iPad, Services.", about: "World's most valuable company. Services revenue growing faster than hardware." },
  { ticker: "AMZN", name: "Amazon.com", value: 65.75, pnl: -3.56, category: "Stock", sector: "Big Tech", pe: 45, mcap: "$2T", div: "0%", range52: "$150-$230", fcf: "$35B", rev: "$620B", desc: "E-commerce, cloud (AWS), advertising, AI. AWS is profit engine.", about: "AWS dominates cloud. Advertising growing 20%+ YoY. AI integration across all business lines." },
  { ticker: "GOOGL", name: "Alphabet Inc.", value: 106.11, pnl: 5.88, category: "Stock", sector: "Big Tech", pe: 22, mcap: "$2.1T", div: "0.5%", range52: "$130-$195", fcf: "$70B", rev: "$340B", desc: "Search, YouTube, Cloud, Waymo, DeepMind. Advertising revenue dominant.", about: "Google Search + YouTube + Cloud. Gemini AI models competing with OpenAI." },
  { ticker: "MSFT", name: "Microsoft Corporation", value: 104.88, pnl: -12.89, category: "Stock", sector: "Big Tech", pe: 32, mcap: "$3.1T", div: "0.8%", range52: "$360-€470", fcf: "$65B", rev: "$240B", desc: "Azure cloud, Office 365, Windows, Copilot AI, LinkedIn, Xbox.", about: "Azure growing 30%+. Copilot AI embedded across Office suite. OpenAI partnership." },
  { ticker: "META", name: "Meta Platforms", value: 60.0, pnl: -15.17, category: "Stock", sector: "Big Tech", pe: 24, mcap: "$1.4T", div: "0.4%", range52: "$430-€630", fcf: "$50B", rev: "$160B", desc: "Facebook, Instagram, WhatsApp, Reality Labs (VR/AR), AI.", about: "3.2B daily active users. Massive AI investment. Threads growing. Reality Labs long-term bet." },
  { ticker: "TSLA", name: "Tesla Inc.", value: 51.06, pnl: -21.33, category: "Stock", sector: "EV/Energy", pe: 60, mcap: "$800B", div: "0%", range52: "$140-€415", fcf: "$4B", rev: "$96B", desc: "Electric vehicles, energy storage, solar, FSD autonomy, Optimus robot.", about: "Leading EV manufacturer. Robotaxi and Optimus robot are next growth chapters." },
  { ticker: "MU", name: "Micron Technology", value: 33.55, pnl: -12.33, category: "Stock", sector: "Semiconductors", pe: 18, mcap: "$110B", div: "0.5%", range52: "$80-€155", fcf: "$3B", rev: "$25B", desc: "Memory and storage chips (DRAM, NAND). AI server memory demand driver.", about: "HBM (High Bandwidth Memory) for AI GPUs. Cyclical but current upcycle strong." },
  { ticker: "SMH", name: "VanEck Semiconductor ETF", value: 31.85, pnl: -2.06, category: "ETF", sector: "Semiconductors", pe: null, mcap: "N/A", div: "0.6%", range52: "$200-€280", fcf: "N/A", rev: "N/A", desc: "Top 25 US-listed semiconductor companies. NVDA, AVGO, TSM heavy.", about: "Concentrated semiconductor exposure. Heavily weighted toward AI chip makers." },
  { ticker: "WTAI", name: "WisdomTree AI ETF", value: 18.82, pnl: -3.39, category: "ETF", sector: "AI", pe: null, mcap: "N/A", div: "0.1%", range52: "$40-€58", fcf: "N/A", rev: "N/A", desc: "AI-focused ETF covering companies enabling or using AI technology.", about: "Broad AI ecosystem exposure beyond just chip makers." },
  { ticker: "AMD", name: "Advanced Micro Devices", value: 18.01, pnl: -2.7, category: "Stock", sector: "Semiconductors", pe: 35, mcap: "$180B", div: "0%", range52: "$115-€185", fcf: "$2.5B", rev: "$23B", desc: "CPUs, GPUs, data centre chips. MI300X competing with NVIDIA in AI.", about: "Competing for AI GPU share with MI300. Xilinx acquisition adding FPGA capability." },
  { ticker: "ISPY", name: "ProShares S&P 500 High Income", value: 13.16, pnl: 1.23, category: "ETF", sector: "Income", pe: null, mcap: "N/A", div: "10%+", range52: "$48-€55", fcf: "N/A", rev: "N/A", desc: "Covered call ETF on S&P 500. High monthly income distribution.", about: "Sells call options on S&P 500 holdings for premium income. Caps upside for yield." },
  { ticker: "O", name: "Realty Income Corp", value: 9.89, pnl: -0.9, category: "REIT", sector: "Real Estate", pe: 50, mcap: "$45B", div: "5.8%", range52: "$50-€65", fcf: "$3B", rev: "$5B", desc: "Monthly dividend REIT. Net lease retail and industrial properties.", about: "Pays dividends monthly. 650+ consecutive monthly dividends. Triple-net lease model." },
  { ticker: "HOOD", name: "Robinhood Markets", value: 9.89, pnl: -51.4, category: "Stock", sector: "Fintech", pe: 25, mcap: "$18B", div: "0%", range52: "$14-€45", fcf: "$500M", rev: "$2.4B", desc: "Commission-free trading platform. Crypto, options, Gold subscription.", about: "Retail trading pioneer. Crypto revenue growing. Gold subscription tier expanding." },
];

const NGX_POSITIONS = [
  { ticker: "MTNN", name: "MTN Nigeria", value: 228000, pnl: 18.41, units: 300, avgPrice: 760, category: "Telecom", sector: "Telecom", pe: 15, mcap: "₦4.6T", div: "₦15/share", range52: "₦195-₦780", fcf: "₦180B", rev: "₦2.8T", desc: "Largest telco in Nigeria. 80M+ subscribers. Data revenue accelerating.", about: "MTN Group subsidiary. Dominant mobile network. MoMo Agent fintech expansion." },
  { ticker: "SEPLAT", name: "Seplat Energy", value: 181998, pnl: 0.13, units: 20, avgPrice: 9099.9, category: "Oil & Gas", sector: "Energy", pe: 8, mcap: "₦1.8T", div: "5c+3.3c special", range52: "₦2,500-₦9,500", fcf: "₦120B", rev: "₦650B", desc: "Leading Nigerian independent E&P. Dual-listed (NGX + LSE).", about: "ANOH gas project transformational. Only dual-listed Nigerian E&P. Dollar-earning." },
  { ticker: "ZENITH", name: "Zenith Bank", value: 128853, pnl: 0.35, units: 1251, avgPrice: 103, category: "Banking", sector: "Banking", pe: 3, mcap: "₦1.2T", div: "₦4.50/share", range52: "₦25-₦106", fcf: "₦250B", rev: "₦1.5T", desc: "Tier-1 Nigerian bank. Strong capital adequacy and FX income.", about: "Consistently profitable. Strong digital banking. FX revaluation gains in 2024-25." },
  { ticker: "GTCO", name: "GTCO Holdings", value: 100000, pnl: 8.38, units: 800, avgPrice: 125, category: "Banking", sector: "Banking", pe: 3, mcap: "₦900B", div: "₦3.50/share", range52: "₦25-₦55", fcf: "₦200B", rev: "₦1.2T", desc: "Guaranty Trust Holding Company. Pan-African banking group.", about: "Most efficient bank by cost-to-income. Expanding across Africa. HabariPay fintech arm." },
  { ticker: "FIDELITY", name: "Fidelity Bank", value: 97920, pnl: -1.29, units: 5100, avgPrice: 19.2, category: "Banking", sector: "Banking", pe: 2, mcap: "₦350B", div: "₦1.20/share", range52: "₦5-₦22", fcf: "₦80B", rev: "₦600B", desc: "Mid-tier bank growing aggressively. SME and retail banking focus.", about: "Recapitalisation underway. Strong loan book growth. Digital banking investment." },
  { ticker: "NEM", name: "Nigerian Breweries", value: 77836, pnl: -3.62, units: 2440, avgPrice: 31.9, category: "Consumer", sector: "Consumer Goods", pe: 25, mcap: "₦250B", div: "₦0.50/share", range52: "₦25-₦40", fcf: "₦15B", rev: "₦600B", desc: "Heineken subsidiary. Largest brewer in Nigeria. Star, Gulder, Heineken brands.", about: "Dominant market share but margins pressured by FX and raw material costs." },
  { ticker: "DANGCEM", name: "Dangote Cement", value: 64800, pnl: -3.0, units: 80, avgPrice: 810, category: "Industrial", sector: "Building Materials", pe: 12, mcap: "₦5.5T", div: "₦30/share", range52: "₦290-₦840", fcf: "₦400B", rev: "₦2.2T", desc: "Africa's largest cement producer. Pan-African operations.", about: "Aliko Dangote's flagship. Dominant pricing power. Pan-African expansion ongoing." },
  { ticker: "NGXGROUP", name: "NGX Group", value: 41650, pnl: -2.92, units: 245, avgPrice: 170, category: "Financial Services", sector: "Capital Markets", pe: 15, mcap: "₦80B", div: "₦2/share", range52: "₦15-₦25", fcf: "₦5B", rev: "₦15B", desc: "Nigerian Exchange Group. Owns the stock exchange, clearing, depository.", about: "Monopoly on Nigerian equities trading. Benefits from market volume growth." },
  { ticker: "ARADEL", name: "Aradel Holdings", value: 36685, pnl: 0.85, units: 29, avgPrice: 1265, category: "Oil & Gas", sector: "Energy", pe: 5, mcap: "₦1.2T", div: "TBD", range52: "₦400-₦1,400", fcf: "₦80B", rev: "₦300B", desc: "Integrated energy company. Upstream oil production and power generation.", about: "Recently listed. Strong production assets. Oza oil field primary asset." },
  { ticker: "PRESCO", name: "Presco Plc", value: 31680, pnl: -5.06, units: 16, avgPrice: 1980, category: "Agriculture", sector: "Agriculture", pe: 8, mcap: "₦200B", div: "₦15/share", range52: "₦150-₦250", fcf: "₦30B", rev: "₦100B", desc: "Palm oil producer. Vertically integrated from plantation to refinery.", about: "Siat Group subsidiary. Largest palm oil refinery in Nigeria. Export revenue." },
  { ticker: "JAIZ", name: "Jaiz Bank", value: 30800, pnl: 2.61, units: 3080, avgPrice: 10, category: "Banking", sector: "Islamic Banking", pe: 8, mcap: "₦60B", div: "₦0.15/share", range52: "₦1.50-₦11", fcf: "₦8B", rev: "₦35B", desc: "Nigeria's first non-interest (Islamic) bank. Sharia-compliant banking.", about: "Growing niche. Expanding branch network. Sukuk and ethical finance." },
  { ticker: "OKOMU", name: "Okomu Oil Palm", value: 28240, pnl: 5.18, units: 16, avgPrice: 1765, category: "Agriculture", sector: "Agriculture", pe: 7, mcap: "₦170B", div: "₦12/share", range52: "₦130-₦200", fcf: "₦25B", rev: "₦80B", desc: "Palm oil and rubber producer. Export-oriented agribusiness.", about: "Socfinaf subsidiary. Premium plantation company. Dollar-earning exports." },
  { ticker: "LAFARGE", name: "Lafarge Africa", value: 15050, pnl: -5.76, units: 70, avgPrice: 215, category: "Industrial", sector: "Building Materials", pe: 10, mcap: "₦350B", div: "₦2/share", range52: "₦18-₦30", fcf: "₦40B", rev: "₦500B", desc: "Holcim subsidiary. Second largest cement producer in Nigeria.", about: "Restructured operations. Focused on Nigerian market. Margin recovery underway." },
  { ticker: "ETRANZACT", name: "E-Tranzact International", value: 8200, pnl: -4.18, units: 400, avgPrice: 20.5, category: "Fintech", sector: "Fintech", pe: 20, mcap: "₦15B", div: "₦0.30/share", range52: "₦2-₦25", fcf: "₦1B", rev: "₦8B", desc: "Payment technology company. Digital payments infrastructure.", about: "Legacy fintech. Government payment processing. Faces competition from newer players." },
];

const CRYPTO_POSITIONS = [
  { ticker: "BTC", name: "Bitcoin", value: 51.17, pnl: 2.34, units: 0.00085979, category: "Crypto", sector: "Layer 1", pe: null, mcap: "$1.8T", div: "0%", range52: "$38k-$100k", fcf: "N/A", rev: "N/A", desc: "Digital gold. Decentralised store of value. Limited to 21 million coins.", about: "First and largest cryptocurrency. Institutional adoption accelerating via spot ETFs." },
  { ticker: "ETH", name: "Ethereum", value: 15.66, pnl: 4.4, units: 0.00858862, category: "Crypto", sector: "Layer 1", pe: null, mcap: "$380B", div: "~3% staking", range52: "$2,200-$4,000", fcf: "N/A", rev: "N/A", desc: "Smart contract platform. DeFi, NFTs, Layer 2s all built on Ethereum.", about: "Proof of Stake. EIP-4844 reducing L2 costs. Pectra upgrade upcoming." },
  { ticker: "SOL", name: "Solana", value: 4.02, pnl: 0.5, units: 0.05715, category: "Crypto", sector: "Layer 1", pe: null, mcap: "$80B", div: "~7% staking", range52: "$80-$260", fcf: "N/A", rev: "N/A", desc: "High-speed Layer 1 blockchain. Low fees, high throughput.", about: "Fastest major blockchain. DePIN and meme coin activity driving usage." },
];

const TRIGGERS = [
  { label: "SOFI Tranche 2", target: "$14", type: "buy", status: "watching" },
  { label: "NVDA Tranche 2", target: "$160", type: "buy", status: "watching" },
  { label: "PLTR Tranche 2", target: "$125", type: "buy", status: "watching" },
  { label: "SOFI Tranche 3", target: "$50", date: "May 4", type: "review", status: "upcoming" },
  { label: "PLTR Tranche 3", target: "$30", date: "May 11", type: "review", status: "upcoming" },
  { label: "NVDA Tranche 3", target: "$40", date: "May 20", type: "review", status: "upcoming" },
  { label: "ZENITH Tranche 2", target: "Post-dividend dip", type: "buy", status: "watching" },
  { label: "JAIZ Tranche 2", target: "₦8-9", type: "buy", status: "watching" },
  { label: "SEPLAT Add", target: "₦7,500-8,000", type: "buy", status: "watching" },
  { label: "WEMA New Entry", target: "₦20-22", type: "buy", status: "watching" },
];

const PIE_ALLOCATION = [
  { ticker: "VWRP", pct: 30, color: "#3b82f6" },
  { ticker: "SOFI", pct: 20, color: "#10b981" },
  { ticker: "NVDA", pct: 15, color: "#8b5cf6" },
  { ticker: "SGLN", pct: 10, color: "#d4a012" },
  { ticker: "PLTR", pct: 10, color: "#f59e0b" },
  { ticker: "VFEG", pct: 10, color: "#ef4444" },
  { ticker: "CRWD", pct: 5, color: "#6366f1" },
];

const CALENDAR_EVENTS = [
  { date: "Apr 8", event: "MTNN qualify for ₦15 ex-div", type: "dividend" },
  { date: "Apr 9", event: "MTNN ex-dividend date", type: "dividend" },
  { date: "Apr 14", event: "Zenith Bank ex-dividend", type: "dividend" },
  { date: "May 4", event: "SOFI Tranche 3 review", type: "review" },
  { date: "May 11", event: "PLTR Tranche 3 review", type: "review" },
  { date: "May 15", event: "SEPLAT qualify for dividend", type: "dividend" },
  { date: "May 20", event: "NVDA Tranche 3 review", type: "review" },
];

const THESIS_QUESTIONS = [
  "Can I explain what this company does in one sentence?",
  "Is revenue growing year over year?",
  "Is the company profitable or on a clear path to profitability?",
  "Does the company have a competitive moat?",
  "Is there a strong management team with skin in the game?",
  "Is the stock fairly valued relative to growth?",
  "Do I believe in this sector for the next 5-10 years?",
  "Would I be comfortable if the price dropped 30% tomorrow?",
  "Does this position fit my portfolio allocation strategy?",
  "Am I buying based on conviction, not hype or FOMO?",
];

const RULES = [
  "Never invest money you need within 3 years",
  "Don't chase — if you missed the move, wait for the next setup",
  "Position size: no single stock > 15% of portfolio",
  "Always check the thesis before adding to a loser",
  "Dividends are not free money — price adjusts on ex-date",
  "NGX growth must beat naira depreciation + T-bill rate (15-20%)",
  "Buy the dip only if the thesis hasn't changed",
  "Review portfolio monthly, rebalance quarterly",
];

const PLACEHOLDER_NEWS = [
  { title: "Fed signals potential rate cuts in H2 2026", source: "Reuters", time: "2h ago", category: "macro" },
  { title: "NVIDIA Blackwell Ultra chips shipping ahead of schedule", source: "Bloomberg", time: "4h ago", category: "earnings" },
  { title: "Nigerian banks post record FX gains in Q1 results", source: "BusinessDay", time: "6h ago", category: "earnings" },
  { title: "Gold hits new all-time high above $3,200/oz", source: "CNBC", time: "8h ago", category: "macro" },
  { title: "SoFi Technologies membership surpasses 12 million", source: "Seeking Alpha", time: "1d ago", category: "insider" },
  { title: "Seplat ANOH gas project reaches first gas milestone", source: "ThisDay", time: "1d ago", category: "earnings" },
];

const LEARN_CARDS = [
  { title: "What is P/E Ratio?", emoji: "📊", content: "Price-to-Earnings ratio shows how much investors pay per ₦1 or $1 of earnings. Lower P/E = cheaper stock relative to profits. But growth stocks often have higher P/E because the market expects future earnings to catch up.", level: "beginner" },
  { title: "Understanding FCF", emoji: "💰", content: "Free Cash Flow is the cash a company generates after paying for operations and capital expenditures. It's the real money available for dividends, buybacks, or reinvestment. Positive FCF = healthy business.", level: "beginner" },
  { title: "Dividend Ex-Date Trap", emoji: "⚠️", content: "The stock price drops by approximately the dividend amount on the ex-date. Buying on the ex-date to 'get the dividend' doesn't work — you're paying for something that's already been subtracted. Buy before or wait for the post-ex dip.", level: "intermediate" },
  { title: "The T-Bill Benchmark", emoji: "🇳🇬", content: "Nigerian Treasury Bills yield 15-20%. Any NGX stock investment must beat this risk-free rate PLUS naira depreciation vs your home currency. If a stock returns 12% but T-bills give 18% risk-free, you lost money on a risk-adjusted basis.", level: "intermediate" },
  { title: "ETF Deemed Disposal", emoji: "🇮🇪", content: "Irish tax law taxes ETF gains at 41% every 8 years, even if you haven't sold. This 'deemed disposal' applies to accumulating and distributing ETFs. Factor this into your real return calculations.", level: "advanced" },
  { title: "Insider Buying Signals", emoji: "🔍", content: "When multiple executives buy stock with their own money (SEC Form 4 filings), it's a strong bullish signal. One insider buying could be routine. Three or more buying in a cluster? They know something positive is coming.", level: "advanced" },
];

// ═══════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════
const fmt = (v, currency = "EUR") => {
  if (currency === "NGN") return `₦${Math.abs(v).toLocaleString("en-NG", { minimumFractionDigits: 0 })}`;
  return `€${Math.abs(v).toLocaleString("en-IE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const fmtCompact = (v) => {
  if (v >= 1e6) return `€${(v / 1e6).toFixed(1)}M`;
  if (v >= 1e3) return `€${(v / 1e3).toFixed(1)}K`;
  return `€${v.toFixed(0)}`;
};

const pnlColor = (v, dark) => v > 0 ? "#10b981" : v < 0 ? "#ef4444" : (dark ? "#94a3b8" : "#64748b");
const pnlSign = (v) => v > 0 ? "+" : "";

const totalGlobal = GLOBAL_POSITIONS.reduce((s, p) => s + p.value, 0);
const totalNGX_NGN = NGX_POSITIONS.reduce((s, p) => s + p.value, 0);
const totalNGX_EUR = totalNGX_NGN * NGN_TO_EUR;
const totalCrypto = CRYPTO_POSITIONS.reduce((s, p) => s + p.value, 0);
const totalPortfolio = totalGlobal + totalNGX_EUR + totalCrypto;

// ═══════════════════════════════════════════
// AI SYSTEM PROMPT
// ═══════════════════════════════════════════
const AI_SYSTEM_PROMPT = `You are the WealthHQ AI Investment Assistant. You help an African investor based in Ireland manage a multi-market portfolio spanning Global (Trading 212), Nigerian (NGX via TradeIN), and Crypto markets.

PORTFOLIO SUMMARY:
- Global (T212): €${totalGlobal.toFixed(2)} across ETFs, Big Tech, Fintech, Semiconductors, Commodities
- NGX (TradeIN): ₦${totalNGX_NGN.toLocaleString()} (~€${totalNGX_EUR.toFixed(2)}) across Banking, Energy, Telecom, Consumer
- Crypto: €${totalCrypto.toFixed(2)} in BTC, ETH, SOL
- Total: ~€${totalPortfolio.toFixed(2)}

KEY CONTEXT:
- Building phase investor, not withdrawing. Long-term wealth accumulation.
- Irish tax: ETF deemed disposal at 41% every 8 years. CGT 33% with €1,270 annual exemption.
- NGX investments must beat: naira depreciation vs EUR + Nigerian T-bill rate (15-20%)
- Monthly pie: €200/month into VWRP 30%, SOFI 20%, NVDA 15%, SGLN 10%, PLTR 10%, VFEG 10%, CRWD 5%
- Precious metals (SGLN + RGLD + SSLN) = ~23% of global portfolio

10-STEP THESIS TEST:
1. Can I explain what this company does in one sentence?
2. Is revenue growing year over year?
3. Is the company profitable or on a clear path?
4. Does it have a competitive moat?
5. Strong management with skin in the game?
6. Fairly valued relative to growth?
7. Do I believe in this sector for 5-10 years?
8. Comfortable if price drops 30%?
9. Does it fit portfolio allocation?
10. Buying on conviction, not FOMO?

RULES:
- Be direct and specific. No generic financial advice disclaimers.
- Reference actual portfolio positions when relevant.
- For NGX stocks: always consider FX risk and T-bill alternative.
- If asked about a stock, run the thesis framework.
- Adapt language to mode: Guide mode = simple with emoji, Pro mode = data-driven with metrics.`;

// ═══════════════════════════════════════════
// MINI BAR CHART COMPONENT
// ═══════════════════════════════════════════
const MiniBarChart = ({ data, color = "#10b981", height = 60 }) => {
  const max = Math.max(...data.map(Math.abs));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height }}>
      {data.map((v, i) => (
        <div key={i} style={{
          flex: 1,
          height: `${(Math.abs(v) / max) * 100}%`,
          minHeight: 2,
          background: v >= 0 ? color : "#ef4444",
          borderRadius: "3px 3px 0 0",
          transition: "height 0.3s ease",
        }} />
      ))}
    </div>
  );
};

// ═══════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════
export default function WealthHQ() {
  const [dark, setDark] = useState(true);
  const [mode, setMode] = useState("guide"); // guide | pro
  const [tab, setTab] = useState("home");
  const [onboarded, setOnboarded] = useState(false);
  const [onboardStep, setOnboardStep] = useState(0);
  const [selectedStock, setSelectedStock] = useState(null);
  const [stockTab, setStockTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [marketFilter, setMarketFilter] = useState("all");
  const [insightTab, setInsightTab] = useState("triggers");
  const [learnFilter, setLearnFilter] = useState("all");
  const [newsFilter, setNewsFilter] = useState("all");
  const [showAI, setShowAI] = useState(false);
  const [aiMessages, setAiMessages] = useState([]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [compoundMonthly, setCompoundMonthly] = useState(200);
  const [compoundYears, setCompoundYears] = useState(20);
  const [compoundRate, setCompoundRate] = useState(10);
  const [proverbIndex] = useState(Math.floor(Math.random() * PROVERBS.length));
  const [editingStock, setEditingStock] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [editPnl, setEditPnl] = useState("");
  const aiChatRef = useRef(null);

  // Theme
  const t = useMemo(() => dark ? {
    bg: "#06060b", card: "rgba(255,255,255,0.022)", cardBorder: "rgba(255,255,255,0.06)",
    gold: "#d4a012", green: "#10b981", red: "#ef4444", blue: "#3b82f6", purple: "#8b5cf6", orange: "#f59e0b",
    text: "#f1f5f9", textSec: "#94a3b8", textMuted: "#475569",
    navBg: "rgba(6,6,11,0.85)", inputBg: "rgba(255,255,255,0.05)",
  } : {
    bg: "#f7f6f3", card: "rgba(0,0,0,0.025)", cardBorder: "rgba(0,0,0,0.08)",
    gold: "#9a7b0a", green: "#059669", red: "#dc2626", blue: "#2563eb", purple: "#7c3aed", orange: "#d97706",
    text: "#0f172a", textSec: "#475569", textMuted: "#94a3b8",
    navBg: "rgba(247,246,243,0.9)", inputBg: "rgba(0,0,0,0.04)",
  }, [dark]);

  useEffect(() => {
    if (aiChatRef.current) aiChatRef.current.scrollTop = aiChatRef.current.scrollHeight;
  }, [aiMessages]);

  // AI Chat
  const sendAI = async () => {
    if (!aiInput.trim() || aiLoading) return;
    const userMsg = aiInput.trim();
    setAiInput("");
    setAiMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setAiLoading(true);
    try {
      const modeContext = mode === "guide"
        ? "The user is in GUIDE mode. Use simple language, emoji indicators, analogies. Explain like they're new to investing."
        : "The user is in PRO mode. Use technical language, reference P/E, FCF, sector comps, analyst targets. Be data-driven.";
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: AI_SYSTEM_PROMPT + "\n\n" + modeContext,
          messages: [...aiMessages.map(m => ({ role: m.role, content: m.content })), { role: "user", content: userMsg }],
        }),
      });
      const data = await resp.json();
      const text = data.content?.map(c => c.text || "").join("") || "Sorry, I couldn't process that.";
      setAiMessages(prev => [...prev, { role: "assistant", content: text }]);
    } catch (e) {
      setAiMessages(prev => [...prev, { role: "assistant", content: "Connection error. Please try again." }]);
    }
    setAiLoading(false);
  };

  // Compound calc
  const compoundResult = useMemo(() => {
    const r = compoundRate / 100 / 12;
    const n = compoundYears * 12;
    const fv = compoundMonthly * ((Math.pow(1 + r, n) - 1) / r);
    const invested = compoundMonthly * n;
    return { fv, invested, growth: fv - invested };
  }, [compoundMonthly, compoundYears, compoundRate]);

  const compoundDataPoints = useMemo(() => {
    const pts = [];
    for (let y = 0; y <= compoundYears; y++) {
      const r = compoundRate / 100 / 12;
      const n = y * 12;
      const fv = compoundMonthly * ((Math.pow(1 + r, n) - 1) / r);
      pts.push(fv);
    }
    return pts;
  }, [compoundMonthly, compoundYears, compoundRate]);

  // All positions combined
  const allPositions = useMemo(() => {
    const g = GLOBAL_POSITIONS.map(p => ({ ...p, market: "global", displayValue: fmt(p.value) }));
    const n = NGX_POSITIONS.map(p => ({ ...p, market: "ngx", displayValue: fmt(p.value, "NGN") }));
    const c = CRYPTO_POSITIONS.map(p => ({ ...p, market: "crypto", displayValue: fmt(p.value) }));
    return [...g, ...n, ...c];
  }, []);

  const filteredPositions = useMemo(() => {
    let list = allPositions;
    if (marketFilter !== "all") list = list.filter(p => p.market === marketFilter);
    if (searchQuery) list = list.filter(p => p.ticker.toLowerCase().includes(searchQuery.toLowerCase()) || p.name.toLowerCase().includes(searchQuery.toLowerCase()));
    return list;
  }, [allPositions, marketFilter, searchQuery]);

  // ═══════════════════════════════════════════
  // STYLES
  // ═══════════════════════════════════════════
  const s = {
    container: { background: t.bg, color: t.text, fontFamily: "'Plus Jakarta Sans', sans-serif", maxWidth: 500, margin: "0 auto", minHeight: "100vh", position: "relative", overflowX: "hidden", paddingBottom: 90 },
    card: { background: t.card, border: `1px solid ${t.cardBorder}`, borderRadius: 16, padding: "16px", marginBottom: 12 },
    cardSm: { background: t.card, border: `1px solid ${t.cardBorder}`, borderRadius: 12, padding: "12px", marginBottom: 8 },
    mono: { fontFamily: "'JetBrains Mono', monospace" },
    goldText: { color: t.gold },
    pill: (active) => ({
      padding: "6px 14px", borderRadius: 20, fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer",
      background: active ? t.gold : t.card, color: active ? "#000" : t.textSec,
      fontFamily: "'Plus Jakarta Sans', sans-serif",
    }),
    input: { background: t.inputBg, border: `1px solid ${t.cardBorder}`, borderRadius: 12, padding: "10px 14px", color: t.text, fontSize: 14, width: "100%", outline: "none", fontFamily: "'Plus Jakarta Sans', sans-serif" },
  };

  // ═══════════════════════════════════════════
  // ONBOARDING
  // ═══════════════════════════════════════════
  if (!onboarded) {
    const screens = [
      { emoji: "🌍", title: "Welcome to WealthHQ", sub: "Your multi-market wealth command centre. Global stocks, Nigerian equities, and crypto — all in one place.", cta: "Next" },
      { emoji: "🧠", title: "AI-Powered Insights", sub: "Ask your AI assistant anything about your portfolio. Run thesis tests, check valuations, get market context — adapted to your experience level.", cta: "Next" },
      { emoji: "📈", title: "Build Generational Wealth", sub: "Small amounts. Consistent action. Generational wealth. Track, learn, and grow your investments across Africa and beyond.", cta: "Let's Go" },
    ];
    const sc = screens[onboardStep];
    return (
      <div style={{ ...s.container, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40, textAlign: "center", paddingBottom: 40 }}>
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600;700&display=swap" rel="stylesheet" />
        <div style={{ fontSize: 72, marginBottom: 24 }}>{sc.emoji}</div>
        <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>{sc.title}</h1>
        <p style={{ color: t.textSec, fontSize: 16, lineHeight: 1.6, marginBottom: 40, maxWidth: 320 }}>{sc.sub}</p>
        <div style={{ display: "flex", gap: 8, marginBottom: 32 }}>
          {screens.map((_, i) => <div key={i} style={{ width: i === onboardStep ? 24 : 8, height: 8, borderRadius: 4, background: i === onboardStep ? t.gold : t.cardBorder, transition: "all 0.3s" }} />)}
        </div>
        <button onClick={() => onboardStep < 2 ? setOnboardStep(onboardStep + 1) : setOnboarded(true)} style={{ background: t.gold, color: "#000", border: "none", borderRadius: 14, padding: "14px 48px", fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{sc.cta}</button>
      </div>
    );
  }

  // ═══════════════════════════════════════════
  // STOCK DETAIL PAGE
  // ═══════════════════════════════════════════
  if (selectedStock) {
    const stk = selectedStock;
    const isNGX = stk.market === "ngx";
    const isCrypto = stk.market === "crypto";
    const currency = isNGX ? "NGN" : "EUR";
    const stockNews = PLACEHOLDER_NEWS.slice(0, 3);
    const healthScore = stk.pnl > 5 ? "healthy" : stk.pnl > -5 ? "neutral" : "weak";
    const healthEmoji = healthScore === "healthy" ? "🟢" : healthScore === "neutral" ? "🟡" : "🔴";
    const revenueData = [65, 72, 80, 88, 95, 105, 112]; // placeholder trend

    const tabs = mode === "guide"
      ? ["overview", "news", "thesis"]
      : ["overview", "about", "financials", "news", "thesis"];

    return (
      <div style={s.container}>
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600;700&display=swap" rel="stylesheet" />
        <div style={{ padding: "16px 20px" }}>
          {/* Back + Edit */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <button onClick={() => { setSelectedStock(null); setStockTab("overview"); }} style={{ background: "none", border: "none", color: t.gold, fontSize: 15, cursor: "pointer", fontWeight: 600, fontFamily: "'Plus Jakarta Sans'" }}>← Back</button>
            <button onClick={() => { setEditingStock(stk); setEditValue(stk.value.toString()); setEditPnl(stk.pnl.toString()); }} style={{ background: t.card, border: `1px solid ${t.cardBorder}`, borderRadius: 10, padding: "6px 14px", color: t.textSec, fontSize: 13, cursor: "pointer", fontFamily: "'Plus Jakarta Sans'" }}>✏️ Edit</button>
          </div>
          {/* Header */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 4 }}>
              <span style={{ fontSize: 24, fontWeight: 800 }}>{stk.ticker}</span>
              <span style={{ fontSize: 13, color: t.textSec }}>{stk.sector}</span>
            </div>
            <div style={{ fontSize: 13, color: t.textMuted, marginBottom: 8 }}>{stk.name}</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <span style={{ ...s.mono, fontSize: 28, fontWeight: 700 }}>{fmt(stk.value, currency)}</span>
              <span style={{ ...s.mono, fontSize: 16, fontWeight: 600, color: pnlColor(stk.pnl, dark) }}>{pnlSign(stk.pnl)}{stk.pnl.toFixed(2)}%</span>
              <span style={{ fontSize: 18 }}>{healthEmoji}</span>
            </div>
          </div>
          {/* Tabs */}
          <div style={{ display: "flex", gap: 6, overflowX: "auto", marginBottom: 16, paddingBottom: 4 }}>
            {tabs.map(tb => <button key={tb} onClick={() => setStockTab(tb)} style={s.pill(stockTab === tb)}>{tb.charAt(0).toUpperCase() + tb.slice(1)}</button>)}
          </div>

          {/* Tab Content */}
          {stockTab === "overview" && (
            <div>
              {mode === "guide" ? (
                <div style={s.card}>
                  <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Is this stock healthy? {healthEmoji}</div>
                  <p style={{ color: t.textSec, fontSize: 14, lineHeight: 1.6 }}>
                    {healthScore === "healthy" ? `${stk.ticker} is in positive territory at ${pnlSign(stk.pnl)}${stk.pnl}%. Your position is growing. Keep holding if the thesis still makes sense.` :
                      healthScore === "neutral" ? `${stk.ticker} is roughly flat. Not losing, not winning big. Check if the original reason you bought still holds.` :
                        `${stk.ticker} is down ${stk.pnl}%. Don't panic — but do ask yourself: has the thesis changed? If not, this could be a buying opportunity. If yes, consider trimming.`}
                  </p>
                </div>
              ) : (
                <div>
                  <div style={{ ...s.card, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    {[["P/E", stk.pe || "N/A"], ["Market Cap", stk.mcap], ["Dividend", stk.div], ["52wk Range", stk.range52], ["FCF", stk.fcf], ["Revenue", stk.rev]].map(([label, val]) => (
                      <div key={label}>
                        <div style={{ fontSize: 11, color: t.textMuted, marginBottom: 2 }}>{label}</div>
                        <div style={{ ...s.mono, fontSize: 14, fontWeight: 600 }}>{val}</div>
                      </div>
                    ))}
                  </div>
                  {isNGX && stk.units && (
                    <div style={{ ...s.cardSm, display: "flex", justifyContent: "space-between" }}>
                      <span style={{ color: t.textSec, fontSize: 13 }}>Units: {stk.units}</span>
                      <span style={{ color: t.textSec, fontSize: 13 }}>Avg: {fmt(stk.avgPrice, "NGN")}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {stockTab === "about" && (
            <div style={s.card}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>About {stk.ticker}</div>
              <p style={{ color: t.textSec, fontSize: 14, lineHeight: 1.7 }}>{stk.about}</p>
              <div style={{ marginTop: 12, display: "flex", gap: 12 }}>
                <span style={{ fontSize: 12, color: t.textMuted }}>Sector: {stk.sector}</span>
                <span style={{ fontSize: 12, color: t.textMuted }}>Category: {stk.category}</span>
              </div>
            </div>
          )}

          {stockTab === "financials" && (
            <div>
              <div style={s.card}>
                <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Revenue Trend</div>
                <MiniBarChart data={revenueData} color={t.green} height={80} />
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                  {["FY20", "FY21", "FY22", "FY23", "FY24", "FY25", "FY26E"].map(y => <span key={y} style={{ fontSize: 9, color: t.textMuted }}>{y}</span>)}
                </div>
              </div>
              <div style={{ ...s.card, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div><div style={{ fontSize: 11, color: t.textMuted }}>Revenue</div><div style={{ ...s.mono, fontSize: 14, fontWeight: 600 }}>{stk.rev}</div></div>
                <div><div style={{ fontSize: 11, color: t.textMuted }}>FCF</div><div style={{ ...s.mono, fontSize: 14, fontWeight: 600 }}>{stk.fcf}</div></div>
                <div><div style={{ fontSize: 11, color: t.textMuted }}>P/E</div><div style={{ ...s.mono, fontSize: 14, fontWeight: 600 }}>{stk.pe || "N/A"}</div></div>
                <div><div style={{ fontSize: 11, color: t.textMuted }}>Dividend</div><div style={{ ...s.mono, fontSize: 14, fontWeight: 600 }}>{stk.div}</div></div>
              </div>
            </div>
          )}

          {stockTab === "news" && (
            <div>
              {stockNews.map((n, i) => (
                <div key={i} style={{ ...s.cardSm, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4, lineHeight: 1.4 }}>{n.title}</div>
                    <div style={{ fontSize: 12, color: t.textMuted }}>{n.source} · {n.time}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {stockTab === "thesis" && (
            <div style={s.card}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Thesis Test: {stk.ticker}</div>
              {THESIS_QUESTIONS.map((q, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
                  <span style={{ ...s.mono, fontSize: 12, color: t.gold, minWidth: 20 }}>{i + 1}.</span>
                  <span style={{ fontSize: 13, color: t.textSec, lineHeight: 1.5 }}>{q}</span>
                </div>
              ))}
              <div style={{ marginTop: 12, padding: "10px 14px", background: dark ? "rgba(212,160,18,0.08)" : "rgba(154,123,10,0.08)", borderRadius: 10, fontSize: 13, color: t.gold }}>
                💡 Score 7+/10 "Yes" = strong conviction hold. Below 5 = review or trim.
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════
  // EDIT MODAL
  // ═══════════════════════════════════════════
  const EditModal = () => {
    if (!editingStock) return null;
    return (
      <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 20 }}>
        <div style={{ background: dark ? "#111118" : "#fff", borderRadius: 20, padding: 24, width: "100%", maxWidth: 380 }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Edit {editingStock.ticker}</h3>
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 12, color: t.textMuted, display: "block", marginBottom: 4 }}>Value</label>
            <input value={editValue} onChange={e => setEditValue(e.target.value)} style={s.input} type="number" />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 12, color: t.textMuted, display: "block", marginBottom: 4 }}>P/L %</label>
            <input value={editPnl} onChange={e => setEditPnl(e.target.value)} style={s.input} type="number" step="0.01" />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => setEditingStock(null)} style={{ flex: 1, padding: "12px", borderRadius: 12, border: `1px solid ${t.cardBorder}`, background: "none", color: t.textSec, cursor: "pointer", fontFamily: "'Plus Jakarta Sans'", fontWeight: 600 }}>Cancel</button>
            <button onClick={() => { setEditingStock(null); }} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "none", background: t.gold, color: "#000", cursor: "pointer", fontFamily: "'Plus Jakarta Sans'", fontWeight: 700 }}>Save</button>
          </div>
        </div>
      </div>
    );
  };

  // ═══════════════════════════════════════════
  // RENDER TABS
  // ═══════════════════════════════════════════
  const renderHome = () => (
    <div style={{ padding: "16px 20px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <span style={{ fontSize: 22, fontWeight: 800 }}>Wealth</span>
          <span style={{ fontSize: 22, fontWeight: 800, color: t.gold }}>HQ</span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button onClick={() => setMode(mode === "guide" ? "pro" : "guide")} style={{ ...s.pill(true), background: mode === "guide" ? t.green : t.purple, fontSize: 11 }}>
            {mode === "guide" ? "🌱 Guide" : "⚡ Pro"}
          </button>
          <button onClick={() => setDark(!dark)} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer" }}>{dark ? "☀️" : "🌙"}</button>
        </div>
      </div>

      {/* Proverb */}
      <div style={{ ...s.card, background: dark ? "rgba(212,160,18,0.05)" : "rgba(154,123,10,0.05)", borderColor: dark ? "rgba(212,160,18,0.15)" : "rgba(154,123,10,0.15)" }}>
        <p style={{ fontSize: 14, fontStyle: "italic", color: t.gold, lineHeight: 1.6, margin: 0 }}>"{PROVERBS[proverbIndex]}"</p>
      </div>

      {/* Wealth Banner */}
      <div style={{ ...s.card, background: `linear-gradient(135deg, ${dark ? "rgba(212,160,18,0.1)" : "rgba(154,123,10,0.08)"}, ${dark ? "rgba(139,92,246,0.08)" : "rgba(124,58,237,0.05)"})` }}>
        <div style={{ fontSize: 12, color: t.textMuted, marginBottom: 4 }}>Total Portfolio Value</div>
        <div style={{ ...s.mono, fontSize: 32, fontWeight: 800, marginBottom: 8 }}>{fmtCompact(totalPortfolio)}</div>
        <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
          <div><div style={{ fontSize: 10, color: t.textMuted }}>Global</div><div style={{ ...s.mono, fontSize: 14, fontWeight: 600 }}>{fmtCompact(totalGlobal)}</div></div>
          <div><div style={{ fontSize: 10, color: t.textMuted }}>NGX</div><div style={{ ...s.mono, fontSize: 14, fontWeight: 600 }}>{fmtCompact(totalNGX_EUR)}</div></div>
          <div><div style={{ fontSize: 10, color: t.textMuted }}>Crypto</div><div style={{ ...s.mono, fontSize: 14, fontWeight: 600 }}>{fmtCompact(totalCrypto)}</div></div>
        </div>
        {/* Progress to €10K */}
        <div style={{ fontSize: 11, color: t.textSec, marginBottom: 6 }}>Progress to €10,000</div>
        <div style={{ background: dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)", borderRadius: 6, height: 8, overflow: "hidden" }}>
          <div style={{ width: `${Math.min((totalPortfolio / 10000) * 100, 100)}%`, height: "100%", background: `linear-gradient(90deg, ${t.gold}, ${t.green})`, borderRadius: 6, transition: "width 0.5s ease" }} />
        </div>
        <div style={{ ...s.mono, fontSize: 11, color: t.textMuted, marginTop: 4 }}>{((totalPortfolio / 10000) * 100).toFixed(1)}%</div>
      </div>

      {/* Market Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 12 }}>
        {[
          { label: "Global", value: GLOBAL_POSITIONS.length, icon: "🌍" },
          { label: "NGX", value: NGX_POSITIONS.length, icon: "🇳🇬" },
          { label: "Crypto", value: CRYPTO_POSITIONS.length, icon: "₿" },
        ].map(c => (
          <div key={c.label} style={{ ...s.cardSm, textAlign: "center" }}>
            <div style={{ fontSize: 20, marginBottom: 4 }}>{c.icon}</div>
            <div style={{ ...s.mono, fontSize: 18, fontWeight: 700 }}>{c.value}</div>
            <div style={{ fontSize: 11, color: t.textMuted }}>{c.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
        <button onClick={() => setTab("invest")} style={{ ...s.cardSm, border: `1px solid ${t.cardBorder}`, cursor: "pointer", textAlign: "left" }}>
          <span style={{ fontSize: 16 }}>📊</span>
          <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>View Portfolio</div>
        </button>
        <button onClick={() => setTab("grow")} style={{ ...s.cardSm, border: `1px solid ${t.cardBorder}`, cursor: "pointer", textAlign: "left" }}>
          <span style={{ fontSize: 16 }}>📈</span>
          <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>Compound Calc</div>
        </button>
      </div>

      {/* News Feed */}
      <div style={{ marginBottom: 8 }}>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 10 }}>Market Pulse</div>
        {PLACEHOLDER_NEWS.slice(0, 4).map((n, i) => (
          <div key={i} style={{ ...s.cardSm, display: "flex", gap: 12, alignItems: "flex-start" }}>
            <div style={{ fontSize: 20, minWidth: 28 }}>{n.category === "macro" ? "🌐" : n.category === "earnings" ? "💰" : "🔍"}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.4, marginBottom: 2 }}>{n.title}</div>
              <div style={{ fontSize: 11, color: t.textMuted }}>{n.source} · {n.time}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Upcoming */}
      <div>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 10 }}>Upcoming</div>
        {CALENDAR_EVENTS.slice(0, 3).map((e, i) => (
          <div key={i} style={{ ...s.cardSm, display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{ background: e.type === "dividend" ? "rgba(16,185,129,0.12)" : "rgba(245,158,11,0.12)", borderRadius: 8, padding: "6px 10px", fontSize: 12, fontWeight: 700, color: e.type === "dividend" ? t.green : t.orange, minWidth: 60, textAlign: "center" }}>{e.date}</div>
            <div style={{ fontSize: 13, color: t.textSec }}>{e.event}</div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderInvest = () => (
    <div style={{ padding: "16px 20px" }}>
      <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 16 }}>Portfolio</div>
      {/* Search */}
      <input placeholder="Search ticker or name..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} style={{ ...s.input, marginBottom: 12 }} />
      {/* Market Filter */}
      <div style={{ display: "flex", gap: 6, marginBottom: 16, overflowX: "auto" }}>
        {[["all", "All"], ["global", "🌍 Global"], ["ngx", "🇳🇬 NGX"], ["crypto", "₿ Crypto"]].map(([k, l]) => (
          <button key={k} onClick={() => setMarketFilter(k)} style={s.pill(marketFilter === k)}>{l}</button>
        ))}
      </div>
      {/* Summary */}
      <div style={{ ...s.card, display: "flex", justifyContent: "space-around", textAlign: "center" }}>
        <div><div style={{ fontSize: 11, color: t.textMuted }}>Positions</div><div style={{ ...s.mono, fontSize: 18, fontWeight: 700 }}>{filteredPositions.length}</div></div>
        <div><div style={{ fontSize: 11, color: t.textMuted }}>Total Value</div><div style={{ ...s.mono, fontSize: 18, fontWeight: 700 }}>{fmtCompact(totalPortfolio)}</div></div>
      </div>
      {/* Positions */}
      {filteredPositions.map(p => (
        <div key={`${p.market}-${p.ticker}`} onClick={() => setSelectedStock(p)} style={{ ...s.cardSm, display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 700 }}>{p.ticker}</span>
              <span style={{ fontSize: 10, color: t.textMuted, background: t.card, padding: "2px 6px", borderRadius: 4 }}>{p.market === "global" ? "T212" : p.market === "ngx" ? "NGX" : "CRYPTO"}</span>
            </div>
            <div style={{ fontSize: 12, color: t.textMuted, marginTop: 2 }}>{p.name}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ ...s.mono, fontSize: 14, fontWeight: 600 }}>{p.displayValue}</div>
            <div style={{ ...s.mono, fontSize: 12, color: pnlColor(p.pnl, dark) }}>{pnlSign(p.pnl)}{p.pnl.toFixed(2)}%</div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderGrow = () => (
    <div style={{ padding: "16px 20px" }}>
      <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 16 }}>Compound Growth</div>
      <div style={s.card}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, color: t.textMuted, display: "block", marginBottom: 6 }}>Monthly Investment: <span style={{ ...s.mono, color: t.gold }}>{fmt(compoundMonthly)}</span></label>
          <input type="range" min={50} max={2000} step={50} value={compoundMonthly} onChange={e => setCompoundMonthly(+e.target.value)} style={{ width: "100%", accentColor: t.gold }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, color: t.textMuted, display: "block", marginBottom: 6 }}>Years: <span style={{ ...s.mono, color: t.gold }}>{compoundYears}</span></label>
          <input type="range" min={5} max={40} value={compoundYears} onChange={e => setCompoundYears(+e.target.value)} style={{ width: "100%", accentColor: t.gold }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, color: t.textMuted, display: "block", marginBottom: 6 }}>Annual Return: <span style={{ ...s.mono, color: t.gold }}>{compoundRate}%</span></label>
          <input type="range" min={4} max={15} value={compoundRate} onChange={e => setCompoundRate(+e.target.value)} style={{ width: "100%", accentColor: t.gold }} />
        </div>
      </div>
      {/* Result */}
      <div style={{ ...s.card, background: `linear-gradient(135deg, ${dark ? "rgba(16,185,129,0.08)" : "rgba(5,150,105,0.06)"}, ${dark ? "rgba(212,160,18,0.06)" : "rgba(154,123,10,0.04)"})`, textAlign: "center" }}>
        <div style={{ fontSize: 12, color: t.textMuted, marginBottom: 4 }}>Future Value</div>
        <div style={{ ...s.mono, fontSize: 36, fontWeight: 800, color: t.green }}>{fmtCompact(compoundResult.fv)}</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 24, marginTop: 12 }}>
          <div><div style={{ fontSize: 11, color: t.textMuted }}>Invested</div><div style={{ ...s.mono, fontSize: 14 }}>{fmtCompact(compoundResult.invested)}</div></div>
          <div><div style={{ fontSize: 11, color: t.textMuted }}>Growth</div><div style={{ ...s.mono, fontSize: 14, color: t.green }}>{fmtCompact(compoundResult.growth)}</div></div>
        </div>
      </div>
      {/* Chart */}
      <div style={s.card}>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Growth Projection</div>
        <div style={{ height: 120, display: "flex", alignItems: "flex-end", gap: 2 }}>
          {compoundDataPoints.map((v, i) => {
            const maxVal = compoundDataPoints[compoundDataPoints.length - 1];
            return (
              <div key={i} style={{ flex: 1, height: `${maxVal > 0 ? (v / maxVal) * 100 : 0}%`, minHeight: 2, background: `linear-gradient(180deg, ${t.green}, ${t.gold})`, borderRadius: "3px 3px 0 0", opacity: 0.6 + (i / compoundDataPoints.length) * 0.4 }} />
            );
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
          <span style={{ fontSize: 10, color: t.textMuted }}>Year 0</span>
          <span style={{ fontSize: 10, color: t.textMuted }}>Year {compoundYears}</span>
        </div>
      </div>
      {/* Milestones */}
      <div style={s.card}>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Milestones</div>
        {[10000, 50000, 100000, 500000, 1000000].map(m => {
          const r = compoundRate / 100 / 12;
          const months = r > 0 ? Math.log((m * r / compoundMonthly) + 1) / Math.log(1 + r) : 0;
          const years = (months / 12).toFixed(1);
          const reached = compoundResult.fv >= m;
          return (
            <div key={m} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: `1px solid ${t.cardBorder}` }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{fmtCompact(m)}</span>
              <span style={{ ...s.mono, fontSize: 12, color: reached ? t.green : t.textMuted }}>{reached ? `~${years} years ✓` : `~${years} years`}</span>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderInsights = () => (
    <div style={{ padding: "16px 20px" }}>
      <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 16 }}>Insights</div>
      <div style={{ display: "flex", gap: 6, overflowX: "auto", marginBottom: 16 }}>
        {[["triggers", "🎯 Triggers"], ["calendar", "📅 Calendar"], ["health", "💊 Health"], ["thesis", "📝 Thesis"], ["rules", "📏 Rules"], ["pie", "🥧 Pie"]].map(([k, l]) => (
          <button key={k} onClick={() => setInsightTab(k)} style={s.pill(insightTab === k)}>{l}</button>
        ))}
      </div>

      {insightTab === "triggers" && (
        <div>
          {TRIGGERS.map((tr, i) => (
            <div key={i} style={{ ...s.cardSm, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{tr.label}</div>
                <div style={{ fontSize: 12, color: t.textMuted }}>{tr.date ? `Review: ${tr.date}` : `Target: ${tr.target}`}</div>
              </div>
              <span style={{ fontSize: 10, fontWeight: 700, padding: "4px 10px", borderRadius: 12, background: tr.status === "watching" ? "rgba(59,130,246,0.12)" : "rgba(245,158,11,0.12)", color: tr.status === "watching" ? t.blue : t.orange }}>{tr.status}</span>
            </div>
          ))}
        </div>
      )}

      {insightTab === "calendar" && (
        <div>
          {CALENDAR_EVENTS.map((e, i) => (
            <div key={i} style={{ ...s.cardSm, display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ background: e.type === "dividend" ? "rgba(16,185,129,0.12)" : "rgba(245,158,11,0.12)", borderRadius: 8, padding: "8px 12px", minWidth: 64, textAlign: "center" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: e.type === "dividend" ? t.green : t.orange }}>{e.date}</div>
              </div>
              <div style={{ fontSize: 13, color: t.textSec }}>{e.event}</div>
            </div>
          ))}
        </div>
      )}

      {insightTab === "health" && (
        <div>
          <div style={s.card}>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Portfolio Health Check</div>
            {[
              { label: "Diversification", score: "Good", emoji: "🟢", note: "3 markets, 40+ positions" },
              { label: "Precious Metals", score: "23%", emoji: "🟡", note: "Slightly overweight vs 10-15% target" },
              { label: "Biggest Loss", score: "HOOD -51%", emoji: "🔴", note: "Review thesis or consider exit" },
              { label: "Top Performer", score: "MTNN +18%", emoji: "🟢", note: "NGX conviction paying off" },
              { label: "Monthly Contributions", score: "Active", emoji: "🟢", note: "€200/month pie on schedule" },
              { label: "Thesis Discipline", score: "Strong", emoji: "🟢", note: "10-step framework in use" },
            ].map((h, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: i < 5 ? `1px solid ${t.cardBorder}` : "none" }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{h.emoji} {h.label}</div>
                  <div style={{ fontSize: 11, color: t.textMuted, marginTop: 2 }}>{h.note}</div>
                </div>
                <span style={{ ...s.mono, fontSize: 13, fontWeight: 600 }}>{h.score}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {insightTab === "thesis" && (
        <div style={s.card}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>10-Step Thesis Test</div>
          <p style={{ fontSize: 13, color: t.textSec, marginBottom: 16 }}>Run this before any buy decision. Score 7+/10 = high conviction.</p>
          {THESIS_QUESTIONS.map((q, i) => (
            <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
              <span style={{ ...s.mono, fontSize: 13, color: t.gold, minWidth: 22, fontWeight: 700 }}>{i + 1}.</span>
              <span style={{ fontSize: 13, color: t.textSec, lineHeight: 1.5 }}>{q}</span>
            </div>
          ))}
        </div>
      )}

      {insightTab === "rules" && (
        <div style={s.card}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Investment Rules</div>
          {RULES.map((r, i) => (
            <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
              <span style={{ fontSize: 14 }}>📌</span>
              <span style={{ fontSize: 13, color: t.textSec, lineHeight: 1.5 }}>{r}</span>
            </div>
          ))}
        </div>
      )}

      {insightTab === "pie" && (
        <div style={s.card}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Monthly Pie — €200/month</div>
          <div style={{ fontSize: 12, color: t.textMuted, marginBottom: 16 }}>Auto-invest allocation</div>
          {/* Simple bar chart for pie */}
          {PIE_ALLOCATION.map(p => (
            <div key={p.ticker} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span style={{ ...s.mono, fontSize: 13, fontWeight: 600, minWidth: 50 }}>{p.ticker}</span>
              <div style={{ flex: 1, background: dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)", borderRadius: 4, height: 20, overflow: "hidden" }}>
                <div style={{ width: `${p.pct}%`, height: "100%", background: p.color, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 6 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: "#fff" }}>{p.pct}%</span>
                </div>
              </div>
              <span style={{ ...s.mono, fontSize: 12, color: t.textMuted, minWidth: 36 }}>€{(200 * p.pct / 100).toFixed(0)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderLearn = () => (
    <div style={{ padding: "16px 20px" }}>
      <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Learn</div>
      <div style={{ fontSize: 13, color: t.textSec, marginBottom: 16 }}>Build knowledge, build wealth.</div>
      <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
        {[["all", "All"], ["beginner", "🌱 Beginner"], ["intermediate", "📊 Intermediate"], ["advanced", "🔬 Advanced"]].map(([k, l]) => (
          <button key={k} onClick={() => setLearnFilter(k)} style={s.pill(learnFilter === k)}>{l}</button>
        ))}
      </div>
      {LEARN_CARDS.filter(c => learnFilter === "all" || c.level === learnFilter).map((c, i) => (
        <div key={i} style={s.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 20 }}>{c.emoji}</span>
              <span style={{ fontSize: 15, fontWeight: 700 }}>{c.title}</span>
            </div>
            <span style={{ fontSize: 10, fontWeight: 600, padding: "3px 8px", borderRadius: 8, background: c.level === "beginner" ? "rgba(16,185,129,0.12)" : c.level === "intermediate" ? "rgba(59,130,246,0.12)" : "rgba(139,92,246,0.12)", color: c.level === "beginner" ? t.green : c.level === "intermediate" ? t.blue : t.purple }}>{c.level}</span>
          </div>
          <p style={{ fontSize: 13, color: t.textSec, lineHeight: 1.7, margin: 0 }}>{c.content}</p>
        </div>
      ))}
      {/* Coming Soon */}
      <div style={{ ...s.card, textAlign: "center", opacity: 0.6 }}>
        <div style={{ fontSize: 24, marginBottom: 8 }}>🎓</div>
        <div style={{ fontSize: 14, fontWeight: 600 }}>Courses Coming Soon</div>
        <div style={{ fontSize: 12, color: t.textMuted }}>Deep dives into NGX investing, tax optimisation, and portfolio construction.</div>
      </div>
    </div>
  );

  // ═══════════════════════════════════════════
  // AI CHAT DRAWER
  // ═══════════════════════════════════════════
  const AIDrawer = () => {
    if (!showAI) return null;
    return (
      <div style={{ position: "fixed", inset: 0, zIndex: 90, display: "flex", flexDirection: "column" }}>
        <div onClick={() => setShowAI(false)} style={{ height: "15%", background: "rgba(0,0,0,0.5)" }} />
        <div style={{ flex: 1, background: dark ? "#0a0a12" : "#fff", borderRadius: "20px 20px 0 0", display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Header */}
          <div style={{ padding: "16px 20px", borderBottom: `1px solid ${t.cardBorder}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>🤖 AI Assistant</div>
              <div style={{ fontSize: 11, color: t.textMuted }}>{mode === "guide" ? "🌱 Guide Mode" : "⚡ Pro Mode"}</div>
            </div>
            <button onClick={() => setShowAI(false)} style={{ background: "none", border: "none", color: t.textSec, fontSize: 20, cursor: "pointer" }}>✕</button>
          </div>
          {/* Messages */}
          <div ref={aiChatRef} style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>
            {aiMessages.length === 0 && (
              <div style={{ textAlign: "center", paddingTop: 40 }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🧠</div>
                <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Ask me anything about your portfolio</div>
                <div style={{ fontSize: 13, color: t.textSec, marginBottom: 20 }}>I know your positions, triggers, and rules.</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {["Is my portfolio balanced?", "Run thesis test on SOFI", "Should I buy more MTNN?", "What is P/E ratio?"].map(q => (
                    <button key={q} onClick={() => { setAiInput(q); }} style={{ ...s.cardSm, border: `1px solid ${t.cardBorder}`, cursor: "pointer", textAlign: "left", fontSize: 13, color: t.textSec }}>💬 {q}</button>
                  ))}
                </div>
              </div>
            )}
            {aiMessages.map((m, i) => (
              <div key={i} style={{ marginBottom: 12, display: "flex", flexDirection: "column", alignItems: m.role === "user" ? "flex-end" : "flex-start" }}>
                <div style={{
                  maxWidth: "85%", padding: "10px 14px", borderRadius: 14,
                  background: m.role === "user" ? t.gold : (dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)"),
                  color: m.role === "user" ? "#000" : t.text,
                  fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-wrap",
                }}>{m.content}</div>
              </div>
            ))}
            {aiLoading && (
              <div style={{ display: "flex", gap: 4, padding: "10px 14px" }}>
                {[0, 1, 2].map(i => <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: t.gold, opacity: 0.4, animation: `pulse 1s ease-in-out ${i * 0.15}s infinite` }} />)}
              </div>
            )}
          </div>
          {/* Input */}
          <div style={{ padding: "12px 20px 24px", borderTop: `1px solid ${t.cardBorder}`, display: "flex", gap: 10 }}>
            <input value={aiInput} onChange={e => setAiInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendAI()} placeholder="Ask about your portfolio..." style={{ ...s.input, flex: 1 }} />
            <button onClick={sendAI} disabled={aiLoading} style={{ background: t.gold, border: "none", borderRadius: 12, padding: "10px 16px", cursor: "pointer", fontSize: 16 }}>→</button>
          </div>
        </div>
      </div>
    );
  };

  // ═══════════════════════════════════════════
  // MAIN RENDER
  // ═══════════════════════════════════════════
  return (
    <div style={s.container}>
      <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600;700&display=swap" rel="stylesheet" />
      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 0.3; transform: scale(0.8); } 50% { opacity: 1; transform: scale(1.1); } }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input[type=range] { height: 4px; -webkit-appearance: none; appearance: none; border-radius: 4px; outline: none; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 20px; height: 20px; border-radius: 50%; cursor: pointer; }
        ::-webkit-scrollbar { display: none; }
      `}</style>

      {tab === "home" && renderHome()}
      {tab === "invest" && renderInvest()}
      {tab === "grow" && renderGrow()}
      {tab === "insights" && renderInsights()}
      {tab === "learn" && renderLearn()}

      <EditModal />
      <AIDrawer />

      {/* Floating AI Button */}
      {!showAI && (
        <button onClick={() => setShowAI(true)} style={{
          position: "fixed", bottom: 100, right: 20, width: 56, height: 56, borderRadius: "50%",
          background: `linear-gradient(135deg, ${t.gold}, ${t.orange})`, border: "none", cursor: "pointer",
          boxShadow: "0 4px 20px rgba(212,160,18,0.3)", fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50,
        }}>🤖</button>
      )}

      {/* Bottom Nav */}
      <div style={{
        position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 500,
        background: t.navBg, backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
        borderTop: `1px solid ${t.cardBorder}`, display: "flex", justifyContent: "space-around",
        padding: "10px 0 env(safe-area-inset-bottom, 12px)", zIndex: 40,
      }}>
        {[
          ["home", "🏠", "Home"],
          ["invest", "📊", "Invest"],
          ["grow", "🌱", "Grow"],
          ["insights", "⚡", "Insights"],
          ["learn", "📚", "Learn"],
        ].map(([key, icon, label]) => (
          <button key={key} onClick={() => setTab(key)} style={{
            background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
            color: tab === key ? t.gold : t.textMuted, fontSize: 11, fontWeight: tab === key ? 700 : 500, fontFamily: "'Plus Jakarta Sans'",
          }}>
            <span style={{ fontSize: 20 }}>{icon}</span>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
