# app/models.py
# Pydantic models for Hardware Project Recommender (Pydantic v2)
#
# - Offer: normalized offer entity used across API, DB, and providers
# - CrawlRequest: body for /crawl endpoint
# - Optional helper models for templates and recommend responses
#
# Notes:
# * Be lenient when parsing provider fields (e.g., price as str like "$12.99")
# * Keep numeric fields Optional to allow partial offers (some sites hide price/stock)

from __future__ import annotations

import re
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field, field_validator


_PRICE_RE = re.compile(r"([0-9]+(?:\.[0-9]+)?)")


def _parse_price(value) -> Optional[float]:
    """
    Parse price from various inputs:
    - float/int -> float
    - str like "$12.99", "USD 12.99" -> 12.99
    - None or unparsable -> None
    """
    if value is None or value == "":
        return None
    if isinstance(value, (int, float)):
        return float(value)
    if isinstance(value, str):
        m = _PRICE_RE.search(value.replace(",", ""))
        if m:
            try:
                return float(m.group(1))
            except Exception:
                return None
    return None


# -----------------------------------------------------------------------------
# Core Offer
# -----------------------------------------------------------------------------
class Offer(BaseModel):
    # Source meta
    source: str = Field(..., description="Provider/source name, e.g., 'amazon'")
    url: str = Field(..., description="Product URL")
    title: str = Field(..., description="Product title as shown on the site")

    # Optional descriptors
    brand: Optional[str] = Field(None, description="Brand (if detectable)")
    mpn: Optional[str] = Field(None, description="Manufacturer Part Number")

    # Commercial signals
    unit_price_usd: Optional[float] = Field(
        None, description="Unit price in USD (normalized float)"
    )
    shipping_usd: Optional[float] = Field(
        None, description="Shipping cost in USD (if known)"
    )
    stock: Optional[int] = Field(
        None, ge=0, description="Approximate stock quantity (if known)"
    )
    rating: Optional[float] = Field(
        None, ge=0.0, le=5.0, description="User rating 0~5 (if known)"
    )

    # Scoring
    score: Optional[float] = Field(
        None, description="Composite score assigned by scoring function"
    )
    score_explanation: Optional[str] = Field(
        None, description="Human-readable reason for the score (optional)"
    )

    # Context
    part_name: Optional[str] = Field(
        None, description="Which BOM part this offer corresponds to"
    )

    # --- Validators / Normalizers (Pydantic v2) ---
    @field_validator("unit_price_usd", "shipping_usd", mode="before")
    @classmethod
    def _coerce_price(cls, v):
        return _parse_price(v)

    @field_validator("url", mode="before")
    @classmethod
    def _strip_url(cls, v: str) -> str:
        if not isinstance(v, str):
            return v
        # Basic trim; avoid enforcing strict URL schema to accommodate tracking links
        return v.strip()

    @field_validator("title", "brand", "mpn", "part_name", mode="before")
    @classmethod
    def _strip_strs(cls, v):
        return v.strip() if isinstance(v, str) else v


# -----------------------------------------------------------------------------
# /crawl request body
# -----------------------------------------------------------------------------
class CrawlRequest(BaseModel):
    project_key: Optional[str] = Field(default=None, description="Template key or ad-hoc key")
    parts: Optional[List[Dict[str, Any]]] = Field(default=None, description="Ad-hoc BOM parts")
    max_per_part: int = Field(default=5, ge=1, le=50)
    max_total: Optional[int] = Field(default=None, ge=1)


# -----------------------------------------------------------------------------
# Optional helper models for templates and recommendation
# -----------------------------------------------------------------------------
class Part(BaseModel):
    name: str
    quantity: int = 1
    keywords: List[str] = Field(default_factory=list)


class Tutorial(BaseModel):
    title: str
    url: str


class ProjectTemplate(BaseModel):
    key: str
    title: str
    description: str
    category: List[str] = Field(default_factory=list)
    parts: List[Part] = Field(default_factory=list)
    tutorials: List[Tutorial] = Field(default_factory=list)
    estimated_cost_usd: Optional[float] = None


class RecommendResponse(BaseModel):
    project: ProjectTemplate
    bom: List[Part]


__all__ = [
    "Offer",
    "CrawlRequest",
    "Part",
    "Tutorial",
    "ProjectTemplate",
    "RecommendResponse",
]
