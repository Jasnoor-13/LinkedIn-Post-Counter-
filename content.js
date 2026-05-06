// LinkedIn Post Counter - Content Script
// Runs on LinkedIn activity pages and injects post count UI

(function () {
  'use strict';

  let postCount = 0;
  let observer = null;
  let scrollObserver = null;
  let isActivityPage = false;
  let isPostsTab = false;
  let injectedBadge = null;
  let injectedFloating = null;
  let lastURL = location.href;

  // ─── Detect if we're on an activity page ───────────────────────────────────
  function checkPage() {
    const url = location.href;
    isActivityPage = url.includes('/recent-activity/') || url.includes('/detail/recent-activity/');
    isPostsTab = isActivityPage && (url.includes('/shares/') || url.includes('posts') || document.querySelector('.scaffold-finite-scroll'));
    return isActivityPage;
  }

  // ─── Count posts in DOM ────────────────────────────────────────────────────
  function countPosts() {
    // Use only the actual post card class — .feed-shared-update-v2
    // The old code used broad selectors like [data-urn*="activity"] which
    // matched comments, reactions, shares, and sidebar elements.
    const allCards = document.querySelectorAll('.feed-shared-update-v2');

    let count = 0;
    allCards.forEach(card => {
      // Filter out nested reposts — if a card is embedded inside another
      // .feed-shared-update-v2, it's a reshared/reposted card, not an original post
      if (!card.closest('.feed-shared-update-v2:not(:scope)') ||
          card === card.closest('.feed-shared-update-v2')) {
        // Check: is this card nested inside another card?
        const parent = card.parentElement?.closest('.feed-shared-update-v2');
        if (!parent) {
          count++;
        }
      }
    });

    return count;
  }

  // ─── Get stats ─────────────────────────────────────────────────────────────
  function getStats() {
    const count = countPosts();
    let followers = null;

    // Scope the follower search to the LEFT aside/rail only.
    // The old code searched ALL <span> elements on the page, which often
    // picked up follower counts from sidebar profile suggestions (e.g. 2.8M)
    // instead of the user's own count (e.g. 1,910).
    const asideSelectors = [
      'aside.scaffold-layout__aside',          // main left rail
      '.scaffold-layout__sidebar',             // alternate sidebar
      '.pv-top-card',                          // profile top card
      '.profile-creator-shared-feed-update__mini-update-actor', // mini actor card
    ];

    let scopeEl = null;
    for (const sel of asideSelectors) {
      scopeEl = document.querySelector(sel);
      if (scopeEl) break;
    }

    // Search within the scoped element first, fallback to body
    const searchRoot = scopeEl || document.body;
    const spans = searchRoot.querySelectorAll('span');
    
    for (const el of spans) {
      if (el.innerText && el.innerText.includes('follower')) {
        const match = el.innerText.match(/([\d,\.]+[KMB]?)\s*followers?/i);
        if (match) {
          followers = match[1];
          break;
        }
      }
    }

    // Fallback: try the profile aside subtitle
    if (!followers) {
      const followersEl = document.querySelector('.pvs-header__subtitle');
      if (followersEl && followersEl.innerText.includes('follower')) {
        const m = followersEl.innerText.match(/([\d,\.]+[KMB]?)/);
        if (m) followers = m[1];
      }
    }

    return { count, followers };
  }

  // ─── Inject badge near Posts filter tab ────────────────────────────────────
  function injectTabBadge(count) {
    // Remove old badge
    const old = document.getElementById('lpc-tab-badge');
    if (old) old.remove();

    // Find the Posts filter button
    const allFilters = document.querySelectorAll('.artdeco-pill, .scaffold-layout__detail button, button');
    let postsBtn = null;
    allFilters.forEach(btn => {
      if (btn.innerText && btn.innerText.trim() === 'Posts') postsBtn = btn;
    });

    if (!postsBtn) return;

    const badge = document.createElement('span');
    badge.id = 'lpc-tab-badge';
    badge.className = 'lpc-tab-badge';
    badge.innerText = count;
    badge.title = `${count} posts counted so far (scroll to load more)`;

    postsBtn.style.position = 'relative';
    postsBtn.appendChild(badge);
    injectedBadge = badge;
  }

  // ─── Inject floating counter ────────────────────────────────────────────────
  function injectFloatingCounter(count) {
    const existing = document.getElementById('lpc-floating');
    if (existing) {
      const num = existing.querySelector('#lpc-float-num');
      if (num) {
        num.innerText = count;
        // pulse animation
        num.classList.remove('lpc-pulse');
        void num.offsetWidth;
        num.classList.add('lpc-pulse');
      }
      return;
    }

    const floater = document.createElement('div');
    floater.id = 'lpc-floating';
    floater.className = 'lpc-floating';
    floater.innerHTML = `
      <div class="lpc-float-inner">
        <div class="lpc-float-header">
          <span class="lpc-float-icon">📊</span>
          <span class="lpc-float-title">Post Counter</span>
          <button class="lpc-float-close" id="lpc-close">✕</button>
        </div>
        <div class="lpc-float-body">
          <div class="lpc-stat-main">
            <span class="lpc-stat-num" id="lpc-float-num">${count}</span>
            <span class="lpc-stat-label">posts loaded</span>
          </div>
          <div class="lpc-hint">↓ Scroll down to load more posts</div>
        </div>
        <div class="lpc-float-footer">
          <button class="lpc-rescan-btn" id="lpc-rescan">🔄 Rescan</button>
        </div>
      </div>
    `;

    document.body.appendChild(floater);
    injectedFloating = floater;

    // Make draggable
    makeDraggable(floater);

    document.getElementById('lpc-close').addEventListener('click', () => {
      floater.style.display = 'none';
    });

    document.getElementById('lpc-rescan').addEventListener('click', () => {
      const newCount = countPosts();
      postCount = newCount;
      updateAllUI(newCount);
      const btn = document.getElementById('lpc-rescan');
      if (btn) { btn.innerText = '✅ Done!'; setTimeout(() => { btn.innerText = '🔄 Rescan'; }, 1500); }
    });
  }

  // ─── Update all UI elements ────────────────────────────────────────────────
  function updateAllUI(count) {
    injectTabBadge(count);
    const numEl = document.getElementById('lpc-float-num');
    if (numEl) {
      numEl.innerText = count;
      numEl.classList.remove('lpc-pulse');
      void numEl.offsetWidth;
      numEl.classList.add('lpc-pulse');
    } else {
      injectFloatingCounter(count);
    }
  }

  // ─── Draggable ─────────────────────────────────────────────────────────────
  function makeDraggable(el) {
    let isDragging = false, startX, startY, origLeft, origTop;
    const header = el.querySelector('.lpc-float-header');
    if (!header) return;

    header.style.cursor = 'grab';
    header.addEventListener('mousedown', (e) => {
      if (e.target.id === 'lpc-close') return;
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      const rect = el.getBoundingClientRect();
      origLeft = rect.left;
      origTop = rect.top;
      el.style.right = 'auto';
      el.style.bottom = 'auto';
      el.style.left = origLeft + 'px';
      el.style.top = origTop + 'px';
      header.style.cursor = 'grabbing';
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      el.style.left = (origLeft + e.clientX - startX) + 'px';
      el.style.top = (origTop + e.clientY - startY) + 'px';
    });

    document.addEventListener('mouseup', () => {
      isDragging = false;
      header.style.cursor = 'grab';
    });
  }

  // ─── Observe DOM for new posts loading ────────────────────────────────────
  function startObserving() {
    if (observer) observer.disconnect();

    observer = new MutationObserver(() => {
      const newCount = countPosts();
      if (newCount !== postCount) {
        postCount = newCount;
        updateAllUI(postCount);
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  // ─── Watch for URL changes (SPA navigation) ───────────────────────────────
  function watchURLChanges() {
    setInterval(() => {
      if (location.href !== lastURL) {
        lastURL = location.href;
        setTimeout(init, 1500);
      }
    }, 800);
  }

  // ─── Main init ─────────────────────────────────────────────────────────────
  function init() {
    checkPage();

    // Always try to run on activity pages
    const onActivityPage = location.href.includes('/recent-activity') || location.href.includes('activity');
    if (!onActivityPage) return;

    setTimeout(() => {
      postCount = countPosts();
      if (postCount > 0 || document.querySelector('.scaffold-finite-scroll, .feed-shared-update-v2, .occludable-update')) {
        injectTabBadge(postCount);
        injectFloatingCounter(postCount);
        startObserving();
      }
    }, 2000);
  }

  // ─── Boot ──────────────────────────────────────────────────────────────────
  watchURLChanges();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Send stats to popup when requested
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === 'GET_STATS') {
      const stats = getStats();
      sendResponse(stats);
    }
  });

})();
