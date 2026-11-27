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
import { ClipLoader } from "react-spinners"
import { useDispatch } from 'react-redux';
import { setUserData } from '../redux/userSlice';
import { FaGem, FaHandshake, FaHouse } from "react-icons/fa6";
import logoImg from '../assets/soni-logo.png';

const features = [
    { Icon: FaGem, title: "Premium Quality" },
    { Icon: FaHandshake, title: "Trusted Dealer" },
    { Icon: FaHouse, title: "Stylish Spaces" },
]

const roles = [
    { value: "user", label: "User" },
    { value: "owner", label: "Owner" },
    { value: "deliveryBoy", label: "Rider" },
]

const inputClass = "w-full rounded-xl border border-[#e8e0cf] bg-white px-4 py-3 text-base sm:text-sm font-semibold text-[#161616] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#b8862b] focus:border-transparent transition-all"
const labelClass = "block text-[11px] font-black uppercase tracking-wide text-slate-700 mb-1.5"

function SignUp() {
    const [showPassword, setShowPassword] = useState(false)
    const [role, setRole] = useState("user")
    const navigate = useNavigate()
    const [fullName, setFullName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [mobile, setMobile] = useState("")
    const [err, setErr] = useState("")
    const [loading, setLoading] = useState(false)
    const [googleLoading, setGoogleLoading] = useState(false)
    const dispatch = useDispatch()
    const busy = loading || googleLoading

    const isValidMobile = /^\d{10}$/.test(mobile)

    const handleSignUp = async (e) => {
        e.preventDefault()
        if (busy) return
        if (!fullName.trim() || !email.trim() || !password) {
            return setErr("Please fill all the fields")
        }
        if (!isValidMobile) {
            return setErr("Enter a valid 10-digit mobile number")
        }
        if (password.length < 6) {
            return setErr("Password must be at least 6 characters")
        }
        setErr("")
        setLoading(true)
        try {
            const result = await axios.post(`${serverUrl}/api/auth/signup`, {
                fullName: fullName.trim(), email: email.trim(), password, mobile, role
            }, { withCredentials: true })
            setLoading(false)
            dispatch(setUserData(result.data))
        } catch (error) {
            setErr(error?.response?.data?.message || "Sign up failed. Please try again.")
            setLoading(false)
        }
    }

    const handleGoogleAuth = async () => {
        if (busy) return
        if (!isValidMobile) {
            return setErr("Enter a 10-digit mobile number before Google Sign Up")
        }
        setErr("")
        setGoogleLoading(true)
        const provider = new GoogleAuthProvider()
        try {
            const result = await signInWithPopup(auth, provider)
            const { data } = await axios.post(`${serverUrl}/api/auth/google-auth`, {
                fullName: result.user.displayName,
                email: result.user.email,
                role,
                mobile
            }, { withCredentials: true })
            setGoogleLoading(false)
            dispatch(setUserData(data))
        } catch (error) {
            console.log(error)
            setErr(error?.response?.data?.message || "Google authentication failed")
            setGoogleLoading(false)
        }
    }

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-white via-[#f8f4ec] to-[#efe6d3] p-3 sm:p-6 selection:bg-[#b8862b]/30">
            <div className="w-full max-w-md lg:max-w-5xl grid grid-cols-1 lg:grid-cols-2 overflow-hidden rounded-3xl bg-white border border-[#b8862b]/25 shadow-2xl shadow-[#8a621b]/15">

                {/* Brand Panel */}
                <aside className="relative isolate overflow-hidden bg-gradient-to-br from-white via-[#fbf8f2] to-[#f1e9d8] flex flex-col items-center justify-center text-center px-5 py-8 lg:px-10 lg:py-28">
                    {/* Top Curve */}
                    <svg className="hidden lg:block absolute top-0 left-0 w-full h-24 -z-10" viewBox="0 0 500 100" preserveAspectRatio="none" aria-hidden="true">
                        <path d="M0 0H330C210 12 90 38 0 100Z" fill="#1c1d21" />
                        <path d="M330 0C210 12 90 38 0 100" fill="none" stroke="#c8962e" strokeWidth="7" />
                    </svg>

                    <img src={logoImg} alt="Soni Tiles - Premium Tiles, Premium Living" className="w-full max-w-[300px] sm:max-w-sm h-auto" />

                    <div className="mt-6 lg:mt-10 w-24 h-1 rounded-full bg-gradient-to-r from-[#e0b54f] to-[#8a621b]" />

                    <ul className="mt-5 lg:mt-8 w-full grid grid-cols-3 divide-x divide-[#b8862b]/40">
                        {features.map(({ Icon, title }) => (
                            <li key={title} className="flex flex-col items-center gap-2 px-2">
                                <Icon size={22} className="text-[#1c1d21]" />
                                <span className="text-[11px] sm:text-xs font-bold text-slate-700">{title}</span>
                            </li>
                        ))}
                    </ul>

                    {/* Bottom Curve */}
                    <svg className="hidden lg:block absolute bottom-0 left-0 w-full h-24 -z-10" viewBox="0 0 500 100" preserveAspectRatio="none" aria-hidden="true">
                        <path d="M0 20C150 0 270 90 500 100H0Z" fill="#1c1d21" />
                        <path d="M0 20C150 0 270 90 500 100" fill="none" stroke="#c8962e" strokeWidth="7" />
                    </svg>
                </aside>

                {/* Form Panel */}
                <main className="relative min-w-0 px-5 py-7 sm:p-10 border-t-4 lg:border-t-0 lg:border-l-4 border-[#c8962e]">
                    <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#161616]">
                        Join Soni <span className="text-[#b8862b]">Tiles</span>
                    </h1>
                    <p className="mt-1 mb-6 text-xs font-semibold text-slate-500">
                        Create your account to get started
                    </p>

                    {err && (
                        <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-center text-xs font-bold text-red-600">
                            {err}
                        </div>
                    )}

                    <form onSubmit={handleSignUp} noValidate className="space-y-4">
                        <div>
                            <label htmlFor="fullName" className={labelClass}>Full Name</label>
                            <input
                                id="fullName"
                                type="text"
                                className={inputClass}
                                placeholder="John Doe"
                                onChange={(e) => setFullName(e.target.value)}
                                value={fullName}
                                autoComplete="name"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="email" className={labelClass}>Email Address</label>
                            <input
                                id="email"
                                type="email"
                                className={inputClass}
                                placeholder="name@example.com"
                                onChange={(e) => setEmail(e.target.value)}
                                value={email}
                                autoComplete="email"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="mobile" className={labelClass}>Mobile Number</label>
                            <input
                                id="mobile"
                                type="tel"
                                className={inputClass}
                                placeholder="Enter 10-digit number"
                                onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                value={mobile}
                                inputMode="numeric" autoComplete="tel-national"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="password" className={labelClass}>Password</label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    className={`${inputClass} pr-12`}
                                    placeholder="••••••••"
                                    onChange={(e) => setPassword(e.target.value)}
                                    value={password}
                                    autoComplete="new-password"
                                    required
                                />
                                <button
                                    type="button"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-[#8a621b] cursor-pointer"
                                    onClick={() => setShowPassword(prev => !prev)}
                                >
                                    {showPassword ? <FaRegEyeSlash size={16} /> : <FaRegEye size={16} />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <p className={labelClass}>Select Your Role</p>
                            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#f4efe3] p-1.5">
                                {roles.map(({ value, label }) => (
                                    <button
                                        key={value}
                                        type="button"
                                        aria-pressed={role === value}
                                        className={`rounded-lg py-2.5 text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${role === value
                                            ? "bg-[#1c1d21] text-[#e0b54f] shadow-md"
                                            : "text-slate-600 hover:bg-white"}`}
                                        onClick={() => setRole(value)}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full flex items-center justify-center rounded-xl bg-gradient-to-r from-[#e0b54f] to-[#a9771f] py-3.5 text-sm font-black uppercase tracking-wider text-[#161616] shadow-lg shadow-[#b8862b]/25 transition-all hover:brightness-105 active:scale-[0.98] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                            disabled={busy}
                        >
                            {loading ? <ClipLoader size={18} color="#161616" /> : "Sign Up"}
                        </button>
                    </form>

                    <div className="my-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        <span className="h-px flex-1 bg-[#e8e0cf]" />
                        Or
                        <span className="h-px flex-1 bg-[#e8e0cf]" />
                    </div>

                    <button
                        type="button"
                        className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#e8e0cf] bg-white px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-700 transition-all hover:border-[#b8862b] hover:bg-[#fbf8f2] active:scale-[0.98] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                        onClick={handleGoogleAuth}
                        disabled={busy}
                    >
                        {googleLoading ? <ClipLoader size={18} color="#b8862b" /> : (
                            <>
                                <FcGoogle size={18} />
                                <span>Sign up with Google</span>
                            </>
                        )}
                    </button>

                    <p className="mt-6 text-center text-xs font-bold text-slate-500">
                        Already have an account?{' '}
                        <button
                            type="button"
                            className="font-black text-[#8a621b] hover:underline cursor-pointer"
                            onClick={() => navigate("/signin")}
                        >
                            Sign In
                        </button>
                    </p>
                </main>
            </div>
        </div>
    )
}

export default SignUp