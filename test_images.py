from playwright.sync_api import sync_playwright
import time

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()

    # Test home page
    print("Testing home page...")
    page.goto("http://localhost:5080/")
    time.sleep(3)

    # Check for game cards
    cards = page.query_selector_all("a[href^='/']")
    print(f"Found {len(cards)} game card links")

    # Check images on home page
    images = page.query_selector_all("img")
    print(f"Found {len(images)} images on home page")
    for img in images:
        src = img.get_attribute("src")
        if src:
            print(f"  Image: {src[:80]}")

    # Take screenshot of home page
    page.screenshot(path="/home/vitas/Documents/projects/spacedock/SpaceDock-nx/home_screenshot.png")
    print("Home screenshot saved")

    # Test game detail page
    print("\nTesting game detail page...")
    page.goto("http://localhost:5080/game/surface-animal-2612")
    time.sleep(3)

    # Check images on game detail page
    images = page.query_selector_all("img")
    print(f"Found {len(images)} images on game detail page")
    for img in images:
        src = img.get_attribute("src")
        if src:
            print(f"  Image: {src[:80]}")

    # Take screenshot of game detail page
    page.screenshot(path="/home/vitas/Documents/projects/spacedock/SpaceDock-nx/gamedetail_screenshot.png")
    print("Game detail screenshot saved")

    browser.close()