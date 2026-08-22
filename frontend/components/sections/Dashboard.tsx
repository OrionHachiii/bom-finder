// frontend/components/sections/Dashboard.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { BrainCircuit, Layers, PenTool, X, Loader2, ArrowRight, AlertTriangle, Bookmark, Trash2, Calendar } from 'lucide-react';
import { MindCloud } from './MindCloud';
import { ProjectBlueprint } from './ProjectBlueprint';
import { Marketplace } from './Marketplace';
import { GlassContainer } from '../ui/Layout/GlassContainer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

// --- Curated hardware project templates ---
const STATIC_TEMPLATES_DATA: Record<string, any> = {
    // Beginner projects.
    "Smart Plant Monitor": {
        project: { title: "Smart Plant Monitor", description: "Monitors soil moisture, light, and temp via WiFi.", estimated_cost_usd: 45, difficulty_stars: 1 },
        bom: [
            { name: "ESP32 Development Board", qty: 1, keywords: ["ESP32 Dev Kit"] },
            { name: "Capacitive Soil Moisture Sensor", qty: 1, keywords: ["Capacitive Soil Sensor"] },
            { name: "DHT22 Sensor", qty: 1, keywords: ["DHT22"] },
            { name: "LDR Light Sensor Module", qty: 1, keywords: ["LDR Sensor Module"] }
        ]
    },
    "Smart Trash Can": {
        project: { title: "Smart Trash Can", description: "Auto-opening lid with ultrasonic detection.", estimated_cost_usd: 40, difficulty_stars: 1 },
        bom: [
            { name: "Arduino Nano", qty: 1, keywords: ["Arduino Nano"] },
            { name: "HC-SR04 Ultrasonic Sensor", qty: 1, keywords: ["HC-SR04"] },
            { name: "SG90 Micro Servo", qty: 1, keywords: ["SG90 Servo"] },
            { name: "Battery Box 4xAA", qty: 1, keywords: ["AA Battery Holder"] }
        ]
    },
    "WiFi RGB Mood Light": {
        project: { title: "WiFi RGB Mood Light", description: "App-controlled ambient lighting system.", estimated_cost_usd: 50, difficulty_stars: 2 },
        bom: [
            { name: "ESP32 Development Board", qty: 1, keywords: ["ESP32"] },
            { name: "WS2812B LED Strip (1m)", qty: 1, keywords: ["WS2812B 1m"] },
            { name: "5V 2A Power Supply", qty: 1, keywords: ["5V 2A Power Supply"] },
            { name: "3D Printer Filament (White)", qty: 1, keywords: ["PLA Filament White"] }
        ]
    },
    // Intermediate projects.
    "2WD Line Follower Robot": {
        project: { title: "2WD Line Follower Robot", description: "Classic robot that follows lines and avoids obstacles.", estimated_cost_usd: 60, difficulty_stars: 2 },
        bom: [
            { name: "Arduino Uno R3", qty: 1, keywords: ["Arduino Uno"] },
            { name: "L298N Motor Driver", qty: 1, keywords: ["L298N"] },
            { name: "IR Sensor Array (5 Channel)", qty: 1, keywords: ["IR Sensor Array"] },
            { name: "Robot Chassis Kit 2WD", qty: 1, keywords: ["2WD Robot Chassis"] }
        ]
    },
    "Smart Pet Feeder": {
        project: { title: "Smart Pet Feeder", description: "Remote feeding system with portion control.", estimated_cost_usd: 75, difficulty_stars: 3 },
        bom: [
            { name: "ESP32 Development Board", qty: 1, keywords: ["ESP32"] },
            { name: "Continuous Rotation Servo", qty: 1, keywords: ["MG996R Servo"] },
            { name: "HX711 Load Cell", qty: 1, keywords: ["HX711 Load Cell"] },
            { name: "Power Supply Module", qty: 1, keywords: ["Breadboard Power Supply"] }
        ]
    },
    "Kitchen Assistant Display": {
        project: { title: "Kitchen Assistant Display", description: "Recipe display with ingredient weight tracking.", estimated_cost_usd: 85, difficulty_stars: 3 },
        bom: [
            { name: "Raspberry Pi 4", qty: 1, keywords: ["Raspberry Pi 4"] },
            { name: "7-inch Touch Screen", qty: 1, keywords: ["Raspberry Pi Touch Screen"] },
            { name: "Load Cell Weight Sensor", qty: 1, keywords: ["1kg Load Cell"] },
            { name: "Bamboo Cutting Board", qty: 1, keywords: ["Cutting Board"] }
        ]
    },
    "Greenhouse Control System": {
        project: { title: "Greenhouse Control System", description: "Auto watering, ventilation and lighting control.", estimated_cost_usd: 90, difficulty_stars: 3 },
        bom: [
            { name: "ESP32", qty: 1, keywords: ["ESP32"] },
            { name: "4-Channel Relay Module", qty: 1, keywords: ["4 Channel Relay 5V"] },
            { name: "Mini Water Pump", qty: 1, keywords: ["Submersible Pump 5V"] },
            { name: "DHT22 Sensor", qty: 1, keywords: ["DHT22"] }
        ]
    },
    "Desktop Air Monitor": {
        project: { title: "Desktop Air Monitor", description: "Real-time CO2 and PM2.5 monitoring display.", estimated_cost_usd: 80, difficulty_stars: 3 },
        bom: [
            { name: "ESP32", qty: 1, keywords: ["ESP32"] },
            { name: "PM2.5 Sensor (SDS011)", qty: 1, keywords: ["SDS011 Sensor"] },
            { name: "CO2 Sensor (MH-Z19)", qty: 1, keywords: ["MH-Z19 CO2"] },
            { name: "1.3 inch OLED Display", qty: 1, keywords: ["1.3 OLED I2C"] }
        ]
    },
    "Smart Sleep Monitor": {
        project: { title: "Smart Sleep Monitor", description: "Analyzes sleep quality via pressure and temp.", estimated_cost_usd: 65, difficulty_stars: 3 },
        bom: [
            { name: "ESP32-C3 Mini", qty: 1, keywords: ["ESP32-C3"] },
            { name: "Thin Film Pressure Sensor", qty: 1, keywords: ["Thin Film Pressure Sensor"] },
            { name: "DHT22", qty: 1, keywords: ["DHT22"] },
            { name: "LiPo Battery 3.7V", qty: 1, keywords: ["LiPo Battery 1000mAh"] }
        ]
    },
    // Advanced projects.
    "Robotic Arm (Education)": {
        project: { title: "Robotic Arm (Education)", description: "4-DOF robotic arm for STEM education.", estimated_cost_usd: 110, difficulty_stars: 4 },
        bom: [
            { name: "Arduino Mega 2560", qty: 1, keywords: ["Arduino Mega"] },
            { name: "MG996R Servo Motor", qty: 4, keywords: ["MG996R Servo"] },
            { name: "Robotic Arm Acrylic Kit", qty: 1, keywords: ["Robot Arm Kit Acrylic"] },
            { name: "Servo Driver PCA9685", qty: 1, keywords: ["PCA9685"] }
        ]
    },
    "LoRa Env Station": {
        project: { title: "LoRa Env Station", description: "Long-range remote environmental sensing.", estimated_cost_usd: 100, difficulty_stars: 4 },
        bom: [
            { name: "ESP32 LoRa (SX1276)", qty: 2, keywords: ["TTGO LoRa32"] },
            { name: "BME280 Sensor", qty: 1, keywords: ["BME280"] },
            { name: "Solar Panel 5V", qty: 1, keywords: ["Solar Panel 5V USB"] },
            { name: "18650 Battery", qty: 2, keywords: ["18650 Battery"] }
        ]
    },
    "Kids GPS Safety Watch": {
        project: { title: "Kids GPS Safety Watch", description: "Wearable with GPS tracking and SIM comms.", estimated_cost_usd: 100, difficulty_stars: 4 },
        bom: [
            { name: "ESP32 Mini", qty: 1, keywords: ["ESP32 Mini"] },
            { name: "NEO-6M GPS Module", qty: 1, keywords: ["NEO-6M GPS"] },
            { name: "SIM800L GSM Module", qty: 1, keywords: ["SIM800L"] },
            { name: "Small LiPo Battery", qty: 1, keywords: ["LiPo Battery 500mAh"] }
        ]
    },
    "AI Face ID Door Lock": {
        project: { title: "AI Face ID Door Lock", description: "Secure entry using facial recognition.", estimated_cost_usd: 95, difficulty_stars: 5 },
        bom: [
            { name: "ESP32-CAM Module", qty: 1, keywords: ["ESP32-CAM"] },
            { name: "ESP32-CAM MB USB", qty: 1, keywords: ["ESP32-CAM MB"] },
            { name: "Electric Solenoid Lock", qty: 1, keywords: ["12V Solenoid Lock"] },
            { name: "Relay Module 1-CH", qty: 1, keywords: ["5V Relay"] }
        ]
    },
    "EV Charging Controller": {
        project: { title: "EV Charging Controller", description: "Battery management and charging control.", estimated_cost_usd: 130, difficulty_stars: 5 },
        bom: [
            { name: "STM32 Development Board", qty: 1, keywords: ["STM32F103C8T6"] },
            { name: "AC Current Sensor (SCT-013)", qty: 1, keywords: ["SCT-013"] },
            { name: "Voltage Sensor Module", qty: 1, keywords: ["Voltage Sensor Module"] },
            { name: "High Power Relay 30A", qty: 1, keywords: ["30A Relay Module"] }
        ]
    },
    "Voice Home Center": {
        project: { title: "Voice Home Center", description: "Central voice command hub for smart home.", estimated_cost_usd: 120, difficulty_stars: 5 },
        bom: [
            { name: "Raspberry Pi 4 (4GB)", qty: 1, keywords: ["Raspberry Pi 4 4GB"] },
            { name: "ReSpeaker 4-Mic Array", qty: 1, keywords: ["ReSpeaker 4-Mic"] },
            { name: "5-inch Touch Display", qty: 1, keywords: ["Raspberry Pi 5 inch screen"] },
            { name: "Speaker 3W", qty: 1, keywords: ["Mini Speaker 3W"] }
        ]
    }
};

const CLASSIC_TEMPLATES = Object.values(STATIC_TEMPLATES_DATA).map(item => ({
    name: item.project.title,
    cost: item.project.estimated_cost_usd,
    diff: item.project.difficulty_stars,
    desc: item.project.description
}));

export const Dashboard: React.FC = () => {
    const { data: session, status } = useSession();
    const router = useRouter();
    const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';
    const userEmail = session?.user?.email;

    useEffect(() => {
        if (!isDemoMode && status === 'unauthenticated') router.push('/login');
    }, [isDemoMode, status, router]);

    // State
    const [viewState, setViewState] = useState<string>('home');
    const [lastView, setLastView] = useState<string>('home'); // Track the source view.

    const [showConfigModal, setShowConfigModal] = useState(false);
    const [showCustomModal, setShowCustomModal] = useState(false);

    const [pendingTags, setPendingTags] = useState<string[]>([]);
    const [customPrompt, setCustomPrompt] = useState("");
    const [budget, setBudget] = useState(100);
    const [skill, setSkill] = useState("intermediate");

    const [isProcessing, setIsProcessing] = useState(false);
    const [projectData, setProjectData] = useState<any>(null);
    const [offers, setOffers] = useState<any[]>([]);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const [myProjects, setMyProjects] = useState<any[]>([]);

    // Load User Projects
    useEffect(() => {
        if (isDemoMode) return;
        if (!userEmail) return;
        fetch(`${API_URL}/projects?user_email=${userEmail}&_t=${Date.now()}`)
            .then(res => res.json())
            .then(data => setMyProjects(data))
            .catch(err => console.error("Failed to load projects", err));
    }, [isDemoMode, userEmail, viewState]);

    const enterView = (view: string) => {
        setPendingTags([]);
        setCustomPrompt("");
        setProjectData(null);
        setOffers([]);
        setErrorMsg(null);
        setViewState(view);
    };

    // Reset the local development database.
    const handleResetDB = async () => {
        if (!confirm("⚠️ Are you sure you want to clear all cached data?\nThis will delete all crawl history and saved projects!")) return;

        setIsProcessing(true);
        if (isDemoMode) {
            setOffers([]);
            setProjectData(null);
            setMyProjects([]);
            setViewState('home');
            setIsProcessing(false);
            alert("Demo state reset.");
            return;
        }
        try {
            const res = await fetch(`${API_URL}/database`, { method: 'DELETE' });
            if (res.ok) {
                alert("Database reset successfully! You can search again immediately.");
                // Clear local UI state after the reset.
                setOffers([]);
                setProjectData(null);
                setMyProjects([]);
                setViewState('home');
            } else {
                alert("Reset failed. Please check backend logs.");
            }
        } catch {
            alert("Failed to connect to backend.");
        } finally {
            setIsProcessing(false);
        }
    };

    const launchTemplate = (templateName: string) => {
        setLastView('templates'); // Track the source view.
        setIsProcessing(true);
        setTimeout(() => {
            const staticData = STATIC_TEMPLATES_DATA[templateName];
            if (staticData) {
                setProjectData(staticData);
                setViewState('blueprint');
            } else {
                console.error("Missing template data for:", templateName);
                alert("Project data is under maintenance.");
            }
            setIsProcessing(false);
        }, 100);
    };

    const initiateFromTag = (tags: string[]) => {
        setPendingTags(tags);
        setCustomPrompt("");
        setShowConfigModal(true);
    };

    const initiateCustom = () => {
        if (!customPrompt.trim()) return;
        setShowCustomModal(false);
        setShowConfigModal(true);
    };

    const confirmAndGenerate = async () => {
        setLastView('home'); // Track the source view.
        setIsProcessing(true);
        setErrorMsg(null);
        try {
            if (isDemoMode) {
                const idea = customPrompt || pendingTags.join(' + ') || 'Creative Hardware';
                setProjectData({
                    project: {
                        title: `${idea} Concept`,
                        description: "A static demo concept. Run the backend with your own Gemini API key for AI-generated results.",
                        estimated_cost_usd: Math.min(budget, 68),
                        difficulty_stars: skill === 'beginner' ? 2 : skill === 'advanced' ? 4 : 3,
                        category: ["Demo"]
                    },
                    bom: [
                        { name: "ESP32 Development Board", qty: 1, keywords: ["ESP32 Dev Kit"] },
                        { name: "Sensor Module", qty: 2, keywords: ["Arduino sensor module"] },
                        { name: "Jumper Wire Kit", qty: 1, keywords: ["Dupont jumper wires"] }
                    ]
                });
                setShowConfigModal(false);
                setViewState('blueprint');
                return;
            }
            const payload: any = { budget_usd: budget, skill_level: skill };
            if (customPrompt) payload.custom_prompt = customPrompt;
            else payload.tags = pendingTags;

            const res = await fetch(`${API_URL}/synthesize`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || "Synthesis failed");
            }

            const data = await res.json();
            setProjectData(data);
            setShowConfigModal(false);
            setViewState('blueprint');
        } catch (e: any) {
            setErrorMsg(e.message);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleFindPrices = async () => {
        setViewState('marketplace');
        setIsProcessing(true);
        try {
            const partsToCrawl = projectData?.bom?.slice(0, 4) || [];
            if (isDemoMode) {
                setOffers(partsToCrawl.map((part: any, index: number) => ({
                    part_name: part.name,
                    title: `${part.name} — demo supplier listing`,
                    url: `https://www.amazon.com/s?k=${encodeURIComponent(part.keywords?.[0] || part.name)}`,
                    unit_price_usd: [12.99, 8.49, 6.99, 15.99][index] || 9.99,
                    rating: 4.5,
                    source: "Demo",
                    score: 0.9,
                    score_explanation: "Illustrative static result"
                })));
                return;
            }
            const res = await fetch(`${API_URL}/crawl`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ project_key: "ad_hoc", parts: partsToCrawl, max_per_part: 3 })
            });
            const data = await res.json();
            setOffers(data.offers || []);
        } catch {
            alert("Crawl Error. Backend running?");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleSaveProject = async () => {
        if (!projectData || !userEmail) return;
        try {
            const res = await fetch(`${API_URL}/projects`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_email: userEmail, data: projectData })
            });
            if (res.ok) alert("Project saved!");
        } catch { alert("Failed to save."); }
    };

    const deleteProject = async (id: number) => {
        if(!confirm("Delete this project?")) return;
        try {
            await fetch(`${API_URL}/projects/${id}`, { method: 'DELETE' });
            setMyProjects(myProjects.filter(p => p.id !== id));
        } catch { alert("Delete failed."); }
    };

    const loadSavedProject = (project: any) => {
        setLastView('myprojects'); // Track the source view.
        setOffers([]);
        setProjectData(project);
        setViewState('blueprint');
    };

    if (!isDemoMode && status === 'loading') return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-slate-300" size={40} /></div>;
    if (!isDemoMode && status === 'unauthenticated') return null;

    return (
        <main className="p-6 md:p-12 pb-40 space-y-8 max-w-7xl mx-auto animate-in fade-in duration-700 relative">

            {/* Database reset button */}
            <div className="absolute top-6 right-6 md:right-12 z-50">
                <button
                    onClick={handleResetDB}
                    className="flex items-center gap-2 px-3 py-2 bg-red-50 text-red-600 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors border border-red-100 shadow-sm"
                    title="Clear Database & Cache"
                >
                    <Trash2 size={14} />
                    <span className="hidden sm:inline">Reset DB</span>
                </button>
            </div>

            {/* Tabs */}
            {(viewState === 'home' || viewState === 'myprojects') && (
                <div className="flex justify-center mb-8 w-full">
                    <div className="bg-white p-1 rounded-full border border-gray-200 flex shadow-sm w-full sm:w-auto justify-between sm:justify-start overflow-hidden">
                        <button
                            onClick={() => enterView('home')}
                            className={`flex-1 sm:flex-none px-6 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap ${viewState === 'home' ? 'bg-slate-900 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
                        >
                            New Project
                        </button>
                        <button
                            onClick={() => enterView('myprojects')}
                            className={`flex-1 sm:flex-none px-6 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap ${viewState === 'myprojects' ? 'bg-slate-900 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
                        >
                            My Projects ({myProjects.length})
                        </button>
                    </div>
                </div>
            )}

            {/* HOME DASHBOARD */}
            {viewState === 'home' && (
                <div className="grid md:grid-cols-3 gap-6">
                    {/* AI Brainstorm */}
                    <GlassContainer onClick={() => enterView('mindcloud')} className="hover:border-blue-400/50 cursor-pointer group h-80 flex flex-col items-center text-center justify-center py-10 shadow-sm hover:shadow-xl transition-all hover:-translate-y-1">
                        <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                            <BrainCircuit size={40} className="text-slate-900 group-hover:text-blue-600 transition-colors duration-300" />
                        </div>
                        <h3 className="text-xl font-bold mb-2 text-slate-900 group-hover:text-blue-600 transition-colors">AI Brainstorm</h3>
                        <p className="text-slate-500 text-sm px-4 max-w-[200px]">Explore random, creative combinations.</p>
                    </GlassContainer>

                    {/* Custom Vision */}
                    <GlassContainer onClick={() => { setProjectData(null); setOffers([]); setShowCustomModal(true); }} className="hover:border-purple-400/50 cursor-pointer group h-80 flex flex-col items-center text-center justify-center py-10 shadow-sm hover:shadow-xl transition-all hover:-translate-y-1">
                        <div className="w-20 h-20 bg-purple-50 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                            <PenTool size={40} className="text-slate-900 group-hover:text-purple-600 transition-colors duration-300" />
                        </div>
                        <h3 className="text-xl font-bold mb-2 text-slate-900 group-hover:text-purple-600 transition-colors">Custom Vision</h3>
                        <p className="text-slate-500 text-sm px-4 max-w-[200px]">Describe your idea in plain English.</p>
                    </GlassContainer>

                    {/* Classic Templates */}
                    <GlassContainer onClick={() => enterView('templates')} className="hover:border-green-400/50 cursor-pointer group h-80 flex flex-col items-center text-center justify-center py-10 shadow-sm hover:shadow-xl transition-all hover:-translate-y-1">
                        <div className="w-20 h-20 bg-green-50 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                            <Layers size={40} className="text-slate-900 group-hover:text-green-600 transition-colors duration-300" />
                        </div>
                        <h3 className="text-xl font-bold mb-2 text-slate-900 group-hover:text-green-600 transition-colors">Classic Templates</h3>
                        <p className="text-slate-500 text-sm px-4 max-w-[200px]">Browse verified blueprints.</p>
                    </GlassContainer>
                </div>
            )}

            {/* TEMPLATE GALLERY */}
            {viewState === 'templates' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4">
                            <button onClick={() => setViewState('home')} className="p-2 rounded-full hover:bg-gray-200 transition-colors"><ArrowRight className="rotate-180" size={20}/></button>
                            <h2 className="text-2xl font-bold text-slate-900">Verified Templates ({CLASSIC_TEMPLATES.length})</h2>
                        </div>
                        <div className="text-sm text-slate-500 hidden md:block">Click 'Load' for instant BOM</div>
                    </div>

                    {isProcessing && (
                         <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/50 backdrop-blur-sm">
                            <Loader2 className="animate-spin text-slate-900" size={48} />
                         </div>
                    )}

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {CLASSIC_TEMPLATES.map((t, idx) => (
                            <GlassContainer key={idx} onClick={() => launchTemplate(t.name)} className="flex flex-col items-start hover:shadow-lg cursor-pointer transition-all p-6 bg-white/80 hover:border-green-300 group active:scale-95" >
                                <div className="flex justify-between w-full mb-4">
                                    <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Verified</span>
                                    <div className="flex text-yellow-400 text-xs">{"★".repeat(t.diff)}<span className="text-gray-200">{"★".repeat(5-t.diff)}</span></div>
                                </div>
                                <h3 className="text-lg font-bold mb-2 text-slate-900 group-hover:text-green-600 transition-colors line-clamp-1">{t.name}</h3>
                                <p className="text-slate-500 text-sm mb-6 flex-grow leading-relaxed line-clamp-2">{t.desc}</p>
                                <div className="flex justify-between items-center w-full mt-auto pt-4 border-t border-gray-100">
                                    <span className="font-mono font-bold text-slate-700">${t.cost}</span>
                                    <span className="text-sm font-bold text-primary-blue flex items-center gap-1 group-hover:translate-x-1 transition-transform">Load <ArrowRight size={14}/></span>
                                </div>
                            </GlassContainer>
                        ))}
                    </div>
                </div>
            )}

            {/* MIND CLOUD */}
            {viewState === 'mindcloud' && (
                 <div className="fade-in duration-500">
                    <div className="mb-4"><button onClick={() => setViewState('home')} className="flex items-center gap-2 text-slate-500 hover:text-slate-900"><ArrowRight className="rotate-180" size={18}/> Back</button></div>
                    <MindCloud onGenerate={initiateFromTag} isProcessing={false} />
                 </div>
            )}

            {/* PROJECT BLUEPRINT */}
            {viewState === 'blueprint' && projectData && (
                <div className="relative animate-in zoom-in-95 duration-500">
                    <div className="absolute top-0 right-0 z-10 flex gap-2">
                        <button onClick={handleSaveProject} className="flex items-center gap-2 px-4 py-2 bg-white/90 backdrop-blur border border-gray-200 rounded-lg shadow-sm text-sm font-semibold hover:bg-blue-50 hover:text-primary-blue transition-all hover:-translate-y-0.5"><Bookmark size={16} /> Save</button>
                        {/* Return to the view that opened the blueprint. */}
                        <button onClick={() => enterView(lastView)} className="p-2 bg-white/50 backdrop-blur border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-100 transition-all"><X size={20} /></button>
                    </div>
                    {/* Back follows the same source-view behavior. */}
                    <ProjectBlueprint data={projectData} onReset={() => enterView(lastView)} onFindPrices={handleFindPrices} />
                </div>
            )}

            {/* MARKETPLACE */}
            {viewState === 'marketplace' && (
                <>
                    <button onClick={() => setViewState('blueprint')} className="mb-4 flex items-center gap-2 text-slate-500 hover:text-primary-blue transition-colors"><ArrowRight className="rotate-180" size={18}/> Back to Blueprint</button>
                    <Marketplace offers={offers} isLoading={isProcessing} />
                </>
            )}

            {/* MY PROJECTS */}
            {viewState === 'myprojects' && (
                <div className="animate-in fade-in duration-500">
                    {myProjects.length === 0 ? (
                        <div className="text-center py-20 text-gray-400"><Layers size={48} className="mx-auto mb-4 opacity-20" /><p>No saved projects yet.</p></div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {myProjects.map((p) => (
                                <div key={p.id} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all relative group flex flex-col h-full">
                                    <div className="flex justify-between items-start mb-4">
                                        <span className="bg-blue-50 text-primary-blue text-xs font-bold px-2 py-1 rounded uppercase">{p.project.category?.[0] || "Project"}</span>
                                        <button onClick={(e) => {e.stopPropagation(); deleteProject(p.id);}} className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={16} /></button>
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900 mb-2 line-clamp-1">{p.project.title}</h3>
                                    <p className="text-sm text-gray-500 line-clamp-2 mb-6 flex-grow">{p.project.description}</p>
                                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
                                        <div className="flex items-center gap-2 text-xs text-gray-400 font-medium"><Calendar size={12} />{p.savedAt}</div>
                                        <button onClick={() => loadSavedProject(p)} className="text-sm font-bold text-primary-blue hover:underline flex items-center gap-1">Open <ArrowRight size={14} /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* MODALS */}
            {showCustomModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/20 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-lg w-full relative animate-in zoom-in-95 duration-200">
                        <button onClick={() => setShowCustomModal(false)} className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
                        <h3 className="text-2xl font-bold mb-2 text-slate-900">Describe your idea</h3>
                        <p className="text-slate-500 text-sm mb-6">E.g., "I want to build a self-watering plant pot with a screen."</p>
                        <textarea value={customPrompt} onChange={(e) => setCustomPrompt(e.target.value)} placeholder="Type your vision here..." className="w-full h-32 p-4 bg-gray-50 rounded-xl border border-gray-200 focus:border-primary-blue focus:ring-0 resize-none mb-6 text-slate-800" />
                        <button onClick={initiateCustom} disabled={!customPrompt.trim()} className="w-full bg-purple-600 text-white py-4 rounded-xl font-bold hover:bg-purple-700 transition-colors disabled:opacity-50">Next: Configure Settings</button>
                    </div>
                </div>
            )}

            {showConfigModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/20 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full relative animate-in zoom-in-95 duration-200">
                        <button onClick={() => setShowConfigModal(false)} className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
                        <h3 className="text-2xl font-bold mb-1 text-slate-900">Project Settings</h3>
                        <p className="text-slate-500 text-sm mb-6">Configure constraints for the AI Architect.</p>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-800 mb-2">Budget Limit (USD)</label>
                                <div className="flex items-center gap-4">
                                    <input type="range" min="10" max="500" step="10" value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-blue" />
                                    <span className="font-mono font-bold text-lg w-16 text-slate-900">${budget}</span>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-800 mb-2">Experience Level</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['beginner', 'intermediate', 'advanced'].map(lvl => (
                                        <button key={lvl} onClick={() => setSkill(lvl)} className={`py-2 text-sm rounded-xl font-medium border transition-all ${skill === lvl ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white border-gray-200 text-slate-500 hover:bg-gray-50'}`}>{lvl.charAt(0).toUpperCase() + lvl.slice(1)}</button>
                                    ))}
                                </div>
                            </div>
                            {errorMsg && (<div className="p-3 bg-red-50 border border-red-100 rounded-xl flex gap-3 items-start text-red-600 text-sm"><AlertTriangle size={18} className="shrink-0 mt-0.5" /><span>{errorMsg}</span></div>)}
                            <button onClick={confirmAndGenerate} disabled={isProcessing} className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-blue-600 transition-colors flex justify-center items-center gap-2">{isProcessing && <Loader2 className="animate-spin" />} Generate Blueprint</button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
};
