# GasIntel AI

**AI-assisted gas commercialisation and market expansion intelligence for Nigeria.**

Created by Oluwabusayo Adebola. GasIntel AI is a working browser-based prototype designed around industrial customer discovery, opportunity screening, state expansion, conversion economics and sales workflows.

## Live demonstration

[Open GasIntel AI](https://gasintel-ai.greensalamander17.chatgpt.site) — public interactive prototype using synthetic data.

## Run locally

Requires Python 3 for the simplest static server; Node.js 20+ for tests (no package installation required).

```bash
git clone https://github.com/bussyG-To/GasIntel-AI.git
cd GasIntel-AI
npm test
npm start
```

Open http://localhost:8000. On Windows, if `python3` is unavailable: `py -m http.server 8000`.

## Features

- Overview: interactive commercial dashboard, state comparisons and synthetic forecast.
- Customer discovery: searchable, editable prospect database; add or import leads, score and track status.
- State expansion simulator: compare scenario spend using configurable diesel price and gas-spend ratio.
- Conversion calculator: estimate monthly savings, annual savings and simple payback.
- Sales assistant: generate downloadable, non-binding structured opportunity briefs.
- CSV import/export and browser-local persistence; no external dependencies or API keys.

## Model and assumptions

The weighted 9-nearest-neighbours classifier learns from 96 deterministic **synthetic** training examples using normalised diesel consumption, conversion readiness, estimated supply access and purchase interest. Its output is a screening score, not a calibrated conversion probability. The synthetic training set cannot establish real-world accuracy.

State rankings use an illustrative spend proxy (diesel litres × diesel price × gas-spend ratio). This is neither actual demand in standard cubic feet nor expected supplier profit, and does not account for capacity, delivery costs or licensing. Trend forecasts fit ordinary least squares to generated illustrative history, not actual market observations.

All bundled scenario company names and scenario energy figures are fictional; the separate industrial directory contains sourced company records. Local CSV uploads are not automatically verified. The sales assistant uses deterministic text templates; an LLM, RAG, live research and autonomous sales outreach are **not** included in this version.

## Architecture

```
index.html          application shell
src/style.css       responsive interface
src/app.js          pages, events, local persistence
src/model.js        classifier, scenario economics, forecast, CSV
tests/model.test.js automated analytics tests
```

## Data schema

CSV: `name,state,industry,litres,readiness,access,interest`. Use monthly diesel litres, and a 0–1 numeric estimate for each of the last three fields. Download the supported template in the application. Import appends to the dataset. Export before resetting local data.

## Roadmap

1. Verified industrial prospect dataset and observed customer energy usage.
2. Backend, role-based access, secure database and audit logging.
3. Actual historic offtake and conversion outcomes; validate ML on held-out data.
4. Geospatial intelligence and approved distribution-zone data.
5. LLM/RAG contract assistant with authoritative sources and human review.
6. Licensed logistics and engineering feasibility integrations.

## References

- [NNPC — AKK first gas to Abuja](https://nnpcgroup.com/insights/press-release-akk-nnpc-delivers-first-gas-to-abuja)
- [Midstream and Downstream Petroleum Operations Regulations](https://pia.gov.ng/wp-content/uploads/2022/07/Midstream-and-Downstream-Petroleum-Operations-Regulations-2022.pdf)

This is decision-support software, not operational gas control, regulated trading, a commercial quotation, legal advice or engineering approval. Actual gas sales and transportation require appropriate agreements, licensing, safety and commercial assessment.

## Nigerian industrial market dataset (v0.2)

The **Industrial market** tab provides a curated, source-backed snapshot of 38 industrial company/facility records across 20 states and the FCT, including 10 AKK-corridor records. Records identify public company/location/sector information, with source URLs, publisher type and review date (2026-12-21). Seven records carry company-reported production scale, with original units. These are neither gas consumption nor plant utilisation. Older sources and office-only records are labelled for follow-up.

The dataset is in `src/market.js`. The directory supports search, state and sector filters, corridor filtering, local qualification worksheets, filtered CSV export and non-binding discovery briefs. The worksheet requires explicit user-entered energy inputs and an evidence note before displaying an illustrative score and spend proxy; its assessments are retained only in the current browser. Actual gas availability, fuel mix, customer interest, active facility status and demand are unknown unless independently validated. The legacy scenario dashboard remains separate, containing synthetic examples and user-imported scenario records.

Sources include company publications from Dangote Cement, BUA Cement, Nigerian Bottling Company, Nigerian Breweries, Olam Agri, Sika, Chagoury Group, Grand Cereals and FMN; and public bodies including InvestJigawa, NSDC, the State House and Bank of Industry. Source links are attached to each directory record. This is a researched snapshot, not a continuously updated API or comprehensive Nigerian industrial census.

## Customer acquisition (v0.3)

The **Customer acquisition** workspace runs a local, explainable retrieval and planning agent on the industrial directory. Its text matcher uses inverse-document-frequency weighted token matching; a transparent heuristic adds sector alignment, corridor geography, source availability and published scale. It is a research priority, not a trained conversion probability. Campaigns support state, sector, free-text and corridor filters.

Users can create research leads with HTTPS evidence, shortlist prospects, track manual pipeline stages, follow-up dates and activity history, and prepare editable sector-aware outreach drafts with a do-not-contact guard. User-supplied leads are clearly labelled unreviewed. Research plans offer public-source links and a manual web search; the module does not autonomously browse or discover new leads on a schedule. All acquisition records are browser-local, and CSV export is available. No personal mailbox, external model, live CRM, backend or automatic sending is connected. Never enter confidential customer data on the public demo.

Implementation: `src/acquisition.js` (retrieval, workflow and planning), `src/acquisition-ui.js` (workspace), `tests/acquisition.test.js`. 
