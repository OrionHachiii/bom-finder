# backend/crawler/__init__.py
from __future__ import annotations
import logging
from typing import List, Dict, Any

# Import the provider aggregator.
from ..providers.multi import search_offers_multi
from .normalize import score_offers

logger = logging.getLogger("bom_finder.crawler")

async def crawl_queries_async(
    queries: List[str],
    per_query: int = 3,
    timeout: float = 15.0,
    concurrency: int = 6,
    min_interval_ms: int = 100
) -> List[Dict[str, Any]]:
    """
    Wrapper function to call the multi-provider search engine.
    This replaces the old DuckDuckGo logic.
    """
    logger.info(f"Dispatching crawler for {len(queries)} queries...")

    # The aggregator reads shared settings and invokes the configured providers.
    results = await search_offers_multi(
        queries,
        max_per_part=per_query
    )

    return results

__all__ = [
    "crawl_queries_async",
    "score_offers",
]
