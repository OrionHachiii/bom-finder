# backend/providers/base.py
from __future__ import annotations

import asyncio
import random
import re
from dataclasses import dataclass
from typing import Any, Protocol, List, Dict, Optional
import httpx

_PRICE_TOKEN = re.compile(r"(?<!\d)(\d{1,4}(?:[,.]\d{2})?)(?!\d)")

_UA_POOL = [
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0 Safari/537.36 Edg/121.0",
]

def _ua() -> str:
    return random.choice(_UA_POOL)

def make_async_client(connect: float = 8.0, read: float = 15.0, write: float = 10.0) -> httpx.AsyncClient:
    # Keep the transport compatible with current httpx releases.
    timeout = httpx.Timeout(read, connect=connect, write=write)
    limits = httpx.Limits(max_connections=6, max_keepalive_connections=6)
    return httpx.AsyncClient(
        headers={"User-Agent": _ua(), "Accept-Language": "en-US,en;q=0.9"},
        timeout=timeout,
        limits=limits,
        follow_redirects=True,
        http2=False,
    )

def extract_price(text: str) -> Optional[float]:
    if not text: return None
    t = text.replace("$", "").replace(",", "").strip()
    m = _PRICE_TOKEN.search(t)
    if not m: return None
    try:
        return float(m.group(1))
    except: return None

# Shared image extraction helper.
def extract_image(doc: Any, selector: str, attr: str = "src") -> Optional[str]:
    try:
        node = doc.css_first(selector)
        if node:
            url = node.attributes.get(attr, "")
            if url:
                if url.startswith("//"): return "https:" + url
                return url.strip()
    except: pass
    return None

async def sleep_jitter(base: float = 0.5) -> None:
    await asyncio.sleep(base + random.random() * 0.5)

class Provider(Protocol):
    source: str
    async def search(self, client: httpx.AsyncClient, query: str, limit: int) -> List[Dict[str, Any]]: ...

@dataclass
class SearchPlan:
    queries: List[str]
    per_query: int = 3
    per_host_qps: float = 0.5
