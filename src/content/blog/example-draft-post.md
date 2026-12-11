---
title: Example draft post
date: 2026-12-11
summary: A placeholder that exercises the blog pipeline. It is a draft, so it is never published.
tags:
  - meta
draft: true
readingTime: 1
ogImage: /og/example-draft-post.png
---

This post exists to test the blog pipeline end to end. Because `draft: true` is set, it is
left out of production builds, the blog list and the RSS feed, but you can open it in
`npm run dev` at `/posts/example-draft-post.html`.

## A section heading

Use `##` for section headings and fenced blocks for code:

```python
def hello() -> str:
    return "hello"
```
