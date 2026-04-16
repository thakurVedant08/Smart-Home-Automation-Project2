import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Play, ChevronRight, Zap, Shield, Radio, Activity, LayoutGrid, Cpu, ArrowRight, Settings, MousePointer2, Sun, Moon, Palette } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Landing = () => {
    const navigate = useNavigate();
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [theme, setTheme] = useState('dark'); // 'dark' | 'light' | 'neon'

    useEffect(() => {
        const handleMouse = (e) => {
            setMousePos({ x: (e.clientX / window.innerWidth - 0.5) * 60, y: (e.clientY / window.innerHeight - 0.5) * 60 });
        };
        window.addEventListener('mousemove', handleMouse);
        return () => window.removeEventListener('mousemove', handleMouse);
    }, []);

    const themes = {
        dark: { bg: 'bg-[#15171e]', text: 'text-slate-100', orb1: 'bg-teal-500/30', orb2: 'bg-fuchsia-600/20', accent: 'text-teal-400', card: 'bg-[#ffffff08] backdrop-blur-[40px]', border: 'border-white/10', btn: 'bg-teal-500 text-slate-900', iconBg: 'bg-teal-400/20' },
        light: { bg: 'bg-[#f8fafc]', text: 'text-slate-800', orb1: 'bg-teal-400/20', orb2: 'bg-indigo-500/20', accent: 'text-indigo-600', card: 'bg-white/80 backdrop-blur-3xl', border: 'border-slate-200', btn: 'bg-indigo-600 text-white', iconBg: 'bg-indigo-100' },
        neon: { bg: 'bg-[#000803]', text: 'text-[#00ff41]', orb1: 'bg-[#00ff41]/10', orb2: 'bg-[#003b00]/20', accent: 'text-[#00ff41]', card: 'bg-[#00ff41]/[0.05]', border: 'border-[#00ff41]/20', btn: 'bg-[#00ff41] text-black', iconBg: 'bg-[#00ff41]/20' }
    };

    return (
        <div className={`min-h-screen ${themes[theme].bg} ${themes[theme].text} font-sans overflow-x-hidden selection:bg-orange-600/30 transition-colors duration-1000`}>

            {/* 🌌 DYNAMIC VIBE ENGINE */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <motion.div animate={{ x: mousePos.x, y: mousePos.y }} className={`absolute top-[-10%] left-[5%] w-[800px] h-[800px] ${themes[theme].orb1} blur-[180px] rounded-full opacity-60 transition-colors duration-1000`} />
                <motion.div animate={{ x: -mousePos.x, y: -mousePos.y }} className={`absolute bottom-[-10%] right-[5%] w-[700px] h-[700px] ${themes[theme].orb2} blur-[200px] rounded-full opacity-40 transition-colors duration-1000`} />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#88888805_1px,transparent_1px),linear-gradient(to_bottom,#88888805_1px,transparent_1px)] bg-[size:60px_60px]"></div>
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 contrast-125 brightness-125 mix-blend-overlay"></div>
            </div>

            {/* 🧭 NAVIGATION */}
            <header className="fixed top-0 left-0 right-0 z-[100] px-12 py-12 flex items-center justify-between pointer-events-none">
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pointer-events-auto flex items-center group cursor-pointer">
                    <div className={`h-10 w-10 ${themes[theme].btn} rounded-[1rem] flex items-center justify-center shadow-lg group-hover:rotate-12 transition-all duration-500`}>
                        <Zap size={22} className="text-current" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight ml-4">Smart<span className={themes[theme].accent}>Home</span></h1>
                </motion.div>

                <nav className={`pointer-events-auto hidden lg:flex items-center gap-14 ${theme === 'light' ? 'bg-black/[0.03]' : 'bg-white/[0.03]'} backdrop-blur-3xl border ${themes[theme].border} px-12 py-5 rounded-full shadow-2xl`}>
                    {[
                        { name: 'Home', action: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
                        { name: 'Hardware', action: () => document.getElementById('hardware').scrollIntoView({ behavior: 'smooth' }) },
                        { name: 'About', action: () => document.getElementById('about').scrollIntoView({ behavior: 'smooth' }) },
                        { name: 'Portal', action: () => navigate('/login') }
                    ].map((item, i) => (
                        <button key={item.name} onClick={item.action} className="text-xs font-semibold tracking-wider opacity-60 hover:opacity-100 transition-all cursor-pointer relative group">
                            {item.name}
                            {i === 0 && <span className={`absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 ${themes[theme].btn} rounded-full shadow-lg`}></span>}
                        </button>
                    ))}
                </nav>

                <div className="pointer-events-auto flex items-center gap-6">
                    {/* THEME SWITCHER */}
                    <div className={`flex items-center gap-2 p-1.5 rounded-full border ${themes[theme].border} ${theme === 'light' ? 'bg-black/5' : 'bg-white/5'}`}>
                        <button onClick={() => setTheme('light')} className={`p-2 rounded-full transition-all ${theme === 'light' ? 'bg-white text-indigo-600 shadow-lg' : 'opacity-30 hover:opacity-100'}`}><Sun size={14} /></button>
                        <button onClick={() => setTheme('dark')} className={`p-2 rounded-full transition-all ${theme === 'dark' ? 'bg-slate-800 text-teal-400 shadow-lg' : 'opacity-30 hover:opacity-100'}`}><Moon size={14} /></button>
                        <button onClick={() => setTheme('neon')} className={`p-2 rounded-full transition-all ${theme === 'neon' ? 'bg-black text-[#00ff41] shadow-lg' : 'opacity-30 hover:opacity-100'}`}><Palette size={14} /></button>
                    </div>

                    <button className={`h-12 w-12 flex items-center justify-center ${themes[theme].card} rounded-full border ${themes[theme].border} hover:opacity-80 transition-all group`}>
                        <ShoppingBag size={18} className="group-hover:scale-110 transition-transform" />
                    </button>
                    <button onClick={() => navigate('/login')} className={`h-12 px-8 rounded-full text-xs font-bold tracking-widest transition-all shadow-xl active:scale-95 ${themes[theme].btn}`}>
                        Platform Login
                    </button>
                </div>
            </header>

            {/* 🏮 HERO SECTION */}
            <main className="relative pt-64 flex flex-col items-center">
                <div className={`absolute top-40 left-0 right-0 overflow-hidden pointer-events-none ${theme === 'light' ? 'opacity-[0.05]' : 'opacity-[0.02]'}`}>
                    <h2 className="text-[18rem] font-bold tracking-tight text-center whitespace-nowrap select-none">SmartHome</h2>
                </div>

                <div className="text-center space-y-6 z-10 px-6 max-w-7xl">
                    <div className="flex flex-col items-center">
                        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`text-[10px] font-semibold uppercase tracking-widest ${themes[theme].accent} mb-6 bg-current opacity-20 px-4 py-1.5 rounded-full border border-current`}>v4.0 Live Platform</motion.span>
                        <motion.h2
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1 }}
                            className="text-7xl md:text-[9rem] font-medium tracking-tight leading-[1]"
                        >
                            Intelligent <br /> <span className={`${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>Living.</span>
                        </motion.h2>

                        <div className="mt-12 max-w-2xl mx-auto flex flex-col items-center gap-8">
                            <p className={`text-xl ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'} font-normal leading-relaxed`}>Transcend ordinary living with high-fidelity IoT architecture. Built for speed, designed for absolute control. Experience the edge of smart home technology with our sleek dashboard overview.</p>
                            <button onClick={() => navigate('/login')} className={`flex items-center gap-4 ${themes[theme].btn} px-8 py-4 rounded-[1.5rem] text-sm font-semibold tracking-wide hover:scale-105 transition-all shadow-xl active:scale-95 group`}>
                                Explore Dashboard <ArrowRight className="group-hover:translate-x-1 transition-transform" size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* 🚀 ECOSYSTEM GRID */}
                <section className="w-full max-w-7xl px-8 mt-40 pb-40 relative z-10">
                    <div className="flex flex-col items-center text-center mb-20">
                        <span className={`text-sm font-medium ${themes[theme].accent} tracking-widest mb-4`}>CORE ECOSYSTEM</span>
                        <h3 className="text-5xl font-semibold tracking-tight">Integrated <span className={`${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>Capabilities.</span></h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                        {[
                            { icon: LayoutGrid, title: 'Smart Grid', desc: 'Real-time telemetry and node routing.', color: theme === 'neon' ? 'from-[#00ff41]' : 'from-orange-600' },
                            { icon: Radio, title: 'Media Hub', desc: 'Direct-link visual sound architecture.', color: theme === 'neon' ? 'from-[#00ff41]' : 'from-blue-600' },
                            { icon: Cpu, title: 'AI Optima', desc: 'Predictive energy-saving engine.', color: theme === 'neon' ? 'from-[#00ff41]' : 'from-purple-600' },
                            { icon: Settings, title: 'Portal', desc: 'Deep-system hardware integration.', color: theme === 'neon' ? 'from-[#00ff41]' : 'from-green-600' }
                        ].map((node, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -15, scale: 1.02 }}
                                whileTap={{ scale: 0.95 }}
                                className="relative group cursor-crosshair h-[350px]"
                            >
                                <div className={`absolute inset-0 ${themes[theme].card} border ${themes[theme].border} rounded-[4rem] group-hover:border-current transition-all duration-500 overflow-hidden shadow-2xl`}>
                                    <div className={`absolute -bottom-20 -right-20 w-40 h-40 bg-gradient-to-br ${node.color} to-transparent blur-[60px] opacity-0 group-hover:opacity-30 transition-all duration-700`}></div>

                                    <div className="p-10 flex flex-col justify-between h-full relative z-10">
                                        <div className={`h-14 w-14 ${themes[theme].iconBg} rounded-[1rem] flex items-center justify-center ${themes[theme].accent} transition-all duration-500`}>
                                            <node.icon size={24} />
                                        </div>
                                        <div>
                                            <h5 className="text-2xl font-semibold tracking-tight mb-2 group-hover:translate-x-1 transition-transform">{node.title}</h5>
                                            <p className={`text-sm font-normal ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'} leading-relaxed`}>{node.desc}</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* 🏮 HARDWARE SECTION */}
                <section id="hardware" className={`w-full relative flex items-center justify-center overflow-hidden border-t ${themes[theme].border} ${theme === 'light' ? 'bg-[#f4f6f8]' : 'bg-[#1e212b]'} py-32`}>
                    <div className="max-w-7xl w-full px-8 relative z-10">
                        <div className="flex flex-col items-center text-center mb-20">
                            <span className={`text-xs font-semibold ${themes[theme].accent} tracking-widest block mb-4 px-4 py-1.5 border border-current rounded-full`}>Hardware Requirements</span>
                            <h3 className="text-4xl md:text-5xl font-semibold tracking-tight leading-[1]">Node <span className={`${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>Mapping.</span></h3>
                            <p className={`mt-6 max-w-2xl text-lg ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'} font-normal leading-relaxed`}>To physically deploy this centralized IoT blueprint, your localized nodes require the following sensory and processing hardware.</p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {[
                                { title: 'ESP32 / NodeMCU', desc: 'The core processor module acting as the brain for each distributed smart room, featuring native Wi-Fi telemetry for MQTT integration.', icon: Cpu },
                                { title: '4-Channel Relay', desc: 'Electronic switching module allowing the logic engine to physically isolate and trigger high-voltage AC lines safely.', icon: Zap },
                                { title: 'DHT22 Sensor', desc: 'High-precision environmental metric collector feeding constant temperature and humidity stats to the server for automation triggers.', icon: Activity },
                                { title: 'PIR Motion Detector', desc: 'Passive infrared sensor to trigger logic flows securely when physical occupancy is detected in a controlled sector.', icon: Radio },
                                { title: 'Wiring & Breadboard', desc: 'System-wide structural deployment mapping to route electrical currents securely from the main controller.', icon: LayoutGrid },
                                { title: '5V Power Supply', desc: 'Stable isolated power block ensuring IoT chips continue broadcasting payloads seamlessly through voltage drops.', icon: Shield }
                            ].map((hw, i) => (
                                <motion.div key={i} whileHover={{ y: -5 }} className={`relative group p-8 rounded-[2rem] ${themes[theme].card} border ${themes[theme].border} overflow-hidden shadow-xl flex flex-col items-start gap-4`}>
                                    <div className={`h-14 w-14 ${themes[theme].iconBg} rounded-[1rem] flex items-center justify-center ${themes[theme].accent} transition-all`}>
                                        <hw.icon size={24} />
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-semibold tracking-tight mb-1">{hw.title}</h4>
                                        <p className={`text-sm font-normal ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'} leading-relaxed`}>{hw.desc}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 🤖 ABOUT PROJECT SECTION */}
                <section id="about" className={`w-full relative flex items-center justify-center overflow-hidden border-t py-40 ${themes[theme].border} ${theme === 'light' ? 'bg-[#ffffff]' : 'bg-[#15171e]'}`}>
                    <div className="max-w-6xl w-full px-8 grid grid-cols-1 lg:grid-cols-2 gap-24 items-center relative z-10">
                        <motion.div initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ margin: "-100px" }} className="space-y-6">
                            <div>
                                <span className={`text-xs font-semibold ${themes[theme].accent} tracking-widest block mb-4`}>OVERVIEW</span>
                                <h3 className="text-4xl md:text-5xl font-semibold tracking-tight leading-[1]">The Seamless <br /> <span className={`${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>Platform.</span></h3>
                            </div>
                            <p className={`text-lg ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'} font-normal leading-relaxed`}>This project is a centralized, high-fidelity IoT Smart Home Automation Hub developed specifically to securely bridge the gap between abstract hardware endpoints and fluid user experience.</p>
                            <p className={`text-md ${theme === 'light' ? 'text-slate-500' : 'text-slate-500'} font-normal leading-relaxed`}>Engineered using React, Node.js, and an immersive Framer-Motion interface, it calculates real-time energy expenditures natively across geographical boundaries. It allows the integration of complex time-based routines and IF-THEN conditional rule pipelines autonomously—turning any dumb house into an interconnected, highly intelligent node.</p>
                        </motion.div>
                        <div className="relative flex justify-center lg:justify-end">
                            <div className={`absolute w-full h-[120%] ${theme === 'neon' ? 'bg-[#00ff41]/10' : 'bg-orange-600/10'} blur-[100px] rounded-full`}></div>
                            <div className={`p-10 rounded-[3rem] ${themes[theme].card} border ${themes[theme].border} shadow-3xl z-10 max-w-sm w-full backdrop-blur-2xl`}>
                                <div className="space-y-8">
                                    {[{label: 'Energy Analytics', val: 'Active'}, {label: 'MQTT Pipeline', val: 'Bridged'}, {label: 'Cron Logic', val: 'Synchronized'}].map((stat, i) => (
                                        <div key={i} className="flex flex-col">
                                            <span className={`text-xs font-semibold ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest mb-1`}>{stat.label}</span>
                                            <span className="text-xl font-semibold tracking-tight flex items-center gap-3"><span className={`w-2.5 h-2.5 rounded-full ${themes[theme].bg} border py-0 shadow-[0_0_10px_current] ${themes[theme].accent}`}></span>{stat.val}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* 🚀 FOOTER */}
            <footer className="py-40 flex flex-col items-center relative overflow-hidden">
                <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] ${themes[theme].orb1} blur-[150px] rounded-full`}></div>

                <motion.div whileHover={{ scale: 1.02 }} className="relative z-10 flex flex-col items-center gap-10">
                    <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-center">Ready to <span className={themes[theme].accent}>Revolutionize?</span></h2>
                    <button onClick={() => navigate('/login')} className={`group flex items-center gap-8 transition-all shadow-xl relative active:scale-95 px-8 py-4 rounded-[2rem] ${themes[theme].btn}`}>
                        <span className="text-md font-semibold tracking-wide">Initialize System</span>
                        <div className={`h-10 w-10 bg-white/20 rounded-full flex items-center justify-center group-hover:translate-x-1 transition-transform`}>
                            <ArrowRight size={20} className="text-current" />
                        </div>
                    </button>
                </motion.div>
                <p className={`mt-24 text-xs font-medium tracking-widest ${theme === 'light' ? 'text-slate-400' : 'text-slate-600'}`}>© 603-B • SYSTEM DESIGN PROJECT • 2026</p>
            </footer>
        </div>
    );
};

export default Landing;
