import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis } from 'recharts';

interface ScopesProps {
    rCurve: { x: number, y: number }[];
    gCurve: { x: number, y: number }[];
    bCurve: { x: number, y: number }[];
}

// Generating mock scope data based on "vibe" because analyzing pixels in real-time React is CPU heavy without WebGL.
// This visualizes the adjustments abstractly.
export const Scopes: React.FC<ScopesProps> = ({ rCurve, gCurve, bCurve }) => {
    return (
        <div className="h-full w-full bg-gray-900 border-t border-gray-700 flex divide-x divide-gray-700">
            {/* RGB Parade Simulation */}
            <div className="flex-1 p-2 flex flex-col">
                <span className="text-[10px] uppercase text-gray-500 font-bold mb-1 tracking-wider">RGB 分量图 (Parade)</span>
                <div className="flex-1 flex gap-1">
                    <ResponsiveContainer width="33%" height="100%">
                        <AreaChart data={rCurve}>
                            <defs>
                                <linearGradient id="colorR" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <Area type="monotone" dataKey="y" stroke="#ef4444" fillOpacity={1} fill="url(#colorR)" isAnimationActive={false} />
                            <YAxis hide domain={[0, 100]} />
                        </AreaChart>
                    </ResponsiveContainer>
                    <ResponsiveContainer width="33%" height="100%">
                        <AreaChart data={gCurve}>
                            <defs>
                                <linearGradient id="colorG" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <Area type="monotone" dataKey="y" stroke="#22c55e" fillOpacity={1} fill="url(#colorG)" isAnimationActive={false} />
                            <YAxis hide domain={[0, 100]} />
                        </AreaChart>
                    </ResponsiveContainer>
                    <ResponsiveContainer width="33%" height="100%">
                        <AreaChart data={bCurve}>
                            <defs>
                                <linearGradient id="colorB" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <Area type="monotone" dataKey="y" stroke="#3b82f6" fillOpacity={1} fill="url(#colorB)" isAnimationActive={false} />
                            <YAxis hide domain={[0, 100]} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

             {/* Mock Vectorscope */}
             <div className="w-48 p-2 flex flex-col items-center justify-center relative overflow-hidden">
                <span className="text-[10px] uppercase text-gray-500 font-bold mb-1 absolute top-2 left-2 tracking-wider">矢量示波器</span>
                <div className="w-32 h-32 rounded-full border border-gray-600 bg-black relative opacity-80">
                    <div className="absolute inset-0 bg-gradient-to-br from-red-500/20 to-blue-500/20 rounded-full blur-md scale-75" />
                    <div className="absolute top-1/2 left-1/2 w-[1px] h-full bg-gray-700 -translate-x-1/2 -translate-y-1/2" />
                    <div className="absolute top-1/2 left-1/2 w-full h-[1px] bg-gray-700 -translate-x-1/2 -translate-y-1/2" />
                    {/* Dynamic blob representing color distribution */}
                    <div 
                        className="absolute w-16 h-16 bg-white/30 blur-lg rounded-full top-1/2 left-1/2 transition-all duration-300 ease-out"
                        style={{
                            transform: `translate(-50%, -50%) translate(${Math.random() * 10}px, ${Math.random() * 10}px)`
                        }}
                    />
                </div>
            </div>

             {/* Waveform */}
             <div className="flex-1 p-2 flex flex-col">
                <span className="text-[10px] uppercase text-gray-500 font-bold mb-1 tracking-wider">亮度波形图 (Waveform)</span>
                <div className="flex-1 bg-gray-950/50 rounded relative overflow-hidden">
                    <div className="absolute inset-0 flex items-end justify-center gap-[2px] opacity-60">
                         {Array.from({ length: 40 }).map((_, i) => (
                             <div 
                                key={i} 
                                className="w-2 bg-gray-400 rounded-t-sm transition-all duration-300"
                                style={{ height: `${30 + Math.random() * 60}%`}}
                             />
                         ))}
                    </div>
                </div>
            </div>
        </div>
    );
};