export interface Adjustments {
    // Basics
    brightness: number; // 0-200, default 100
    contrast: number;   // 0-200, default 100
    saturation: number; // 0-200, default 100
    hue: number;        // 0-360, default 0
    
    // Temperature/Tint
    temperature: number; // -50 to 50 (simulated via sepia/hue mix), default 0
    tint: number;        // -50 to 50, default 0
    
    // Effects
    blur: number;        // 0-20px
    vignette: number;    // 0-100%
    
    // Retouch (P-tu)
    softSkin: number;    // 0-100%
    slimming: number;    // 0-20% (Simulated via scaleX)
}

export interface FilterPreset {
    id: string;
    name: string;
    category: string;
    thumbnail: string;
    adjustments: Partial<Adjustments>;
}

export const DEFAULT_ADJUSTMENTS: Adjustments = {
    brightness: 100,
    contrast: 100,
    saturation: 100,
    hue: 0,
    temperature: 0,
    tint: 0,
    blur: 0,
    vignette: 0,
    softSkin: 0,
    slimming: 0
};