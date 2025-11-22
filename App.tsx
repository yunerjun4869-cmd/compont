import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Adjustments, DEFAULT_ADJUSTMENTS, FilterPreset } from './types';
import { Controls } from './components/Controls';
import { Scopes } from './components/Scopes';
import { generateGradeFromPrompt } from './services/geminiService';
import { PhotoIcon, FilmIcon, UserIcon, RocketLaunchIcon, ClockIcon, ArrowUpTrayIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';

// Mock Data for Library with Chinese Names
const PRESETS: FilterPreset[] = [
    { id: 'p1', name: '标准', category: '电影', thumbnail: 'https://picsum.photos/id/10/100/100', adjustments: DEFAULT_ADJUSTMENTS },
    { id: 'p2', name: '青橙电影感', category: '电影', thumbnail: 'https://picsum.photos/id/11/100/100', adjustments: { hue: 15, saturation: 130, contrast: 120, temperature: -10 } },
    { id: 'p3', name: '暖调美食', category: '美食', thumbnail: 'https://picsum.photos/id/22/100/100', adjustments: { saturation: 140, temperature: 20, brightness: 110 } },
    { id: 'p4', name: '黑白质感', category: '人像', thumbnail: 'https://picsum.photos/id/64/100/100', adjustments: { saturation: 0, contrast: 150, brightness: 90 } },
    { id: 'p5', name: '赛博霓虹', category: '赛博朋克', thumbnail: 'https://picsum.photos/id/96/100/100', adjustments: { hue: 280, saturation: 160, contrast: 130, tint: 40 } },
    { id: 'p6', name: '70年代复古', category: '复古', thumbnail: 'https://picsum.photos/id/88/100/100', adjustments: { temperature: 30, contrast: 90, brightness: 105 } }, 
];

const SAMPLE_IMAGES = [
    'https://picsum.photos/id/435/1280/720',
    'https://picsum.photos/id/325/1280/720',
    'https://picsum.photos/id/65/1280/720',
    'https://picsum.photos/id/103/1280/720',
    'https://picsum.photos/id/229/1280/720',
    'https://picsum.photos/id/349/1280/720'
];

const App: React.FC = () => {
    const [image, setImage] = useState<string>(SAMPLE_IMAGES[0]);
    const [adjustments, setAdjustments] = useState<Adjustments>(DEFAULT_ADJUSTMENTS);
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [activeCategory, setActiveCategory] = useState<string>('全部');

    // Handlers
    const handleAdjustmentChange = useCallback((key: keyof Adjustments, value: number) => {
        setAdjustments(prev => ({ ...prev, [key]: value }));
    }, []);

    const handlePresetClick = (preset: FilterPreset) => {
        setAdjustments(prev => ({ ...DEFAULT_ADJUSTMENTS, ...preset.adjustments }));
    };

    const handleAiGenerate = async () => {
        setIsAiLoading(true);
        try {
            const prompt = window.prompt("请输入您想要的画面风格描述（例如：'阴郁的恐怖电影感', '明亮的夏日海滩', '王家卫风格'）:");
            if (prompt) {
                const newParams = await generateGradeFromPrompt(prompt);
                setAdjustments(prev => ({ ...prev, ...newParams }));
            }
        } finally {
            setIsAiLoading(false);
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                if (ev.target?.result) setImage(ev.target.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleExport = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.crossOrigin = "anonymous"; // Attempt to handle CORS for sample images
        img.src = image;

        img.onload = () => {
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            
            if (!ctx) return;

            const { brightness, contrast, saturation, hue, temperature, tint, blur, slimming, vignette } = adjustments;
            
            // 1. Apply Filters & Transform
            ctx.save();
            
            // Transform logic for slimming (scaleX from center)
            const scaleX = 1 - (slimming / 100);
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.scale(scaleX, 1);
            ctx.translate(-canvas.width / 2, -canvas.height / 2);

            // Filter logic
            const tempSepia = temperature > 0 ? temperature * 0.5 : 0;
            const tempHue = temperature < 0 ? temperature : 0;
            
            ctx.filter = `
                brightness(${brightness}%) 
                contrast(${contrast}%) 
                saturate(${saturation}%) 
                hue-rotate(${hue + tempHue + tint}deg) 
                sepia(${tempSepia}%)
                blur(${blur}px)
            `;

            ctx.drawImage(img, 0, 0);
            ctx.restore();

            // 2. Apply Vignette Overlay (Simulated with Radial Gradient)
            if (vignette > 0) {
                ctx.save();
                // The vignette in CSS is an inset box-shadow. 
                // On canvas, we approximate with a radial gradient on top.
                const gradient = ctx.createRadialGradient(
                    canvas.width / 2, canvas.height / 2, canvas.width * 0.3, // Inner transparent circle
                    canvas.width / 2, canvas.height / 2, canvas.width * 0.85  // Outer dark circle
                );
                gradient.addColorStop(0, "rgba(0,0,0,0)");
                gradient.addColorStop(1, `rgba(0,0,0, ${vignette / 100})`);
                
                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.restore();
            }

            // 3. Trigger Download
            try {
                const dataUrl = canvas.toDataURL('image/png');
                const link = document.createElement('a');
                link.download = `lumina_export_${Date.now()}.png`;
                link.href = dataUrl;
                link.click();
            } catch (e) {
                alert("导出失败：由于浏览器安全限制（CORS），无法导出该示例图片。请尝试使用“导入素材”上传本地图片后再试。");
            }
        };

        img.onerror = () => {
            alert("无法加载图片进行导出。");
        };
    };

    // Derived CSS Filter String
    const filterStyle = useMemo(() => {
        const { brightness, contrast, saturation, hue, temperature, tint, blur, vignette } = adjustments;
        
        // Sepia and Hue Rotate are utilized to simulate temperature/tint crudely in CSS
        const tempSepia = temperature > 0 ? temperature * 0.5 : 0; // Warmth
        const tempHue = temperature < 0 ? temperature : 0; // Coolness via blue shift
        const tintHue = tint; 

        return {
            filter: `
                brightness(${brightness}%) 
                contrast(${contrast}%) 
                saturate(${saturation}%) 
                hue-rotate(${hue + tempHue + tintHue}deg) 
                sepia(${tempSepia}%)
                blur(${blur}px)
            `,
            transform: `scaleX(${1 - (adjustments.slimming / 100)})`, // Simulate slimming
        };
    }, [adjustments]);

    const vignetteStyle = useMemo(() => ({
        boxShadow: `inset 0 0 ${adjustments.vignette * 3}px rgba(0,0,0, ${adjustments.vignette / 100})` // Intensified vignette for visibility
    }), [adjustments.vignette]);

    // Mock Scope Data generation
    const scopeData = useMemo(() => {
        const generateCurve = (offset: number, amp: number) => 
            Array.from({ length: 20 }, (_, i) => ({ x: i, y: Math.max(0, Math.min(100, 30 + Math.sin(i * 0.5 + offset) * 20 * (amp/100) + (adjustments.brightness - 100)/2 )) }));
        
        return {
            r: generateCurve(0, adjustments.contrast),
            g: generateCurve(2, adjustments.contrast),
            b: generateCurve(4, adjustments.contrast)
        };
    }, [adjustments]);

    return (
        <div className="flex flex-col h-screen w-screen bg-gray-950 text-gray-300 overflow-hidden font-sans">
            
            {/* Main Layout: 3 Columns */}
            <div className="flex flex-1 overflow-hidden">
                
                {/* LEFT: Media Pool / Library */}
                <div className="w-80 bg-gray-850 flex flex-col border-r border-gray-800 z-10">
                    <div className="h-16 flex items-center px-5 border-b border-gray-800 font-bold text-sm text-gray-100 tracking-wide">
                        <FilmIcon className="w-5 h-5 mr-2 text-accent" />
                        媒体库
                    </div>
                    
                    <div className="p-5 border-b border-gray-800">
                        <label className="flex items-center justify-center w-full px-4 py-4 bg-gray-700 hover:bg-gray-600 rounded-2xl text-sm font-bold text-gray-100 cursor-pointer transition-all hover:scale-[1.02] active:scale-95 shadow-md">
                           <ArrowUpTrayIcon className="w-5 h-5 mr-2" />
                           导入素材
                           <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                        </label>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                        <div className="grid grid-cols-2 gap-3">
                            {SAMPLE_IMAGES.map((img, idx) => (
                                <div 
                                    key={idx} 
                                    onClick={() => setImage(img)}
                                    className={`aspect-video bg-gray-800 rounded-xl overflow-hidden cursor-pointer border-2 transition-all duration-200 hover:scale-105 hover:shadow-xl ${image === img ? 'border-accent ring-2 ring-accent/30' : 'border-transparent hover:border-gray-600'}`}
                                >
                                    <img src={img} className="w-full h-full object-cover opacity-90 hover:opacity-100" alt="thumb" />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="h-[45%] border-t border-gray-800 flex flex-col bg-gray-900/50">
                         <div className="h-12 flex items-center px-5 font-bold text-xs text-gray-400 uppercase tracking-wider">
                            预设 & LUTs
                        </div>
                        <div className="flex gap-2 px-4 mb-3 overflow-x-auto no-scrollbar pb-1">
                            {['全部', '电影', '人像', '美食', '赛博朋克', '复古'].map(cat => (
                                <button 
                                    key={cat}
                                    onClick={() => setActiveCategory(cat)}
                                    className={`text-[11px] px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors font-medium ${activeCategory === cat ? 'bg-accent text-black shadow-accent/20 shadow-lg' : 'bg-gray-700 text-gray-400 hover:bg-gray-600'}`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 pt-2">
                             <div className="grid grid-cols-1 gap-2">
                                {PRESETS.filter(p => activeCategory === '全部' || p.category === activeCategory).map(preset => (
                                    <div 
                                        key={preset.id} 
                                        onClick={() => handlePresetClick(preset)}
                                        className="flex items-center gap-3 p-2.5 rounded-2xl bg-gray-800 hover:bg-gray-750 cursor-pointer group transition-all hover:translate-x-1"
                                    >
                                        <img src={preset.thumbnail} className="w-12 h-12 rounded-xl object-cover shadow-sm group-hover:shadow-md transition-all" alt={preset.name} />
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium text-gray-200 group-hover:text-accent transition-colors">{preset.name}</span>
                                            <span className="text-[10px] text-gray-500">{preset.category}</span>
                                        </div>
                                    </div>
                                ))}
                             </div>
                        </div>
                    </div>
                </div>

                {/* CENTER: Viewport + Scopes */}
                <div className="flex-1 flex flex-col bg-black relative min-w-0">
                    
                    {/* Top Toolbar */}
                    <div className="h-16 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-6">
                         <div className="flex gap-6">
                             <span className="text-xs text-gray-500 font-mono">源: 1920x1080</span>
                             <span className="text-xs text-gray-500 font-mono">缩放: 100%</span>
                         </div>
                         <div className="flex items-center gap-4">
                            <div className="text-xs font-mono text-accent/80 bg-accent/10 px-2 py-1 rounded">色彩空间: REC.709</div>
                            <button 
                                onClick={handleExport}
                                className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white text-xs rounded-xl transition-colors font-bold shadow-md"
                            >
                                <ArrowDownTrayIcon className="w-4 h-4" />
                                导出图片
                            </button>
                         </div>
                    </div>

                    {/* Viewer */}
                    <div className="flex-1 flex items-center justify-center p-10 overflow-hidden relative group bg-[#0a0a0a]">
                        {/* Checkerboard background for transparency */}
                        <div className="absolute inset-0 bg-[radial-gradient(#222_1px,transparent_1px)] [background-size:20px_20px] opacity-20"></div>
                        
                        <div className="relative shadow-2xl transition-transform duration-500">
                             {/* Overlay for Vignette */}
                             <div className="absolute inset-0 pointer-events-none z-10 transition-all duration-300 mix-blend-multiply rounded-sm" style={vignetteStyle}></div>
                             
                             {/* Overlay for Soft Skin (Blur overlay with lighten blend mode simulation) */}
                             {adjustments.softSkin > 0 && (
                                 <img 
                                    src={image} 
                                    className="absolute inset-0 w-full h-full object-contain mix-blend-screen opacity-50 blur-sm z-0"
                                    style={{ filter: `blur(${adjustments.softSkin / 8}px) opacity(${adjustments.softSkin / 150})` }}
                                    alt="skin-layer"
                                 />
                             )}

                             {/* Main Image */}
                             <img 
                                src={image} 
                                alt="Editing" 
                                className="max-w-full max-h-[60vh] object-contain transition-all duration-200 ease-out rounded-sm shadow-black/50 shadow-2xl"
                                style={filterStyle}
                            />
                        </div>
                    </div>

                    {/* Bottom: Scopes Panel */}
                    <div className="h-56 bg-gray-900 border-t border-gray-800 z-20">
                        <Scopes rCurve={scopeData.r} gCurve={scopeData.g} bCurve={scopeData.b} />
                    </div>
                </div>

                {/* RIGHT: Inspector */}
                <div className="w-[360px] z-10 shadow-xl relative">
                    <Controls 
                        adjustments={adjustments} 
                        onChange={handleAdjustmentChange} 
                        onAiGenerate={handleAiGenerate}
                        isAiLoading={isAiLoading}
                    />
                </div>

            </div>
        </div>
    );
};

export default App;