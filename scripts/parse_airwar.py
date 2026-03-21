"""
Airwar.ru article parser for The Grand Archive pipeline.
Usage: python parse_airwar.py <url> <output_dir>

Outputs:
  <output_dir>/article.txt  — clean article text with proper paragraphs
  <output_dir>/photos/      — downloaded aircraft photos (full-size JPGs only)
"""

import sys
import os
import re
import urllib.request
import urllib.parse
from html.parser import HTMLParser

BASE_URL = "http://www.airwar.ru"
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}


def fetch(url, binary=False):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
        if binary:
            return data
        return data.decode("windows-1251", errors="replace")


def resolve_url(base_url, relative):
    """Resolve relative URL against the page URL."""
    return urllib.parse.urljoin(base_url, relative)


def extract_images(html, page_url):
    """Extract aircraft photo URLs (full-size JPGs, no UI/icons/drawings/color schemes)."""
    raw = re.findall(r'src="([^"]+)"', html, re.I)
    photos = []
    seen = set()
    for src in raw:
        # Skip UI elements, ads, tracking
        if "/nd/" in src or "flags_small" in src:
            continue
        if any(x in src for x in ["cdn", "luxcdn", "acint", "adlook", "hotlog", "yandex", "sape", "google-analytics"]):
            continue
        # Only keep JPGs from /idop/ or /image/i/ directories
        if not src.endswith(".jpg"):
            continue
        if "/idop/" not in src and "/image/i/" not in src:
            continue
        # Skip color scheme images (contain -c followed by digit)
        basename = src.split("/")[-1]
        if re.search(r"-c\d", basename):
            continue

        # Convert to full-size URL
        full_src = src.replace("_small", "")
        full_url = resolve_url(page_url, full_src)

        if full_url not in seen:
            seen.add(full_url)
            photos.append(full_url)
    return photos


def extract_text(html):
    """Extract clean article text from airwar.ru HTML.

    airwar.ru stores article text inside <TD> elements with style="text-indent: 20pt".
    Lines within a paragraph are separated by \\r\\n\\t\\t (CRLF + 2 tabs).
    Real paragraph breaks occur at sentence boundaries (period + capital letter after whitespace).
    """

    # Remove script/style tags
    html = re.sub(r"<script[^>]*>.*?</script>", "", html, flags=re.S | re.I)
    html = re.sub(r"<style[^>]*>.*?</style>", "", html, flags=re.S | re.I)

    # Extract the main article text block (TD with text-indent)
    match = re.search(r'text-indent:\s*\d+pt[^>]*>(.*?)</TD>', html, re.S | re.I)
    if not match:
        # Fallback: strip all tags and return
        text = re.sub(r'<[^>]+>', '', html)
        text = re.sub(r'\s+', ' ', text)
        return text.strip()

    text_block = match.group(1)

    # Remove inline HTML tags
    text_block = re.sub(r'<[^>]+>', '', text_block)

    # Decode HTML entities
    text_block = text_block.replace('&quot;', '"')
    text_block = text_block.replace('&amp;', '&')
    text_block = text_block.replace('&lt;', '<')
    text_block = text_block.replace('&gt;', '>')
    text_block = text_block.replace('&nbsp;', ' ')

    # Join all lines into one continuous text, collapsing whitespace
    text_block = re.sub(r'[\r\n\t]+', ' ', text_block)
    text_block = re.sub(r' {2,}', ' ', text_block)
    text_block = text_block.strip()

    # Now split into paragraphs using sentence boundaries.
    # A paragraph break = period (or .) followed by 2+ spaces and a capital Cyrillic/Latin letter.
    # We use a heuristic: split roughly every 3-5 sentences.
    sentences = re.split(r'(?<=\.)\s+(?=[A-ZА-ЯЁ])', text_block)

    # Group sentences into paragraphs (3-5 sentences each)
    paragraphs = []
    current = []
    for sent in sentences:
        sent = sent.strip()
        if not sent:
            continue
        current.append(sent)
        # Start new paragraph after ~3-5 sentences or if current paragraph is long enough
        current_text = ' '.join(current)
        if len(current) >= 4 or len(current_text) > 600:
            paragraphs.append(current_text)
            current = []

    if current:
        paragraphs.append(' '.join(current))

    # Final text with paragraphs separated by empty lines
    text = "\n\n".join(paragraphs)

    return text.strip()


def download_photos(photos, output_dir):
    """Download photos to output directory."""
    os.makedirs(output_dir, exist_ok=True)
    downloaded = []
    for i, url in enumerate(photos):
        ext = url.split(".")[-1]
        filename = f"{i+1:02d}_{url.split('/')[-1]}"
        filepath = os.path.join(output_dir, filename)
        try:
            data = fetch(url, binary=True)
            with open(filepath, "wb") as f:
                f.write(data)
            downloaded.append(filepath)
            print(f"  Downloaded: {filename} ({len(data)} bytes)")
        except Exception as e:
            print(f"  FAILED: {filename} — {e}")
    return downloaded


def main():
    if len(sys.argv) < 3:
        print(f"Usage: {sys.argv[0]} <url> <output_dir>")
        sys.exit(1)

    url = sys.argv[1]
    output_dir = sys.argv[2]

    print(f"Fetching: {url}")
    html = fetch(url)
    print(f"Page size: {len(html)} chars")

    # Extract text
    text = extract_text(html)
    print(f"Article text: {len(text)} chars")

    os.makedirs(output_dir, exist_ok=True)
    text_path = os.path.join(output_dir, "article.txt")
    with open(text_path, "w", encoding="utf-8") as f:
        f.write(text)
    print(f"Saved: {text_path}")

    # Extract and download photos
    photos = extract_images(html, url)
    print(f"Found {len(photos)} aircraft photos")

    if photos:
        photos_dir = os.path.join(output_dir, "photos")
        downloaded = download_photos(photos, photos_dir)
        print(f"Downloaded: {len(downloaded)}/{len(photos)} photos")

    # Summary
    print(f"\n--- Summary ---")
    print(f"Text: {len(text)} chars, {text.count(chr(10))+1} lines")
    print(f"Photos: {len(photos)}")
    print(f"Output: {output_dir}")


if __name__ == "__main__":
    main()
