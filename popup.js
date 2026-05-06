// LinkedIn Post Counter — Popup Script

const postCountEl = document.getElementById('postCount');
const statusEl = document.getElementById('status');
const followersEl = document.getElementById('followers');
const infoRow = document.getElementById('infoRow');
const refreshBtn = document.getElementById('refreshBtn');
const mainDiv = document.getElementById('main');
const notOnPage = document.getElementById('notOnPage');
const goToActivity = document.getElementById('goToActivity');
const scrollHint = document.getElementById('scrollHint');

function setStatus(msg, type = '') {
  statusEl.className = 'status ' + type;
  statusEl.innerHTML = msg;
}

function animateNumber(el, target) {
  const current = parseInt(el.innerText) || 0;
  if (current === target) return;
  const step = target > current ? 1 : -1;
  const diff = Math.abs(target - current);
  const duration = Math.min(600, diff * 20);
  const steps = Math.min(diff, 30);
  const increment = Math.ceil(diff / steps);
  let val = current;
  const interval = setInterval(() => {
    val += increment * step;
    if ((step > 0 && val >= target) || (step < 0 && val <= target)) {
      el.innerText = target;
      clearInterval(interval);
    } else {
      el.innerText = val;
    }
  }, duration / steps);
}

async function getActiveTab() {
  return new Promise(resolve => {
    chrome.tabs.query({ active: true, currentWindow: true }, tabs => resolve(tabs[0]));
  });
}

async function fetchStats() {
  setStatus('<span class="loading"></span> Scanning…');
  
  const tab = await getActiveTab();
  
  if (!tab || !tab.url || !tab.url.includes('linkedin.com')) {
    mainDiv.classList.add('hide');
    notOnPage.classList.add('show');
    return;
  }

  // Set activity page link dynamically
  goToActivity.href = 'https://www.linkedin.com/in/me/recent-activity/shares/';

  const isActivityPage = tab.url.includes('recent-activity') || tab.url.includes('activity');

  if (!isActivityPage) {
    mainDiv.classList.add('hide');
    notOnPage.classList.add('show');
    return;
  }

  mainDiv.classList.remove('hide');
  notOnPage.classList.remove('show');

  try {
    const response = await new Promise((resolve, reject) => {
      chrome.tabs.sendMessage(tab.id, { type: 'GET_STATS' }, res => {
        if (chrome.runtime.lastError) reject(chrome.runtime.lastError);
        else resolve(res);
      });
    });

    if (response) {
      const { count, followers } = response;
      animateNumber(postCountEl, count || 0);

      if (followers) {
        followersEl.innerText = followers;
        infoRow.style.display = 'flex';
      }

      if (count === 0) {
        scrollHint.innerText = 'No posts found yet — try scrolling down';
        setStatus('⚠️ Make sure you\'re on the Posts tab', 'error');
      } else {
        scrollHint.innerText = 'Scroll down to load more posts';
        setStatus(`✅ Found ${count} posts so far`, 'success');
      }
    } else {
      setStatus('⚠️ Could not reach page. Try refreshing.', 'error');
    }
  } catch (e) {
    setStatus('⚠️ Reload the LinkedIn page first', 'error');
    postCountEl.innerText = '–';
  }
}

// Refresh button
refreshBtn.addEventListener('click', () => {
  refreshBtn.disabled = true;
  refreshBtn.innerText = '⏳ Scanning…';
  fetchStats().then(() => {
    setTimeout(() => {
      refreshBtn.disabled = false;
      refreshBtn.innerText = '🔄 Refresh Count';
    }, 1000);
  });
});

// Init
fetchStats();
