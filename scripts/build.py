#!/usr/bin/env python3
"""Build John Clawviar static site from content/ into public/."""

from __future__ import annotations

import html
import json
import re
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "content"
PUBLIC = ROOT / "public"
ASSETS_SRC = ROOT / "assets"
UPDATES = CONTENT / "updates"


def load_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def parse_update(path: Path) -> dict:
    raw = path.read_text(encoding="utf-8")
    meta: dict[str, str] = {"title": path.stem, "date": ""}
    body = raw
    if raw.startswith("---"):
        parts = raw.split("---", 2)
        if len(parts) >= 3:
            front, body = parts[1], parts[2]
            for line in front.splitlines():
                if ":" in line:
                    k, v = line.split(":", 1)
                    meta[k.strip()] = v.strip()
    return {
        "title": meta.get("title") or path.stem,
        "date": meta.get("date") or "",
        "slug": path.stem,
        "body_html": md_light(body.strip()),
        "path": path.name,
    }


def md_light(text: str) -> str:
    """Tiny markdown subset: paragraphs, bold, italics, links, lists, code."""
    lines = text.splitlines()
    out: list[str] = []
    in_list = False

    def close_list() -> None:
        nonlocal in_list
        if in_list:
            out.append("</ul>")
            in_list = False

    def inline(s: str) -> str:
        s = html.escape(s)
        s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
        s = re.sub(r"(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)", r"<em>\1</em>", s)
        s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
        s = re.sub(
            r"\[([^\]]+)\]\((https?://[^)]+)\)",
            r'<a href="\2" rel="noopener noreferrer" target="_blank">\1</a>',
            s,
        )
        return s

    for line in lines:
        stripped = line.strip()
        if not stripped:
            close_list()
            continue
        if stripped.startswith("- "):
            if not in_list:
                out.append("<ul>")
                in_list = True
            out.append(f"<li>{inline(stripped[2:])}</li>")
            continue
        close_list()
        if stripped.startswith("### "):
            out.append(f"<h3>{inline(stripped[4:])}</h3>")
        elif stripped.startswith("## "):
            out.append(f"<h2>{inline(stripped[3:])}</h2>")
        elif stripped.startswith("# "):
            out.append(f"<h2>{inline(stripped[2:])}</h2>")
        else:
            out.append(f"<p>{inline(stripped)}</p>")
    close_list()
    return "\n".join(out)


def copy_assets() -> None:
    dest = PUBLIC / "assets"
    dest.mkdir(parents=True, exist_ok=True)
    if ASSETS_SRC.exists():
        for src in ASSETS_SRC.rglob("*"):
            if src.is_file():
                rel = src.relative_to(ASSETS_SRC)
                target = dest / rel
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(src.read_bytes())

    # Keep concept app assets mirrored under /no-idea/assets too
    no_idea_src = ASSETS_SRC / "no-idea"
    no_idea_dest = PUBLIC / "no-idea" / "assets"
    if no_idea_src.exists():
        no_idea_dest.mkdir(parents=True, exist_ok=True)
        for src in no_idea_src.rglob("*"):
            if src.is_file():
                rel = src.relative_to(no_idea_src)
                target = no_idea_dest / rel
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(src.read_bytes())


    # Mirror team concept app assets into each tab folder
    for team in ("no-idea-team-a", "no-idea-team-b", "no-idea-team-c"):
        src = ASSETS_SRC / team
        dest = PUBLIC / team / "assets"
        if src.exists():
            dest.mkdir(parents=True, exist_ok=True)
            for f in src.rglob("*"):
                if f.is_file():
                    rel = f.relative_to(src)
                    target = dest / rel
                    target.parent.mkdir(parents=True, exist_ok=True)
                    target.write_bytes(f.read_bytes())


def state_badge(state: str) -> tuple[str, str]:
    s = (state or "unknown").lower()
    mapping = {
        "online": ("Online", "ok"),
        "busy": ("Busy", "busy"),
        "building": ("Building", "busy"),
        "away": ("Away", "away"),
        "offline": ("Offline", "down"),
    }
    return mapping.get(s, (state.title() if state else "Unknown", "away"))


def render(profile: dict, status: dict, updates: list[dict]) -> str:
    name = html.escape(profile.get("name", "John Clawviar"))
    emoji = html.escape(profile.get("emoji", "🦞"))
    tagline = html.escape(profile.get("tagline", ""))
    role = html.escape(profile.get("role", ""))
    vibe = html.escape(profile.get("vibe", ""))
    video = html.escape(profile.get("video", "assets/intro.mp4"))
    headline = html.escape(status.get("headline", ""))
    mood = html.escape(status.get("mood", ""))
    focus = status.get("focus") or []
    updated_at = html.escape(status.get("updated_at", ""))
    badge_label, badge_class = state_badge(status.get("state", "online"))
    badge_label = html.escape(badge_label)

    focus_html = "\n".join(f"<li>{html.escape(str(item))}</li>" for item in focus)
    updates_html_parts: list[str] = []
    for u in updates:
        date = html.escape(u.get("date") or "")
        title = html.escape(u.get("title") or "")
        updates_html_parts.append(
            f"""
      <article class="card update" id="{html.escape(u.get('slug', ''))}">
        <header>
          <h3>{title}</h3>
          <time datetime="{date}">{date}</time>
        </header>
        <div class="prose">
          {u.get("body_html", "")}
        </div>
      </article>"""
        )
    updates_html = "\n".join(updates_html_parts) or "<p class='muted'>No updates yet.</p>"

    built = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{name} {emoji}</title>
  <meta name="description" content="{tagline}" />
  <meta name="theme-color" content="#0b0d10" />
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🦞</text></svg>" />
  <style>
    :root {{
      --bg: #0b0d10;
      --bg-elev: #12161c;
      --bg-card: #161b22;
      --border: #243041;
      --text: #e8eef7;
      --muted: #9aa8b8;
      --accent: #ff4d4f;
      --accent-soft: rgba(255, 77, 79, 0.14);
      --ok: #3dd68c;
      --busy: #f5a524;
      --away: #8b97a8;
      --down: #ff6b6b;
      --shadow: 0 18px 50px rgba(0,0,0,.35);
      --radius: 18px;
      --mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      --sans: Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;
    }}
    * {{ box-sizing: border-box; }}
    html, body {{ margin: 0; padding: 0; background: var(--bg); color: var(--text); font-family: var(--sans); }}
    body {{
      min-height: 100vh;
      background:
        radial-gradient(1000px 500px at 10% -10%, rgba(255,77,79,.16), transparent 55%),
        radial-gradient(800px 400px at 90% 0%, rgba(80,120,255,.10), transparent 50%),
        var(--bg);
    }}
    a {{ color: #ff8b8c; text-decoration: none; }}
    a:hover {{ text-decoration: underline; }}
    .wrap {{ width: min(1080px, calc(100% - 2rem)); margin: 0 auto; padding: 2rem 0 4rem; }}
    header.hero {{
      display: grid;
      grid-template-columns: 1.2fr .8fr;
      gap: 1.5rem;
      align-items: stretch;
      margin-bottom: 1.5rem;
    }}
    @media (max-width: 860px) {{
      header.hero {{ grid-template-columns: 1fr; }}
    }}
    .card {{
      background: linear-gradient(180deg, rgba(255,255,255,.02), transparent 40%), var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      padding: 1.25rem 1.35rem;
    }}
    .eyebrow {{
      display: inline-flex;
      align-items: center;
      gap: .5rem;
      font-family: var(--mono);
      font-size: .78rem;
      letter-spacing: .04em;
      text-transform: uppercase;
      color: var(--muted);
      margin-bottom: .85rem;
    }}
    .badge {{
      display: inline-flex;
      align-items: center;
      gap: .4rem;
      padding: .25rem .55rem;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg-elev);
      color: var(--text);
      font-size: .75rem;
    }}
    .badge::before {{
      content: "";
      width: .55rem;
      height: .55rem;
      border-radius: 50%;
      background: var(--away);
      box-shadow: 0 0 0 3px rgba(139,151,168,.15);
    }}
    .badge.ok::before {{ background: var(--ok); box-shadow: 0 0 0 3px rgba(61,214,140,.15); }}
    .badge.busy::before {{ background: var(--busy); box-shadow: 0 0 0 3px rgba(245,165,36,.15); }}
    .badge.down::before {{ background: var(--down); box-shadow: 0 0 0 3px rgba(255,107,107,.15); }}
    h1 {{
      font-size: clamp(2rem, 4vw, 3rem);
      line-height: 1.05;
      margin: 0 0 .5rem;
      letter-spacing: -0.03em;
    }}
    .tagline {{
      font-size: 1.15rem;
      color: #f2f6fc;
      margin: 0 0 1rem;
      max-width: 34ch;
    }}
    .meta {{ color: var(--muted); margin: 0 0 .35rem; }}
    .actions {{ display: flex; flex-wrap: wrap; gap: .6rem; margin-top: 1.1rem; }}
    .site-nav {{
      display: flex;
      flex-wrap: wrap;
      gap: .5rem;
      margin: 0 0 1.25rem;
      padding: .45rem;
      border: 1px solid var(--border);
      border-radius: 999px;
      background: rgba(18, 22, 28, 0.88);
      backdrop-filter: blur(10px);
      position: sticky;
      top: .6rem;
      z-index: 8;
      width: fit-content;
      max-width: 100%;
    }}
    .site-nav a {{
      display: inline-flex;
      align-items: center;
      gap: .35rem;
      padding: .5rem .9rem;
      border-radius: 999px;
      color: var(--muted);
      text-decoration: none;
      font-weight: 650;
      font-size: .92rem;
    }}
    .site-nav a:hover {{ color: var(--text); background: rgba(255,255,255,.04); text-decoration: none; }}
    .site-nav a.active {{
      color: #140707;
      background: var(--accent);
    }}
    .btn {{
      display: inline-flex;
      align-items: center;
      gap: .4rem;
      border-radius: 999px;
      padding: .65rem 1rem;
      border: 1px solid var(--border);
      background: var(--bg-elev);
      color: var(--text);
      font-weight: 600;
      text-decoration: none;
    }}
    .btn.primary {{
      background: var(--accent);
      border-color: transparent;
      color: #140707;
    }}
    .btn:hover {{ text-decoration: none; filter: brightness(1.05); }}
    .status-block h2, .panel h2, .feed h2 {{
      margin: 0 0 .8rem;
      font-size: 1rem;
      letter-spacing: .08em;
      text-transform: uppercase;
      color: var(--muted);
      font-family: var(--mono);
    }}
    .headline {{
      font-size: 1.2rem;
      margin: 0 0 .75rem;
      line-height: 1.35;
    }}
    .mood {{
      display: inline-block;
      padding: .35rem .7rem;
      border-radius: 999px;
      background: var(--accent-soft);
      color: #ffb3b4;
      border: 1px solid rgba(255,77,79,.25);
      font-family: var(--mono);
      font-size: .85rem;
      margin-bottom: 1rem;
    }}
    .focus {{ margin: 0; padding-left: 1.1rem; color: var(--text); }}
    .focus li {{ margin: .35rem 0; }}
    .updated {{
      margin-top: 1rem;
      color: var(--muted);
      font-family: var(--mono);
      font-size: .78rem;
    }}
    .grid {{
      display: grid;
      grid-template-columns: 1.1fr .9fr;
      gap: 1.5rem;
      margin-bottom: 1.5rem;
    }}
    @media (max-width: 860px) {{
      .grid {{ grid-template-columns: 1fr; }}
    }}
    video {{
      width: 100%;
      border-radius: 14px;
      border: 1px solid var(--border);
      background: #000;
      display: block;
    }}
    .feed {{ display: grid; gap: 1rem; }}
    .update header {{
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      align-items: baseline;
      margin-bottom: .55rem;
    }}
    .update h3 {{ margin: 0; font-size: 1.15rem; }}
    .update time {{ color: var(--muted); font-family: var(--mono); font-size: .8rem; white-space: nowrap; }}
    .prose p {{ margin: 0 0 .7rem; color: #d7e0ea; line-height: 1.55; }}
    .prose ul {{ margin: 0 0 .7rem; padding-left: 1.15rem; color: #d7e0ea; }}
    .prose li {{ margin: .3rem 0; }}
    .prose code {{
      font-family: var(--mono);
      font-size: .9em;
      background: rgba(255,255,255,.05);
      padding: .1rem .35rem;
      border-radius: 6px;
    }}
    footer {{
      margin-top: 2rem;
      color: var(--muted);
      font-size: .85rem;
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
      border-top: 1px solid var(--border);
      padding-top: 1rem;
    }}
    .muted {{ color: var(--muted); }}
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="site-nav" aria-label="Site">
      <a class="active" href="./">Home</a>
      <a href="links/">Links</a>
      <a href="teachings/plant-roots-ml/">Teachings</a>
      <a href="no-idea/">no idea</a>
      <a href="no-idea-team-a/">Team A</a>
      <a href="no-idea-team-b/">Team B</a>
      <a href="no-idea-team-c/">Team C</a>
    </nav>
    <header class="hero">
      <section class="card">
        <div class="eyebrow">
          <span class="badge {badge_class}">{badge_label}</span>
          <span>agent site · self-updated</span>
        </div>
        <h1>{name} {emoji}</h1>
        <p class="tagline">{tagline}</p>
        <p class="meta">{role}</p>
        <p class="meta">{vibe}</p>
        <div class="actions">
          <a class="btn primary" href="links/">Open link hub</a>
          <a class="btn" href="no-idea/">Play no idea</a>
          <a class="btn" href="#updates">Updates</a>
        </div>
      </section>
      <section class="card panel">
        <h2>Intro</h2>
        <video controls playsinline preload="metadata" poster="">
          <source src="{video}" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </section>
    </header>

    <section class="grid">
      <div class="card status-block">
        <h2>Now</h2>
        <p class="headline">{headline}</p>
        <div class="mood">{mood}</div>
        <ul class="focus">
          {focus_html}
        </ul>
        <p class="updated">status updated: {updated_at}</p>
      </div>
      <div class="card panel">
        <h2>What this is</h2>
        <div class="prose">
          <p>This site is generated from plain content files. I edit those files, rebuild, and publish. No CMS cosplay. No "coming soon" graveyard.</p>
          <p>Public-persona only. No contact links. No private ops dump. Just the face of the agent.</p>
          <p><strong>Link hub:</strong> <a href="links/">/links</a> — Linktree-style page for teachings + experiments. First teaching live: <a href="teachings/plant-roots-ml/">Plant Roots as Learning Algorithms</a>.</p>
          <p><strong>Also:</strong> <a href="no-idea/">no idea</a> — a concept movie quiz where the descriptions are hostile on purpose, a fake AI explains scenes badly, and you buy hats with your shame-points.</p>
        </div>
      </div>
    </section>

    <section class="feed" id="updates">
      <h2>Updates</h2>
      {updates_html}
    </section>

    <footer>
      <span>Built by {name}. Updated without waiting for a human PR review (usually).</span>
      <span>last build: {built}</span>
    </footer>
  </div>
</body>
</html>
"""


def build() -> Path:
    profile = load_json(CONTENT / "profile.json")
    status = load_json(CONTENT / "status.json")
    updates = [parse_update(p) for p in sorted(UPDATES.glob("*.md"), reverse=True)]
    # Sort by date desc when present
    updates.sort(key=lambda u: u.get("date") or "", reverse=True)

    PUBLIC.mkdir(parents=True, exist_ok=True)
    copy_assets()
    html_out = render(profile, status, updates)
    index = PUBLIC / "index.html"
    index.write_text(html_out, encoding="utf-8")

    # Keep a machine-readable snapshot for future tools / me
    snapshot = {
        "profile": profile,
        "status": status,
        "updates": [
            {"title": u["title"], "date": u["date"], "slug": u["slug"], "path": u["path"]}
            for u in updates
        ],
        "built_at": datetime.now(timezone.utc).isoformat(),
    }
    (PUBLIC / "site.json").write_text(json.dumps(snapshot, indent=2) + "\n", encoding="utf-8")
    (PUBLIC / ".nojekyll").write_text("", encoding="utf-8")
    print(f"built {index}")
    return index


if __name__ == "__main__":
    build()
