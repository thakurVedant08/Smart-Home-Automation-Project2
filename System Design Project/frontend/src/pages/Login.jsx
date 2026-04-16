import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Mail, Lock, Zap, ArrowRight, UserPlus, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            const { data } = await axios.post(`${API_URL}/api/auth/login`, { email, password });
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            window.location.href = '/dashboard';
        } catch (err) {
            setError(err.response?.data?.error || 'Invalid credentials');
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen flex bg-[#020617] text-white">
            {/* 🖼️ HI-TECH SIDE IMAGE */}
            <div className="hidden lg:block w-7/12 relative overflow-hidden">
                <img 
                    src="/artifacts/smart_home_gateway_login_1775589655899.png" 
                    alt="Smart Home Tech" 
                    className="absolute inset-0 w-full h-full object-cover grayscale-[0.2] hover:grayscale-0 transition-all duration-[3000ms] scale-105 hover:scale-100"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#020617]/20 to-[#020617]"></div>
                <div className="absolute bottom-20 left-20 z-10 space-y-4">
                    <motion.div initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="flex items-center gap-4 bg-primary-600/20 backdrop-blur-3xl p-4 rounded-2xl border border-primary-500/30 w-fit">
                        <Shield className="text-primary-500" />
                        <span className="text-[10px] font-black uppercase tracking-[0.4em]">Multi-Protocol Gateway Locked</span>
                    </motion.div>
                    <motion.h2 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-6xl font-black tracking-tighter uppercase italic">The Center <br /> of <span className="text-primary-500">Intelligent</span> <br /> Living.</motion.h2>
                </div>
            </div>

            {/* 🔒 COMPACT LOGIN FORM */}
            <div className="w-full lg:w-5/12 flex items-center justify-center p-8 bg-[#020617] relative z-20">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }} 
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-md bg-white/[0.03] border border-white/10 p-12 rounded-[3.5rem] backdrop-blur-3xl shadow-2xl space-y-10"
                >
                    <div className="text-center space-y-4">
                        <div className="h-16 w-16 bg-primary-600 rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-primary-600/30">
                            <Zap size={28} className="text-white fill-white" />
                        </div>
                        <h1 className="text-4xl font-black tracking-tighter uppercase italic leading-none">Authentication</h1>
                        <p className="text-[10px] font-black tracking-[0.4em] uppercase text-slate-500 italic opacity-50">Secure System Access Control</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase text-slate-600 tracking-widest ml-4">Command Identity</label>
                            <div className="relative group">
                                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-700 group-focus-within:text-primary-500 transition-colors" size={18} />
                                <input 
                                    type="email" 
                                    value={email} 
                                    onChange={(e) => setEmail(e.target.value)} 
                                    className="w-full bg-black/40 border border-white/5 py-4 pl-16 pr-8 rounded-2xl focus:outline-none focus:border-primary-500 transition-all font-bold tracking-tight" 
                                    placeholder="system@node.access"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase text-slate-600 tracking-widest ml-4">Security Key</label>
                            <div className="relative group">
                                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-700 group-focus-within:text-primary-500 transition-colors" size={18} />
                                <input 
                                    type="password" 
                                    value={password} 
                                    onChange={(e) => setPassword(e.target.value)} 
                                    className="w-full bg-black/40 border border-white/5 py-4 pl-16 pr-8 rounded-2xl focus:outline-none focus:border-primary-500 transition-all font-bold tracking-tight" 
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        {error && <p className="text-red-500 text-[11px] font-black uppercase tracking-widest pl-4">System Refusal: {error}</p>}

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full py-5 bg-primary-600 rounded-2xl text-xs font-black uppercase tracking-[0.4em] hover:bg-primary-500 transition-all active:scale-95 shadow-xl shadow-primary-500/20 flex items-center justify-center gap-4 group"
                        >
                            {loading ? "INITIALIZING..." : (
                                <>EXECUTE LOGIN <ArrowRight className="group-hover:translate-x-2 transition-transform" /></>
                            )}
                        </button>
                    </form>

                    <div className="pt-8 border-t border-white/5 flex flex-col items-center gap-6">
                        <p className="text-[11px] font-black text-slate-600 uppercase tracking-widest">New System Protocol Required?</p>
                        <Link to="/register" className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-primary-500 hover:text-white transition-all">
                            Initialize Node Join <UserPlus size={16} />
                        </Link>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Login;
