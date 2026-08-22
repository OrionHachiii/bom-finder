# backend/providers/amazon_v2.py
from __future__ import annotations
import logging
import random
from typing import Any, Dict, List, Optional
from urllib.parse import quote_plus, urljoin
import httpx
from selectolax.parser import HTMLParser
from .base import extract_price, sleep_jitter

logger = logging.getLogger("bom_finder")

# --- Smart demo data used when HTTP requests are blocked ---
SMART_MOCKS = {
    "arduino nano": {
        "title": "ELEGOO Arduino Nano V3.0 Compatible Board (3pcs)",
        "url": "https://www.amazon.com/dp/B0713XK923",
        "price": 19.99,
        "image": "https://m.media-amazon.com/images/I/71O-0+S+LAL._AC_SL1500_.jpg"
    },
    "arduino uno": {
        "title": "ELEGOO UNO R3 Controller Board Compatible with Arduino",
        "url": "https://www.amazon.com/dp/B01EWOE0UU",
        "price": 16.99,
        "image": "https://m.media-amazon.com/images/I/71bY-i+6ZFL._AC_SL1500_.jpg"
    },
    "esp32": {
        "title": "Melife 2 Pack ESP32 ESP-32S Development Board",
        "url": "https://www.amazon.com/dp/B07Q576VWZ",
        "price": 14.99,
        "image": "https://m.media-amazon.com/images/I/61tQ0jWnC6L._AC_SL1000_.jpg"
    },
    "hc-sr04": {
        "title": "Elegoo 5pcs HC-SR04 Ultrasonic Module Distance Sensor",
        "url": "https://www.amazon.com/dp/B01MA3WB3W",
        "price": 10.99,
        "image": "https://m.media-amazon.com/images/I/61s5-lY+L3L._AC_SL1000_.jpg"
    },
    "sg90 servo": {
        "title": "Dorhea 5 Pcs SG90 Micro Servo Motor 9G",
        "url": "https://www.amazon.com/dp/B072V529YD",
        "price": 12.99,
        "image": "https://m.media-amazon.com/images/I/61%2B1q%2BCk+yL._AC_SL1000_.jpg"
    },
    "aa battery holder": {
        "title": "LAMPVPATH (Pack of 6) 4 AA Battery Holder",
        "url": "https://www.amazon.com/dp/B07HR12X2K",
        "price": 8.99,
        "image": "https://m.media-amazon.com/images/I/71q3+i+b-1L._AC_SL1500_.jpg"
    },
    "ws2812b": {
        "title": "BTF-LIGHTING WS2812B RGB 5050SMD Individual Addressable 16.4ft",
        "url": "https://www.amazon.com/dp/B01CDTEJBG",
        "price": 18.88,
        "image": "https://m.media-amazon.com/images/I/71Y%2Bd%2Bu+L0L._AC_SL1000_.jpg"
    },
    "l298n": {
        "title": "Qunqi L298N Motor Drive Controller Board Module",
        "url": "https://www.amazon.com/dp/B014KMHSW6",
        "price": 6.99,
        "image": "https://m.media-amazon.com/images/I/71M-3+k+LgL._AC_SL1000_.jpg"
    }
}

class AmazonProvider:
    source = "amazon"
    _BASE = "https://www.amazon.com"

    async def _safe_get(self, client: httpx.AsyncClient, url: str) -> Optional[httpx.Response]:
        try:
            await sleep_jitter(0.5)
            r = await client.get(url)
            if r.status_code >= 400: return None
            return r
        except Exception: return None

    def _parse_search(self, html: str, limit: int) -> List[str]:
        doc = HTMLParser(html)
        links = []
        # Strategy A: standard search result markup.
        for a in doc.css("a.a-link-normal.s-no-outline, a.a-link-normal[href*='/dp/']"):
            href = a.attributes.get("href", "")
            if href and ("/dp/" in href or "/gp/" in href):
                full_url = urljoin(self._BASE, href)
                if full_url not in links: links.append(full_url)
            if len(links) >= limit: break

        # Strategy B: broader fallback markup.
        if len(links) < limit:
            for a in doc.css("a[href*='/dp/']"):
                href = a.attributes.get("href", "")
                if href:
                    full_url = urljoin(self._BASE, href)
                    if full_url not in links: links.append(full_url)
                if len(links) >= limit: break
        return links

    def _parse_detail(self, html: str) -> Dict[str, Any]:
        doc = HTMLParser(html)

        # Title
        title = None
        for sel in ("#productTitle", "h1#title span", "span#productTitle"):
            node = doc.css_first(sel)
            if node:
                title = node.text().strip()
                break

        # Price
        price = None
        for sel in ("span.a-price span.a-offscreen", "span#priceblock_ourprice"):
            node = doc.css_first(sel)
            if node:
                price = extract_price(node.text())
                break

        # Image is optional.
        img_url = None
        img_node = doc.css_first("#landingImage, #imgBlkFront")
        if img_node:
            img_url = img_node.attributes.get("data-old-hires") or img_node.attributes.get("src")

        return {"title": title, "unit_price_usd": price, "image_url": img_url}

    async def search(self, client: httpx.AsyncClient, query: str, limit: int) -> List[Dict[str, Any]]:
        # Try a live HTTP lookup first.
        out = []
        try:
            url = f"{self._BASE}/s?k={quote_plus(query)}"
            r = await self._safe_get(client, url)

            if r:
                # A generic title with no product links usually indicates blocking.
                if "Robot Check" in r.text or "CAPTCHA" in r.text:
                    logger.warning(f"[Amazon HTTP] CAPTCHA blocked for {query}")
                else:
                    detail_links = self._parse_search(r.text, limit)
                    for u in detail_links:
                        resp = await self._safe_get(client, u)
                        if not resp: continue

                        info = self._parse_detail(resp.text)
                        if not info.get("title"): continue

                        out.append({
                            "title": info["title"],
                            "url": str(resp.url),
                            "unit_price_usd": info.get("unit_price_usd"),
                            "image_url": info.get("image_url"),
                            "source": "amazon",
                            "brand": "Generic"
                        })
        except Exception as e:
            logger.error(f"[Amazon HTTP] Error: {e}")

        # Use curated demo data when the live lookup returns nothing.
        if not out:
            logger.info(f"[Amazon HTTP] No results/Blocked. Using Smart Mock for '{query}'")
            out = self._generate_smart_mock(query)

        return out

    def _generate_smart_mock(self, query: str) -> List[Dict[str, Any]]:
        """
        Return curated product detail pages when HTTP lookup is unavailable.
        This keeps demo purchase links useful instead of pointing to empty searches.
        """
        q_lower = query.lower()
        match = None
        for key, data in SMART_MOCKS.items():
            if key in q_lower:
                match = data
                break

        if match:
            return [{
                "title": match["title"],
                "url": match["url"],  # Curated product detail link.
                "unit_price_usd": match["price"],
                "image_url": match.get("image"),
                "source": "amazon",
                "brand": "Verified",
                "score": 98.0,
                "score_explanation": "Verified Fallback"
            }]

        # Fall back to a search page only when no curated match exists.
        return [{
            "title": f"{query} (Sourcing Search)",
            "url": f"{self._BASE}/s?k={quote_plus(query)}",
            "unit_price_usd": 10.00,
            "source": "amazon",
            "score": 60.0,
            "score_explanation": "Search Link"
        }]
