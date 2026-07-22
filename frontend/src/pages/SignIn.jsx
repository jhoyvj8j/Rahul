import React from 'react'
import { useState } from 'react';
import { FaRegEye } from "react-icons/fa";
import { FaRegEyeSlash } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { useNavigate } from 'react-router-dom';
import axios from "axios"
import { serverUrl } from '../App';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../../firebase';
import { ClipLoader } from 'react-spinners';
import { useDispatch } from 'react-redux';
import { setUserData } from '../redux/userSlice';

function SignIn() {
    // 🎨 Next Level Yellow & White System Colors
    const primaryColor = "#f59e0b"; // Premium Amber/Yellow
    const hoverColor = "#d97706";
    const bgColor = "#fafafa"; // Soft clean surface white
    
    const [showPassword, setShowPassword] = useState(false)
    const navigate = useNavigate()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [err, setErr] = useState("")
    const [loading, setLoading] = useState(false)
    const dispatch = useDispatch()

    const handleSignIn = async () => {
        setLoading(true)
        try {
            const result = await axios.post(`${serverUrl}/api/auth/signin`, {
                email, password
            }, { withCredentials: true })
            dispatch(setUserData(result.data))
            setErr("")
            setLoading(false)
        } catch (error) {
            setErr(error?.response?.data?.message)
            setLoading(false)
        }
    }

    const handleGoogleAuth = async () => {
        setErr("")
        const provider = new GoogleAuthProvider()
        try {
            const result = await signInWithPopup(auth, provider)
            const { data } = await axios.post(`${serverUrl}/api/auth/google-auth`, {
                email: result.user.email,
            }, { withCredentials: true })
            dispatch(setUserData(data))
        } catch (error) {
            console.log(error)
            setErr("Google authentication failed")
        }
    }

    return (
        <div className='min-h-screen w-full flex items-center justify-center p-4 selection:bg-amber-200' style={{ backgroundColor: bgColor }}>
            {/* Main Auth Card Container */}
            <div className="bg-white rounded-3xl shadow-sm w-full max-w-md p-8 border border-slate-100 relative overflow-hidden transition-all duration-300 hover:shadow-md">
                {/* Top dynamic color accent bar */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-yellow-400 to-amber-500" />
                
                <h1 className="text-3xl font-black mb-1 tracking-tight text-slate-900">
                    Vingo<span className="text-amber-500">.</span>
                </h1>
                <p className='text-xs font-semibold text-slate-400 mb-6 uppercase tracking-wider'>
                    Sign In to your account to continue
                </p>

                {err && (
                    <div className='p-3 bg-red-50 border border-red-100 text-red-600 font-bold text-xs rounded-xl text-center mb-4 transition-all duration-200'>
                        *{err}
                    </div>
                )}

                <div className="space-y-4">
                    {/* Email Input */}
                    <div>
                        <label htmlFor="email" className='block text-xs font-black text-slate-700 uppercase tracking-wide mb-1.5'>Email Address</label>
                        <input 
                            type="email" 
                            className='w-full border border-slate-200 bg-slate-50/30 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white focus:border-transparent transition-all' 
                            placeholder='name@example.com' 
                            onChange={(e) => setEmail(e.target.value)} 
                            value={email} 
                            required
                        />
                    </div>

                    {/* Password Input */}
                    <div>
                        <label htmlFor="password" className='block text-xs font-black text-slate-700 uppercase tracking-wide mb-1.5'>Password</label>
                        <div className='relative'>
                            <input 
                                type={showPassword ? "text" : "password"} 
                                className='w-full border border-slate-200 bg-slate-50/30 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white focus:border-transparent transition-all pr-10' 
                                placeholder='••••••••' 
                                onChange={(e) => setPassword(e.target.value)} 
                                value={password} 
                                required
                            />
                            <button 
                                type="button"
                                className='absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer focus:outline-none' 
                                onClick={() => setShowPassword(prev => !prev)}
                            >
                                {!showPassword ? <FaRegEye size={16} /> : <FaRegEyeSlash size={16} />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Forgot Password Link styled dynamically */}
                <div 
                    className='text-right mt-2 mb-5 text-xs font-black uppercase tracking-wider transition-colors hover:underline cursor-pointer' 
                    style={{ color: primaryColor }}
                    onClick={() => navigate("/forgot-password")}
                >
                    Forgot Password?
                </div>

                {/* Primary Core Action Button */}
                <button 
                    className='w-full font-black text-xs uppercase tracking-wider py-3 rounded-xl transition-all duration-200 shadow-sm active:scale-98 cursor-pointer flex items-center justify-center'
                    style={{ backgroundColor: primaryColor, color: "#0f172a" }} 
                    onClick={handleSignIn} 
                    disabled={loading}
                >
                    {loading ? <ClipLoader size={18} color='#0f172a' /> : "Sign In"}
                </button>

                {/* Context Native Divider */}
                <div className="relative my-5">
                    <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div>
                    <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest"><span className="bg-white px-3 text-slate-400">Or</span></div>
                </div>

                {/* OAuth Integration Grid Element */}
                <button 
                    className='w-full flex items-center justify-center gap-2 border border-slate-200 bg-white rounded-xl px-4 py-2.5 font-bold text-xs uppercase tracking-wider text-slate-700 transition-all duration-200 hover:bg-slate-50 hover:border-slate-300 active:scale-98 cursor-pointer shadow-2xs' 
                    onClick={handleGoogleAuth}
                >
                    <FcGoogle size={18} />
                    <span>Sign In with Google</span>
                </button>

                {/* Redirection Navigation Text */}
                <p className='text-center mt-6 text-xs font-bold text-slate-500'>
                    Want to create a new account?{' '}
                    <span 
                        className='cursor-pointer font-black hover:underline transition-all' 
                        style={{ color: primaryColor }} 
                        onClick={() => navigate("/signup")}
                    >
                        Sign Up
                    </span>
                </p>
            </div>
        </div>
    )
}

export default SignIn