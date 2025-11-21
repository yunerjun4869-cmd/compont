import React from 'react';
import { Adjustments } from '../types';
import { SparklesIcon, FaceSmileIcon, AdjustmentsHorizontalIcon } from '@heroicons/react/24/solid';

interface ControlsProps {
    adjustments: Adjustments;
    onChange: (key: keyof Adjustments, value: number) => void;
    onAiGenerate: () => void;
    isAiLoading: boolean;
}

const SliderGroup: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="mb-8">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 px-1">{title}</h3>
        <div className="space-y-6">{children}</div>
    </div>
);

const Slider: React.FC<{ 
    label: string; 
    value: number; 
    min: number; 
    max: number; 
    onChange: (val: number) => void; 
    unit?: string 
}> = ({ label, value, min, max, onChange, unit = '' }) => (
    <div className="px-1 group">
        <div className="flex justify-between mb-3 items-end">
            <label className="text-sm text-gray-200 font-medium">{label}</label>
            <span className="text-base text-accent font-bold font-mono">{value}{unit}</span>
        </div>
        <input
            type="range"
            min={min}
            max={max}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full accent-accent h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
        />
    </div>
);

export const Controls: React.FC<ControlsProps> = ({ adjustments, onChange, onAiGenerate, isAiLoading }) => {
    
    const [activeTab, setActiveTab] = React.useState<'color' | 'retouch'>('color');

    return (
        <div className="h-full bg-gray-850 flex flex-col border-l border-gray-800">
            {/* Header */}
            <div className="h-14 border-b border-gray-800 flex items-center justify-between px-4 shrink-0">
                <span className="font-bold text-base text-gray-100 tracking-wide">控制台</span>
                <button 
                    onClick={onAiGenerate}
                    disabled={isAiLoading}
                    className={`text-xs flex items-center gap-1 px-3 py-1.5 rounded-xl transition-colors shadow-lg ${isAiLoading ? 'bg-gray-700 text-gray-400' : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white hover:brightness-110 hover:scale-105 active:scale-95 transition-transform'}`}
                >
                    <SparklesIcon className={`w-4 h-4 ${isAiLoading ? 'animate-spin' : ''}`} />
                    {isAiLoading ? '思考中...' : 'AI 智能调色'}
                </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-800 p-3 gap-3 shrink-0">
                <button 
                    onClick={() => setActiveTab('color')}
                    className={`flex-1 py-2.5 text-sm font-bold flex items-center justify-center gap-2 rounded-xl transition-all ${activeTab === 'color' ? 'bg-gray-700 text-accent shadow-md' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'}`}
                >
                    <AdjustmentsHorizontalIcon className="w-5 h-5" />
                    专业调色
                </button>
                <button 
                    onClick={() => setActiveTab('retouch')}
                    className={`flex-1 py-2.5 text-sm font-bold flex items-center justify-center gap-2 rounded-xl transition-all ${activeTab === 'retouch' ? 'bg-gray-700 text-accent shadow-md' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'}`}
                >
                    <FaceSmileIcon className="w-5 h-5" />
                    美颜/特效
                </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
                {activeTab === 'color' && (
                    <>
                        <SliderGroup title="基础校正">
                            <Slider label="色温" min={-50} max={50} value={adjustments.temperature} onChange={(v) => onChange('temperature', v)} />
                            <Slider label="色调" min={-50} max={50} value={adjustments.tint} onChange={(v) => onChange('tint', v)} />
                            <Slider label="曝光" min={0} max={200} value={adjustments.brightness} onChange={(v) => onChange('brightness', v)} />
                            <Slider label="对比度" min={0} max={200} value={adjustments.contrast} onChange={(v) => onChange('contrast', v)} />
                        </SliderGroup>
                        
                        <SliderGroup title="色彩">
                            <Slider label="饱和度" min={0} max={200} value={adjustments.saturation} onChange={(v) => onChange('saturation', v)} />
                            <Slider label="色相" min={0} max={360} value={adjustments.hue} onChange={(v) => onChange('hue', v)} />
                        </SliderGroup>
                    </>
                )}

                {activeTab === 'retouch' && (
                    <>
                         <SliderGroup title="人像美化">
                            <Slider label="磨皮" min={0} max={100} value={adjustments.softSkin} onChange={(v) => onChange('softSkin', v)} />
                        </SliderGroup>
                        
                        <SliderGroup title="形体重塑">
                            <Slider label="瘦身" min={0} max={20} value={adjustments.slimming} onChange={(v) => onChange('slimming', v)} />
                        </SliderGroup>

                        <SliderGroup title="特效">
                            <Slider label="暗角" min={0} max={100} value={adjustments.vignette} onChange={(v) => onChange('vignette', v)} />
                            <Slider label="模糊" min={0} max={20} value={adjustments.blur} onChange={(v) => onChange('blur', v)} />
                        </SliderGroup>
                    </>
                )}
            </div>
        </div>
    );
};