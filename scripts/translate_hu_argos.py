#!/usr/bin/env python3
"""Offline en→hu for locale strings still matching English (Argos Translate)."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import argostranslate.translate

ROOT = Path(__file__).resolve().parent.parent
LOCALES = ROOT / "public" / "locales"
CACHE_PATH = Path(__file__).resolve().parent / ".hu-translate-cache.json"

SHARED = {
    "google", "apple", "paypal", "venmo", "zelle", "cash app", "stripe",
    "supabase", "sentry", "tandava", "sms", "utm", "workshop", "min",
    "email", "e-mail", "home", "dashboard", "community", "powered by",
}

PLACE = "⟦⟦PH⟧⟧"
ARTIFACT = re.compile(
    r"=>|\.filter\(|\.map\(|\.reduce\(|\.join\(|className|formData\.|mockStudio\.|"
    r"selectedClass\.|checkedInClass\.|^row\.|^[a-z]+\.[a-zA-Z]+$",
)

ROUTE = re.compile(r"^/[a-z0-9\-_/]+$", re.I)


def looks_untranslated(en: str, loc: str) -> bool:
    if en != loc:
        return False
    v = loc.strip().lower()
    if not v or v in SHARED:
        return False
    if not re.search(r"[a-z]", re.sub(r"\{\{[^}]*\}\}", "", v), re.I):
        return False
    return True


def shield(text: str) -> tuple[str, list[str]]:
    slots: list[str] = []

    def repl(m: re.Match[str]) -> str:
        slots.append(m.group(0))
        return f"{PLACE}{len(slots) - 1}{PLACE}"

    return re.sub(r"\{\{\s*[\w.]+\s*\}\}", repl, text), slots


def unshield(text: str, slots: list[str]) -> str:
    out = text
    for i, slot in enumerate(slots):
        out = out.replace(f"{PLACE}{i}{PLACE}", slot)
    return out


def load_cache() -> dict[str, str]:
    if CACHE_PATH.exists():
        return json.loads(CACHE_PATH.read_text())
    return {}


def save_cache(cache: dict[str, str]) -> None:
    CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=2) + "\n")


def placeholders_ok(en: str, hu: str) -> bool:
    en_ph = set(re.findall(r"\{\{\s*([\w.]+)\s*\}\}", en))
    hu_ph = set(re.findall(r"\{\{\s*([\w.]+)\s*\}\}", hu))
    return en_ph == hu_ph


def translate_one(en: str, cache: dict[str, str]) -> str:
    if en in cache and cache[en] != en and placeholders_ok(en, cache[en]):
        return cache[en]
    if ARTIFACT.search(en) or ROUTE.match(en.strip()):
        cache[en] = en
        return en
    shielded, slots = shield(en)
    if not re.search(r"[a-zA-Z]", re.sub(r"\{\{[^}]*\}\}", "", shielded)):
        cache[en] = en
        return en
    raw = argostranslate.translate.translate(shielded, "en", "hu")
    hu = unshield(raw, slots)
    if not placeholders_ok(en, hu):
        hu = en  # keep template; fix-hu-placeholders.mjs can repair known keys
    cache[en] = hu if hu and hu != en else en
    return cache[en]


def collect(en_node, hu_node, bag: set[str]) -> None:
    if isinstance(en_node, str) and isinstance(hu_node, str):
        if looks_untranslated(en_node, hu_node):
            bag.add(en_node)
        return
    if isinstance(en_node, dict) and isinstance(hu_node, dict):
        for key in en_node:
            if key in hu_node:
                collect(en_node[key], hu_node[key], bag)


def deep_apply(en_node, hu_node, cache: dict[str, str]):
    if isinstance(en_node, str) and isinstance(hu_node, str):
        if looks_untranslated(en_node, hu_node) and en_node in cache:
            v = cache[en_node]
            if v != en_node or not looks_untranslated(en_node, en_node):
                return v
        return hu_node
    if isinstance(en_node, dict) and isinstance(hu_node, dict):
        out = dict(hu_node)
        for key in en_node:
            if key in hu_node:
                out[key] = deep_apply(en_node[key], hu_node[key], cache)
        return out
    return hu_node


def main() -> int:
    en_dir = LOCALES / "en"
    hu_dir = LOCALES / "hu"
    files = sorted(en_dir.glob("*.json"))
    cache = load_cache()

    # Drop no-op cache entries so we retry.
    for k, v in list(cache.items()):
        if v == k and looks_untranslated(k, k):
            del cache[k]

    unique: set[str] = set()
    for f in files:
        collect(json.loads(f.read_text()), json.loads((hu_dir / f.name).read_text()), unique)

    todo = [s for s in sorted(unique) if s not in cache or cache.get(s) == s]
    print(f"Argos: translating {len(todo)} strings ({len(cache)} cached)", flush=True)

    for i, en in enumerate(todo, 1):
        translate_one(en, cache)
        if i % 100 == 0 or i == len(todo):
            save_cache(cache)
            print(f"  {i}/{len(todo)}", flush=True)

    save_cache(cache)
    applied = 0
    for f in files:
        en = json.loads(f.read_text())
        hu_path = hu_dir / f.name
        hu = json.loads(hu_path.read_text())
        before = json.dumps(hu)
        hu = deep_apply(en, hu, cache)
        hu_path.write_text(json.dumps(hu, ensure_ascii=False, indent=2) + "\n")
        print(f"Wrote {f.name}", flush=True)

    save_cache(cache)
    print("Done.", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())