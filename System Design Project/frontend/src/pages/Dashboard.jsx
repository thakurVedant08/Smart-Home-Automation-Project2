import React, { useState, useEffect } from 'react';
import { auth } from '../firebase';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { Bar } from 'react-chartjs-2';
import { 
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend 
} from 'chart.js';
import { 
  LayoutDashboard, Users, UserSquare2, ClipboardList, CreditCard, 
  Search, Bell, Settings, Plus, Phone, MessageSquare, PlayCircle, LogOut, Home, Zap, Shield, Laptop, CloudRain, Clock, Sun, Moon, ArrowRight, MoreHorizontal
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import axios from 'axios';
import DeviceCard from '../components/DeviceCard';
import UsageChart from '../components/UsageChart';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Dashboard = ({ user }) => {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState('');
  const [location, setLocation] = useState({ city: 'Detecting Location...', temp: '--', status: 'Updating' });
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [deviceList, setDeviceList] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [automations, setAutomations] = useState([]);
  const [billing, setBilling] = useState({ dailyUsageKWh: '0', dailyCost: '0', monthlyEstimated: '0', currency: 'USD' });

  const fetchDashboardData = async () => {
    try {
      const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
      
      const results = await Promise.allSettled([
        axios.get(`${API_BASE_URL}/api/devices`, { headers }),
        axios.get(`${API_BASE_URL}/api/routines`, { headers }),
        axios.get(`${API_BASE_URL}/api/automations`, { headers }),
        axios.get(`${API_BASE_URL}/api/billing`, { headers })
      ]);
      
      if (results[0].status === 'fulfilled') setDeviceList(results[0].value.data);
      if (results[1].status === 'fulfilled') setRoutines(results[1].value.data);
      if (results[2].status === 'fulfilled') setAutomations(results[2].value.data);
      if (results[3].status === 'fulfilled') setBilling(results[3].value.data);
      
    } catch (e) {
      console.error('Failed fetching data', e);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const toggleDevice = async (device) => {
    try {
      const newStatus = device.status === 'ON' ? 'OFF' : 'ON';
      const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
      await axios.put(`${API_BASE_URL}/api/devices/${device._id}`, { status: newStatus }, { headers });
      setDeviceList(prev => prev.map(d => d._id === device._id ? { ...d, status: newStatus } : d));
    } catch (err) { toast.error("Hardware toggle failed"); }
  };

  const toggleRoutine = async (routine) => {
    try {
      const newState = !routine.isActive;
      const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
      await axios.put(`${API_BASE_URL}/api/routines/${routine._id}`, { isActive: newState }, { headers });
      setRoutines(prev => prev.map(r => r._id === routine._id ? { ...r, isActive: newState } : r));
    } catch (err) { toast.error("Routine toggle failed"); }
  };

  const handleCreateAutomation = async () => {
      const trigger = prompt("Enter IF condition (e.g., Temp > 30):");
      const action = prompt("Enter THEN action (e.g., Turn on AC):");
      if (trigger && action) {
          const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
          await axios.post(`${API_BASE_URL}/api/automations`, { triggerCondition: trigger, actionCommand: action }, { headers });
          fetchDashboardData();
      }
  };

  const handleCreateRoutine = async () => {
      const name = prompt("Enter Routine Name (e.g., Morning Coffee):");
      const time = prompt("Enter Time (e.g., 07:00 AM):");
      if (name && time) {
          const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
          await axios.post(`${API_BASE_URL}/api/routines`, { name, time, actionCommand: "user_defined_action" }, { headers });
          fetchDashboardData();
      }
  };

  const handleCreateDevice = async () => {
      const name = prompt("Enter Device Name (e.g., Bedroom Fan):");
      if (!name) return;
      const type = prompt("Enter Type (light, fan, ac, tv, wifi):");
      const room = prompt("Enter Room (e.g., Bedroom):");
      if (name && type) {
          const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
          const tId = toast.loading("Connecting new device...");
          try {
              await axios.post(`${API_BASE_URL}/api/devices`, { name, type, room, powerRating: Math.floor(Math.random() * 50) + 10, status: 'OFF' }, { headers });
              await fetchDashboardData();
              toast.success(`${name} added to the grid!`, { id: tId });
          } catch(e) {
              toast.error("Handshake failed.", { id: tId });
          }
      }
  };

  const getCurrency = () => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz.includes('Europe') && !tz.includes('London')) return 'EUR';
      if (tz.includes('London')) return 'GBP';
      if (tz.includes('Calcutta') || tz.includes('Kolkata')) return 'INR';
      if (tz.includes('Australia')) return 'AUD';
      if (tz.includes('Dubai')) return 'AED';
      if (tz.includes('Tokyo')) return 'JPY';
      return 'USD';
    } catch { return 'USD'; }
  };
  const formattedPrice = new Intl.NumberFormat(navigator.language || 'en-US', { style: 'currency', currency: getCurrency() }).format(10.5);
  
  useEffect(() => {
    const dates = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
    setCurrentDate(dates);

    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    const syncWeatherByCoords = async (lat, lon) => {
        try {
            const res = await axios.post(`${API_BASE_URL}/sync-weather`, { lat, lon });
            setLocation(res.data);
        } catch (e) { console.error("Weather Sync Error:", e); }
    };
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => syncWeatherByCoords(pos.coords.latitude, pos.coords.longitude));
    }
    return () => clearInterval(timer);
  }, []);

  const handleLogout = async () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const barData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'HVAC',
        data: [12, 19, 15, 10, 22, 14, 18],
        backgroundColor: '#eab308', // Yellow
        borderRadius: 4,
        barPercentage: 0.3,
      },
      {
        label: 'Lighting',
        data: [8, 15, 11, 8, 18, 11, 15],
        backgroundColor: '#2dd4bf', // Teal
        borderRadius: 4,
        barPercentage: 0.3,
      }
    ]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      x: { grid: { display: false }, border: { display: false } },
      y: { grid: { borderDash: [4, 4] }, border: { display: false }, ticks: { display: false } }
    }
  };

  // Family Members (like Teachers list)
  const family = [
    { name: 'Vedant', color: 'bg-orange-200 text-orange-700' },
    { name: 'Mom', color: 'bg-purple-200 text-purple-700' },
    { name: 'Dad', color: 'bg-green-200 text-green-700' },
    { name: 'Guest', color: 'bg-blue-200 text-blue-700' },
  ];

  // Devices info (like Students info)
  const devices = [
    { name: 'Living Room TV', room: 'Living', power: '25W', status: 'ON', icon: Laptop },
    { name: 'Kitchen Lights', room: 'Kitchen', power: '15W', status: 'ON', icon: Zap },
    { name: 'Main Door Lock', room: 'Entrance', power: '2W', status: 'Secure', icon: Shield },
  ];

  return (
    <div className="flex h-screen bg-[#f4f7fe] font-sans text-slate-800 overflow-hidden">
      <Toaster position="top-right" />
      
      {/* SIDEBAR */}
      <div className="w-64 bg-[#112331] text-slate-300 flex flex-col justify-between py-6 shrink-0 z-10 rounded-r-3xl my-2 ml-2 shadow-2xl h-[calc(100vh-16px)]">
        <div>
          <div className="flex items-center gap-3 px-8 mb-12">
            <div className="bg-teal-500 p-1.5 rounded-lg">
              <Home size={20} className="text-white" />
            </div>
            <h1 className="text-white font-bold text-xl tracking-wide">SmartBase</h1>
          </div>
          
          <nav className="flex flex-col gap-2 px-4">
            {[
              { name: 'Dashboard', icon: LayoutDashboard },
              { name: 'Devices', icon: Users },
              { name: 'Routines', icon: UserSquare2 },
              { name: 'Automations', icon: ClipboardList },
              { name: 'Energy Billing', icon: CreditCard },
            ].map((item, idx) => {
              const active = activeNav === item.name;
              return (
                <button 
                  key={idx} 
                  onClick={() => setActiveNav(item.name)}
                  className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${active ? 'bg-teal-500/10 text-teal-400 border-l-4 border-teal-400' : 'hover:bg-white/5 hover:text-white'}`}
                >
                  <item.icon size={20} className={active ? 'text-teal-400' : 'opacity-60'} />
                  <span className={`font-medium text-sm ${active ? 'text-white' : ''}`}>{item.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="px-6 mb-4">
           <div className="bg-gradient-to-br from-slate-700/50 to-slate-800 p-5 rounded-2xl border border-white/10 shadow-lg mt-8 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-2 opacity-10 blur-[2px]"><Zap size={48}/></div>
             <p className="text-xs font-semibold text-slate-300 mb-1">Upgrade System</p>
             <p className="text-[10px] text-slate-400 mb-3">Premium AI features</p>
             <p className="text-white font-bold">{formattedPrice} / Month</p>
           </div>
           <button onClick={handleLogout} className="mt-6 flex items-center gap-3 text-slate-400 hover:text-red-400 transition-colors w-full px-2">
             <LogOut size={18} /> <span className="font-medium text-sm">Logout</span>
           </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 overflow-y-auto px-8 py-6 custom-scrollbar">
        {/* HEADER */}
        <header className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-bold text-slate-800 tracking-tight">Good After Noon, {user?.displayName?.split(' ')[0] || 'Vedant'}</h2>
          </div>

          <div className="flex items-center gap-8 bg-white/50 px-6 py-2 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex items-center gap-3">
                  <div className="bg-teal-50 p-2 rounded-xl text-teal-600"><CloudRain size={18} /></div>
                  <div><p className="text-xs font-bold text-slate-800 leading-none mb-1">{location.status}</p><p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{location.temp} in {location.city}</p></div>
              </div>
              <div className="w-px h-8 bg-slate-200"></div>
              <div className="flex items-center gap-3">
                  <div className="bg-indigo-50 p-2 rounded-xl text-indigo-500"><Clock size={18} /></div>
                  <div><p className="text-xs font-bold text-slate-800 leading-none mb-1">{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p><p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{currentDate}</p></div>
              </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input type="text" placeholder="Search..." className="bg-white rounded-full py-2.5 pl-10 pr-4 text-sm outline-none w-48 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 focus:border-teal-400 focus:ring-1 focus:ring-teal-400 transition-all font-medium placeholder:font-normal" />
            </div>
            <div className="flex gap-3">
              <button className="bg-white p-2.5 rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.03)] text-slate-600 hover:text-teal-500 transition-colors"><Bell size={18} /></button>
              <button className="bg-white p-2.5 rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.03)] text-slate-600 hover:text-teal-500 transition-colors"><Settings size={18} /></button>
              <div className="w-10 h-10 bg-yellow-400 rounded-full border-2 border-white shadow-md flex items-center justify-center font-bold text-white ml-2 overflow-hidden">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.displayName || 'Vedant'}`} alt="Profile" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </header>

        {activeNav === 'Dashboard' && (
          <>
            {/* HERO BANNER */}
            <div className="bg-[#fcedea] rounded-[2rem] p-8 mb-6 flex justify-between items-center relative overflow-hidden shadow-sm h-48">
              <div className="z-10 bg-white/40 p-6 rounded-[2rem] backdrop-blur-md border border-white/60 min-w-[400px]">
                <h2 className="text-2xl font-bold text-[#3d4b60] mb-2 leading-tight">Check your home activities<br/>& live updates</h2>
                <p className="text-xs text-[#3d4b60]/80 font-medium mb-6">Recent activities of your smart home sensors<br/>and automation status</p>
                <div className="flex gap-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-teal-500 flex items-center justify-center text-white shadow-lg shadow-teal-500/30"><Home size={18} /></div>
                    <div><p className="text-[10px] text-slate-600 font-bold uppercase tracking-wider mb-0.5">Total Devices</p><p className="font-black text-lg text-[#3d4b60] leading-none">{deviceList.length}</p></div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-pink-400 flex items-center justify-center text-white shadow-lg shadow-pink-400/30"><Zap size={18} /></div>
                    <div><p className="text-[10px] text-slate-600 font-bold uppercase tracking-wider mb-0.5">Active Logic</p><p className="font-black text-lg text-[#3d4b60] leading-none">{automations.length}</p></div>
                  </div>
                </div>
              </div>
              {/* Abstract illustrations / shapes */}
              <div className="absolute right-0 bottom-0 top-0 w-1/2 hidden md:block">
                <div className="absolute right-10 bottom-4 text-orange-200/50"><Home size={180} strokeWidth={1} /></div>
                <div className="absolute right-32 top-10 w-24 h-24 bg-pink-300 rounded-full blur-2xl opacity-40"></div>
                <div className="absolute right-10 bottom-10 w-32 h-32 bg-teal-300 rounded-full blur-2xl opacity-40"></div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* LEFT COL */}
              <div className="lg:col-span-2 space-y-6">
                {/* CHART */}
                <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-50">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                        <h3 className="font-bold text-[16px] text-slate-800">Energy Consumption</h3>
                        <p className="text-xs font-medium text-slate-400 mt-1">Checkout the weekly power updates</p>
                    </div>
                    <div className="flex gap-4">
                      <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-yellow-400"></span><span className="text-xs font-bold text-slate-500">HVAC</span></div>
                      <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-teal-400"></span><span className="text-xs font-bold text-slate-500">Lighting</span></div>
                      <button className="text-xs border px-3 py-1 object-center rounded-full font-bold text-slate-600 hover:bg-slate-50">This week v</button>
                    </div>
                  </div>
                  <div className="h-48 w-full">
                    <Bar data={barData} options={barOptions} />
                  </div>
                </div>

                {/* LIST */}
                <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-50">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-[16px] text-slate-800">Device Info</h3>
                    <button onClick={() => toast.success('Network analysis initiated')} className="text-[10px] border px-3 py-1.5 rounded-full font-bold text-slate-500 hover:bg-slate-50 uppercase tracking-widest cursor-pointer">Live Analysis &gt;</button>
                  </div>
                  <div className="grid grid-cols-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 px-2 border-b border-slate-100 pb-3">
                    <span>Name</span>
                    <span>Room</span>
                    <span>Consumption</span>
                    <span>Action</span>
                  </div>
                  <div className="space-y-3">
                    {deviceList.slice(0, 5).map((device, i) => {
                      const lowerType = device.type?.toLowerCase() || '';
                      const Icon = lowerType.includes('tv') ? Laptop : lowerType.includes('light') ? Zap : lowerType.includes('lock') ? Shield : Home;
                      return (
                      <div key={i} className="grid grid-cols-4 items-center bg-slate-50/50 hover:bg-slate-50 p-2.5 rounded-2xl transition-colors border border-transparent hover:border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${device.status==='ON'?'bg-teal-500 text-white':'bg-white text-slate-600'}`}>
                            <Icon size={14} />
                          </div>
                          <span className="font-bold text-sm text-slate-700 truncate">{device.name}</span>
                        </div>
                        <span className="text-xs text-slate-500 font-bold">{device.room || 'General'}</span>
                        <span className="text-xs text-slate-500 font-bold">{device.powerRating || '15'}W</span>
                        <div className="flex items-center gap-2">
                          <button onClick={() => toggleDevice(device)} className={`${device.status==='ON'?'text-teal-600 bg-teal-100 hover:bg-teal-200':'text-slate-400 bg-slate-100 hover:bg-slate-200'} p-1.5 rounded-full transition-colors`}><Phone size={14} /></button>
                          <button onClick={() => toast('Triggering diagnostic ping...')} className="text-yellow-600 bg-yellow-100 p-1.5 rounded-full hover:bg-yellow-200 transition-colors"><PlayCircle size={14} /></button>
                        </div>
                      </div>
                    )})}
                    {deviceList.length === 0 && <p className="text-xs text-center text-slate-400 italic py-4">No devices paired. Add one from the Devices Hub.</p>}
                  </div>
                </div>
              </div>

              {/* RIGHT COL */}
              <div className="space-y-6">
                <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-50">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-[16px] text-slate-800">Family Members</h3>
                    <button onClick={() => toast('Loading member portal...')} className="text-[10px] text-slate-400 font-bold uppercase tracking-widest cursor-pointer">See more</button>
                  </div>
                  <div className="flex gap-2 mb-6">
                    {family.map((f, i) => (
                      <div key={i} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ring-2 ring-white shadow-sm ${f.color}`} title={f.name}>
                        {f.name.charAt(0)}
                      </div>
                    ))}
                    <button onClick={() => toast('Opening native contact picker')} className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-50 text-slate-400 border border-dashed border-slate-300 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer">
                      <Plus size={16} />
                    </button>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-600 mb-2">Add Member</p>
                    <div className="flex gap-2">
                      <input id="invite-email" type="text" placeholder="Add by email address" className="bg-slate-50 rounded-xl px-4 py-2 text-xs flex-1 outline-none border border-slate-100 focus:border-teal-400 font-medium" />
                      <button onClick={() => {
                        const email = document.getElementById('invite-email').value;
                        if(email.includes('@')) { toast.success(`Invitation sent to ${email}`); document.getElementById('invite-email').value=''; }
                        else toast.error('Please enter a valid email address');
                      }} className="bg-teal-500 text-white rounded-xl px-4 py-2 text-xs font-bold hover:bg-teal-600 transition-colors shadow-lg shadow-teal-500/20 cursor-pointer">Invite</button>
                    </div>
                  </div>
                </div>

                {/* CIRCULAR PROGRESS */}
                <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-50 flex-1">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-[16px] text-slate-800">System Health</h3>
                    <button onClick={() => toast('Triggering remote server diagnostic scan...')} className="text-[10px] text-slate-400 font-bold uppercase tracking-widest cursor-pointer">Scanner Start</button>
                  </div>
                  <div className="space-y-4">
                    {[
                      { title: 'Network Strength', val: 92, color: '#0f766e', trail: '#ccfbf1', sub: 'Gateway • 5ms ping' },
                      { title: 'Home Security', val: 56, color: '#d97706', trail: '#fef3c7', sub: 'Sensors • 2 alerts today' },
                      { title: 'Air Quality', val: 48, color: '#be185d', trail: '#fce7f3', sub: 'HVAC • Index 42' },
                    ].map((item, i) => (
                      <div key={i} className="flex gap-4 items-center bg-slate-50/50 border border-slate-50 rounded-2xl p-4 transition-colors hover:bg-slate-50">
                        <div className="relative w-12 h-12 flex items-center justify-center">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle cx="24" cy="24" r="20" stroke={item.trail} strokeWidth="4" fill="none" />
                            <circle cx="24" cy="24" r="20" stroke={item.color} strokeWidth="4" fill="none" strokeDasharray="125" strokeDashoffset={125 - (item.val / 100) * 125} strokeLinecap="round" />
                          </svg>
                          <span className="absolute text-[10px] font-black" style={{ color: item.color }}>{item.val}%</span>
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-slate-800 leading-tight mb-1">{item.title}</h4>
                          <p className="text-[10px] text-slate-500 font-semibold">{item.sub}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {activeNav === 'Devices' && (
           <div className="mt-6">
             <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Devices Hub</h2>
                <button onClick={handleCreateDevice} className="bg-teal-500 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-teal-600 transition-colors shadow-lg shadow-teal-500/30 flex items-center gap-2"><Plus size={16} /> Add Device</button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
               {deviceList.map(dev => (
                 <DeviceCard key={dev._id || dev.id} device={dev} onToggle={() => toggleDevice(dev)} onOptions={async () => {
                     const action = prompt(`Options for ${dev.name}:\n\n[1] Rename Device\n[2] Change Type & Room\n[3] Delete Device\n\nEnter number to select:`);
                     const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
                     try {
                         if (action === '1') {
                             const n = prompt("Enter New Name:", dev.name);
                             if (n) { await axios.put(`${API_BASE_URL}/api/devices/${dev._id}`, { name: n }, { headers }); toast.success("Renamed!"); fetchDashboardData(); }
                         } else if (action === '2') {
                             const t = prompt("New Type (light, fan, ac, tv, wifi, lock):", dev.type);
                             const r = prompt("New Room:", dev.room);
                             if (t || r) { await axios.put(`${API_BASE_URL}/api/devices/${dev._id}`, { type: t || dev.type, room: r || dev.room }, { headers }); toast.success("Specs updated!"); fetchDashboardData(); }
                         } else if (action === '3') {
                             if(confirm(`Permanently remove ${dev.name}?`)) {
                                 await axios.delete(`${API_BASE_URL}/api/devices/${dev._id}`, { headers });
                                 toast.success(`${dev.name} removed securely.`);
                                 fetchDashboardData();
                             }
                         }
                     } catch (e) { toast.error("Operation failed"); }
                 }} />
               ))}
             </div>
           </div>
        )}
        
        {activeNav === 'Routines' && (
           <div className="mt-6">
             <div className="flex flex-col mb-8 relative">
               <h2 className="text-2xl font-bold text-slate-800">Your Routines</h2>
               <p className="text-slate-500 font-medium text-sm">Automate specific times of the day</p>
               <button onClick={handleCreateRoutine} className="absolute right-0 top-0 bg-teal-500 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-teal-600 shadow-lg shadow-teal-500/30 flex items-center gap-2"><Plus size={16} /> New Routine</button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {routines.map((r, i) => {
                 const RoutineIcon = r.name.includes('Morning') ? Sun : r.name.includes('Leave') ? LogOut : r.name.includes('Relax') ? CloudRain : r.name.includes('Night') ? Moon : Sun;
                 return (
                 <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
                   <div className="flex items-center gap-4">
                     <div className={`p-4 rounded-2xl ${r.color || 'bg-slate-100 text-slate-600'}`}><RoutineIcon size={24} /></div>
                     <div>
                       <h3 className="font-bold text-lg text-slate-800">{r.name}</h3>
                       <p className="text-xs font-semibold text-slate-500">{r.time}</p>
                     </div>
                   </div>
                   <div onClick={() => toggleRoutine(r)} className={`h-6 w-11 rounded-full transition-all duration-500 flex items-center p-1 cursor-pointer mr-2 ${r.isActive ? 'bg-teal-500' : 'bg-slate-200'}`}>
                     <div className={`h-4 w-4 bg-white rounded-full shadow-lg transition-transform ${r.isActive ? 'translate-x-5' : 'translate-x-0'}`} />
                   </div>
                   <button onClick={async () => {
                       const action = prompt(`Routine Options:\n\n[1] Edit Routine Name\n[2] Change Time\n[3] Delete Routine\n\nEnter number:`);
                       const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
                       try {
                           if (action === '1') {
                               const n = prompt("New Routine Name:", r.name);
                               if (n) { await axios.put(`${API_BASE_URL}/api/routines/${r._id}`, { name: n }, { headers }); fetchDashboardData(); }
                           } else if (action === '2') {
                               const t = prompt("New Time (e.g., 08:00 AM):", r.time);
                               if (t) { await axios.put(`${API_BASE_URL}/api/routines/${r._id}`, { time: t }, { headers }); fetchDashboardData(); }
                           } else if (action === '3') {
                               if(confirm(`Delete ${r.name} routine?`)) {
                                   await axios.delete(`${API_BASE_URL}/api/routines/${r._id}`, { headers });
                                   fetchDashboardData();
                               }
                           }
                       } catch (e) { toast.error("Error updating routine"); }
                   }} className="text-slate-400 hover:text-teal-500 transition-colors cursor-pointer p-2"><MoreHorizontal size={20}/></button>
                 </div>
                 );
               })}
             </div>
           </div>
        )}

        {activeNav === 'Automations' && (
           <div className="mt-6">
             <div className="flex flex-col mb-8 relative">
               <h2 className="text-2xl font-bold text-slate-800">Automated Logic</h2>
               <p className="text-slate-500 font-medium text-sm">If This Then That (IFTTT) Rules</p>
               <button onClick={handleCreateAutomation} className="absolute right-0 top-0 bg-teal-500 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-teal-600 shadow-lg shadow-teal-500/30 flex items-center gap-2"><Plus size={16} /> New Rule</button>
             </div>
             <div className="space-y-4">
               {automations.map((rule, i) => (
                 <div key={i} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm gap-4 flex flex-col md:flex-row md:items-center justify-between hover:shadow-md transition-shadow">
                   <div className="flex items-center gap-4 w-full md:w-1/3">
                     <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 shrink-0"><Zap size={20} className="text-yellow-500" /></div>
                     <div><p className="text-xs font-bold text-slate-400 uppercase tracking-wider">IF</p><h4 className="font-bold text-slate-800 whitespace-nowrap md:whitespace-normal truncate">{rule.triggerCondition}</h4></div>
                   </div>
                   <ArrowRight size={20} className="text-slate-300 hidden md:block shrink-0" />
                   <div className="w-full md:w-1/3"><p className="text-xs font-bold text-slate-400 uppercase tracking-wider">THEN</p><h4 className="font-bold text-slate-800 whitespace-nowrap md:whitespace-normal truncate">{rule.actionCommand}</h4></div>
                   <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                     <span className={`text-xs font-bold px-3 py-1 rounded-lg ${rule.status==='Active'?'bg-teal-50 text-teal-600 border border-teal-100':'bg-slate-50 text-slate-400 border border-slate-100'}`}>{rule.status}</span>
                     <button onClick={async () => {
                         if(confirm('Delete automation?')) {
                             await axios.delete(`${API_BASE_URL}/api/automations/${rule._id}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }});
                             fetchDashboardData();
                         }
                     }} className="text-slate-400 hover:text-red-500 transition-colors"><MoreHorizontal size={20}/></button>
                   </div>
                 </div>
               ))}
             </div>
           </div>
        )}

        {activeNav === 'Energy Billing' && (
           <div className="mt-6 flex flex-col h-[calc(100vh-140px)]">
             <div className="flex flex-col mb-8 shrink-0">
               <h2 className="text-2xl font-bold text-slate-800">Energy & Billing</h2>
               <p className="text-slate-500 font-medium text-sm">Monitor energy costs and projected billing</p>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 shrink-0">
                {[{title: 'Current Cost', val: `${billing.currency} ${billing.dailyCost}`}, 
                  {title: 'Est. End of Month', val: `${billing.currency} ${billing.monthlyEstimated}`}, 
                  {title: 'Daily Avg Usage', val: `${billing.dailyUsageKWh} kWh`}].map((s,i)=>(
                  <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-center">
                    <p className="text-sm font-bold text-slate-500 mb-1">{s.title}</p>
                    <h3 className="text-3xl font-black text-slate-800">{s.val}</h3>
                  </div>
                ))}
             </div>
             <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex-1 flex flex-col relative h-[300px]">
                <h3 className="font-bold mb-4 text-slate-800 shrink-0">Live Consumption (kWh)</h3>
                <div className="flex-1 w-full h-full min-h-0 relative">
                  <div className="absolute inset-0">
                    <UsageChart />
                  </div>
                </div>
             </div>
           </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
