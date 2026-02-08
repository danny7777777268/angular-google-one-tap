import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
  Inject,
  PLATFORM_ID
} from "@angular/core";
import { isPlatformBrowser } from "@angular/common";

declare global {
  interface Window {
    google?: any;
  }
}

const GIS_SRC = "https://accounts.google.com/gsi/client";
let scriptPromise: Promise<void> | null = null;

function loadGoogleScript(): Promise<void> {
  // IMPORTANT: never reference window/document here unless they exist
  if (typeof window === "undefined" || typeof document === "undefined") {
    return Promise.resolve();
  }
  if (window.google?.accounts?.id) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GIS_SRC}"]`);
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

@Component({
  selector: "google-one-tap",
  standalone: true,
  template: `` // Google renders UI itself
})
export class GoogleOneTapComponent implements OnInit, OnDestroy {
  @Input({ required: true }) clientId!: string;
  @Input({ required: true }) authUrl!: string;

  @Input() headers: Record<string, string> = { "Content-Type": "application/json" };
  @Input() autoSelect = true;
  @Input() cancelOnTapOutside = false;
  @Input() credentials: RequestCredentials = "include";

  @Output() signedIn = new EventEmitter<any>();
  @Output() error = new EventEmitter<Error>();
  @Output() moment = new EventEmitter<any>();

  private destroyed = false;
  private initialized = false;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  async ngOnInit() {
    // ✅ SSR guard: do nothing on the server
    if (!isPlatformBrowser(this.platformId)) return;

    if (this.initialized) return;
    this.initialized = true;

    try {
      if (!this.clientId || !this.authUrl) {
        throw new Error("GoogleOneTap: clientId and authUrl are required");
      }

      await loadGoogleScript();
      if (this.destroyed) return;

      const g = window.google?.accounts?.id;
      if (!g) throw new Error("GoogleOneTap: window.google.accounts.id not available");

      g.initialize({
        client_id: this.clientId,
        callback: async (response: any) => {
          try {
            const idToken = response?.credential;
            if (!idToken) throw new Error("GoogleOneTap: missing credential");

            const res = await fetch(this.authUrl, {
              method: "POST",
              headers: this.headers,
              body: JSON.stringify({ credential: idToken }),
              credentials: this.credentials
            });

            const data = await res.json();
            this.signedIn.emit(data);
          } catch (e: any) {
            const err = e instanceof Error ? e : new Error(String(e));
            this.error.emit(err);
            console.error(err);
          }
        },
        auto_select: this.autoSelect,
        cancel_on_tap_outside: this.cancelOnTapOutside
      });

      g.prompt((notification: any) => this.moment.emit(notification));
    } catch (e: any) {
      const err = e instanceof Error ? e : new Error(String(e));
      this.error.emit(err);
      console.error(err);
    }
  }

  ngOnDestroy() {
    this.destroyed = true;
    // Optional: window.google?.accounts?.id?.cancel();
  }
}
