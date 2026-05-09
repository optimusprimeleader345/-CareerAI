import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { mockApi } from '../services/mockApi'

const B = {
    primary: '#2563EB', secondary: '#7C3AED', cyan: '#06B6D4',
    border: 'rgba(99,102,241,0.20)',
    bg: '#0F172A'
}

export default function CheckoutModal({ isOpen, onClose, user, onPaymentSuccess }) {
    const [step, setStep] = useState('plan') // plan | processing | success
    const [isProcessing, setIsProcessing] = useState(false)

    const handlePay = async () => {
        setIsProcessing(true)
        try {
            await mockApi.processPayment(user.id, 'pro_yearly', 299)
            setStep('success')
            onPaymentSuccess()
        } catch (err) {
            alert('Payment failed. Please try again.')
        } finally {
            setIsProcessing(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={onClose} className="absolute inset-0 bg-black/80 backdrop-blur-md" />

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative w-full max-w-lg rounded-[2.5rem] overflow-hidden"
                style={{ background: B.bg, border: `1px solid ${B.border}` }}>

                <div className="p-8 sm:p-10">
                    <AnimatePresence mode="wait">
                        {step === 'plan' && (
                            <motion.div key="plan" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                                <div className="text-center space-y-2">
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400 bg-cyan-400/10 px-3 py-1 rounded-full border border-cyan-400/30">
                                        Premium Upgrade
                                    </span>
                                    <h2 className="text-3xl font-black text-white">Unlock CareerAI Pro</h2>
                                    <p className="text-sm text-slate-400">Join 5,000+ students landing their dream roles.</p>
                                </div>

                                <div className="space-y-4">
                                    <div className="p-5 rounded-3xl border-2 border-blue-500/50 bg-blue-500/10 flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-blue-500 flex items-center justify-center text-2xl">🏆</div>
                                            <div>
                                                <p className="font-black text-white text-sm uppercase tracking-tight">Full Academic Access</p>
                                                <p className="text-[10px] text-blue-300 font-bold">Expires in 1 Year</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-2xl font-black text-white">₹299</p>
                                            <p className="text-[10px] text-slate-500 line-through">₹999</p>
                                        </div>
                                    </div>

                                    <ul className="grid grid-cols-2 gap-3">
                                        {[
                                            'Detailed ATS Fixes', '7 Resume Templates',
                                            'Unlimited Cover Letters', 'Recruiter Audit Panel',
                                            'JSON & PDF Exports', 'Priority AI Support'
                                        ].map(feat => (
                                            <li key={feat} className="flex items-center gap-2 text-[11px] font-bold text-slate-300">
                                                <span className="text-green-500">✓</span> {feat}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <button
                                    onClick={handlePay}
                                    disabled={isProcessing}
                                    className="w-full py-4 rounded-2xl text-white font-black text-sm tracking-wide transition-all shadow-lg active:scale-95 disabled:opacity-50"
                                    style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.secondary})` }}>
                                    {isProcessing ? 'Connecting to Secure Server...' : 'Pay with Razorpay / UPI →'}
                                </button>
                                <p className="text-[10px] text-center text-slate-500 font-bold uppercase tracking-widest">
                                    🔒 256-bit Secure Encryption
                                </p>
                            </motion.div>
                        )}

                        {step === 'success' && (
                            <motion.div key="success" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-10 space-y-6">
                                <div className="w-24 h-24 bg-green-500/20 text-green-500 rounded-full mx-auto flex items-center justify-center text-5xl">
                                    🎉
                                </div>
                                <div className="space-y-2">
                                    <h2 className="text-3xl font-black text-white">Welcome to Pro!</h2>
                                    <p className="text-sm text-slate-400">Your account has been upgraded successfully. All features are now unlocked.</p>
                                </div>
                                <button onClick={onClose} className="px-10 py-3 rounded-xl bg-white text-black font-black text-sm transition-all hover:bg-slate-200">
                                    Start Exploring
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    )
}
