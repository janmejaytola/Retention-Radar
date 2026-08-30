import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Mail,
  Phone,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  Lock,
  ArrowLeft,
  KeyRound,
  Check,
  Building2,
  Activity,
  Zap,
  Info,
  TrendingDown,
  Radio,
  BarChart3,
  Cpu,
  Layers,
  Flame,
  ShieldAlert
} from 'lucide-react';
import { AuthUser } from '../types';

interface LoginPageProps {
  onLoginSuccess: (user: AuthUser) => void;
}

// Preset demo identities for rapid testing
const DEMO_PRESETS = [
  {
    name: 'Alex Chen',
    role: 'VP of Customer Success',
    identifier: 'alex.chen@retentionradar.io',
    type: 'email' as const,
    company: 'Acme Cloud Corp',
  },
  {
    name: 'Sarah Jenkins',
    role: 'Head of Client Retention',
    identifier: '+1 (555) 839-2041',
    type: 'phone' as const,
    company: 'Apex Logistics',
  },
  {
    name: 'Marcus Vance',
    role: 'Director of Customer Operations',
    identifier: 'm.vance@retentionsuite.com',
    type: 'email' as const,
    company: 'Novaware Software',
  },
];

/**
 * Note: OTP verification is simulated for demo purposes and is not connected
 * to a real SMS/email provider. Any 6-digit code or the generated demo code (e.g. 123456) is accepted.
 */
export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [step, setStep] = useState<'input' | 'otp'>('input');
  const [authType, setAuthType] = useState<'email' | 'phone'>('email');
  const [identifier, setIdentifier] = useState('alex.chen@retentionradar.io');
  const [selectedPresetName, setSelectedPresetName] = useState('Alex Chen');
  
  // OTP state (6 separate digit inputs)
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [simulatedCode, setSimulatedCode] = useState('123456');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(30);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // References to the 6 OTP input boxes
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Resend countdown timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 'otp' && resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, resendCooldown]);

  // Focus the first OTP box upon entering the OTP step
  useEffect(() => {
    if (step === 'otp') {
      setTimeout(() => {
        otpRefs.current[0]?.focus();
      }, 150);
    }
  }, [step]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // Step 1: Send OTP handler
  const handleSendOtp = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);

    const trimmed = identifier.trim();
    if (!trimmed) {
      setErrorMessage(authType === 'email' ? 'Please enter a valid work email address.' : 'Please enter a valid phone number.');
      return;
    }

    if (authType === 'email' && !trimmed.includes('@')) {
      setErrorMessage('Please enter a valid email containing "@".');
      return;
    }

    if (authType === 'phone' && trimmed.replace(/\D/g, '').length < 7) {
      setErrorMessage('Please enter a valid phone number with area code.');
      return;
    }

    setIsSendingOtp(true);
    
    // Simulate network delay and OTP generation
    setTimeout(() => {
      const code = '123456';
      setSimulatedCode(code);
      setOtpDigits(['', '', '', '', '', '']);
      setIsSendingOtp(false);
      setResendCooldown(30);
      setStep('otp');
      showToast(`Verification code generated: ${code}`);
    }, 600);
  };

  // Handle single digit changes with auto-advance
  const handleOtpChange = (index: number, value: string) => {
    setErrorMessage(null);
    const sanitized = value.replace(/\D/g, '');

    // If user typed or pasted multiple characters into a single box
    if (sanitized.length > 1) {
      handleOtpPaste(sanitized);
      return;
    }

    const newDigits = [...otpDigits];
    newDigits[index] = sanitized;
    setOtpDigits(newDigits);

    // Auto-advance to next input if digit entered
    if (sanitized && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  // Handle backspace navigation between boxes
  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!otpDigits[index] && index > 0) {
        // Move to previous box and clear it
        otpRefs.current[index - 1]?.focus();
        const newDigits = [...otpDigits];
        newDigits[index - 1] = '';
        setOtpDigits(newDigits);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  // Handle full 6-digit paste
  const handleOtpPaste = (pastedText: string) => {
    const digits = pastedText.replace(/\D/g, '').slice(0, 6).split('');
    if (digits.length > 0) {
      const newDigits = ['', '', '', '', '', ''];
      digits.forEach((d, idx) => {
        if (idx < 6) newDigits[idx] = d;
      });
      setOtpDigits(newDigits);
      const nextFocus = Math.min(digits.length, 5);
      otpRefs.current[nextFocus]?.focus();
    }
  };

  // Autofill demo OTP helper
  const handleAutofillDemoCode = () => {
    const digits = simulatedCode.split('');
    setOtpDigits(digits);
    setErrorMessage(null);
    otpRefs.current[5]?.focus();
  };

  // Step 2: Verify OTP handler
  const handleVerifyOtp = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const fullOtp = otpDigits.join('');

    if (fullOtp.length < 6) {
      setErrorMessage('Please enter all 6 digits of the verification code.');
      return;
    }

    setIsVerifying(true);
    setErrorMessage(null);

    // Simulated verification delay
    setTimeout(() => {
      setIsVerifying(false);

      const matchingPreset = DEMO_PRESETS.find(
        (p) => p.identifier.toLowerCase() === identifier.trim().toLowerCase()
      );

      const name = matchingPreset ? matchingPreset.name : (authType === 'email' ? identifier.split('@')[0].replace(/[._]/g, ' ') : 'CS Director');
      const formattedName = name.charAt(0).toUpperCase() + name.slice(1);
      const initials = formattedName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'CS';

      const user: AuthUser = {
        id: 'usr-' + Date.now().toString(36),
        identifier: identifier.trim(),
        type: authType,
        name: formattedName,
        role: matchingPreset ? matchingPreset.role : 'Customer Success Director',
        avatarInitials: initials,
        company: matchingPreset ? matchingPreset.company : 'Enterprise SaaS Corp',
        loginTime: new Date().toISOString(),
      };

      onLoginSuccess(user);
    }, 700);
  };

  // Resend OTP handler
  const handleResendOtp = () => {
    if (resendCooldown > 0) return;
    setResendCooldown(30);
    const newCode = Math.floor(100000 + Math.random() * 900000).toString();
    setSimulatedCode(newCode);
    setOtpDigits(['', '', '', '', '', '']);
    showToast(`New code generated: ${newCode}`);
    otpRefs.current[0]?.focus();
  };

  // Select quick identity preset
  const selectPreset = (preset: typeof DEMO_PRESETS[0]) => {
    setIdentifier(preset.identifier);
    setAuthType(preset.type);
    setSelectedPresetName(preset.name);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col lg:flex-row relative overflow-hidden font-sans selection:bg-teal-500 selection:text-white">
      {/* Floating Demo Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 right-6 z-50 bg-[#0f172a]/95 border border-teal-500/40 text-white px-4 py-2.5 rounded-2xl shadow-2xl backdrop-blur-md flex items-center gap-3 text-xs shadow-teal-500/10"
          >
            <div className="w-6 h-6 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <span className="font-medium text-slate-200">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* LEFT SIDE: ABSTRACT DATA-VISUALIZATION & TELEMETRY HERO   */}
      {/* ========================================================= */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-7/12 relative flex-col justify-between p-12 overflow-hidden bg-gradient-to-br from-[#070b14] via-[#0b1329] to-[#08192e] border-r border-slate-800/80">
        {/* Glowing Ambient Radial Backdrops */}
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-gradient-to-br from-teal-500/15 via-indigo-600/10 to-transparent blur-3xl pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-gradient-to-tl from-cyan-500/15 via-blue-600/10 to-transparent blur-3xl pointer-events-none" />

        {/* Ambient Grid overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b18_1px,transparent_1px),linear-gradient(to_bottom,#1e293b18_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] pointer-events-none" />

        {/* Top Branding Section on Left Column */}
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 bg-gradient-to-tr from-indigo-600 via-teal-500 to-cyan-400 rounded-2xl flex items-center justify-center shadow-lg shadow-teal-500/20 text-white ring-1 ring-white/20">
              <Radio className="w-5 h-5 animate-pulse text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight text-white font-heading">
                  Retention Radar
                </span>
                <span className="text-[10px] font-extrabold text-teal-300 bg-teal-950/80 px-2 py-0.5 rounded-full border border-teal-500/40 uppercase tracking-widest">
                  v2.5
                </span>
              </div>
              <span className="text-xs font-semibold text-teal-400 tracking-wide block uppercase text-[11px]">
                AI-powered retention intelligence
              </span>
            </div>
          </div>
        </div>

        {/* Center Graphic: Interactive Visual Radar & Live Signal Stream */}
        <div className="relative z-10 my-auto py-8 flex flex-col items-center">
          {/* Circular Radar Scan Graphic */}
          <div className="relative w-72 h-72 xl:w-88 xl:h-88 rounded-full border border-slate-700/50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs shadow-2xl">
            {/* Concentric rings */}
            <div className="absolute inset-6 rounded-full border border-slate-700/40" />
            <div className="absolute inset-16 rounded-full border border-slate-700/30" />
            <div className="absolute inset-28 rounded-full border border-slate-700/20" />
            
            {/* Axis lines */}
            <div className="absolute w-full h-[1px] bg-slate-700/30" />
            <div className="absolute h-full w-[1px] bg-slate-700/30" />

            {/* Scanning beam sweep */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
              className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,transparent_270deg,#14b8a620_330deg,#2dd4bf50_360deg)] pointer-events-none"
            />

            {/* Radar Center Beacon */}
            <div className="w-6 h-6 rounded-full bg-teal-500 text-white flex items-center justify-center shadow-lg shadow-teal-500/50 ring-4 ring-teal-500/20 z-10">
              <div className="w-2 h-2 rounded-full bg-white animate-ping" />
            </div>

            {/* Telemetry Blips on Radar (Simulated at-risk accounts) */}
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
              transition={{ repeat: Infinity, duration: 3 }}
              className="absolute top-12 right-14 w-3.5 h-3.5 rounded-full bg-rose-500 shadow-md shadow-rose-500/60 flex items-center justify-center"
              title="Apex Logistics (Risk 88)"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-white" />
            </motion.div>

            <motion.div
              animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ repeat: Infinity, duration: 3.5, delay: 0.8 }}
              className="absolute bottom-16 left-12 w-3 h-3 rounded-full bg-amber-500 shadow-md shadow-amber-500/50 flex items-center justify-center"
              title="OmniStack (Risk 64)"
            >
              <div className="w-1 h-1 rounded-full bg-white" />
            </motion.div>

            <motion.div
              animate={{ scale: [1, 1.1, 1], opacity: [0.6, 1, 0.6] }}
              transition={{ repeat: Infinity, duration: 4, delay: 1.5 }}
              className="absolute top-24 left-16 w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-md shadow-emerald-400/40"
              title="CloudScale (Risk 14)"
            />

            {/* Floating Highlight Card 1: Apex Logistics Risk Telemetry */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="absolute -top-6 -left-6 bg-[#0f172a]/90 backdrop-blur-md border border-slate-700/80 p-3.5 rounded-2xl shadow-xl shadow-black/40 text-left w-52"
            >
              <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-rose-400 mb-1">
                <span className="flex items-center gap-1">
                  <Flame className="w-3 h-3 text-rose-400" /> Apex Logistics
                </span>
                <span className="bg-rose-950/80 text-rose-300 px-1.5 py-0.5 rounded border border-rose-800/60">
                  Risk 88
                </span>
              </div>
              <div className="text-[11px] text-slate-300 font-medium leading-tight">
                -42% Seat Utilization Drop detected in week 8. Playbook ready.
              </div>
            </motion.div>

            {/* Floating Highlight Card 2: AI Churn Prevention Metric */}
            <motion.div
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="absolute -bottom-6 -right-6 bg-[#0f172a]/90 backdrop-blur-md border border-teal-500/40 p-3.5 rounded-2xl shadow-xl shadow-black/40 text-left w-56"
            >
              <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-teal-400 mb-1">
                <span className="flex items-center gap-1">
                  <Zap className="w-3 h-3 text-teal-400" /> Pipeline Saved
                </span>
                <span className="bg-teal-950/80 text-teal-300 px-1.5 py-0.5 rounded border border-teal-800/60 font-mono">
                  +$386k ARR
                </span>
              </div>
              <div className="text-[11px] text-slate-300 font-medium leading-tight">
                Proactive retention actions mitigating enterprise churn before renewal.
              </div>
            </motion.div>
          </div>

          {/* Value proposition badges */}
          <div className="grid grid-cols-3 gap-3 w-full max-w-lg mt-12">
            <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-800/80 p-3 rounded-2xl text-center">
              <span className="text-lg font-extrabold text-teal-400 font-heading block">8-Week</span>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Longitudinal Signals</span>
            </div>
            <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-800/80 p-3 rounded-2xl text-center">
              <span className="text-lg font-extrabold text-cyan-400 font-heading block">99.4%</span>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Predictive Telemetry</span>
            </div>
            <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-800/80 p-3 rounded-2xl text-center">
              <span className="text-lg font-extrabold text-indigo-400 font-heading block">6 SOP</span>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Auto Playbooks</span>
            </div>
          </div>
        </div>

        {/* Bottom Left Footer Guarantee */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 pt-6 border-t border-slate-800/80">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-400" />
            <span>End-to-End Enterprise Cryptographic Tokens</span>
          </div>
          <span className="text-slate-500 font-mono text-[11px]">SOC2 Type II • ISO 27001</span>
        </div>
      </div>

      {/* ========================================================= */}
      {/* RIGHT SIDE: REFINED SPLIT-SCREEN AUTHENTICATION FORM      */}
      {/* ========================================================= */}
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-10 lg:p-12 xl:p-16 relative bg-[#090e1a] z-10">
        {/* Subtle glowing corner highlight */}
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-gradient-to-b from-indigo-500/10 to-transparent blur-3xl pointer-events-none" />

        {/* Top Header on Form Column */}
        <div className="flex items-center justify-between">
          {/* Visible brand on mobile screens */}
          <div className="flex lg:hidden items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-tr from-indigo-600 via-teal-500 to-cyan-400 rounded-xl flex items-center justify-center text-white shadow-md shadow-teal-500/20">
              <Radio className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="text-base font-extrabold tracking-tight text-white font-heading block">
                Retention Radar
              </span>
              <span className="text-[10px] font-semibold text-teal-400 uppercase tracking-wide">
                AI-powered retention intelligence
              </span>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400 bg-slate-900/60 border border-slate-800/80 px-3 py-1.5 rounded-xl ml-auto">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-slate-300 font-medium">Telemetry Cluster Online</span>
          </div>
        </div>

        {/* Main Centered Form Container */}
        <div className="w-full max-w-md mx-auto my-auto py-8">
          <AnimatePresence mode="wait">
            {step === 'input' ? (
              /* ---------------- STEP 1: LOGIN FORM ---------------- */
              <motion.div
                key="step-input"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="space-y-6"
              >
                {/* Form Title & Tagline */}
                <div className="space-y-2">
                  <span className="text-xs font-extrabold uppercase tracking-widest text-teal-400 bg-teal-950/60 border border-teal-500/30 px-2.5 py-1 rounded-full inline-block">
                    Customer Success Portal
                  </span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-heading tracking-tight leading-tight">
                    Sign in to your account
                  </h1>
                  <p className="text-sm text-slate-400 font-medium">
                    Monitor telemetry signals, inspect churn risks, and automate retention workflows.
                  </p>
                </div>

                {/* Auth Mode Toggle (Work Email vs Mobile Phone) */}
                <div className="grid grid-cols-2 gap-2 bg-[#0d1527] p-1.5 rounded-2xl border border-slate-800/80 shadow-inner">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthType('email');
                      setIdentifier('alex.chen@retentionradar.io');
                      setErrorMessage(null);
                    }}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      authType === 'email'
                        ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-extrabold shadow-md shadow-teal-500/20'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Work Email</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthType('phone');
                      setIdentifier('+1 (555) 839-2041');
                      setErrorMessage(null);
                    }}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      authType === 'phone'
                        ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-extrabold shadow-md shadow-teal-500/20'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                    }`}
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Mobile Number</span>
                  </button>
                </div>

                {/* Form Inputs */}
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-300">
                      {authType === 'email' ? 'Work Email Address' : 'Mobile Phone Number'}
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                        {authType === 'email' ? (
                          <Mail className="w-4 h-4 text-teal-400" />
                        ) : (
                          <Phone className="w-4 h-4 text-teal-400" />
                        )}
                      </div>
                      <input
                        type={authType === 'email' ? 'email' : 'tel'}
                        value={identifier}
                        onChange={(e) => {
                          setIdentifier(e.target.value);
                          setErrorMessage(null);
                        }}
                        placeholder={
                          authType === 'email'
                            ? 'name@company.com'
                            : '+1 (555) 000-0000'
                        }
                        className="w-full pl-10 pr-4 py-3.5 bg-[#0d1527] border border-slate-800 rounded-2xl text-sm font-medium text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-teal-500/60 focus:border-teal-400 focus:shadow-[0_0_20px_rgba(20,184,166,0.2)] transition-all"
                        autoFocus
                      />
                    </div>
                    {errorMessage && (
                      <p className="text-xs text-rose-400 font-medium flex items-center gap-1 mt-1">
                        <span>⚠️</span> {errorMessage}
                      </p>
                    )}
                  </div>

                  {/* Send OTP CTA with Soft Glow & Micro-interaction */}
                  <motion.button
                    type="submit"
                    disabled={isSendingOtp}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-3.5 px-4 bg-gradient-to-r from-teal-500 via-teal-400 to-cyan-400 hover:from-teal-400 hover:to-cyan-300 text-slate-950 font-extrabold text-sm rounded-2xl transition-all shadow-lg shadow-teal-500/25 hover:shadow-teal-500/40 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSendingOtp ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                        <span>Sending Security OTP...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Verification OTP</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </motion.button>
                </form>

                {/* 1-Click Quick Demo Role Presets */}
                <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      <span>Instant Demo Roles:</span>
                    </span>
                    <span className="text-slate-500 text-[11px]">1-click login</span>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {DEMO_PRESETS.map((preset) => {
                      const isSelected = identifier === preset.identifier;
                      return (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => selectPreset(preset)}
                          className={`w-full p-2.5 rounded-xl text-left text-xs transition-all flex items-center justify-between cursor-pointer active:scale-[0.99] ${
                            isSelected
                              ? 'bg-teal-950/50 border border-teal-500/50 text-teal-200 shadow-sm shadow-teal-500/10'
                              : 'bg-[#0d1527]/70 border border-slate-800/80 text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            <span className="w-7 h-7 rounded-lg bg-slate-800 text-teal-300 font-extrabold flex items-center justify-center text-xs shrink-0 border border-slate-700">
                              {preset.name.split(' ').map((n) => n[0]).join('')}
                            </span>
                            <div className="truncate">
                              <span className="font-bold text-slate-200 block truncate font-heading">
                                {preset.name}
                              </span>
                              <span className="text-[11px] text-slate-400 block truncate">
                                {preset.role} • {preset.company}
                              </span>
                            </div>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-teal-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Footer security note */}
                <div className="text-center text-xs text-slate-500 font-medium pt-1">
                  <span>Protected by Enterprise 2FA • </span>
                  <span className="text-teal-400/90 font-semibold">Gemini Telemetry AI</span>
                </div>
              </motion.div>
            ) : (
              /* ---------------- STEP 2: 6-DIGIT OTP VERIFICATION ---------------- */
              <motion.div
                key="step-otp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="space-y-6"
              >
                {/* Back button & Heading */}
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('input');
                      setErrorMessage(null);
                    }}
                    className="text-xs font-bold text-slate-400 hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Change {authType === 'email' ? 'Email' : 'Number'}</span>
                  </button>

                  <h2 className="text-3xl font-extrabold text-white font-heading tracking-tight">
                    Enter 6-Digit Code
                  </h2>
                  <p className="text-sm text-slate-400 font-medium">
                    We sent a security token to{' '}
                    <strong className="text-teal-300 font-bold">{identifier}</strong>
                  </p>
                </div>

                {/* Demo Helper Banner for Easy Testing */}
                <div className="p-3.5 rounded-2xl bg-teal-950/50 border border-teal-500/40 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <KeyRound className="w-4 h-4 text-teal-400 shrink-0" />
                    <div>
                      <span className="text-slate-300 block font-medium">Simulated Code:</span>
                      <strong className="text-teal-300 font-mono text-sm font-bold tracking-widest">
                        {simulatedCode}
                      </strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleAutofillDemoCode}
                    className="px-3 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-xs shadow-sm transition-all cursor-pointer active:scale-95 shrink-0"
                  >
                    Autofill Code
                  </button>
                </div>

                {/* 6 Individual Digit Input Boxes */}
                <form onSubmit={handleVerifyOtp} className="space-y-5">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-300 text-center">
                      Security Passcode
                    </label>
                    <div className="flex items-center justify-center gap-2 sm:gap-2.5">
                      {otpDigits.map((digit, index) => (
                        <input
                          key={index}
                          ref={(el) => (otpRefs.current[index] = el)}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleOtpChange(index, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(index, e)}
                          className={`w-11 h-14 sm:w-12 sm:h-15 text-center text-xl font-extrabold rounded-2xl bg-[#0d1527] border transition-all font-mono focus:outline-none ${
                            digit
                              ? 'border-teal-500 text-teal-200 bg-teal-950/40 ring-2 ring-teal-500/40 shadow-[0_0_15px_rgba(20,184,166,0.25)]'
                              : 'border-slate-800 text-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/40'
                          }`}
                        />
                      ))}
                    </div>
                    {errorMessage && (
                      <p className="text-xs text-rose-400 font-medium text-center flex items-center justify-center gap-1 mt-2">
                        <span>⚠️</span> {errorMessage}
                      </p>
                    )}
                  </div>

                  {/* Verify & Launch Button */}
                  <motion.button
                    type="submit"
                    disabled={isVerifying}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-extrabold text-sm rounded-2xl transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isVerifying ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                        <span>Verifying Security Token...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4 text-slate-950" />
                        <span>Verify & Enter Dashboard</span>
                      </>
                    )}
                  </motion.button>
                </form>

                {/* Resend OTP & Countdown */}
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Didn't receive the code?</span>
                  {resendCooldown > 0 ? (
                    <span className="text-slate-500 font-medium">
                      Resend in <strong className="text-teal-400 font-mono">0:{resendCooldown < 10 ? `0${resendCooldown}` : resendCooldown}</strong>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      className="text-teal-400 hover:text-teal-300 font-bold underline transition-colors cursor-pointer"
                    >
                      Resend OTP Now
                    </button>
                  )}
                </div>

                {/* Disclaimer note */}
                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-500 flex items-start gap-2">
                  <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>
                    Note: OTP is simulated for demo purposes and not connected to a real SMS/email provider. Any 6 digits or 123456 will be validated.
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Form Footer */}
        <div className="text-center sm:text-left text-xs text-slate-500 pt-6 border-t border-slate-800/80">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>© 2026 Retention Radar, Inc. All rights reserved.</span>
            <div className="flex items-center gap-3 text-slate-400">
              <span className="hover:text-slate-200 cursor-pointer">Privacy</span>
              <span>•</span>
              <span className="hover:text-slate-200 cursor-pointer">Security</span>
              <span>•</span>
              <span className="hover:text-slate-200 cursor-pointer">Docs</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
