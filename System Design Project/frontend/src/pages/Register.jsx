import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, Zap, ArrowRight, LogIn, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';

const Register = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            await axios.post(`${API_URL}/api/auth/register`, { displayName, email, password });
            toast.success("Registration Successful! Redirecting to Login...");
            setTimeout(() => navigate('/login'), 1500);
        } catch (err) {
            setError(err.response?.data?.error || err.message);
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen flex bg-[#020617] text-white">
            <Toaster position="top-center" />
            {/* 🔒 COMPACT REGISTER FORM */}
            <div className="w-full lg:w-5/12 flex items-center justify-center p-8 bg-[#020617] relative z-20">
                <motion.div 
                    initial={{ opacity: 0, x: -20 }} 
                    animate={{ opacity: 1, x: 0 }}
                    className="w-full max-w-md bg-white/[0.03] border border-white/10 p-12 rounded-[3.5rem] backdrop-blur-3xl shadow-2xl space-y-8"
                >
                    <div className="text-center space-y-4">
                        <div className="h-16 w-16 bg-blue-600 rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-blue-600/30">
                            <ShieldCheck size={28} className="text-white fill-white" />
                        </div>
                        <h1 className="text-4xl font-black tracking-tighter uppercase italic leading-none">Registration</h1>
                        <p className="text-[10px] font-black tracking-[0.4em] uppercase text-slate-500 italic opacity-50">Join the Intelligent Ecosystem</p>
                    </div>

                    <form onSubmit={handleRegister} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase text-slate-600 tracking-widest ml-4">Authorized Name</label>
                            <div className="relative group">
                                <User className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-700 group-focus-within:text-blue-500 transition-colors" size={18} />
                                <input 
                                    type="text" 
                                    value={displayName} 
                                    onChange={(e) => setDisplayName(e.target.value)} 
                                    className="w-full bg-black/40 border border-white/5 py-4 pl-16 pr-8 rounded-2xl focus:outline-none focus:border-blue-500 transition-all font-bold tracking-tight" 
                                    placeholder="Ex. Vedant"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase text-slate-600 tracking-widest ml-4">System Email</label>
                            <div className="relative group">
                                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-700 group-focus-within:text-blue-500 transition-colors" size={18} />
                                <input 
                                    type="email" 
                                    value={email} 
                                    onChange={(e) => setEmail(e.target.value)} 
                                    className="w-full bg-black/40 border border-white/5 py-4 pl-16 pr-8 rounded-2xl focus:outline-none focus:border-blue-500 transition-all font-bold tracking-tight" 
                                    placeholder="protocol@node.dev"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase text-slate-600 tracking-widest ml-4">Secure Key</label>
                            <div className="relative group">
                                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-700 group-focus-within:text-blue-500 transition-colors" size={18} />
                                <input 
                                    type="password" 
                                    value={password} 
                                    onChange={(e) => setPassword(e.target.value)} 
                                    className="w-full bg-black/40 border border-white/5 py-4 pl-16 pr-8 rounded-2xl focus:outline-none focus:border-blue-500 transition-all font-bold tracking-tight" 
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        {error && <p className="text-red-500 text-[11px] font-black uppercase tracking-widest pl-4">Registry Error: {error}</p>}

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full py-5 bg-blue-600 rounded-2xl text-xs font-black uppercase tracking-[0.4em] hover:bg-blue-500 transition-all active:scale-95 shadow-xl shadow-blue-500/20 flex items-center justify-center gap-4 group"
                        >
                            {loading ? "PROCESSING..." : (
                                <>INITIALIZE NODE <Zap className="group-hover:rotate-12 transition-transform" size={14} /></>
                            )}
                        </button>
                    </form>

                    <div className="pt-8 border-t border-white/5 flex flex-col items-center gap-5">
                        <Link to="/login" className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 hover:text-white transition-all">
                            Return to Access Panel <LogIn size={16} />
                        </Link>
                    </div>
                </motion.div>
            </div>

            {/* 🖼️ REGISTER HERO IMAGE */}
            <div className="hidden lg:block w-7/12 relative overflow-hidden">
                <img 
                    src="/artifacts/smart_home_gateway_login_1775589655899.png" 
                    alt="Smart Lifestyle" 
                    className="absolute inset-0 w-full h-full object-cover grayscale-[0.5] hover:grayscale-0 transition-opacity duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-l from-transparent via-[#020617]/20 to-[#020617]"></div>
                <div className="absolute bottom-20 right-20 z-10 text-right space-y-4">
                    <motion.div initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="flex items-center gap-4 bg-blue-600/20 backdrop-blur-3xl p-4 rounded-2xl border border-blue-500/30 w-fit ml-auto">
                        <Zap className="text-blue-500" />
                        <span className="text-[10px] font-black uppercase tracking-[0.4em]">Protocol Expansion Active</span>
                    </motion.div>
                    <motion.h2 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-6xl font-black tracking-tighter uppercase italic">Scale Your <br /> <span className="text-blue-500">Intelligent</span> <br /> Architecture.</motion.h2>
                </div>
            </div>
        </div>
    );
};

export default Register;
