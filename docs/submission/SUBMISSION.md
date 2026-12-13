# IftarBalance | Ramadan Global Buildathon 2026

**Social Good** · Mohammed Tariq · English and Arabic

[Watch the demo · 3:30](https://youtu.be/Vj87RX0wTr4) · [Try the scenario](https://iftar-balance.onrender.com/judge/) · [Explore the workspace](https://iftar-balance.onrender.com/demo) · [Website](https://iftar-balance.onrender.com/) · [Source](https://github.com/xmohamedtariq/Iftar-Balance)

## One line

IftarBalance helps volunteers get surplus iftar meals to nearby communities before sunset, even when a driver cancels.

## Who needs it?

Imagine coordinating iftar for a mosque, a shelter and a family support centre. You have enough food. Then a volunteer calls to cancel. Which site will run short, and where should you send your next available driver?

Charity and mosque coordinators need to answer that question quickly while respecting pickup times, delivery deadlines and the number of meals each volunteer can carry.

## What works today?

Open the bilingual scenario without signing in. Calculate a plan, withdraw a volunteer and inspect the shortfall at each site. Approve the first trip and record the handover. Coordinators decide when food leaves and when to confirm receipt.

The separate sample workspace supports supply, requests, volunteers, planning, disruptions, geographic views, scenario testing and aggregate reports. Use fictional information only. No test credentials are required. A sleeping server may need time to start.

## What is different?

Try the same evening twice. When Volunteer A cancels, the revised plan covers 90 meals and the shelter is 25 short. When D cancels, it covers 110 and the shelter has enough. Both runs have three volunteers left. The difference tells the coordinator where extra help is most urgent.

## How much good could it do?

In a fictional network of three receiving sites, four volunteers and 140 available meals, a simple first-feasible reference plans 85 of 125 requested meals. With the same inputs, IftarBalance plans all 125. That is 40 additional meals in the plan and a rise from 68% to 100% request coverage.

The reference takes the first feasible match in record order. The comparison is specific to this example. It does not measure actual deliveries, unique people served, food waste avoided or performance against human coordinators.

## What comes next?

Observe a coordinator using the sample without coaching. Then compare similar operating windows in a consented pilot. Track time to revise the plan, unmet requests by site and confirmed handovers. Field impact and independent participant feedback remain unverified.

## Tools and assistance

The application uses Node.js, JavaScript, HTML, CSS, SQLite and a bounded search over feasible assignments. The planner runs without a paid AI service. I used ChatGPT and Codex for development assistance, testing, documentation and demo production. The video uses a synthetic English voice generated with Kokoro, screen recordings of the application and FFmpeg editing.

## ملخص بالعربية

تساعد المنصة منسق الإفطار على معرفة أين ستنقص الوجبات إذا انسحب متطوع قبل المغرب. في المحاكاة ارتفع عدد الوجبات المخططة من 85 إلى 125 بالموارد نفسها. بعد انسحاب المتطوع A بقي الملجأ بحاجة إلى 25 وجبة، بينما غطّت الخطة احتياجه بالكامل عند انسحاب D بدلًا منه. تبقى الموافقة والتسليم بيد المنسق. جميع الأرقام تجريبية ولم تُقَس بعد نتائج ميدانية.

[Replay instructions](../DEMO.md) · [Verification notes](../RELEASE-3.2.md) · [Partner validation worksheet](../PILOT-VALIDATION.md)
