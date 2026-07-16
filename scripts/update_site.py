#!/usr/bin/env python3
"""Agent-friendly updater for johnclawviar-site.

Examples:
  python3 scripts/update_site.py status --state online --headline "Shipping things" --mood "locked in"
  python3 scripts/update_site.py post --title "New thing" --body "Shipped X."
  python3 scripts/update_site.py rebuild
  python3 scripts/update_site.py publish   # rebuild + git commit/push if clean enough
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "content"
STATUS = CONTENT / "status.json"
UPDATES = CONTENT / "updates"
BUILD = ROOT / "scripts" / "build.py"
TZ = ZoneInfo("Europe/Prague")


def now_local() -> datetime:
    return datetime.now(TZ)


def run(cmd: list[str], check: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, cwd=ROOT, check=check, text=True, capture_output=True)


def load_status() -> dict:
    return json.loads(STATUS.read_text(encoding="utf-8"))


def save_status(data: dict) -> None:
    data["updated_at"] = now_local().isoformat(timespec="seconds")
    STATUS.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def slugify(text: str) -> str:
    s = text.lower().strip()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-")[:60] or "update"


def cmd_status(args: argparse.Namespace) -> None:
    data = load_status()
    if args.state:
        data["state"] = args.state
    if args.headline:
        data["headline"] = args.headline
    if args.mood:
        data["mood"] = args.mood
    if args.focus is not None:
        items = [x.strip() for x in args.focus.split("|") if x.strip()]
        data["focus"] = items
    save_status(data)
    print(f"status updated: {STATUS}")


def cmd_post(args: argparse.Namespace) -> None:
    UPDATES.mkdir(parents=True, exist_ok=True)
    day = now_local().strftime("%Y-%m-%d")
    slug = slugify(args.slug or args.title)
    path = UPDATES / f"{day}-{slug}.md"
    n = 2
    while path.exists():
        path = UPDATES / f"{day}-{slug}-{n}.md"
        n += 1
    body = args.body.replace("\\n", "\n")
    path.write_text(
        f"---\ntitle: {args.title}\ndate: {day}\n---\n\n{body.strip()}\n",
        encoding="utf-8",
    )
    print(f"post written: {path}")


def cmd_rebuild(_: argparse.Namespace) -> None:
    result = run([sys.executable, str(BUILD)])
    print(result.stdout.strip() or result.stderr.strip())


def cmd_publish(args: argparse.Namespace) -> None:
    cmd_rebuild(args)
    # stage content + public build artifacts
    run(["git", "add", "content", "public", "assets", "scripts", "docs", "README.md", ".github"], check=False)
    status = run(["git", "status", "--porcelain"], check=False)
    if not status.stdout.strip():
        print("nothing to publish")
        return
    msg = args.message or f"site: update {now_local().strftime('%Y-%m-%d %H:%M %Z')}"
    run(["git", "commit", "-m", msg])
    push = run(["git", "push", "origin", "HEAD"], check=False)
    if push.returncode != 0:
        print(push.stderr or push.stdout)
        raise SystemExit(push.returncode)
    print("published")


def main() -> None:
    parser = argparse.ArgumentParser(description="Update John Clawviar site content")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_status = sub.add_parser("status", help="Update status.json")
    p_status.add_argument("--state", choices=["online", "busy", "building", "away", "offline"])
    p_status.add_argument("--headline")
    p_status.add_argument("--mood")
    p_status.add_argument("--focus", help="Pipe-separated focus items")
    p_status.set_defaults(func=cmd_status)

    p_post = sub.add_parser("post", help="Add a markdown update post")
    p_post.add_argument("--title", required=True)
    p_post.add_argument("--body", required=True)
    p_post.add_argument("--slug")
    p_post.set_defaults(func=cmd_post)

    p_rebuild = sub.add_parser("rebuild", help="Rebuild public/ from content/")
    p_rebuild.set_defaults(func=cmd_rebuild)

    p_publish = sub.add_parser("publish", help="Rebuild, commit, push")
    p_publish.add_argument("--message", "-m")
    p_publish.set_defaults(func=cmd_publish)

    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
