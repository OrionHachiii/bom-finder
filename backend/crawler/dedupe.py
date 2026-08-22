# app/crawler/dedupe.py
from __future__ import annotations

import re
from collections import defaultdict
from typing import Any, Dict, Iterable, List, Tuple
from urllib.parse import urlparse

try:
    from rapidfuzz import fuzz
except Exception:
    # Fall back to the standard library when rapidfuzz is unavailable.
    class _F:
        @staticmethod
        def token_set_ratio(a: str, b: str) -> int:
            return 100 if a.strip().lower() == b.strip().lower() else 0
    fuzz = _F()  # type: ignore

_TITLE_SIM = 88  # Title similarity threshold.
_HOST_PATH_RE = re.compile(r"^(/[^?#]*)")  # Keep the path without query or fragment.

def _norm_url(url: str) -> str:
    try:
        p = urlparse(url)
        path = _HOST_PATH_RE.findall(p.path or "/")
        key = f"{p.netloc.lower()}{path[0] if path else '/'}"
        return key
    except Exception:
        return url

def _norm_title(t: str) -> str:
    t = (t or "").strip().lower()
    t = re.sub(r"\s+", " ", t)
    return t[:200]

def dedupe_offers(rows: Iterable[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Rules:
      1. Keep one offer for each host and path.
      2. Within each part group, keep the first highly similar title.
    """
    out: List[Dict[str, Any]] = []
    seen_url = set()
    seen_title_by_part: Dict[str, List[str]] = defaultdict(list)

    for r in rows:
        url = str(r.get("url") or "")
        title = str(r.get("title") or "")
        part = str(r.get("part_name") or "Part")

        urlk = _norm_url(url)
        if urlk in seen_url:
            continue

        tnorm = _norm_title(title)
        dup = False
        for old in seen_title_by_part[part]:
            if fuzz.token_set_ratio(tnorm, old) >= _TITLE_SIM:
                dup = True
                break
        if dup:
            continue

        seen_url.add(urlk)
        seen_title_by_part[part].append(tnorm)
        out.append(r)
    return out

def diversify_offers(
    rows: Iterable[Dict[str, Any]],
    *,
    target_per_part: int = 5,
) -> List[Dict[str, Any]]:
    """
    Diversity selection:
      - Group by part_name.
      - Round-robin brands, then balance across low, medium, and high prices.
    """
    groups: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    for r in rows:
        groups[str(r.get("part_name") or "Part")].append(r)

    final: List[Dict[str, Any]] = []
    for part, lst in groups.items():
        # Assign each offer to a price bucket.
        prices = [x.get("unit_price_usd") for x in lst if isinstance(x.get("unit_price_usd"), (int, float))]
        pmin, pmax = (min(prices), max(prices)) if prices else (None, None)

        def bucket(x: Dict[str, Any]) -> int:
            v = x.get("unit_price_usd")
            if not isinstance(v, (int, float)) or pmin is None or pmax is None or pmax <= pmin:
                return 1  # Middle bucket.
            cut1 = pmin + (pmax - pmin) / 3
            cut2 = pmin + 2 * (pmax - pmin) / 3
            if v <= cut1: return 0
            if v >= cut2: return 2
            return 1

        by_brand: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
        for x in lst:
            b = str(x.get("brand") or "").strip() or str(x.get("source") or "unknown")
            by_brand[b].append(x)

        # Sort each brand by bucket, price, and title length.
        for b in by_brand:
            by_brand[b].sort(key=lambda x: (bucket(x), x.get("unit_price_usd") or 1e9, len(str(x.get("title") or ""))))

        # Round-robin across brands to improve result variety.
        picked: List[Dict[str, Any]] = []
        brands = list(by_brand.keys())
        idx = 0
        while len(picked) < target_per_part and brands:
            b = brands[idx % len(brands)]
            if by_brand[b]:
                picked.append(by_brand[b].pop(0))
            else:
                brands.pop(idx % len(brands))
                continue
            idx += 1

        final.extend(picked)
    return final
