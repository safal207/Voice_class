# Voice_class — Дом твоего голоса

Демонстрационный вокальный адвент с Ириной, 25 дней. React + Vite. Материалы, расписание, цены и контакты требуют согласования.

## Запуск

`npm install`

`npm run dev`

`npm run build`

GitHub Pages: Settings → Pages → Source → GitHub Actions. Рабочая ветка main.

Портрет оформлен с помощью ИИ на основе фотографии.

## Архив: сертификаты (VOCAL-004, отключено в VOCAL-025)
По умолчанию форма демонстрационная: поля отключены, контакты не собираются. Для запуска подтвердите предложение и условия с преподавателем, настройте политику обработки данных и отдельное согласие на маркетинг. В index.html укажите URL собственного HTTPS API в meta voice-lead-endpoint (и аналогично в docs/index.html, если используется резервное демо). API должен валидировать поля, сохранять согласия, ограничивать повторные запросы и выдавать уникальный код сертификата после успешной записи. POST JSON: phone, email, consent, marketingConsent, offer, source. Ответ при успехе: {"code":"VOICE-UNIQUE-CODE"}. Отправка email настраивается на сервере отдельно. Не храните секреты в клиентском коде. Перед запуском проведите E2E тест доставки заявки и проверьте условия и политику.

## Социальные ссылки (VOCAL-010)
Главная страница использует Open Graph / X Card metadata и реальную фотографию из public/ira-gallery. Отдельная статическая страница public/advent/index.html имеет собственные метаданные и CTA. GitHub Pages публикует dist через Vite; public копируется в dist/advent. Социальные платформы могут кешировать превью.

### Широкие карточки 1200×630
`npm run build` создаёт JPEG в dist/social/ из оригиналов public/ira-gallery и проверяет метаданные двух итоговых HTML-страниц. Нужны Python 3, Pillow (python3 -m pip install -r requirements-social.txt) и шрифты DejaVu (Linux: fonts-dejavu-core и fonts-dejavu-extra). CI устанавливает зависимости. Для новой версии меняйте имена карточек и OG-адреса синхронно. Отдельная резервная версия docs/ не используется в Pages workflow; новые карточки предназначены для dist.

## VOCAL-011 — музыкальный дом
Четыре главы, 25 окон, ноты и пять украшений рассчитываются из существующего локального прогресса. Демо и обычный режим разделены. Проверки: `node --test tests/house.test.mjs`. Анимация учитывает prefers-reduced-motion. Сценарий упражнений остаётся демонстрационным до утверждения преподавателем.

## VOCAL-012 — Human First
Главная страница представляет преподавателя и цель ученика; оригинальное зимнее фото, запись и подбор из трёх вопросов. Ответы живут только в состоянии страницы; Telegram открывается только по явному действию. Расписание и цены согласуются с преподавателем. Таймер относится к адвенту, а не к первому экрану. CI проверяет 360/390/430 px в Chromium, Firefox и WebKit, если браузеры успешно установлены.

## VOCAL-013 — Studio Experience
Original portrait is a cropped user-supplied story screenshot (300px-class WebP, no retouch); source interface is not published. Distinct in-app SVG illustrations for all 13 route choices; virtual microphone/headphones/speakers and user-initiated existing tone playback. No recording, permission request or claim that the pictured studio is a real location. Generated raster reference images are not embedded; the interface uses lightweight vector art instead. Browser tests assert new photo and choice icons.

## VOCAL-014 — portrait and conversion journey
Approved holiday artwork WebP at public/ira-gallery/voice-by-ira-hero.webp (900x985; expected Git blob SHA d44b56634f8161bfac5bfb723ef0c8546ef785e2). This file must be uploaded before release; CI verifies exact blob bytes. Original photos remain in native swipe gallery. Booking at the hero, bottom, and sticky navigation links directly to the existing Telegram draft; no automatic sending. Based on Zenit Alanya's first-visit CTA and personal introduction journey; no unverified pricing or conversion claims.

## VOCAL-015 — seamless story hero
Reference inspected: merdo-bitos/atelier23/fashion-overlay/index.html (.product-overlay, .media and gradient overlays). The approved WebP is unchanged, with natural aspect ratio and no hero/portrait frame; mobile navigation and copy overlay the same image, with dark gradient continuation on short screens. CTA uses explicit high-contrast foreground/background and existing Telegram draft link. Tests assert image aspect ratio, full bleed, overlap, no border, CTA contrast and pointer hit before the sticky booking bar, in light/dark browser profiles. Actual physical-device review remains necessary; no conversion uplift claimed.

## VOCAL-016 — Telegram handoff
Telegram documents username draft links as https://t.me/<username>?text=<draft_text> and tg://resolve?domain=<username>&text=<draft_text> (https://core.telegram.org/api/links#public-username-links). The prior URL was valid but depended on the client and a new tab; actual delivery failure is not reproduced. Survey result now uses a same-tab HTTPS link, native app link, visible selectable draft, copy fallback, plain chat and existing phone contact. No claim of message delivery, no automatic sending, no bot token or external storage. The visitor must press Send in Telegram. Browser QA verifies links and draft payload; actual app and message delivery require manual consent-based testing.

## VOCAL-017 — Social Commerce Feed
Three authored starter posts, four swipe cards each, with per-post counters, dots, arrow controls, deep links, local like toggles, native share/copy fallback and last-card CTA into the existing route. No external social stats, comments backend or invented audience counts. Starter copy is editorial draft for teacher review; no claims of teaching outcomes. Native horizontal scroll snap preserves vertical page scrolling. Existing hero, gallery, advent, Telegram handoff retained. Browser QA covers independent state, navigation, local persistence and CTA; actual-device swipe and system share need manual validation.

## VOCAL-018 — vocal basics mini-school
Five introductory lessons on breath, pitch, rhythm, diction and expression. Each offers theory, optional low-effort practice, a self-reported practice confirmation, one knowledge check, retry feedback and explicit completion. Unique lesson completion is stored locally, separately from Advent and feed reactions. No microphone, automatic voice assessment or claims of mastery. Content is an editorial draft for teacher review. Tests cover gated completion, wrong-answer retry, next lesson, local persistence and layout. Actual device review pending.

## VOCAL-019 — Gamified Basics
Original musical path with five distinct accent colors, tactile buttons, animated progress, correct/retry feedback and finite note celebration. One note per unique completed lesson (derived from the existing progress, not a separate currency). Sequential unlock, previously completed lessons remain revisitable including non-contiguous saved progress. No loss of progress, daily pressure, automatic audio, or indefinite animation. Reduced motion respected. Tests cover gated levels, one-time reward and progress, existing mobile checks retained. No teacher approval or real-device review claimed.

### VOCAL-019 visual refinement — Musical Jewelry
Five original vector medallions with enamel-like gradients, metallic bezels, dimensional shading and distinct lesson imagery. Completed medals retain their symbol and gain a gold bezel. Five-note staff reflects the number of unique lessons already completed. All decorative graphics are CSS/SVG, no external assets, no new reward currency. Reduced-motion behavior retained. New unit test checks distinct emblem geometry and exact earned-note state.

## VOCAL-021 — Information architecture
Six hash-addressable views: home, learning, practice, stories, booking and seasonal. Five bottom tabs plus a home shortcut for seasonal content. Existing hashes and deep post links preserved; hidden panels remain mounted so local and in-session progress survives navigation. Home groups the teacher/gallery/FAQ and quick links, booking groups the questionnaire/contacts/final booking, practice groups studio/lab, learning groups basics/method, stories groups feed/share. Existing gift demo and Advent remain accessible. Direct Telegram booking remains on hero and booking page; mobile bottom tab opens the booking view rather than sending a message. Tests add view visibility, active tab and deep-link navigation. Stacked on VOCAL-019 with integrated performance gate; validate combined CI before release.

## VOCAL-022 — remove personal photo gallery
Removed the entire personal moments photo carousel from the home screen and its unused render/scroll methods. Approved hero, fallback photo, teacher info, educational feed and booking retained. Old #gallery links lead to the teacher section. Image files retained (no deletion). Existing CI/performance thresholds retained; gallery-specific assertions replaced with absence and hero-retention checks.

## VOCAL-023 — Trainer sharing and compact app menu
Adds independent local likes and native share/clipboard/Telegram fallback for the mini-school, each lesson and the music laboratory. Share URLs contain only public section or lesson IDs, never personal progress or answers. Locked lesson links open the school without bypassing sequential access. Menu labels and compact list styling follow the supplied screenshot; five bottom tabs retained. Mobile level path becomes vertical and alternating, with original enamel medallions. No fake social counts or backend. Tests cover local reactions, share links and mobile path geometry. Real device/system share review pending.

## VOCAL-024 — permanent Advent house navigation
The Advent music house is a primary December experience, not a generic gift. Add a dedicated House tab to the persistent mobile bottom navigation (six tabs); keep desktop top nav compact. Rename the home shortcut to 'Рождественский музыкальный дом' with '25 окошек · 5 минут в день'. Preserve the hero deep link and all #house/#gift routes, rewards and progress. QA verifies direct one-tap access, active tab, all 25 windows and existing Advent interactions.

## VOCAL-025 — Three primary tabs
User-approved navigation: Главная / Домик / Учиться. Feed, sharing, booking questionnaire and contacts belong to home; studio and lab belong to learning. Separate house preserved with 25 windows and progress. Existing hashes and deep post/lesson links map to their new parent views. No feature or state deletion. Both desktop and mobile nav contain the three primary destinations. Tests verify panel ownership, links and navigation.

### VOCAL-025 — remove gift certificate
At the user's request the production React application no longer renders a certificate, contact collection form or demo download. Certificate-specific client logic and configuration meta removed. Legacy #gift and #advent links resolve to the house. Historical standalone docs/index.html is an archived fallback, not the published Vite build; left unchanged. No deletion of Advent notes, decoration rewards, individual booking, learning progress or likes.

## VOCAL-028 — истории без видео
Обе видеоистории и полноэкранный плеер сняты из публичной версии. Три иллюстрированные истории, их локальные лайки и ссылки сохраняются. Старые ссылки на видеопубликации прокручивают к разделу «Истории».

## VOCAL-029 — анимация фирменного лисёнка
Оригинальный SVG с короткими реакциями в шапке, загрузке, обучении, лаборатории и Домике. Лисёнок кивает после верного ответа, поощряет повторить после ошибки и празднует завершение урока или получение ноты. Движение разовое, без автозвука. При системной настройке уменьшения движения остаются статические выражения и текст.

## VOCAL-030 — лисёнок встречает на сайте
Лисёнок виден до загрузки приложения и во время медленной загрузки главного портрета. Нет искусственной задержки и автоматического звука.

## VOCAL-031 — окошки и уроки
В музыкальном Домике лисёнок открывает доступное окошко вместе с учеником, а упражнение остаётся доступным без ожидания анимации. В «Учиться» практика, проверка и награда идут по шагам: первое прохождение даёт 10 баллов и одну ноту, повтор не начисляет дополнительные баллы. Баллы рассчитываются по существующим завершённым урокам; сохранённый прогресс не сбрасывается.

## VOCAL-032 — рождественская палитра
Хвойный, клюквенный, кремовый и латунный объединяют главную, истории, Домик и уроки. Фотография осталась исходной, оформление не добавляет файлов, звука или анимации.

### Счётчики историй

Просмотры, повторные лайки и действия «Поделиться» хранятся только в браузере посетителя. Просмотр учитывается один раз за открытие страницы, когда видна карточка. Стрелка отправляет ссылку на текущий слайд; копирование и переход в приложение не подтверждают доставку сообщения. Агрегированная статистика и серверная отправка не используются.

## Музыкальный тренажёр
Открывается из «Основ вокала» или по `/Voice_class/trainer/`. Русский и английский, сохранение прогресса в браузере. Ноты на скрипичном стане, мажорные и минорные арпеджио, пятиступенная распевка, интервалы и ритмические рисунки. Оценка ритма сравнивает нажатия с сеткой; арпеджио отмечается самим учеником, а не распознаётся по голосу. Микрофон не нужен. Service worker ограничен каталогом тренажёра; офлайн доступен после первой успешной загрузки и кеширования. При изменении файлов оболочки увеличивайте версию кеша в `public/trainer/sw.js`.

Проверки: `node --test tests/trainer.test.mjs`, затем после сборки и установки Chromium для Playwright — `node tests/trainer-browser.mjs`.

Дизайн тренажёра: компактные музыкальные сетки и транспорт сверяли с [Chrome Music Lab / Melody Maker](https://github.com/googlecreativelab/chrome-music-lab/tree/master/melodymaker) и [Ableton Learning Music](https://learningmusic.ableton.com/the-playground.html). Реализация самостоятельная: сетки и нотный стан отрисованы на странице, звуки планируются по часам Web Audio, внешние плагины и ассеты не загружаются.

В «Нотах» доступен режим «Сыграть фразу»: короткие упражнения на экранных белых клавишах, подсветка после двух ошибок, переход только после правильной ноты. Принцип ожидания взят как ориентир из [справки Simply Piano](https://piano-help.hellosimply.com/en/articles/16945914-simply-piano-song-library-menu-navigation); упражнения и интерфейс свои.

## Live Pitch — экспериментальный тренажёр интонации

В режиме `#pitch` ученик выбирает удобную ноту (C3–E5), слушает её, затем явно включает микрофон. Локальный алгоритм оценки основной частоты сравнивает голос с целью в центах, показывает направление и засчитывает удержание в пределах ±45 центов в течение примерно 900 мс. Это начальные параметры упражнения, не оценка вокальной техники и не диагноз. Тишина, непериодический шум и пропуски не засчитываются. Микрофон не соединён с выходом звука, аудио не сохраняется и не отправляется; разрешение запрашивается только по кнопке. Остановка, смена режима/языка, уход со страницы и отмена ожидающего разрешения освобождают потоки. RU/EN, прогресс локальный, offline shell обновлён до v5. Реальный голос и физические мобильные устройства требуют проверки преподавателем.

Проверки: `node --test tests/trainer.test.mjs tests/pitch.test.mjs`; установив Playwright и Chromium — `node tests/pitch-browser.mjs`. Браузерный тест использует искусственный поток отдельной ноты, не записывает голос человека.
