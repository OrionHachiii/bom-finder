# app/crawler/normalize.py
# Offer scoring and normalization utilities.

from __future__ import annotations

from typing import Iterable, List, Optional, Tuple, Dict, Any
from .. import settings

# Read a value safely from either an object or a dictionary.
def _get_val(obj: Any, key: str, default: Any = None) -> Any:
    if isinstance(obj, dict):
        return obj.get(key, default)
    return getattr(obj, key, default)

def _set_val(obj: Any, key: str, val: Any) -> None:
    if isinstance(obj, dict):
        obj[key] = val
    else:
        setattr(obj, key, val)

def _effective_price(o: Any) -> Optional[float]:
    """Return effective item price including shipping if available."""
    price = _get_val(o, "unit_price_usd")
    shipping = _get_val(o, "shipping_usd")

    if price is None and shipping is None:
        return None

    total = (price or 0.0) + (shipping or 0.0)
    return max(total, 0.0)

def _min_max_price(prices: List[float]) -> Tuple[float, float]:
    """Return (min_price, max_price). If list is empty, return (0.0, 0.0)."""
    if not prices:
        return 0.0, 0.0
    return min(prices), max(prices)

def _normalize_price_score(price: Optional[float], pmin: float, pmax: float) -> float:
    """
    Normalize price to 0~100 (higher is better).
    """
    if price is None:
        return 50.0

    cap = settings.PRICE_CAP_USD
    if cap and cap > 0:
        clamped = min(max(price, 0.0), cap)
        return max(0.0, min(100.0, (1.0 - clamped / cap) * 100.0))

    if pmax <= pmin:
        return 50.0
    return max(0.0, min(100.0, (pmax - price) / (pmax - pmin) * 100.0))

def _normalize_rating_score(rating: Optional[float]) -> float:
    """Map rating 0~5 to 0~100."""
    if rating is None:
        return 50.0
    r = max(0.0, min(5.0, float(rating)))
    return (r / 5.0) * 100.0

def _normalize_stock_score(stock: Optional[int]) -> float:
    """Map stock to 0~100 with soft cap."""
    if stock is None:
        return 50.0
    s = max(0, int(stock))
    s = min(s, 100)
    return (s / 100.0) * 100.0

def score_offers(offers: Iterable[Any]) -> List[Any]:
    """
    Compute composite score for each offer.
    Supports both Dictionary and Object inputs.
    """
    offers_list = list(offers)

    # Collect effective prices
    prices = []
    for o in offers_list:
        ep = _effective_price(o)
        if ep is not None:
            prices.append(ep)
    pmin, pmax = _min_max_price(prices)

    w_price, w_rating, w_stock = settings.scoring_weights()

    for o in offers_list:
        price_val = _effective_price(o)
        rating_val = _get_val(o, "rating")
        stock_val = _get_val(o, "stock")

        price_score = _normalize_price_score(price_val, pmin, pmax)
        rating_score = _normalize_rating_score(rating_val)
        stock_score = _normalize_stock_score(stock_val)

        # Composite
        composite = (
            w_price * price_score
            + w_rating * rating_score
            + w_stock * stock_score
        )
        composite = max(0.0, min(100.0, composite))
        composite = round(composite, 2)

        # Explanation
        parts = []
        if price_val is None:
            parts.append(f"price=N/A→{price_score:.0f}")
        else:
            parts.append(f"price=${price_val:.2f}→{price_score:.0f}")
        parts.append(f"rating={rating_val if rating_val is not None else 'N/A'}→{rating_score:.0f}")
        parts.append(f"stock={stock_val if stock_val is not None else 'N/A'}→{stock_score:.0f}")

        # Write back to object/dict
        _set_val(o, "score", composite)
        _set_val(o, "score_explanation", "; ".join(parts))

    return offers_list
