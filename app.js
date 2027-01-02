/* 밤열시 톡 — 공용 스크립트
   - 복사 버튼 + 토스트
   - 스크랩(북마크) localStorage 저장
   - 오늘의 연락운 카드 (날짜 기반 + 상황 탭 + 다른 카드 보기)
   - 체크리스트 localStorage 저장 (썸 글)
   외부 라이브러리 없이 동작합니다. */

(function () {
  'use strict';

  /* ---------- 토스트 ---------- */

  var toastTimer = null;

  function showToast(message) {
    var toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2300);
  }

  /* ---------- 복사 ---------- */

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.left = '-1000px';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  function copyText(text, onDone) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () {
        onDone(true);
      }).catch(function () {
        onDone(fallbackCopy(text));
      });
      return;
    }
    onDone(fallbackCopy(text));
  }

  function initCopyButtons() {
    var buttons = document.querySelectorAll('.js-copy');
    for (var i = 0; i < buttons.length; i++) {
      if (!buttons[i].getAttribute('data-label')) {
        buttons[i].setAttribute('data-label', buttons[i].textContent);
      }
    }
  }

  document.addEventListener('click', function (event) {
    if (!event.target.closest) {
      return;
    }
    var btn = event.target.closest('.js-copy');
    if (!btn) {
      return;
    }
    var selector = btn.getAttribute('data-copy-target');
    var source = selector ? document.querySelector(selector) : null;
    var fixedText = btn.getAttribute('data-copy-text');
    var text = source ? source.textContent.trim() : (fixedText ? fixedText.trim() : '');
    if (!text) {
      return;
    }
    copyText(text, function (ok) {
      if (ok) {
        showToast('복사했어요. 이제 붙여넣기만 하면 돼요 🌙');
        var label = btn.getAttribute('data-label') || '복사';
        btn.textContent = '복사됨';
        btn.classList.add('is-copied');
        window.setTimeout(function () {
          btn.textContent = label;
          btn.classList.remove('is-copied');
        }, 1800);
      } else {
        showToast('복사가 잘 안 됐어요. 문장을 길게 눌러 직접 복사해 주세요.');
      }
    });
  });

  /* ---------- 스크랩 (localStorage) ---------- */

  var SCRAP_KEY = 'bam10talk:scraps:v1';
  var SCRAP_INDEX = {
    'read-receipt-timing': {
      title: '읽씹 3시간 vs 3일, 지금 먼저 보내도 되는 타이밍 구별법',
      href: 'posts/read-receipt-timing.html'
    },
    'lukewarm-crush-3lines': {
      title: '썸남·썸녀가 미지근할 때, 부담 안 주고 온도 확인하는 카톡 3문장',
      href: 'posts/lukewarm-crush-3lines.html'
    },
    'first-text-after-breakup': {
      title: '헤어진 뒤 첫 연락, 절대 보내면 안 되는 말 vs 답장률 높은 한 줄',
      href: 'posts/first-text-after-breakup.html'
    },
    'reply-speed-meaning': {
      title: '답장 속도 10분 vs 3시간 vs 하루, 진짜 의미와 대처법',
      href: 'posts/reply-speed-meaning.html'
    },
    'double-text-rules': {
      title: '먼저 두 번 연속 보내도 될까? 더블 톡 보내는 기준과 예시 문장',
      href: 'posts/double-text-rules.html'
    },
    'after-first-date-text': {
      title: '첫 데이트 끝난 날 밤 10시, 부담 없는 애프터 첫 연락 5가지',
      href: 'posts/after-first-date-text.html'
    },
    'dry-reply-recovery': {
      title: '“응”, “ㅋㅋ”, “오” 단답이 올 때, 대화를 살리는 질문 vs 멈추는 법',
      href: 'posts/dry-reply-recovery.html'
    },
    'confession-timing-check': {
      title: '고백해도 될까? 지금 말하면 어색해지는 신호 vs 타이밍 좋은 신호',
      href: 'posts/confession-timing-check.html'
    },
    'avoidant-partner-text': {
      title: '연락이 뜸해질 때, 회피형·바쁨·식음 구분하는 3가지 질문',
      href: 'posts/avoidant-partner-text.html'
    },
    'no-contact-30days-guide': {
      title: '재회 전 노컨택(연락 안 하기), 진짜 효과 있는 기간과 하면 안 되는 행동',
      href: 'posts/no-contact-30days-guide.html'
    },
    'birthday-text-to-ex': {
      title: '전 연인 생일, 축하 카톡 보내도 될까? 상황별 4가지 예시',
      href: 'posts/birthday-text-to-ex.html'
    },
    'new-year-text-to-ex': {
      title: '새해 첫날, 전 연인·썸에게 인사 카톡 보내도 될까? 상황별 4가지 예시',
      href: 'posts/new-year-text-to-ex.html'
    },
    'apology-text-after-fight': {
      title: '연인과 다툰 뒤 먼저 연락, 사과 카톡 언제 보낼까? 상황별 타이밍과 문장 5개',
      href: 'posts/apology-text-after-fight.html'
    },
    'drunk-text-recovery': {
      title: '술 김에 보낸 카톡, 다음 날 아침 어떻게 수습할까? 상황별 대처와 문장 5개',
      href: 'posts/drunk-text-recovery.html'
    }
  };

  function readScraps() {
    try {
      var raw = window.localStorage.getItem(SCRAP_KEY);
      var list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) {
        return [];
      }
      var clean = [];
      for (var i = 0; i < list.length; i++) {
        if (SCRAP_INDEX[list[i]] && clean.indexOf(list[i]) === -1) {
          clean.push(list[i]);
        }
      }
      return clean;
    } catch (err) {
      return [];
    }
  }

  function writeScraps(list) {
    try {
      window.localStorage.setItem(SCRAP_KEY, JSON.stringify(list));
    } catch (err) {
      /* 사생활 보호 모드 등에서 저장이 막혀도 화면은 계속 동작해야 한다 */
    }
  }

  function renderScraps() {
    var list = readScraps();
    var box = document.querySelector('[data-scrap-list]');
    var count = document.querySelector('[data-scrap-count]');

    if (count) {
      count.textContent = String(list.length);
    }

    if (box) {
      while (box.firstChild) {
        box.removeChild(box.firstChild);
      }
      if (!list.length) {
        var empty = document.createElement('p');
        empty.className = 'scrap-empty';
        empty.textContent = '아직 스크랩한 가이드가 없어요. 위 카드의 "스크랩" 버튼을 누르면 이 브라우저에 저장돼요.';
        box.appendChild(empty);
      } else {
        for (var i = 0; i < list.length; i++) {
          var item = SCRAP_INDEX[list[i]];
          if (!item) {
            continue;
          }
          var row = document.createElement('div');
          row.className = 'scrap-item';

          var link = document.createElement('a');
          link.href = item.href;
          link.textContent = item.title;

          var remove = document.createElement('button');
          remove.type = 'button';
          remove.className = 'scrap-remove';
          remove.setAttribute('data-scrap-remove', list[i]);
          remove.setAttribute('aria-label', item.title + ' 스크랩 해제');
          remove.textContent = '×';

          row.appendChild(link);
          row.appendChild(remove);
          box.appendChild(row);
        }
      }
    }

    var buttons = document.querySelectorAll('.js-bookmark');
    for (var j = 0; j < buttons.length; j++) {
      var slug = buttons[j].getAttribute('data-slug');
      var saved = list.indexOf(slug) !== -1;
      buttons[j].setAttribute('aria-pressed', saved ? 'true' : 'false');
      buttons[j].textContent = saved ? '★ 스크랩됨' : '☆ 스크랩';
    }
  }

  document.addEventListener('click', function (event) {
    if (!event.target.closest) {
      return;
    }

    var bookmark = event.target.closest('.js-bookmark');
    if (bookmark) {
      var slug = bookmark.getAttribute('data-slug');
      if (!slug || !SCRAP_INDEX[slug]) {
        return;
      }
      var list = readScraps();
      var idx = list.indexOf(slug);
      if (idx === -1) {
        list.push(slug);
        showToast('스크랩했어요. 이 브라우저에 저장돼요.');
      } else {
        list.splice(idx, 1);
        showToast('스크랩을 해제했어요.');
      }
      writeScraps(list);
      renderScraps();
      return;
    }

    var removeBtn = event.target.closest('[data-scrap-remove]');
    if (removeBtn) {
      var target = removeBtn.getAttribute('data-scrap-remove');
      var next = readScraps().filter(function (item) {
        return item !== target;
      });
      writeScraps(next);
      renderScraps();
      showToast('스크랩을 해제했어요.');
    }
  });

  /* ---------- 오늘의 연락운 카드 ---------- */

  var LUCK_DECK = {
    read: [
      {
        title: '한 박자 쉬고, 짧게 보내는 날',
        stars: 3,
        timing: '오후 7시~9시, 상대가 일과를 마치고 쉬는 시간',
        avoid: '읽고 씹었어?',
        line: '아까 얘기 생각났어 ㅋㅋ 바쁘면 이따 답장해도 돼!'
      },
      {
        title: '질문은 하나만, 가볍게',
        stars: 4,
        timing: '점심시간 직후인 오후 1시~2시',
        avoid: '왜 아직 안 읽어?',
        line: '점심 뭐 먹었어? 오늘은 좀 어땠어?'
      },
      {
        title: '오늘은 보내지 않는 편이 이겨요',
        stars: 2,
        timing: '밤 10시가 넘었다면 내일 아침 9시~10시에',
        avoid: '안 읽으니까 나도 안 보낼게',
        line: '굿모닝 ㅎㅎ 어제는 바빴나 보다. 좋은 하루 보내!'
      },
      {
        title: '사진 한 장으로 가볍게 잇는 날',
        stars: 4,
        timing: '오후 5시~7시, 퇴근길',
        avoid: '이거 봐, 왜 답이 없어',
        line: '이거 보다가 네 생각 났어 ㅋㅋ 오늘 하루 어땠어?'
      },
      {
        title: '한 번만, 그리고 기다리기',
        stars: 3,
        timing: '하루~이틀 지난 뒤 오후 8시',
        avoid: '나 싫으면 말해',
        line: '잘 지내니? 급한 건 아니고 그냥 궁금해서 ㅎㅎ 편할 때 답장해 줘.'
      },
      {
        title: '지금은 내 차례가 아니라 상대 차례',
        stars: 2,
        timing: '오늘은 쉬고, 내일 저녁 8시에 한 번만',
        avoid: '3일 동안 뭐 했어?',
        line: '얼마 전에 말한 그거, 잘 돼가? 생각나서 물어봐 ㅎㅎ'
      }
    ],
    crush: [
      {
        title: '질문을 작게, 마음은 가볍게',
        stars: 4,
        timing: '저녁 8시~10시 사이, 상대가 집에 들어온 뒤',
        avoid: '나한테 관심 없지?',
        line: '오늘 하루 어땠어? 별거 아니고 그냥 궁금했어 ㅎㅎ'
      },
      {
        title: '칭찬 한 스푼, 질문 한 스푼',
        stars: 4,
        timing: '오후 6시~8시',
        avoid: '왜 답장이 짧아?',
        line: '아까 보낸 사진 진짜 잘 어울린다 ㅎㅎ 요즘 뭐 하면서 지내?'
      },
      {
        title: '약속은 날짜와 장소로 구체적으로',
        stars: 3,
        timing: '평일 저녁 7시~9시, 상대가 일정을 정할 때',
        avoid: '다음에 언제 만나? (막연한 제안)',
        line: '다음 주 화요일 저녁 7시 어때? 안 되면 금요일도 좋아!'
      },
      {
        title: '오늘은 내가 한 발 물러서는 날',
        stars: 2,
        timing: '오늘은 쉬고, 내일이나 모레 저녁에 가볍게',
        avoid: '왜 먼저 연락이 없어?',
        line: '요즘 바빠 보여서 내가 살짝 물러나 있어 ㅎㅎ 시간 되면 한번 얼굴 보자!'
      },
      {
        title: '추억 한 조각 꺼내기',
        stars: 3,
        timing: '저녁 9시~10시',
        avoid: '우리 관계가 뭐야?',
        line: '어제 같이 간 데 나는 계속 생각나더라 ㅋㅋ 다음에 다른 곳도 가보자!'
      },
      {
        title: '답장 템포를 한 박자 늦추는 날',
        stars: 3,
        timing: '상대 답장을 기다리지 말고, 하루 뒤 저녁에 한 번',
        avoid: '연애하자, 우리 뭐야?',
        line: '얼마 전에 얘기한 그 카페, 드디어 가봤어 ㅋㅋ 너 생각났다!'
      }
    ],
    re: [
      {
        title: '안부 한 줄이면 충분한 날',
        stars: 3,
        timing: '오후 2시~5시, 상대가 일하다 잠깐 쉬는 시간',
        avoid: '보고 싶어, 다시 만나자',
        line: '오랜만에 문득 생각나서 ㅎㅎ 잘 지내고 있어?'
      },
      {
        title: '사과는 짧게, 부담은 없게',
        stars: 4,
        timing: '저녁 7시~9시, 하루 일과를 마친 뒤',
        avoid: '내가 뭘 잘못했는지 알려 줘',
        line: '지난 일 돌이켜보면 미안한 마음이 크더라. 잘 지내는지 궁금했어. 답장은 편할 때 해도 돼.'
      },
      {
        title: '오늘은 참는 게 이기는 날',
        stars: 2,
        timing: '이별 직후 1~2주라면 오늘은 쉬고, 최소 2~4주 뒤에',
        avoid: '술 취해서 보고 싶다고 보내기',
        line: '잘 지내고 있어? 문득 궁금해져서.'
      },
      {
        title: '작은 기억으로 시작하기',
        stars: 4,
        timing: '점심시간 직후인 오후 1시~2시',
        avoid: '그때 왜 그랬어?',
        line: '지난번에 말한 그 카페, 아직 있더라 ㅋㅋ 그거 보다가 너 생각났어.'
      },
      {
        title: '질문 하나, 문은 열어 두기',
        stars: 3,
        timing: '주말 오후 3시~5시',
        avoid: '답장 안 하면 나 계속 보낼 거야',
        line: '우리 많이 정리됐으니까, 한 번 편하게 커피 한잔 할래? 부담 주려는 거 아니고 정말 그냥 보고 싶어서.'
      },
      {
        title: '한 번만 보내고 멈추기',
        stars: 2,
        timing: '저녁 8시~10시, 단 한 번만',
        avoid: '왜 답이 없어?',
        line: '처음이자 마지막으로 한 번만 보낼게. 잘 지내고 있지? 그럼 돼.'
      }
    ]
  };

  var LUCK_KEYS = ['read', 'crush', 're'];

  function todaySeed(now) {
    return now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  }

  function formatKoreanDate(now) {
    var days = ['일', '월', '화', '수', '목', '금', '토'];
    return now.getFullYear() + '년 ' + (now.getMonth() + 1) + '월 ' + now.getDate() +
      '일 ' + days[now.getDay()] + '요일';
  }

  function starString(count) {
    var out = '';
    for (var i = 0; i < 5; i++) {
      out += i < count ? '★' : '☆';
    }
    return out;
  }

  function initLuck() {
    var root = document.querySelector('[data-luck]');
    if (!root) {
      return;
    }

    var now = new Date();
    var seed = todaySeed(now);
    var state = { key: 'read', offset: 0 };

    var tabs = root.querySelectorAll('[data-luck-tab]');
    var titleEl = root.querySelector('[data-luck-title]');
    var starsEl = root.querySelector('[data-luck-stars]');
    var scoreEl = root.querySelector('[data-luck-score]');
    var timingEl = root.querySelector('[data-luck-timing]');
    var avoidEl = root.querySelector('[data-luck-avoid]');
    var lineEl = root.querySelector('[data-luck-line]');
    var indexEl = root.querySelector('[data-luck-index]');
    var dateEl = root.querySelector('[data-luck-date]');
    var nextBtn = root.querySelector('[data-luck-next]');

    if (dateEl) {
      dateEl.textContent = formatKoreanDate(now);
    }

    function baseIndex(key) {
      var deck = LUCK_DECK[key];
      var salt = key === 'read' ? 1 : (key === 'crush' ? 3 : 5);
      return (seed + salt * 31 + Math.floor(seed / 100) * 7) % deck.length;
    }

    function render() {
      var deck = LUCK_DECK[state.key];
      if (!deck || !deck.length) {
        return;
      }
      var idx = (baseIndex(state.key) + state.offset) % deck.length;
      if (idx < 0) {
        idx += deck.length;
      }
      var card = deck[idx];

      titleEl.textContent = card.title;
      starsEl.textContent = starString(card.stars);
      starsEl.setAttribute('aria-label', '5점 만점에 ' + card.stars + '점');
      if (scoreEl) {
        scoreEl.textContent = '연락운 ' + card.stars + '/5';
      }
      timingEl.textContent = card.timing;
      avoidEl.textContent = card.avoid;
      lineEl.textContent = card.line;
      if (indexEl) {
        indexEl.textContent = (idx + 1) + ' / ' + deck.length;
      }

      for (var i = 0; i < tabs.length; i++) {
        var isActive = tabs[i].getAttribute('data-luck-tab') === state.key;
        tabs[i].setAttribute('aria-selected', isActive ? 'true' : 'false');
        tabs[i].tabIndex = isActive ? 0 : -1;
      }
    }

    function selectKey(key) {
      if (LUCK_KEYS.indexOf(key) === -1) {
        return;
      }
      state.key = key;
      state.offset = 0;
      render();
    }

    for (var i = 0; i < tabs.length; i++) {
      (function (tab) {
        tab.addEventListener('click', function () {
          selectKey(tab.getAttribute('data-luck-tab'));
        });
        tab.addEventListener('keydown', function (event) {
          var dir = 0;
          if (event.key === 'ArrowRight') {
            dir = 1;
          } else if (event.key === 'ArrowLeft') {
            dir = -1;
          }
          if (!dir) {
            return;
          }
          event.preventDefault();
          var current = LUCK_KEYS.indexOf(tab.getAttribute('data-luck-tab'));
          var nextKey = LUCK_KEYS[(current + dir + LUCK_KEYS.length) % LUCK_KEYS.length];
          selectKey(nextKey);
          var nextTab = root.querySelector('[data-luck-tab="' + nextKey + '"]');
          if (nextTab) {
            nextTab.focus();
          }
        });
      })(tabs[i]);
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        state.offset += 1;
        render();
      });
    }

    render();
  }

  /* ---------- 체크리스트 저장 ---------- */

  function initChecklists() {
    var lists = document.querySelectorAll('[data-checklist]');
    for (var i = 0; i < lists.length; i++) {
      (function (list) {
        var key = 'bam10talk:check:' + list.getAttribute('data-checklist');
        var boxes = list.querySelectorAll('input[type="checkbox"]');
        var saved = {};
        try {
          saved = JSON.parse(window.localStorage.getItem(key) || '{}') || {};
        } catch (err) {
          saved = {};
        }

        function persist() {
          var data = {};
          for (var k = 0; k < boxes.length; k++) {
            if (boxes[k].checked) {
              data[boxes[k].value] = true;
            }
          }
          try {
            window.localStorage.setItem(key, JSON.stringify(data));
          } catch (err) {
            /* 저장이 막혀도 체크는 화면에서 동작한다 */
          }
        }

        for (var j = 0; j < boxes.length; j++) {
          boxes[j].checked = !!saved[boxes[j].value];
          boxes[j].addEventListener('change', persist);
        }

        var resetBtn = document.querySelector('[data-checklist-reset="' + list.getAttribute('data-checklist') + '"]');
        if (resetBtn) {
          resetBtn.addEventListener('click', function () {
            for (var m = 0; m < boxes.length; m++) {
              boxes[m].checked = false;
            }
            persist();
          });
        }
      })(lists[i]);
    }
  }

  /* ---------- 시작 ---------- */

  function start() {
    initCopyButtons();
    renderScraps();
    initLuck();
    initChecklists();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
