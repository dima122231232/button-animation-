(() => {
    const rows = 2;
    const ratio = 1.5;
    const anim_duration = 0.05;
    const anim_amount = 0.25;

    const textStore = new WeakMap();
    const hoverTween = new WeakMap();

    const draw = (button) => {
        const r = button.getBoundingClientRect();
        if (!r.width || !r.height) return;

        if (!textStore.has(button)) textStore.set(button, button.dataset.text || button.textContent.trim());
        const text = textStore.get(button);

        const label = button.querySelector(".button-text") || (() => {
            const el = document.createElement("span");
            el.className = "button-text";
            button.insertBefore(el, button.firstChild);
            return el;
        })();
        label.textContent = text;

        button.querySelectorAll(".transition-block").forEach((el) => el.remove());

        const dpr = window.devicePixelRatio || 1;

        const W = Math.ceil(r.width * dpr);
        const H = Math.ceil(r.height * dpr);

        const blockHp = Math.max(1, Math.floor(H / rows));
        const targetWp = Math.max(1, Math.round(blockHp * ratio));

        const columns = Math.max(1, Math.ceil(W / targetWp));

        const baseW = Math.floor(W / columns);
        const remW = W - baseW * columns;

        const baseH = Math.floor(H / rows);
        const remH = H - baseH * rows;

        let top = 0;

        for (let y = 0; y < rows; y++) {
            const hh = baseH + (y < remH ? 1 : 0);

            let left = 0;

            for (let x = 0; x < columns; x++) {
                const ww = baseW + (x < remW ? 1 : 0);

                const block = document.createElement("div");
                block.className = "transition-block";
                block.style.cssText = `
                    width:${ww / dpr}px;
                    height:${hh / dpr}px;
                    left:${left / dpr}px;
                    top:${top / dpr}px;
                    opacity:0;
                `;
                button.appendChild(block);

                left += ww;
            }

            top += hh;
        }
    };

    const show = (button) => {
        const blocks = button.querySelectorAll(".transition-block");
        if (!blocks.length) return;

        gsap.killTweensOf(blocks);
        gsap.set(blocks, { opacity: 0 });

        hoverTween.set(
            button,
            gsap.to(blocks, {
                opacity: 1,
                duration: anim_duration,
                ease: "power2.inOut",
                stagger: { amount: anim_amount, from: "random" },
                overwrite: true
            })
        );
    };

    const hide = (button) => {
        const tween = hoverTween.get(button);
        if (tween) tween.kill();

        const blocks = button.querySelectorAll(".transition-block");
        if (!blocks.length) return;

        gsap.killTweensOf(blocks);
        gsap.set(blocks, { opacity: 0 });
    };

    const dirty = new Set();
    let raf = 0;

    const schedule = (button) => {
        dirty.add(button);
        if (raf) return;

        raf = requestAnimationFrame(() => {
            raf = 0;
            dirty.forEach(draw);
            dirty.clear();
        });
    };

    const ro = new ResizeObserver((entries) => {
        entries.forEach(({ target }) => schedule(target));
    });

    const init = () => {
        document.querySelectorAll(".button").forEach((button) => {
            if (button.__gridInited) return;
            button.__gridInited = 1;

            ro.observe(button);
            button.addEventListener("mouseenter", () => show(button));
            button.addEventListener("mouseleave", () => hide(button));

            schedule(button);
        });
    };

    requestAnimationFrame(init);
})();
