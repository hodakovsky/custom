(function() {
    // =========================================================================
    // 1. ЛОГИКА АККОРДЕОНОВ И ПЕРЕМЕЩЕНИЯ КНОПОК
    // =========================================================================
    function initAccordions() {
        var targets = document.querySelectorAll(".t-store__prod-page__info, .t-catalog__prod-popup__info");
        targets.forEach(function(el) {
            var txtBlock = el.querySelector(".js-catalog-prod-all-text");
            var charcsBlock = el.querySelector(".js-catalog-prod-all-charcs");
            
            if (charcsBlock) charcsBlock.remove();
            
            if (txtBlock && !txtBlock.classList.contains("accordion-built")) {
                var accordionData = [];
                var lines = txtBlock.innerHTML.split(/<br\s*\/?>/i);
                var mainTitleText = "";
                
                lines.forEach(function(line) {
                    var trimmed = line.trim();
                    if (trimmed) {
                        if ((/золото/i.test(trimmed) || /бриллиант/i.test(trimmed)) && !mainTitleText) {
                            mainTitleText = trimmed;
                        } else if (!/материал/i.test(trimmed) && !/цвет/i.test(trimmed)) {
                            accordionData.push(trimmed);
                        }
                    }
                });
                
                if (!mainTitleText && lines.length > 0) mainTitleText = lines.shift();
                
                txtBlock.innerHTML = mainTitleText;
                txtBlock.classList.add("accordion-built");
                
                if (accordionData.length > 0) {
                    var accordionWrapper = document.createElement("div");
                    accordionWrapper.className = "custom-inserted-accordion";
                    
                    var accordionTitle = document.createElement("div");
                    accordionTitle.className = "custom-inserted-accordion__title";
                    accordionTitle.innerHTML = "<span>Описание</span>";
                    
                    var accordionContent = document.createElement("div");
                    accordionContent.className = "custom-inserted-accordion__content";
                    
                    var accordionInner = document.createElement("div");
                    accordionInner.className = "custom-inserted-accordion__content-inner";
                    accordionInner.innerHTML = accordionData.join("<br>");
                    
                    accordionContent.appendChild(accordionInner);
                    accordionWrapper.appendChild(accordionTitle);
                    accordionWrapper.appendChild(accordionContent);
                    
                    txtBlock.parentNode.insertBefore(accordionWrapper, txtBlock.nextSibling);
                    
                    accordionTitle.addEventListener("click", function(e) {
                        e.preventDefault();
                        var isActive = this.classList.toggle("active");
                        if (isActive) {
                            $(accordionContent).slideDown(200, function() {
                                window.dispatchEvent(new Event("resize"));
                            });
                        } else {
                            $(accordionContent).slideUp(200);
                        }
                    });
                }
            }
        });
    }

    function moveButtons() {
        var prodPageInfo = document.querySelector(".t-store__prod-page__info");
        if (prodPageInfo) {
            var btnPage = prodPageInfo.querySelector(".t-store__prod-page__btn-wrapper");
            if (btnPage && prodPageInfo.lastElementChild !== btnPage) {
                prodPageInfo.appendChild(btnPage);
            }
        }
        var popupInfo = document.querySelector(".t-catalog__prod-popup__info");
        if (popupInfo) {
            var btnPopup = popupInfo.querySelector(".t-catalog__prod-popup__btn-wrapper");
            if (btnPopup && popupInfo.lastElementChild !== btnPopup) {
                popupInfo.appendChild(btnPopup);
            }
        }
    }

    // =========================================================================
    // 2. КАСТОМНАЯ СЕТКА ДЛЯ ФОТОГРАФИЙ ТОВАРА И СТИКИ-КОЛОНКА
    // =========================================================================
    function createPerfectStaticGrid() {
        if (window.innerWidth < 980) {
            var sliderMain = document.querySelector('.t-slds__main');
            if (sliderMain) sliderMain.style.setProperty('display', 'block', 'important');
            var oldGrid = document.getElementById('perfect-custom-grid');
            if (oldGrid) oldGrid.remove();
            return;
        }

        var sliderMain = document.querySelector('.t-slds__main');
        if (!sliderMain || document.getElementById('perfect-custom-grid')) return;

        var items = Array.from(sliderMain.querySelectorAll('.t-slds__item'));
        var uniqueImages = {};

        items.forEach(function(item) {
            var idxAttr = item.getAttribute('data-slide-index');
            var idx = parseInt(idxAttr, 10);
            if (idx >= 1 && idx <= 5) {
                var bg = item.querySelector('.t-slds__bgimg');
                if (bg) {
                    var url = bg.getAttribute('data-original') || bg.style.backgroundImage.replace(/url\(['"]?(.*?)['"]?\)/i, '$1');
                    if (url && url.indexOf('http') !== -1 && !uniqueImages[idx]) {
                        uniqueImages[idx] = url;
                    }
                }
            }
        });

        var orderedUrls = [];
        for (var i = 1; i <= 5; i++) {
            if (uniqueImages[i]) orderedUrls.push(uniqueImages[i]);
        }

        if (orderedUrls.length < 2) return;

        var gridContainer = document.createElement('div');
        gridContainer.id = 'perfect-custom-grid';

        orderedUrls.forEach(function(url) {
            var gridItem = document.createElement('div');
            gridItem.className = 'custom-grid-item';
            var img = document.createElement('img');
            img.src = url;
            img.loading = 'eager';
            
            gridItem.onclick = function() {
                var cleanUrl = url.split(/[?#]/)[0];
                var originalSlide = items.find(function(s) {
                    var bg = s.querySelector('.t-slds__bgimg');
                    if (!bg) return false;
                    var origAttr = bg.getAttribute('data-original') || '';
                    var zoomAttr = bg.getAttribute('data-zoom-target') || '';
                    return origAttr.indexOf(cleanUrl) !== -1 || zoomAttr.indexOf(cleanUrl) !== -1;
                });
                if (originalSlide) {
                    var clickTarget = originalSlide.querySelector('.t-slds__bgimg') || originalSlide;
                    clickTarget.click();
                }
            };

            gridItem.appendChild(img);
            gridContainer.appendChild(gridItem);
        });

        sliderMain.style.setProperty('display', 'none', 'important');
        sliderMain.parentNode.insertBefore(gridContainer, sliderMain);
    }

    function applyStickyWrapper() {
        if (window.innerWidth < 980) return;
        var leftCol = document.querySelector('.t-catalog__prod-popup__col-left');
        var rightCol = document.querySelector('.t-catalog__prod-popup__col-right');

        if (!leftCol || !rightCol) return;
        if (leftCol.parentNode.id === 'perfect-flex-wrapper') return;

        var flexWrapper = document.createElement('div');
        flexWrapper.id = 'perfect-flex-wrapper';
        flexWrapper.style.setProperty('display', 'flex', 'important');
        flexWrapper.style.setProperty('flex-direction', 'row', 'important');
        flexWrapper.style.setProperty('align-items', 'flex-start', 'important');
        flexWrapper.style.setProperty('justify-content', 'space-between', 'important');
        flexWrapper.style.setProperty('width', '100%', 'important');
        flexWrapper.style.setProperty('clear', 'both', 'important');

        leftCol.parentNode.insertBefore(flexWrapper, leftCol);
        flexWrapper.appendChild(leftCol);
        flexWrapper.appendChild(rightCol);

        leftCol.style.setProperty('float', 'none', 'important');
        leftCol.style.setProperty('width', '50%', 'important');
        leftCol.style.setProperty('margin', '0', 'important');
        rightCol.style.setProperty('float', 'none', 'important');
        rightCol.style.setProperty('width', '50%', 'important');
        rightCol.style.setProperty('margin', '0', 'important');
        rightCol.style.setProperty('padding-left', '40px', 'important');
        rightCol.style.setProperty('box-sizing', 'border-box', 'important');

        rightCol.style.setProperty('position', '-webkit-sticky', 'important');
        rightCol.style.setProperty('position', 'sticky', 'important');
        rightCol.style.setProperty('top', '90px', 'important');
        rightCol.style.setProperty('z-index', '99', 'important');
        rightCol.style.setProperty('height', 'auto', 'important');
    }

    function cleanOldGridAndWrapper() {
        var oldGrid = document.getElementById('perfect-custom-grid');
        if (oldGrid) oldGrid.remove();
        var oldWrapper = document.getElementById('perfect-flex-wrapper');
        if (oldWrapper) {
            while (oldWrapper.firstChild) { 
                oldWrapper.parentNode.insertBefore(oldWrapper.firstChild, oldWrapper); 
            }
            oldWrapper.remove();
        }
    }

    function hideSliderControls() {
        var thumbsBlocks = document.querySelectorAll('.t-slds__thumbsbullet-wrapper, .t-slds__thumbsbullet, .t-slds__bullet_wrapper, .t-slds__bullet, .t-slds__arrow_container');
        thumbsBlocks.forEach(function(block) {
            block.style.setProperty('display', 'none', 'important');
            block.style.setProperty('height', '0', 'important');
            block.style.setProperty('opacity', '0', 'important');
            block.style.setProperty('padding', '0', 'important');
            block.style.setProperty('margin', '0', 'important');
            block.style.setProperty('visibility', 'hidden', 'important');
        });
    }

    // =========================================================================
    // 3. ПРЕМИУМ-СЕКЦИИ И СЛАЙДЕРЫ ПРЕИМУЩЕСТВ
    // =========================================================================
    function initPremiumSections() {
        const productCard = document.querySelector('.js-catalog-product.js-product.t-catalog__product-snippet');
        const relevantsContainer = document.querySelector('.t-catalog__relevants__container');
        
        if (!productCard || document.querySelector('.premium-double-wrapper')) return;

        if (!document.getElementById('google-font-montserrat')) {
            const link = document.createElement('link');
            link.id = 'google-font-montserrat';
            link.rel = 'stylesheet';
            link.href = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600&display=swap';
            document.head.appendChild(link);
        }

        // Рендерим Часть 1: Двойные контент-секции
        const doubleWrapper = document.createElement('div');
        doubleWrapper.className = 'premium-double-wrapper';

        const section1 = document.createElement('div');
        section1.className = 'custom-premium-section sec-left';
        section1.innerHTML = `
            <div class="premium-image-wrapper"><img src="https://tyferet.com/cdn/shop/files/EEG_image.webp?v=1776808881&width=1080" alt="Premium 1"></div>
            <div class="premium-text-wrapper">
                <p>Rooted in the Evil Eye symbol, these pieces reflect a motif long associated with protection and watchfulness across Jewish tradition. Worn for generations as a sign of safeguarding and blessing, the symbol carries a quiet sense of strength, where meaning is present without needing to be emphasized.</p>
                <p>Within the Timeless collection, that meaning is expressed through balance and restraint. There is a natural simplicity in the form, allowing the symbolism to remain clear while carrying a refined sense of presence. It aligns with the idea that protection can be held in subtle ways, woven naturally into everyday life.</p>
            </div>`;

        const section2 = document.createElement('div');
        section2.className = 'custom-premium-section sec-right';
        section2.innerHTML = `
            <div class="premium-image-wrapper"><img src="https://tyferet.com/cdn/shop/files/EEG304_1.webp?v=1776167568&width=1080" alt="Premium 2"></div>
            <div class="premium-text-wrapper">
                <p>The Evil Eye also carries a deeper cultural resonance, tied not only to protection from negativity, but to awareness, intention, and the enduring human desire to guard what is precious. In that sense, the symbol feels both ancient and current, remaining relevant across generations.</p>
                <p>These pieces speak to those drawn to symbols with quiet depth, where tradition and personal meaning exist together. They carry a grounded sense of continuity, shaped by heritage and expressed with understated elegance.</p>
            </div>`;
        
        doubleWrapper.appendChild(section1);
        doubleWrapper.appendChild(section2);
        productCard.insertAdjacentElement('afterend', doubleWrapper);

        // Рендерим Часть 2 и Часть 3 (если есть контейнер похожих товаров)
        if (relevantsContainer) {
            const parallaxWrapper = document.createElement('div');
            parallaxWrapper.className = 'premium-parallax-wrapper';

            const section3 = document.createElement('div');
            section3.className = 'custom-premium-section sec-banner-container';
            section3.innerHTML = `
                <div class="shopify-style-parallax-block">
                    <img class="parallax-bg-img" src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&width=2500" alt="Parallax">
                    <div class="prose-card-center">
                        <p class="banner-subtitle">made by bazel</p>
                        <p class="banner-text">Inspired by centuries of Jewish legacy, Tyferet reflects our heritage with contemporary and timeless designs, connecting past and present through elegance and identity. For those who cherish their Jewish roots, near or far, each piece offers more than jewelry, but a refined connection to Israel, a celebration of shared tradition, and a way to carry legacy forward with lasting beauty.</p>
                    </div>
                </div>`;
            parallaxWrapper.appendChild(section3);
            relevantsContainer.insertAdjacentElement('afterend', parallaxWrapper);

            const benefitsSection = document.createElement('section');
            benefitsSection.className = 'bazel-benefits-section';
            benefitsSection.innerHTML = `
                <div class="bazel-benefits-container">
                    <div class="bazel-benefits-header">
                        <h2 class="bazel-benefits-title">НАШИ УСЛУГИ</h2>
                        <p class="bazel-benefits-subtitle">Когда речь заходит о значимых моментах, мы создаём браслеты, неподвластные времени. Откройте для себя ручную работу, которая подчеркнёт ваш стиль и сопроводит любое событие вместе с нами.</p>
                    </div>
                    <div class="bazel-benefits-slider-track">
                        <div class="bazel-benefits-item">
                            <div class="bazel-benefit-icon-box">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M11 14.0007H13C13.5304 14.0007 14.0391 13.79 14.4142 13.4149C14.7893 13.0399 15 12.5312 15 12.0007C15 11.4703 14.7893 10.9616 14.4142 10.5865C14.0391 10.2114 13.5304 10.0007 13 10.0007H10C9.4 10.0007 8.9 10.2007 8.6 10.6007L3 16.0007M14.45 13.3906L19.5 8.69662C20.196 8.00062 21 6.85062 21 5.75062C21.0001 5.19397 20.8313 4.65039 20.5159 4.19173C20.2005 3.73308 19.7533 3.38094 19.2335 3.18187C18.7136 2.9828 18.1456 2.94617 17.6045 3.07683C17.0634 3.20748 16.5747 3.49927 16.203 3.91362C16.1772 3.94168 16.1458 3.96408 16.1108 3.9794C16.0759 3.99472 16.0382 4.00263 16 4.00263C15.9618 4.00263 15.9241 3.99472 15.8892 3.9794C15.8542 3.96408 15.8228 3.94168 15.797 3.91362C15.4253 3.49927 14.9366 3.20748 14.3955 3.07683C13.8544 2.94617 13.2864 2.9828 12.7665 3.18187C12.2467 3.38094 11.7995 3.73308 11.4841 4.19173C11.1687 4.65039 10.9999 5.19397 11 5.75062C11 6.95062 11.802 7.99862 12.5 8.69662L16 11.9506M2 15.0007L8 21.0007M7 20.0008L8.6 18.6008C8.9 18.2008 9.4 18.0008 10 18.0008H14C15.1 18.0008 16.1 17.6008 16.8 16.8008L21.4 12.4008C21.7859 12.0361 22.0111 11.5331 22.0261 11.0023C22.0411 10.4716 21.8447 9.95665 21.48 9.57076C21.1153 9.18487 20.6123 8.95965 20.0816 8.94465C19.5508 8.92964 19.0359 9.12609 18.65 9.49076" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>
                            </div>
                            <h3 class="bazel-benefit-name">РУЧНАЯ РАБОТА С ЛЮБОВЬЮ</h3>
                            <p class="bazel-benefit-descr">Каждое изделие изготовлено вручную мастерами-ремесленниками, которые вкладывают в своё творение мастерство и душу.</p>
                        </div>
                        <div class="bazel-benefits-item">
                            <div class="bazel-benefit-icon-box">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 25 25" fill="none"><path d="M14.1965 18.2475V6.08224C14.1965 5.5445 13.9829 5.02878 13.6027 4.64854C13.2224 4.2683 12.7067 4.05469 12.169 4.05469H4.0588C3.52106 4.05469 3.00534 4.2683 2.62511 4.64854C2.24487 5.02878 2.03125 5.5445 2.03125 6.08224V17.2338C2.03125 17.5026 2.13806 17.7605 2.32818 17.9506C2.5183 18.1407 2.77615 18.2475 3.04502 18.2475H5.07257M5.07257 18.2475C5.07257 19.3673 5.98034 20.2751 7.10012 20.2751C8.2199 20.2751 9.12767 19.3673 9.12767 18.2475M5.07257 18.2475C5.07257 17.1277 5.98034 16.22 7.10012 16.22C8.2199 16.22 9.12767 17.1277 9.12767 18.2475M15.2103 18.2475H9.12767M15.2103 18.2475C15.2103 19.3673 16.1181 20.2751 17.2379 20.2751C18.3576 20.2751 19.2654 19.3673 19.2654 18.2475M15.2103 18.2475C15.2103 17.1277 16.1181 16.22 17.2379 16.22C18.3576 16.22 19.2654 17.1277 19.2654 18.2475M19.2654 18.2475H21.293C21.5618 18.2475 21.8197 18.1407 22.0098 17.9506C22.1999 17.7605 22.3067 17.5026 22.3067 17.2338V13.5335C22.3063 13.3034 22.2277 13.0803 22.0837 12.9009L18.5558 8.49096C18.461 8.37223 18.3407 8.27633 18.2038 8.21035C18.0669 8.14437 17.917 8.11 17.765 8.10978H14.1965" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>
                            </div>
                            <h3 class="bazel-benefit-name">ЭКСПРЕСС-ДОСТАВКА</h3>
                            <p class="bazel-benefit-descr">Наша доставка надежна и бережна, чтобы каждое изделие дошло до вас быстро и в идеальном состоянии.</p>
                        </div>
                        <div class="bazel-benefits-item">
                            <div class="bazel-benefit-icon-box">
                                <img src="https://static.tildacdn.com/tild3466-3133-4736-b538-646464343335/shield-check_3.svg" alt="Secure Payment">
                            </div>
                            <h3 class="bazel-benefit-name">БЕЗОПАСНЫЕ ПЛАТЕЖИ</h3>
                            <p class="bazel-benefit-descr">Наша платёжная система использует новейшую технологию шифрования, которая гарантирует полную защиту вашей информации.</p>
                        </div>
                    </div>
                    <div class="bazel-benefits-dots">
                        <button class="bazel-dot is-active" data-slide="0"></button>
                        <button class="bazel-dot" data-slide="1"></button>
                        <button class="bazel-dot" data-slide="2"></button>
                    </div>
                </div>`;
            parallaxWrapper.insertAdjacentElement('afterend', benefitsSection);

            // Инициализация карусели преимуществ
            const track = benefitsSection.querySelector('.bazel-benefits-slider-track');
            const dots = benefitsSection.querySelectorAll('.bazel-dot');
            let currentSlide = 0;
            
            function updateSlider(index) {
                if (index > 2) index = 0;
                if (index < 0) index = 2;
                currentSlide = index;
                track.style.transform = `translateX(${currentSlide * -33.3333}%)`;
                dots.forEach(dot => dot.classList.remove('is-active'));
                dots[currentSlide].classList.add('is-active');
            }

            dots.forEach((dot, idx) => dot.addEventListener('click', () => updateSlider(idx)));

            let startX = 0;
            track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
            track.addEventListener('touchend', e => {
                if (window.innerWidth > 768) return;
                const diff = startX - e.changedTouches[0].clientX;
                if (diff > 50) updateSlider(currentSlide + 1);
                else if (diff < -50) updateSlider(currentSlide - 1);
            }, { passive: true });

            // Оптимизированный параллакс через RequestAnimationFrame (без лагов скролла)
            const bgImg = section3.querySelector('.parallax-bg-img');
            let isTicking = false;
            window.addEventListener('scroll', function() {
                if (window.innerWidth <= 1024) return;
                if (!isTicking) {
                    window.requestAnimationFrame(function() {
                        const rect = parallaxWrapper.getBoundingClientRect();
                        if (rect.top < window.innerHeight && rect.bottom > 0) {
                            const shift = (rect.top - window.innerHeight / 2) * 0.25;
                            bgImg.style.transform = `translate(-50%, -50%) translateY(${shift}px)`;
                        }
                        isTicking = false;
                    });
                    isTicking = true;
                }
            }, { passive: true });
        }
    }

    // =========================================================================
    // 4. ЕДИНАЯ ДИНАМИЧЕСКАЯ ИНИЦИАЛИЗАЦИЯ (MUTATION OBSERVER)
    // =========================================================================
    function checkAndRunAll() {
        var sliderMain = document.querySelector('.t-slds__main');
        
        // Если открыт поп-ап / карточка товара
        if (sliderMain) {
            applyStickyWrapper();
            createPerfectStaticGrid();
            hideSliderControls();
            initAccordions();
            moveButtons();
            initPremiumSections();
        } else {
            // Если закрыли — чистим остатки
            cleanOldGridAndWrapper();
        }
    }

    // Запуск при первичной загрузке страницы
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", checkAndRunAll);
    } else {
        checkAndRunAll();
    }
    window.addEventListener("load", checkAndRunAll);
    window.addEventListener('resize', checkAndRunAll);

    // Следим за изменениями на странице (когда Tilda динамически подгружает поп-ап)
    var mainObserver = new MutationObserver(function(mutations) {
        let shouldInit = false;
        mutations.forEach(function(mutation) {
            mutation.addedNodes.forEach(function(node) {
                if (node.nodeType === Node.ELEMENT_NODE) {
                    if (node.matches && node.matches(".t-store__prod-page__info, .t-catalog__prod-popup__info, .t-slds__main")) {
                        shouldInit = true;
                    }
                    if (node.querySelector && node.querySelector(".t-store__prod-page__info, .t-catalog__prod-popup__info, .t-slds__main")) {
                        shouldInit = true;
                    }
                }
            });
        });
        if (shouldInit) {
            // Небольшой таймаут, чтобы Tilda успела создать массивы в window
            setTimeout(checkAndRunAll, 50);
        }
    });

    mainObserver.observe(document.body, { childList: true, subtree: true });
})();