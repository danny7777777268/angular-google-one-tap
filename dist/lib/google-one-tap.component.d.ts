import { EventEmitter, OnInit, OnDestroy } from "@angular/core";
import * as i0 from "@angular/core";
declare global {
    interface Window {
        google?: any;
    }
}
export declare class GoogleOneTapComponent implements OnInit, OnDestroy {
    private platformId;
    clientId: string;
    authUrl: string;
    headers: Record<string, string>;
    autoSelect: boolean;
    cancelOnTapOutside: boolean;
    credentials: RequestCredentials;
    signedIn: EventEmitter<any>;
    error: EventEmitter<Error>;
    moment: EventEmitter<any>;
    private destroyed;
    private initialized;
    constructor(platformId: Object);
    ngOnInit(): Promise<void>;
    ngOnDestroy(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<GoogleOneTapComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<GoogleOneTapComponent, "google-one-tap", never, { "clientId": { "alias": "clientId"; "required": true; }; "authUrl": { "alias": "authUrl"; "required": true; }; "headers": { "alias": "headers"; "required": false; }; "autoSelect": { "alias": "autoSelect"; "required": false; }; "cancelOnTapOutside": { "alias": "cancelOnTapOutside"; "required": false; }; "credentials": { "alias": "credentials"; "required": false; }; }, { "signedIn": "signedIn"; "error": "error"; "moment": "moment"; }, never, never, true, never>;
}
