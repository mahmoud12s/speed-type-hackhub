const { basename } = require("path");

(() => {
    'use strict';

    const STORAGE_KEY = 'type-rush-results-v1';
    const SETTINGS_KEY = 'type-rush-settings-v1';
    const TRANSLATION_CACHE_KEY = 'type-rush-arabic-cache-v1';
    const defaultSettings = { language: 'eng', theme: 'dark-mode' };

    const readSettings = () => {
        let stored = {};
        try { stored = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') || {}; } catch { stored = {}; }
        const params = new URLSearchParams(window.location.search);
        const language = params.get('tr-lang');
        const theme = params.get('tr-theme');
        return {
            ...defaultSettings,
            ...(stored && typeof stored === 'object' ? stored : {}),
            ...(['eng', 'ar', 'both'].includes(language) ? { language } : {}),
            ...(['dark-mode', 'light-mode'].includes(theme) ? { theme } : {}),
        };
    };

    const withSettings = (target, settings = readSettings()) => {
        const url = new URL(target, window.location.href);
        url.searchParams.set('tr-lang', settings.language);
        url.searchParams.set('tr-theme', settings.theme);
        return url.href;
    };

    const syncNavigationSettings = (settings = readSettings()) => {
        document.querySelectorAll('.side-bar a[href]').forEach((link) => {
            link.href = withSettings(link.getAttribute('href'), settings);
        });
    };

    const navigateTo = (target) => { window.location.href = withSettings(target); };

    const writeSettings = (next) => {
        const settings = { ...readSettings(), ...next };
        try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* Preferences stay active for this page. */ }
        applyTheme(settings.theme);
        try {
            const current = new URL(window.location.href);
            current.searchParams.set('tr-lang', settings.language);
            current.searchParams.set('tr-theme', settings.theme);
            window.history.replaceState(null, '', current.href);
        } catch { /* Navigation links still carry the settings. */ }
        syncNavigationSettings(settings);
        return settings;
    };

    const phrasePools = {
        speed: [
            { en: 'Small steps build strong typing skills.', ar: 'الخطوات الصغيرة تبني مهارات كتابة قوية.' },
            { en: 'Practice a little every day to improve your typing.', ar: 'تدرب قليلا كل يوم لتحسن مهارات الكتابة لديك.' },
            { en: 'Keep your eyes on the screen and your fingers relaxed.', ar: 'أبق عينيك على الشاشة وأصابعك مسترخية.' },
            { en: 'A steady rhythm helps you type with fewer mistakes.', ar: 'يساعدك الإيقاع الثابت على الكتابة بأخطاء أقل.' },
            { en: 'The best way to get faster is to practice with care.', ar: 'أفضل طريقة لتصبح أسرع هي أن تتدرب بعناية.' },
            { en: 'Take your time and let accuracy lead your speed.', ar: 'خذ وقتك ودع الدقة تقود سرعتك.' },
            { en: 'Every careful sentence makes your hands more confident.', ar: 'كل جملة تكتبها بعناية تجعل يديك أكثر ثقة.' },
            { en: 'Good posture makes long typing sessions more comfortable.', ar: 'تجعل وضعية الجلوس الجيدة جلسات الكتابة الطويلة أكثر راحة.' },
            { en: 'Touch typing lets you focus on the words, not the keys.', ar: 'تتيح لك الكتابة باللمس التركيز على الكلمات لا المفاتيح.' },
            { en: 'Relax your shoulders and keep a gentle pace.', ar: 'أرخ كتفيك وحافظ على وتيرة هادئة.' },
            { en: 'Short daily practice can lead to lasting progress.', ar: 'يمكن للتدريب اليومي القصير أن يحقق تقدما دائما.' },
            { en: 'Accuracy grows when every finger knows where to go.', ar: 'تزداد الدقة عندما يعرف كل إصبع إلى أين يذهب.' },
        ],
        easy: [
            { en: 'Practice makes progress.', ar: 'التدريب يحقق التقدم.' },
            { en: 'Keep your fingers relaxed.', ar: 'حافظ على استرخاء أصابعك.' },
            { en: 'Look at the screen as you type.', ar: 'انظر إلى الشاشة أثناء الكتابة.' },
            { en: 'Small steps make a big change.', ar: 'الخطوات الصغيرة تصنع تغييرا كبيرا.' },
            { en: 'Type slowly and stay accurate.', ar: 'اكتب ببطء وحافظ على الدقة.' },
            { en: 'Use every finger on the keyboard.', ar: 'استخدم كل إصبع على لوحة المفاتيح.' },
            { en: 'Take a breath and find your rhythm.', ar: 'خذ نفسا وابحث عن إيقاعك.' },
            { en: 'A little practice goes a long way.', ar: 'القليل من التدريب يحقق الكثير.' },
        ],
        medium: [
            { en: 'The quick brown fox jumps over the lazy dog.', ar: 'يقفز الثعلب البني السريع فوق الكلب الكسول.' },
            { en: 'Steady practice helps your fingers find each key.', ar: 'يساعد التدريب المنتظم أصابعك على العثور على كل مفتاح.' },
            { en: 'A calm pace often leads to better accuracy.', ar: 'غالبا ما تؤدي الوتيرة الهادئة إلى دقة أفضل.' },
            { en: 'Keep both hands near the home row while you type.', ar: 'أبق كلتا يديك قرب صف الارتكاز أثناء الكتابة.' },
            { en: 'Your typing becomes smoother with daily attention.', ar: 'تصبح كتابتك أكثر سلاسة مع التدريب اليومي.' },
            { en: 'Good habits make fast typing feel natural.', ar: 'تجعل العادات الجيدة الكتابة السريعة أمرا طبيعيا.' },
            { en: 'Read the next few words while finishing the current one.', ar: 'اقرأ الكلمات التالية بينما تنهي الكلمة الحالية.' },
            { en: 'Control and consistency matter more than rushing.', ar: 'التحكم والثبات أهم من الاستعجال.' },
        ],
        hard: [
            { en: 'Accurate touch typing requires rhythm, focus, and deliberate finger movement.', ar: 'تتطلب الكتابة الدقيقة باللمس إيقاعا وتركيزا وحركة مقصودة للأصابع.' },
            { en: 'Consistent practice transforms unfamiliar movements into reliable muscle memory.', ar: 'يحول التدريب المنتظم الحركات غير المألوفة إلى ذاكرة عضلية موثوقة.' },
            { en: 'Maintain a comfortable posture while reaching for distant punctuation keys.', ar: 'حافظ على وضعية مريحة عند الوصول إلى مفاتيح علامات الترقيم البعيدة.' },
            { en: 'Developing precision first creates a stronger foundation for speed.', ar: 'إن تطوير الدقة أولا يبني أساسا أقوى للسرعة.' },
            { en: 'Thoughtful repetition improves coordination without adding unnecessary tension.', ar: 'يحسن التكرار الواعي التنسيق دون إضافة توتر غير ضروري.' },
            { en: 'A practiced typist anticipates words while keeping every movement controlled.', ar: 'يتوقع الكاتب المتمرس الكلمات مع الحفاظ على التحكم في كل حركة.' },
            { en: 'Resist the urge to glance down; let your fingers learn their positions.', ar: 'قاوم الرغبة في النظر إلى الأسفل ودع أصابعك تتعلم مواضعها.' },
            { en: 'Careful corrections and regular review reveal where your technique can improve.', ar: 'تكشف التصحيحات الدقيقة والمراجعة المنتظمة جوانب تحسين أسلوبك.' },
        ],
    };

    function applyTheme(theme) {
        document.documentElement.dataset.theme = theme === 'light-mode' ? 'light' : 'dark';
    }

    applyTheme(readSettings().theme);

    const choosePhrase = (pool, previous) => {
        if (pool.length < 2) return pool[0];
        let phrase;
        do { phrase = pool[Math.floor(Math.random() * pool.length)]; } while (phrase.en === previous);
        return phrase;
    };

    async function translatePhrase(text, fallback) {
        let cache = {};
        try {
            const stored = JSON.parse(localStorage.getItem(TRANSLATION_CACHE_KEY) || '{}');
            cache = stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
        } catch { cache = {}; }
        const hasArabicText = (value) => typeof value === 'string' && /[\u0600-\u06FF]/.test(value);
        if (hasArabicText(cache[text])) return cache[text];
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 6500);
        try {
            const url = new URL('https://api.mymemory.translated.net/get');
            url.searchParams.set('q', text);
            url.searchParams.set('langpair', 'en|ar');
            const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
            if (!response.ok) throw new Error('Translation service unavailable');
            const data = await response.json();
            const translated = data?.responseData?.translatedText?.trim();
            if (!hasArabicText(translated) || data.responseStatus >= 400) throw new Error('No Arabic translation returned');
            cache[text] = translated;
            try { localStorage.setItem(TRANSLATION_CACHE_KEY, JSON.stringify(cache)); } catch { /* Translation can still be used for this round. */ }
            return translated;
        } catch {
            return fallback;
        } finally {
            window.clearTimeout(timeout);
        }
    }

    async function phraseFor(entry) {
        const language = readSettings().language;
        if (language === 'eng') return { text: entry.en, language };
        const arabic = await translatePhrase(entry.en, entry.ar);
        if (language === 'ar') return { text: arabic, language };
        return { text: `${entry.en} — ${arabic}`, language: 'both' };
    }
    const readResults = () => {
        try {
            const results = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
            return Array.isArray(results) ? results.filter((result) => result && Number.isFinite(result.wpm)) : [];
        } catch {
            return [];
        }
    };

    const saveResult = (result) => {
        const results = readResults();
        results.push({ ...result, at: new Date().toISOString() });
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
        } catch {
            // The typing session still works if browser storage is unavailable.
        }
    };

    const scoreText = (target, typed) => {
        let correct = 0;
        for (let index = 0; index < typed.length; index += 1) {
            if (typed[index] === target[index]) correct += 1;
        }
        return {
            correct,
            accuracy: typed.length ? Math.round((correct / typed.length) * 100) : 100,
        };
    };

    const calculateWpm = (correctChars, elapsedSeconds) =>
        Math.round(correctChars / 5 / (Math.max(elapsedSeconds, 1) / 60));

    function initSpeedTest() {
        const input = document.querySelector('.hero-speedtest .input textarea');
        const passage = document.querySelector('.hero-speedtest .text');
        if (!input || !passage) return;

        const durationButtons = [...document.querySelectorAll('.options [data-seconds]')];
        const wpmValue = document.querySelector('#wpm-value');
        const accuracyValue = document.querySelector('#accuracy-value');
        const timeValue = document.querySelector('#time-value');
        const message = document.querySelector('#typing-message');
        const nextButton = document.createElement('button');
        nextButton.className = 'next-typing-phrase';
        nextButton.type = 'button';
        nextButton.textContent = 'Try another phrase';
        nextButton.hidden = true;
        message?.insertAdjacentElement('afterend', nextButton);
        let duration = 15;
        let target = '';
        let language = 'eng';
        let previousPhrase = '';
        let startedAt = null;
        let interval = null;
        let finished = false;
        let phraseRequest = 0;

        const renderPassage = (typed = '') => {
            const fragment = document.createDocumentFragment();
            [...target].forEach((character, index) => {
                const letter = document.createElement('span');
                letter.textContent = character;
                if (index < 3 && language !== 'ar') letter.classList.add('the');
                if (index < typed.length) {
                    letter.classList.add(typed[index] === character ? 'typed-correct' : 'typed-error');
                } else if (index === typed.length && !finished) {
                    letter.classList.add('typed-current');
                }
                fragment.append(letter);
            });
            passage.replaceChildren(fragment);
        };

        const update = () => {
            const typed = input.value;
            const { correct, accuracy } = scoreText(target, typed);
            const elapsed = startedAt ? (Date.now() - startedAt) / 1000 : 0;
            const remaining = Math.max(0, duration - elapsed);
            if (wpmValue) wpmValue.textContent = String(calculateWpm(correct, elapsed));
            if (accuracyValue) accuracyValue.textContent = `${accuracy}%`;
            if (timeValue) timeValue.textContent = String(Math.ceil(remaining));
            renderPassage(typed);
            return { correct, accuracy, elapsed, remaining };
        };

        const endTest = (reason) => {
            if (finished) return;
            finished = true;
            window.clearInterval(interval);
            input.disabled = true;
            const typed = input.value;
            const { correct, accuracy, elapsed } = update();
            const wpm = calculateWpm(correct, elapsed);
            if (typed.length) {
                saveResult({ mode: 'speed', language, wpm, accuracy, durationSeconds: Math.max(1, Math.round(elapsed)) });
                message.textContent = `${reason} Your result: ${wpm} WPM at ${accuracy}% accuracy. Open Status to see your progress.`;
            } else {
                message.textContent = 'Time is up. Type a little next round to save a result.';
            }
            nextButton.hidden = false;
        };

        const reset = (nextDuration = duration) => {
            window.clearInterval(interval);
            interval = null;
            duration = nextDuration;
            startedAt = null;
            finished = false;
            target = '';
            input.value = '';
            input.disabled = true;
            nextButton.hidden = true;
            if (wpmValue) wpmValue.textContent = '0';
            if (accuracyValue) accuracyValue.textContent = '100%';
            if (timeValue) timeValue.textContent = String(duration);
            message.textContent = 'Loading a fresh phrase…';
            renderPassage();
            void loadPhrase();
        };

        const loadPhrase = async () => {
            const request = ++phraseRequest;
            const entry = choosePhrase(phrasePools.speed, previousPhrase);
            previousPhrase = entry.en;
            const resolved = await phraseFor(entry);
            if (request !== phraseRequest) return;
            target = resolved.text;
            language = resolved.language;
            passage.dir = language === 'ar' ? 'rtl' : 'auto';
            input.dir = language === 'ar' ? 'rtl' : 'auto';
            input.disabled = false;
            renderPassage();
            message.textContent = 'Choose a time and start typing.';
        };

        durationButtons.forEach((button) => {
            button.addEventListener('click', () => {
                durationButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
                reset(Number(button.dataset.seconds));
            });
        });

        nextButton.addEventListener('click', () => reset());

        input.addEventListener('input', () => {
            if (finished) return;
            if (input.value.length > target.length) input.value = input.value.slice(0, target.length);
            if (input.value.length && startedAt === null) {
                startedAt = Date.now();
                message.textContent = 'Timer running. Keep going.';
                interval = window.setInterval(() => {
                    const state = update();
                    if (state.remaining <= 0) endTest('Time is up.');
                }, 100);
            }
            const state = update();
            if (input.value.length >= target.length) endTest('Passage complete.');
            else if (state.remaining <= 0 && startedAt !== null) endTest('Time is up.');
        });

        renderPassage();
        reset(duration);
    }

    function initTraining() {
        const input = document.querySelector('#training-input');
        const passage = document.querySelector('#practice-text');
        const progress = document.querySelector('#training-progress');
        const progressLabel = document.querySelector('#training-progress-label');
        const message = document.querySelector('#training-message');
        const restart = document.querySelector('#restart-training');
        const buttons = [...document.querySelectorAll('.top-page-options [data-difficulty]')];
        if (!input || !passage || !progress || !message || !restart) return;

        let difficulty = 'easy';
        let target = '';
        let language = 'eng';
        let previousPhrase = '';
        let startedAt = null;
        let completed = false;
        let phraseRequest = 0;

        const showTarget = () => {
            if (!target) {
                passage.textContent = 'Loading a fresh practice phrase…';
                return;
            }
            const firstSpace = target.indexOf(' ');
            const firstWord = firstSpace < 0 ? target : target.slice(0, firstSpace);
            passage.replaceChildren();
            const accent = document.createElement('span');
            accent.className = 'color';
            accent.textContent = firstWord;
            passage.append(accent, document.createTextNode(firstSpace < 0 ? '' : target.slice(firstSpace)));
        };

        const loadPrompt = async (focus) => {
            const request = ++phraseRequest;
            const entry = choosePhrase(phrasePools[difficulty], previousPhrase);
            previousPhrase = entry.en;
            const resolved = await phraseFor(entry);
            if (request !== phraseRequest) return;
            target = resolved.text;
            language = resolved.language;
            passage.dir = language === 'ar' ? 'rtl' : 'auto';
            input.dir = language === 'ar' ? 'rtl' : 'auto';
            input.disabled = false;
            showTarget();
            message.textContent = 'Start typing the phrase above.';
            if (focus) input.focus();
        };

        const reset = (focus = false) => {
            input.value = '';
            input.disabled = true;
            progress.value = 0;
            if (progressLabel) progressLabel.textContent = '0%';
            startedAt = null;
            completed = false;
            target = '';
            message.textContent = 'Loading a fresh practice phrase…';
            showTarget();
            void loadPrompt(focus);
        };

        buttons.forEach((button) => {
            button.addEventListener('click', () => {
                difficulty = button.dataset.difficulty;
                buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
                reset(true);
            });
        });

        input.addEventListener('input', () => {
            if (completed) return;
            const typed = input.value.slice(0, target.length);
            if (input.value.length > target.length) input.value = typed;
            if (typed.length && startedAt === null) startedAt = Date.now();
            const { correct, accuracy } = scoreText(target, typed);
            progress.value = Math.round((correct / target.length) * 100);
            if (progressLabel) progressLabel.textContent = `${progress.value}%`;
            if (!typed.length) {
                message.textContent = 'Choose a difficulty, then start typing.';
                return;
            }
            message.textContent = `${progress.value}% complete · ${accuracy}% accuracy`;
            if (typed.length >= target.length) {
                completed = true;
                input.disabled = true;
                const elapsed = Math.max(1, (Date.now() - startedAt) / 1000);
                const wpm = calculateWpm(correct, elapsed);
                saveResult({ mode: 'train', difficulty, language, wpm, accuracy, durationSeconds: Math.round(elapsed) });
                message.textContent = `Exercise complete: ${wpm} WPM at ${accuracy}% accuracy. Choose a level or restart to practice again.`;
            }
        });

        restart.addEventListener('click', () => reset(true));
        reset();
    }

    function initStats() {
        const chart = document.querySelector('.stats-graph');
        if (!chart) return;

        const buttons = [...document.querySelectorAll('.stats-option [data-range]')];
        const bestWpm = document.querySelector('[data-stat="best-wpm"]');
        const accuracy = document.querySelector('[data-stat="accuracy"]');
        const totalTests = document.querySelector('[data-stat="total-tests"]');
        const totalTime = document.querySelector('[data-stat="total-time"]');
        const line = chart.querySelector('.graph-line');
        const pointsGroup = chart.querySelector('.graph-points');
        const empty = document.querySelector('.graph-empty');
        const subtitle = document.querySelector('.graph-heading p');
        const yLabels = [...chart.querySelectorAll('.graph-y-label')];
        const dayLabels = [...chart.querySelectorAll('.graph-day')];
        let selectedRange = '7';

        const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const dayDiff = (left, right) => Math.floor((startOfDay(right) - startOfDay(left)) / 86400000);
        const shortDate = (date) => date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

        const updateCards = (results) => {
            if (!results.length) {
                if (bestWpm) bestWpm.textContent = '0';
                if (accuracy) accuracy.textContent = '0%';
                if (totalTests) totalTests.textContent = '0';
                if (totalTime) totalTime.textContent = '0 min';
                return;
            }
            const best = Math.max(...results.map((result) => result.wpm));
            const average = Math.round(results.reduce((sum, result) => sum + result.accuracy, 0) / results.length);
            const seconds = results.reduce((sum, result) => sum + (result.durationSeconds || 0), 0);
            if (bestWpm) bestWpm.textContent = String(best);
            if (accuracy) accuracy.textContent = `${average}%`;
            if (totalTests) totalTests.textContent = String(results.length);
            if (totalTime) totalTime.textContent = seconds < 60 ? `${seconds} sec` : `${Math.round(seconds / 60)} min`;
        };

        const getBuckets = (results) => {
            const now = new Date();
            const today = startOfDay(now);
            const buckets = Array.from({ length: 7 }, () => []);
            if (selectedRange === '7') {
                results.forEach((result) => {
                    const resultDate = new Date(result.at);
                    if (!Number.isFinite(resultDate.getTime())) return;
                    const age = dayDiff(resultDate, today);
                    if (age >= 0 && age < 7) buckets[6 - age].push(result.wpm);
                });
                dayLabels.forEach((label, index) => {
                    const date = new Date(today);
                    date.setDate(today.getDate() - (6 - index));
                    label.textContent = date.toLocaleDateString(undefined, { weekday: 'short' });
                });
                if (subtitle) subtitle.textContent = 'Your WPM progress over the last 7 days';
            } else if (selectedRange === '30') {
                results.forEach((result) => {
                    const resultDate = new Date(result.at);
                    if (!Number.isFinite(resultDate.getTime())) return;
                    const age = dayDiff(resultDate, today);
                    if (age >= 0 && age < 30) buckets[Math.min(6, Math.floor((29 - age) / (30 / 7)))].push(result.wpm);
                });
                dayLabels.forEach((label, index) => {
                    const date = new Date(today);
                    date.setDate(today.getDate() - Math.round(29 - (index * 29) / 6));
                    label.textContent = shortDate(date);
                });
                if (subtitle) subtitle.textContent = 'Your WPM progress over the last 30 days';
            } else {
                const valid = results.map((result) => ({ ...result, date: new Date(result.at) })).filter((result) => Number.isFinite(result.date.getTime()));
                const firstDate = valid.length ? startOfDay(valid.reduce((first, result) => result.date < first ? result.date : first, valid[0].date)) : today;
                const span = Math.max(1, dayDiff(firstDate, today) + 1);
                valid.forEach((result) => {
                    const offset = dayDiff(firstDate, result.date);
                    buckets[Math.min(6, Math.floor((offset / span) * 7))].push(result.wpm);
                });
                dayLabels.forEach((label, index) => {
                    const date = new Date(firstDate);
                    date.setDate(firstDate.getDate() + Math.floor((span - 1) * index / 6));
                    label.textContent = shortDate(date);
                });
                if (subtitle) subtitle.textContent = 'Your WPM progress across all saved tests';
            }
            return buckets.map((values) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null);
        };

        const updateGraph = (results) => {
            const values = getBuckets(results);
            const available = values.map((value, index) => value === null ? null : ({ index, value })).filter(Boolean);
            if (empty) empty.hidden = available.length > 0;
            const maximum = Math.max(80, Math.ceil(Math.max(0, ...available.map((point) => point.value)) / 20) * 20);
            yLabels.forEach((label, index) => { label.textContent = String(Math.round(maximum * (1 - index / 4))); });
            const coordinates = available.map(({ index, value }) => ({
                x: 48 + (652 * index) / 6,
                y: 210 - (value / maximum) * 180,
                value,
            }));
            if (line) line.setAttribute('points', coordinates.map(({ x, y }) => `${x},${y}`).join(' '));
            if (pointsGroup) {
                pointsGroup.replaceChildren(...coordinates.map(({ x, y, value }) => {
                    const point = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                    point.setAttribute('cx', String(x));
                    point.setAttribute('cy', String(y));
                    point.setAttribute('r', '5');
                    point.setAttribute('class', 'graph-point');
                    point.setAttribute('aria-label', `${Math.round(value)} WPM`);
                    return point;
                }));
            }
        };

        const refresh = () => {
            const results = readResults().sort((a, b) => new Date(a.at || 0) - new Date(b.at || 0));
            updateCards(results);
            updateGraph(results);
        };

        buttons.forEach((button) => {
            button.addEventListener('click', () => {
                selectedRange = button.dataset.range;
                buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
                refresh();
            });
        });
        refresh();
    }

    function initHome() {
        const latest = document.querySelector('#home-latest');
        if (!latest) return;
        const results = readResults().sort((a, b) => new Date(b.at || 0) - new Date(a.at || 0));
        if (results.length) latest.textContent = `Latest result: ${results[0].wpm} WPM · ${results[0].accuracy}% accuracy`;
    }

    function initLearn() {
        const card = document.querySelector('.step-one');
        const next = document.querySelector('.next-lesson');
        const content = document.querySelector('.learn-content');
        if (!card || !next || !content) return;

        const heading = card.querySelector('h2');
        const intro = card.querySelector('.small-text-');
        const keyboard = card.querySelector('.keyboard');
        const makeButton = (element) => {
            if (element.tagName === 'BUTTON') return element;
            const button = document.createElement('button');
            button.type = 'button';
            button.className = element.className;
            button.textContent = element.textContent;
            element.replaceWith(button);
            return button;
        };
        const homeKeys = [...card.querySelectorAll('.main-kys > div')].map(makeButton);
        if (!heading || !intro || !keyboard || !homeKeys.length) return;
        const keyboardHomeRow = keyboard.querySelector('.keys:nth-child(2)');
        if (keyboardHomeRow && ![...keyboardHomeRow.children].some((key) => key.textContent.trim() === ';')) {
            const semicolon = document.createElement('div');
            semicolon.className = 'key lesson-semicolon';
            semicolon.textContent = ';';
            keyboardHomeRow.append(semicolon);
        }
        const fingerNames = { A: 'left pinky', S: 'left ring finger', D: 'left middle finger', F: 'left index finger', J: 'right index finger', K: 'right middle finger', L: 'right ring finger', ';': 'right pinky' };
        const keyboardHomeKeys = keyboardHomeRow
            ? [...keyboardHomeRow.children].filter((key) => fingerNames[key.textContent.trim().toUpperCase()]).map(makeButton)
            : [];
        const homeControls = [...homeKeys, ...keyboardHomeKeys];

        const previous = document.createElement('button');
        previous.type = 'button';
        previous.className = 'previous-lesson';
        previous.textContent = 'Previous';
        const navigation = document.createElement('div');
        navigation.className = 'lesson-navigation';
        navigation.append(previous, next);

        const progress = document.createElement('progress');
        progress.className = 'lesson-progress';
        progress.max = 4;
        progress.value = 0;
        progress.setAttribute('aria-label', 'Lesson progress');
        const stepLabel = document.createElement('p');
        stepLabel.className = 'lesson-step-label';
        const activity = document.createElement('div');
        activity.className = 'lesson-activity';
        activity.setAttribute('aria-live', 'polite');
        card.insertBefore(progress, card.querySelector('.main-kys'));
        progress.insertAdjacentElement('afterend', stepLabel);
        keyboard.insertAdjacentElement('afterend', activity);
        activity.insertAdjacentElement('afterend', navigation);

        const lessons = [
            {
                title: '1. Set up your posture',
                intro: 'Get comfortable before you start typing.',
                detail: 'Sit upright with your feet supported. Relax your shoulders, keep your elbows comfortably bent, and let your wrists float instead of pressing them into the desk. Center your body with the keyboard.',
            },
            {
                title: '2. Find the home row',
                intro: 'Rest your fingers lightly on the highlighted keys.',
                detail: 'Left hand: pinky on A, ring on S, middle on D, index on F. Right hand: index on J, middle on K, ring on L, pinky on semicolon. Let both thumbs rest near the space bar. The small bumps on F and J help you find the home row without looking.',
                action: 'Click or press A, S, D, F, J, K, L, and ; using your keyboard',
            },
            {
                title: '3. Reach, then return',
                intro: 'Move one finger at a time and return it to the home row.',
                detail: 'Use your left index finger to reach R, then return to F. Use your right index finger to reach U, then return to J. Try the short pattern below without rushing.',
                target: 'frf uju ded kik',
            },
            {
                title: '4. Practice a sentence',
                intro: 'Type the sentence with a relaxed, even rhythm.',
                detail: 'Keep your eyes on the text. Accuracy comes first; speed will grow with practice.',
                target: 'A quick fox jumps over a lazy dog.',
            },
        ];
        let step = 0;
        let ready = false;
        let taskProgress = 0;
        const selectedHome = new Set();
        let checkInput = null;

        const finishCurrent = (message) => {
            ready = true;
            taskProgress = 1;
            stepLabel.textContent = message;
            updateNavigation();
        };

        const updateNavigation = () => {
            previous.disabled = step === 0;
            next.disabled = !ready;
            next.innerHTML = step === lessons.length - 1
                ? 'Start training <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>'
                : 'Next lesson <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>';
            progress.value = step + (ready ? 1 : taskProgress);
        };

        const renderLesson = () => {
            const lesson = lessons[step];
            ready = step === 0 || (step === 1 && selectedHome.size === Object.keys(fingerNames).length);
            taskProgress = ready ? 1 : 0;
            heading.textContent = lesson.title;
            intro.textContent = lesson.intro;
            stepLabel.textContent = `Lesson ${step + 1} of ${lessons.length} · ${lesson.detail}`;
            activity.replaceChildren();
            homeControls.forEach((key) => {
                const letter = key.textContent.trim().toUpperCase();
                key.setAttribute('role', 'button');
                key.setAttribute('tabindex', '0');
                key.setAttribute('aria-label', `${letter}, ${fingerNames[letter] || 'home row key'}`);
                key.setAttribute('aria-pressed', String(selectedHome.has(letter)));
                key.title = fingerNames[letter] || 'Home row key';
                key.classList.toggle('lesson-key-selected', selectedHome.has(letter));
            });

            if (step === 0) {
                const note = document.createElement('p');
                note.className = 'lesson-action-text';
                note.textContent = 'Read these setup tips, then continue to the home-row lesson.';
                activity.append(note);
            } else if (step === 1) {
                const map = document.createElement('p');
                map.className = 'finger-map';
                map.textContent = 'Left: A pinky · S ring · D middle · F index     Right: J index · K middle · L ring · ; pinky';
                const prompt = document.createElement('p');
                prompt.className = 'lesson-action-text';
                prompt.textContent = `${lesson.action} (${selectedHome.size}/${Object.keys(fingerNames).length})`;
                activity.append(map, prompt);
            } else {
                const prompt = document.createElement('p');
                prompt.className = 'lesson-prompt';
                prompt.textContent = lesson.target;
                checkInput = document.createElement('input');
                checkInput.type = 'text';
                checkInput.className = 'lesson-practice-input';
                checkInput.autocomplete = 'off';
                checkInput.spellcheck = false;
                checkInput.setAttribute('aria-label', 'Type the lesson practice text');
                checkInput.placeholder = 'Type the text above';
                checkInput.addEventListener('input', () => {
                    const expected = lesson.target.toLocaleLowerCase();
                    const actual = checkInput.value.toLocaleLowerCase();
                    const count = [...expected].reduce((total, character, index) => total + (actual[index] === character ? 1 : 0), 0);
                    if (actual === expected) finishCurrent('Nice work. You completed this typing drill.');
                    else {
                        ready = false;
                        const percent = Math.min(100, Math.round((actual.length / expected.length) * 100));
                        stepLabel.textContent = `${percent}% typed. Keep going carefully.`;
                        taskProgress = percent / 100;
                        activity.dataset.correct = String(count);
                        updateNavigation();
                    }
                });
                activity.append(prompt, checkInput);
            }
            updateNavigation();
        };

        const toggleHomeKey = (letter) => {
            if (step !== 1 || !fingerNames[letter]) return;
            if (selectedHome.has(letter)) selectedHome.delete(letter);
            else selectedHome.add(letter);
            homeControls.forEach((control) => {
                const controlLetter = control.textContent.trim().toUpperCase();
                const selected = selectedHome.has(controlLetter);
                control.classList.toggle('lesson-key-selected', selected);
                control.setAttribute('aria-pressed', String(selected));
            });
            const action = activity.querySelector('.lesson-action-text');
            if (action) action.textContent = `${lessons[step].action} (${selectedHome.size}/${Object.keys(fingerNames).length})`;
            taskProgress = selectedHome.size / Object.keys(fingerNames).length;
            if (selectedHome.size === Object.keys(fingerNames).length) finishCurrent('Home row set. Keep your thumbs near the space bar.');
            else {
                ready = false;
                stepLabel.textContent = lessons[step].detail;
                updateNavigation();
            }
        };
        homeControls.forEach((key) => key.addEventListener('click', () => toggleHomeKey(key.textContent.trim().toUpperCase())));
        document.addEventListener('keydown', (event) => {
            if (step !== 1 || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
            const physicalKeys = { KeyA: 'A', KeyS: 'S', KeyD: 'D', KeyF: 'F', KeyJ: 'J', KeyK: 'K', KeyL: 'L', Semicolon: ';' };
            const letter = physicalKeys[event.code] || (event.key.length === 1 ? event.key.toUpperCase() : '');
            if (fingerNames[letter]) toggleHomeKey(letter);
        });

        previous.addEventListener('click', () => {
            if (step > 0) { step -= 1; renderLesson(); }
        });
        next.addEventListener('click', () => {
            if (!ready) return;
            if (step === lessons.length - 1) navigateTo('train.html');
            else { step += 1; renderLesson(); }
        });
        renderLesson();
    }

    function initSettings() {
        const appearance = document.querySelector('#appearance-choice');
        const language = document.querySelector('#language-choice');
        const options = document.querySelector('.settings-options');
        const streakCount = document.querySelector('[data-streak-current]');
        if (appearance) appearance.value = readSettings().theme;
        if (language) language.value = readSettings().language;

        if (options) {
            const feedback = document.createElement('p');
            feedback.className = 'settings-feedback';
            feedback.setAttribute('role', 'status');
            feedback.setAttribute('aria-live', 'polite');
            options.append(feedback);
            appearance?.addEventListener('change', () => {
                writeSettings({ theme: appearance.value });
                feedback.textContent = 'Appearance saved.';
            });
            language?.addEventListener('change', () => {
                writeSettings({ language: language.value });
                feedback.textContent = 'Typing language saved. It will be used for your next phrase.';
            });
        }

        if (streakCount) {
            const dayKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            const shiftDay = (key, amount) => {
                const [year, month, day] = key.split('-').map(Number);
                return dayKey(new Date(year, month - 1, day + amount, 12));
            };
            const practicedDays = new Set(readResults()
                .map((result) => new Date(result.at))
                .filter((date) => Number.isFinite(date.getTime()))
                .map(dayKey));
            const today = dayKey(new Date());
            let currentDay = practicedDays.has(today) ? today : shiftDay(today, -1);
            let streak = 0;
            while (practicedDays.has(currentDay)) {
                streak += 1;
                currentDay = shiftDay(currentDay, -1);
            }
            streakCount.textContent = `${streak} ${streak === 1 ? 'day' : 'days'}`;
        }

    }

    const startSpeedTest = document.querySelector('.main-section .speed-test');
    if (startSpeedTest) startSpeedTest.onclick = () => navigateTo('speed-test.html');
    syncNavigationSettings();
    initSpeedTest();
    initTraining();
    initStats();
    initHome();
    initLearn();
    initSettings();
})();
