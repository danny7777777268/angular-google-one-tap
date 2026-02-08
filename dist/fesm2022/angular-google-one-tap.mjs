import * as i0 from '@angular/core';
import { EventEmitter, PLATFORM_ID, Output, Input, Inject, Component } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

const GIS_SRC = "https://accounts.google.com/gsi/client";
let scriptPromise = null;
function loadGoogleScript() {
    // IMPORTANT: never reference window/document here unless they exist
    if (typeof window === "undefined" || typeof document === "undefined") {
        return Promise.resolve();
    }
    if (window.google?.accounts?.id)
        return Promise.resolve();
    if (scriptPromise)
        return scriptPromise;
    scriptPromise = new Promise((resolve, reject) => {
        const existing = document.querySelector(`script[src="${GIS_SRC}"]`);
        if (existing) {
            existing.addEventListener("load", () => resolve(), { once: true });
            existing.addEventListener("error", () => reject(new Error("Failed to load Google GIS script")), {
                once: true
            });
            return;
        }
        const script = document.createElement("script");
        script.src = GIS_SRC;
        script.async = true;
        script.defer = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Failed to load Google GIS script"));
        document.head.appendChild(script);
    });
    return scriptPromise;
}
class GoogleOneTapComponent {
    platformId;
    clientId;
    authUrl;
    headers = { "Content-Type": "application/json" };
    autoSelect = true;
    cancelOnTapOutside = false;
    credentials = "include";
    signedIn = new EventEmitter();
    error = new EventEmitter();
    moment = new EventEmitter();
    destroyed = false;
    initialized = false;
    constructor(platformId) {
        this.platformId = platformId;
    }
    async ngOnInit() {
        // ✅ SSR guard: do nothing on the server
        if (!isPlatformBrowser(this.platformId))
            return;
        if (this.initialized)
            return;
        this.initialized = true;
        try {
            if (!this.clientId || !this.authUrl) {
                throw new Error("GoogleOneTap: clientId and authUrl are required");
            }
            await loadGoogleScript();
            if (this.destroyed)
                return;
            const g = window.google?.accounts?.id;
            if (!g)
                throw new Error("GoogleOneTap: window.google.accounts.id not available");
            g.initialize({
                client_id: this.clientId,
                callback: async (response) => {
                    try {
                        const idToken = response?.credential;
                        if (!idToken)
                            throw new Error("GoogleOneTap: missing credential");
                        const res = await fetch(this.authUrl, {
                            method: "POST",
                            headers: this.headers,
                            body: JSON.stringify({ credential: idToken }),
                            credentials: this.credentials
                        });
                        const data = await res.json();
                        this.signedIn.emit(data);
                    }
                    catch (e) {
                        const err = e instanceof Error ? e : new Error(String(e));
                        this.error.emit(err);
                        console.error(err);
                    }
                },
                auto_select: this.autoSelect,
                cancel_on_tap_outside: this.cancelOnTapOutside
            });
            g.prompt((notification) => this.moment.emit(notification));
        }
        catch (e) {
            const err = e instanceof Error ? e : new Error(String(e));
            this.error.emit(err);
            console.error(err);
        }
    }
    ngOnDestroy() {
        this.destroyed = true;
        // Optional: window.google?.accounts?.id?.cancel();
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "19.2.18", ngImport: i0, type: GoogleOneTapComponent, deps: [{ token: PLATFORM_ID }], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "19.2.18", type: GoogleOneTapComponent, isStandalone: true, selector: "google-one-tap", inputs: { clientId: "clientId", authUrl: "authUrl", headers: "headers", autoSelect: "autoSelect", cancelOnTapOutside: "cancelOnTapOutside", credentials: "credentials" }, outputs: { signedIn: "signedIn", error: "error", moment: "moment" }, ngImport: i0, template: `` // Google renders UI itself
        , isInline: true });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "19.2.18", ngImport: i0, type: GoogleOneTapComponent, decorators: [{
            type: Component,
            args: [{
                    selector: "google-one-tap",
                    standalone: true,
                    template: `` // Google renders UI itself
                }]
        }], ctorParameters: () => [{ type: Object, decorators: [{
                    type: Inject,
                    args: [PLATFORM_ID]
                }] }], propDecorators: { clientId: [{
                type: Input,
                args: [{ required: true }]
            }], authUrl: [{
                type: Input,
                args: [{ required: true }]
            }], headers: [{
                type: Input
            }], autoSelect: [{
                type: Input
            }], cancelOnTapOutside: [{
                type: Input
            }], credentials: [{
                type: Input
            }], signedIn: [{
                type: Output
            }], error: [{
                type: Output
            }], moment: [{
                type: Output
            }] } });

/**
 * Generated bundle index. Do not edit.
 */

export { GoogleOneTapComponent };
//# sourceMappingURL=angular-google-one-tap.mjs.map
