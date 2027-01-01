(() => {
    'use strict';

    const STORAGE_KEY = 'type-rush-results-v1';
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

        const target = passage.textContent.replace(/\s+/g, ' ').trim();
        const durationButtons = [...document.querySelectorAll('.options [data-seconds]')];
        const wpmValue = document.querySelector('#wpm-value');
        const accuracyValue = document.querySelector('#accuracy-value');
        const timeValue = document.querySelector('#time-value');
        const message = document.querySelector('#typing-message');
        let duration = 15;
        let startedAt = null;
        let interval = null;
        let finished = false;

        const renderPassage = (typed = '') => {
            const fragment = document.createDocumentFragment();
            [...target].forEach((character, index) => {
                const letter = document.createElement('span');
                letter.textContent = character === ' ' ? '\u00a0' : character;
                if (index < 3) letter.classList.add('the');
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
                saveResult({ mode: 'speed', wpm, accuracy, durationSeconds: Math.max(1, Math.round(elapsed)) });
                message.textContent = `${reason} Your result: ${wpm} WPM at ${accuracy}% accuracy. Open Status to see your progress.`;
            } else {
                message.textContent = 'Time is up. Type a little next round to save a result.';
            }
        };

        const reset = (nextDuration = duration) => {
            window.clearInterval(interval);
            interval = null;
            duration = nextDuration;
            startedAt = null;
            finished = false;
            input.value = '';
            input.disabled = false;
            if (wpmValue) wpmValue.textContent = '0';
            if (accuracyValue) accuracyValue.textContent = '100%';
            if (timeValue) timeValue.textContent = String(duration);
            message.textContent = 'Choose a time and start typing.';
            renderPassage();
        };

        durationButtons.forEach((button) => {
            button.addEventListener('click', () => {
                durationButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
                reset(Number(button.dataset.seconds));
                input.focus();
            });
        });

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
    }

    function initTraining() {
        const input = document.querySelector('#training-input');
        const passage = document.querySelector('#practice-text');
        const progress = document.querySelector('#training-progress');
        const message = document.querySelector('#training-message');
        const restart = document.querySelector('#restart-training');
        const buttons = [...document.querySelectorAll('.top-page-options [data-difficulty]')];
        if (!input || !passage || !progress || !message || !restart) return;

        const prompts = {
            easy: 'Practice makes perfect. Keep typing to improve your speed day by day.',
            medium: 'The quick brown fox jumps over the lazy dog while typing at a steady pace.',
            hard: 'Accurate touch typing requires rhythm, focus, and deliberate finger movement across the keyboard.',
        };
        let difficulty = 'easy';
        let target = prompts[difficulty];
        let startedAt = null;
        let completed = false;

        const showTarget = () => {
            const firstSpace = target.indexOf(' ');
            const firstWord = target.slice(0, firstSpace);
            passage.replaceChildren();
            const accent = document.createElement('span');
            accent.className = 'color';
            accent.textContent = firstWord;
            passage.append(accent, document.createTextNode(target.slice(firstSpace)));
        };

        const reset = (focus = false) => {
            input.value = '';
            input.disabled = false;
            progress.value = 0;
            startedAt = null;
            completed = false;
            message.textContent = 'Choose a difficulty, then start typing.';
            showTarget();
            if (focus) input.focus();
        };

        buttons.forEach((button) => {
            button.addEventListener('click', () => {
                difficulty = button.dataset.difficulty;
                buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
                target = prompts[difficulty] || prompts.easy;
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
                saveResult({ mode: 'train', difficulty, wpm, accuracy, durationSeconds: Math.round(elapsed) });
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

    document.querySelector('.next-lesson')?.addEventListener('click', () => {
        window.location.href = 'train.html';
    });

    initSpeedTest();
    initTraining();
    initStats();
    initHome();
})();
