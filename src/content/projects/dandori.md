---
title: dandori
kanji: 段取り
order: 1
drawingTitle: System arrangement
stack: Go · templ · htmx · PostgreSQL + pgvector · Supabase · Claude · Grafana Cloud
links:
  - label: Live app
    href: https://dandori.simopzz.com
    note: invite only
  - label: Repository
    href: https://github.com/simopzz/dandori
  - label: Decision records
    href: https://github.com/simopzz/dandori/tree/v2/docs/adr
---

A meal-planning co-pilot for a few invited people, each cooking for themselves. It plans batch-cooked meals (cook once, eat three times) one grocery delivery at a time, tracks what is in the kitchen, and adapts when the week changes.

The agent proposes and the person approves. Every agent run streams live, the model's thinking included, under a fixed token ceiling. Dandori writes the grocery list and the person places the order. A browser extension will fill the cart next, in the person's own signed-in session, so Dandori never holds supermarket credentials and never checks out.

An eval harness plans fixed fixtures and scores the results, so a change to the planner or its model is measured, not guessed. Its Grafana Cloud dashboards, alert rules, synthetic checks and continuous profiling live in the repo and are applied from it.
