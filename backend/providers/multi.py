# backend/providers/multi.py
from __future__ import annotations
import asyncio
import logging
from typing import Any, Dict, List, Optional
import httpx
from .base import Provider, make_async_client, sleep_jitter
from .amazon_v2 import AmazonProvider

logger = logging.getLogger("bom_finder")

def _providers(enabled: Optional[List[str]] = None) -> List[Provider]:
    # The current demo enables only the HTTP-based Amazon provider.
    return [AmazonProvider()]

async def search_offers_multi(
    keywords: List[str],
    *,
    max_per_part: int = 3,
    per_host_qps: float = 0.5,
    connect_timeout: float = 8.0,
    read_timeout: float = 15.0,
    enabled_sources: Optional[List[str]] = None,
) -> List[Dict[str, Any]]:

    providers = _providers(enabled_sources)
    if not providers:
        return []

    offers: List[Dict[str, Any]] = []
    # HTTP lookups are lightweight enough for moderate concurrency.
    sem = asyncio.Semaphore(6)
    pace = max(0.2, 1.0 / max(per_host_qps, 0.1))

    # Reuse one HTTP client across provider tasks.
    async with make_async_client(connect_timeout, read_timeout) as client:
        async def run_one(q: str) -> None:
            for prov in providers:
                async with sem:
                    try:
                        await sleep_jitter(pace)
                        logger.info(f"Searching {prov.source} for: {q}")
                        # Pass the shared client to the provider.
                        rows = await prov.search(client, q, max_per_part)
                        for r in rows:
                            r.setdefault("source", prov.source)
                            # Add part_name so the frontend can group results.
                            r["part_name"] = q
                            offers.append(r)
                    except Exception as e:
                        logger.warning(f"Provider {prov.source} failed for '{q}': {e}")
                        continue

        await asyncio.gather(*[run_one(q.strip()) for q in keywords if q.strip()])

    return offers
