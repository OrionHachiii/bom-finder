// frontend/app/page.tsx
'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
// Icons used throughout the landing page.
import { ArrowRight, Sparkles, BrainCircuit, PenTool, Layers, CheckCircle2, Cpu } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

export default function HomePage() {
  const { data: session } = useSession();
  const router = useRouter();
  const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 200]);
  const y2 = useTransform(scrollY, [0, 500], [0, -150]);

  const handleStart = () => {
    if (session || isDemoMode) {
      router.push('/dashboard');
    } else {
      router.push('/login');
    }
  };

  return (
    <div className="flex flex-col min-h-screen overflow-hidden bg-white selection:bg-blue-100">

      {/* --- SECTION 1: HERO --- */}
      <section className="relative pt-20 pb-20 md:pt-32 md:pb-32 px-6 max-w-7xl mx-auto w-full flex flex-col items-center text-center">
        {/* Parallax Blobs */}
        <motion.div style={{ y: y1 }} className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-blue-400/10 rounded-full blur-[120px] -z-10" />
        <motion.div style={{ y: y2 }} className="absolute top-[10%] left-[-10%] w-[500px] h-[500px] bg-purple-400/10 rounded-full blur-[120px] -z-10" />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="inline-flex items-center gap-2 mb-8 px-4 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-xs font-bold text-slate-600 tracking-widest uppercase shadow-sm hover:bg-white transition-colors">
          <Sparkles size={12} className="text-blue-500" /> BOM FINDER PRO 2.0
        </motion.div>

        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="text-6xl md:text-8xl font-black tracking-tighter text-slate-900 leading-[1.05] mb-8 max-w-5xl">
          Hardware Engineering, <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-br from-blue-600 via-violet-600 to-purple-500 pb-2">Reimagined by AI.</span>
        </motion.h1>

        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="text-xl md:text-2xl text-slate-500 max-w-2xl mx-auto leading-relaxed mb-12">
          Stop searching for parts manually. Tell our AI what you want to build, and get a verified, sourced, and priced Bill of Materials in seconds.
        </motion.p>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.3 }}>
          <button onClick={handleStart} className="group relative inline-flex items-center gap-3 bg-slate-900 text-white px-10 py-5 rounded-full font-bold text-lg shadow-2xl hover:shadow-blue-500/20 hover:-translate-y-1 transition-all duration-300 overflow-hidden">
            <span className="relative z-10">Start Now — It's Free</span>
            <ArrowRight className="relative z-10 group-hover:translate-x-1 transition-transform" />
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12" />
          </button>
          <p className="mt-4 text-xs text-slate-400 font-medium">No credit card required · Open Source</p>
        </motion.div>
      </section>

      {/* --- SECTION 2: THE CORE TRIAD --- */}
      <section className="py-24 px-6 bg-slate-50/50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
                <h2 className="text-3xl md:text-5xl font-bold text-slate-900 tracking-tight mb-4">Three Ways to Innovate</h2>
                <p className="text-lg text-slate-500">Choose the workflow that matches your inspiration.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
                <FeatureCard icon={BrainCircuit} color="text-blue-600" bg="bg-blue-50" title="AI Brainstorm" desc="Stuck on ideas? Let our Neural Engine generate creative project concepts based on random hardware combinations." tags={["Discovery", "Inspiration"]} delay={0} />
                <FeatureCard icon={PenTool} color="text-purple-600" bg="bg-purple-50" title="Custom Vision" desc="Know what you want? Describe it in plain English. 'I want a robot that chases my cat.' AI handles the rest." tags={["NLP", "Architecture"]} delay={0.2} />
                <FeatureCard icon={Layers} color="text-green-600" bg="bg-green-50" title="Classic Templates" desc="Start with verified, community-tested blueprints like 'Weather Station' or 'Line Follower' for guaranteed success." tags={["Verified", "Stable"]} delay={0.4} />
            </div>
        </div>
      </section>

      {/* --- SECTION 3: BENTO GRID (Details) --- */}
      <section className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">

            {/* Left: Text */}
            <motion.div
              initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
            >
              <div className="inline-block px-3 py-1 mb-6 rounded-lg bg-orange-50 text-orange-600 text-xs font-bold uppercase tracking-wider">Global Sourcing</div>
              <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 leading-tight">Real prices. <br/> Real inventory.</h2>
              <p className="text-lg text-slate-500 mb-8 leading-relaxed">We don't just hallucinate parts. Our crawler connects to <strong>Amazon</strong> and other major suppliers to find live pricing and stock status for your BOM.</p>
              <div className="space-y-4">
                <CheckItem text="Automatic part matching" />
                <CheckItem text="Budget optimization algorithms" />
                <CheckItem text="One-click purchase links" />
              </div>
            </motion.div>

            {/* Right: Visual (Glass Card Mockup) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, rotate: 3 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl blur-3xl opacity-20" />
              <div className="relative bg-white/80 backdrop-blur-xl border border-white/50 rounded-3xl p-8 shadow-2xl">
                <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
                    <div className="font-bold text-slate-900">Bill of Materials</div>
                    <div className="text-green-600 font-mono font-bold">$45.00</div>
                </div>
                {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-4 mb-4 last:mb-0 p-3 bg-white rounded-xl shadow-sm border border-slate-50">
                        <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center"><Cpu size={18} className="text-slate-400" /></div>
                        <div className="flex-1"><div className="h-2.5 bg-slate-200 rounded-full w-2/3 mb-2"></div><div className="h-2 bg-slate-100 rounded-full w-1/3"></div></div>
                        <div className="w-16 h-6 bg-blue-50 rounded-md"></div>
                    </div>
                ))}
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* --- SECTION 4: FINAL CTA --- */}
      <section className="py-24 px-6 bg-slate-900 text-white text-center relative overflow-hidden">
        <div className="relative z-10 max-w-3xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold mb-8">Ready to engineer the future?</h2>
            <p className="text-slate-400 text-xl mb-10">Join thousands of makers using AI to speed up their prototyping workflow.</p>
            <button onClick={handleStart} className="bg-white text-slate-900 px-10 py-4 rounded-full font-bold text-lg hover:bg-blue-50 transition-colors shadow-lg hover:shadow-white/20">Get Started Now</button>
        </div>
      </section>

    </div>
  );
}

// Helpers
function FeatureCard({ icon: Icon, title, desc, tags, color, bg, delay }: any) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay }} whileHover={{ y: -5 }}
            className="bg-white p-8 rounded-3xl border border-slate-100 shadow-lg hover:shadow-xl transition-all flex flex-col"
        >
            <div className={`w-14 h-14 ${bg} ${color} rounded-2xl flex items-center justify-center mb-6`}><Icon size={28} /></div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
            <p className="text-slate-500 leading-relaxed mb-6 flex-grow">{desc}</p>
            <div className="flex gap-2 mt-auto">{tags.map((tag: string) => (<span key={tag} className="px-3 py-1 bg-slate-50 text-slate-500 text-xs font-bold rounded-md uppercase tracking-wider border border-slate-100">{tag}</span>))}</div>
        </motion.div>
    )
}

function CheckItem({ text }: { text: string }) {
    return (
        <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center"><CheckCircle2 size={14} /></div>
            <span className="text-slate-700 font-medium">{text}</span>
        </div>
    )
}
