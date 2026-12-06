(() => {
    "use strict";

    const override = (object, property, getter) => {
        try {
            Object.defineProperty(object, property, {
                get: getter,
                configurable: true
            });
        } catch (error) {
            console.warn(
                `[N1cePrivacy] Cannot override ${property}`,
                error
            );
        }
    };

    override(document, "hidden", () => false);
    override(document, "visibilityState", () => "visible");

    try {
        document.hasFocus = () => true;
    } catch (error) {
        console.warn("[N1cePrivacy] hasFocus override failed", error);
    }

    // Reuse the listener so reinjection does not accumulate duplicate handlers.
    const listenerKey = Symbol.for('n1ceprivacy.visibilityListener');
    const block = (event) => {
        event.stopImmediatePropagation();
    };
    try {
        if (Object.hasOwn(document, listenerKey)) return;
        Object.defineProperty(document, listenerKey, { value: true });
    } catch (error) {
        console.warn("[N1cePrivacy] Could not record listener installation", error);
    }

    const events = [
        "visibilitychange",
        "webkitvisibilitychange",
        "blur",
        "focusout",
        "pagehide",
        "freeze"
    ];

    for (const eventName of events) {
        window.addEventListener(eventName, block, true);
        document.addEventListener(eventName, block, true);
    }
})();
