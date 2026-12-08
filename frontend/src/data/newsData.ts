import { NewsArticle } from '../types';

export const DEMO_NEWS: NewsArticle[] = [
  {
    id: 'news-1',
    title: 'Sample Story: Indian IT Majors Signal Gradual Recovery in BFSI Tech Budgets',
    category: 'Sector News',
    publishedLabel: 'Demo Edition • 2h ago',
    readMinutes: 3,
    sentiment: 'Positive',
    aiSummary:
      'Sample industry commentary notes improving deal pipelines in cloud migration and enterprise AI modernization across North American banking clients, supporting sentiment in Tier-1 IT services.',
    body:
      'In this illustrative sector update, large-cap technology exporters reported healthier total contract value (TCV) conversions in core banking modernization and generative AI workflow pilots. Analysts caution that discretionary spending remains selective, making margin discipline and utilization rates key metrics to monitor in upcoming quarterly filings.',
    relatedSymbols: ['TCS', 'INFY', 'HCLTECH'],
    featured: true,
  },
  {
    id: 'news-2',
    title: 'Sample Story: Telecom ARPU Expansion Continues as 5G Adoption Scales',
    category: 'Company Announcements',
    publishedLabel: 'Demo Edition • 4h ago',
    readMinutes: 2,
    sentiment: 'Positive',
    aiSummary:
      'Illustrative telecom data highlights steady Average Revenue Per User (ARPU) gains driven by prepaid-to-postpaid upgrades and moderated network capital expenditure.',
    body:
      'Demo market commentary points to sustained subscriber upgrades from 4G to 5G plans across urban and semi-urban circles. With heavy spectrum and tower rollout phases maturing, investors typically focus on free cash flow conversion and net debt reduction timelines.',
    relatedSymbols: ['BHARTIARTL', 'RELIANCE'],
  },
  {
    id: 'news-3',
    title: 'Sample Policy Note: RBI Maintains Data-Dependent Liquidity Stance',
    category: 'Economy & Policy',
    publishedLabel: 'Demo Edition • 5h ago',
    readMinutes: 3,
    sentiment: 'Neutral',
    aiSummary:
      'Sample macroeconomic brief explains how central bank liquidity management influences bank deposit costs, Net Interest Margins (NIMs), and credit growth.',
    body:
      'In this sample policy overview, monetary policy observers note that balancing inflation control with domestic credit growth remains central. For banks and NBFCs, tight system liquidity can keep term-deposit rates elevated, temporarily compressing lending spreads until deposit growth catches up with credit demand.',
    relatedSymbols: ['HDFCBANK', 'ICICIBANK', 'SBIN', 'BAJFINANCE'],
  },
  {
    id: 'news-4',
    title: 'Sample Story: Auto Sector Faces Near-Term Global Demand Headwinds',
    category: 'Sector News',
    publishedLabel: 'Demo Edition • 7h ago',
    readMinutes: 2,
    sentiment: 'Negative',
    aiSummary:
      'Sample automotive update outlines softer overseas luxury vehicle wholesale volumes and higher dealer discounting weighing on near-term sentiment.',
    body:
      'Illustrative sector tracking indicates that while domestic electric two-wheeler and passenger EV demand remains structurally constructive, export-linked luxury vehicle segments face inventory normalization in Europe and Asia. Analysts monitor quarterly wholesale dispatch numbers and EBITDA margin guidance closely.',
    relatedSymbols: ['TATAMOTORS', 'KPITTECH'],
  },
  {
    id: 'news-5',
    title: 'Sample Story: Infrastructure EPC Order Books Reach Multi-Year Highs',
    category: 'Company Announcements',
    publishedLabel: 'Demo Edition • 1d ago',
    readMinutes: 3,
    sentiment: 'Positive',
    aiSummary:
      'Sample engineering update highlights strong order inflows across grid transmission, metro rail, and renewable energy EPC corridors.',
    body:
      'In this sample corporate briefing, capital goods and engineering firms noted healthy tender pipelines supported by public infrastructure outlay and private industrial capex. Execution pace and raw material cost pass-through clauses remain critical for protecting operating margins.',
    relatedSymbols: ['LT'],
  },
  {
    id: 'news-6',
    title: 'Sample Story: FMCG Leaders Focus on Rural Volume Recovery & Margin Stability',
    category: 'Sector News',
    publishedLabel: 'Demo Edition • 1d ago',
    readMinutes: 2,
    sentiment: 'Neutral',
    aiSummary:
      'Sample consumer goods analysis examines how steady monsoon trends and stable agri-input costs could support gradual rural packaged-goods volume growth.',
    body:
      'Illustrative consumer research notes that rural FMCG demand tends to lag urban markets during inflationary cycles but recovers as food inflation cools. Investors typically track underlying volume growth (UVG) separately from price-led revenue growth.',
    relatedSymbols: ['ITC'],
  },
  {
    id: 'news-7',
    title: 'Sample Story: Pharma Specialty Portfolios Cushion US Generic Price Erosion',
    category: 'Company Announcements',
    publishedLabel: 'Demo Edition • 2d ago',
    readMinutes: 3,
    sentiment: 'Positive',
    aiSummary:
      'Sample healthcare report illustrates how patented dermatology and chronic therapies help stabilize margins compared to standard generic drugs.',
    body:
      'In this demo healthcare brief, specialty pharmaceutical sales continue to grow faster than traditional commoditized generics. Regulatory compliance across manufacturing facilities and R&D spend as a percentage of sales are highlighted as key long-term indicators.',
    relatedSymbols: ['SUNPHARMA'],
  },
];
