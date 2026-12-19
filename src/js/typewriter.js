function typeWriter(element, options = {}) {
    const speed = Number(element.dataset.speed) || options.speed || 60;
    const startDelay = Number(element.dataset.delay) || options.delay || 0;

    const sourceNodes = Array.from(element.childNodes);
    if(!sourceNodes.length) return;

    const queue = [];

    // Actions like type letters or add element collection
    function collectActions(nodes, targetParent) {
        nodes.forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                const text = node.textContent;
                if (!text) return;

                const textTarget = document.createTextNode("");
                queue.push({ type: "appendNode", node: textTarget, parent: targetParent});

                for (const char of text) {
                    queue.push({ type: "char", char, target: textTarget });
                }
            } else if (node.nodeType === Node.ELEMENT_NODE) {
                const clone = node.cloneNode(false);
                queue.push({ type: "appendNode", node: clone, parent: targetParent });
                collectActions(Array.from(node.childNodes), clone);
            }
        });
    }

    collectActions(sourceNodes, element);

    element.textContent = "";
    element.classList.remove("typed-done");

    let index = 0;

    function step() {
        if (index >= queue.length) {
            element.classList.add("typed-done");
            if (typeof options.onComplete === "function") {
                options.onComplete(element);
            }
            return;
        }

        const action = queue[index++];

        if (action.type == "appendNode") {
            action.parent.appendChild(action.node);
            step();
        } else if (action.type == "char") {
            action.target.textContent += action.char;
            setTimeout(step, speed);
        }
    }

    setTimeout(step, startDelay);
}

function initTypeWriters(selector = ".typewriter") {
    const elements = document.querySelectorAll(selector);
    if (!elements.length) return;

    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    typeWriter(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.2 }
    );

    elements.forEach((el) => observer.observe(el));
}

document.addEventListener("DOMContentLoaded", () => {
    initTypeWriters();
})