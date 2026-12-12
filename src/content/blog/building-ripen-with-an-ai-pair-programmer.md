---
title: Building Ripen with an AI pair programmer
date: 2026-12-12
summary: >-
  I shipped a 14,000-line Rust desktop app in seven weeks, mostly written by an AI coding agent. Here is what actually kept it from turning into a mess.
tags:
  - rust
  - ai-engineering
  - side-project
  - ripen
draft: false
readingTime: 5
ogImage: /og/building-ripen-with-an-ai-pair-programmer.png
---
I'll be honest up front: I vibe-coded [Ripen](/projects/ripen.html). An AI coding agent wrote most of its 14,400 lines of Rust. I didn't hand-type the physics jar or the `objc2` bindings for macOS calendar sync.

But "vibe-coded" usually means "works on the demo, falls over on Tuesday", and Ripen is the timer I use every day. The difference wasn't a better prompt. It was the guardrails I put around the agent before it wrote a single line.

## What Ripen is

Ripen is a focus timer that lives in your menu bar. Pomodoro, countdown and stopwatch. Every session you finish ripens a little Pip from green to coral, and it drops into a jar. By Friday you have a jar of colour, one colour per tag, showing the week you actually had. No streaks, no scores, nothing to lose.

The stack is Rust end to end: Tauri 2 for the shell, Leptos compiled to WebAssembly for the UI, SQLite for storage and rapier2d for the jar's physics. It runs on macOS, Windows and Linux, and it's [free to download](https://github.com/lekenzi/ripen-releases/releases/latest).

<video controls playsinline preload="metadata" poster="/videos/ripen-launch-poster.jpg" style="width:100%;height:auto;display:block;border-radius:12px">
  <source src="/videos/ripen-launch.mp4" type="video/mp4">
  <a href="/videos/ripen-launch.mp4">Watch the Ripen launch video</a>
</video>

## Guardrail 1: write the spec before the code

Before the first commit I wrote three documents with the agent: a design spec, a roadmap split into phases with an exit check for each, and a design system with colours, type and motion. The roadmap became the source of truth for "what do we work on next". Each phase started with the agent restating the steps and the exit check, proposing a plan, and waiting.

This sounds slow. It is the opposite. An agent without a spec makes a hundred small decisions on its own, and you find out about them one bug at a time.

## Guardrail 2: rules the agent cannot argue with

The repo has a short project guide that the agent reads at the start of every session. The important part is a list of rules that must never be broken:

- The timer core is **pure**: no IO, no reading the system clock. Time comes in as an argument, so the engine is just `apply(state, event, now) -> (state, effects)`.
- Store a **deadline**, never a counter that ticks down. Remaining time is `deadline - now`. A counter drifts and stops when the laptop sleeps; a deadline doesn't.
- **One writer.** A single actor owns the timer state. Everything else sends it commands.
- **Persist before you broadcast.** Every transition is saved to SQLite before the UI hears about it, so a crash loses nothing.
- Every schema change is a new migration. Never edit one that has shipped.

These rules did more for quality than anything else. When the agent took a shortcut, it was usually against one of these rules, and that made the shortcut easy to spot in review.

## Guardrail 3: tests that don't trust either of us

Because the core is pure, it's trivially testable with a fake clock. There are 116 unit tests, but the ones that earned their keep are the property tests: 1,000 random sequences of up to 80 timer events each (start, pause, resume, extend, end early, abandon, settings changes), separated by random gaps from a few milliseconds to a twelve-hour "laptop asleep" jump. After every step they check invariants: effects never go back in time, there is never more than one open session, no deadline is left unprocessed, remaining time is never negative, and focused time always equals wall time minus paused time.

Those tests found bugs I would never have found by clicking around, including ones the agent had confidently told me were fixed.

My rule for the agent: never claim tests pass without showing the output. Formatting, both clippy runs with warnings as errors, and the full test suite run locally before every push, and CI runs them again.

## Guardrail 4: write decisions down

Ripen has 14 architecture decision records. Some are boring ("UTC epoch milliseconds for all timestamps"). One changed the project: halfway through, I decided Ripen would be personal use only and dropped the planned paid tier. One decision record, and the agent knew to rip out licensing, the trial and the entitlement checks everywhere, consistently, instead of me re-explaining it every session.

The record that made a public release possible came last: binaries go out for free through a separate, code-free repo, while the source stays private. A tag builds installers for all three platforms, an audit script checks every bundle for secrets, local file paths and source maps, and only then does CI publish the release. Release notes come from a hand-written file, never from commit messages.

## What I'd tell you if you're about to try this

- **Your job moves from typing to deciding.** The agent is fast at writing code and bad at knowing what the code is for. Specs, rules and decision records are how you tell it.
- **Make the important logic pure.** It's the single biggest lever for letting an AI write code you can trust, because you can test it to death.
- **Read the diffs.** Small, reviewable changes, one phase at a time. When I skimmed, things broke. When I read, they didn't.
- **Keep a changelog per commit.** What changed, and why it matters. It turned out to be the best record of what the agent actually did, as opposed to what it said it did.

Ripen took seven weeks from first commit to public release, alongside a full-time job and a degree. I wouldn't have shipped it in that time without the agent. I wouldn't trust it without the guardrails.

If you try it, I'd love to hear what you think. [Download Ripen](https://github.com/lekenzi/ripen-releases/releases/latest) or open an issue on the releases repo.
