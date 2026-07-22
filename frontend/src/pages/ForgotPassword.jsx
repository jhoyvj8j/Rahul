import axios from 'axios';
import React, { useState } from 'react'
import { IoIosArrowRoundBack } from "react-icons/io";
import { useNavigate } from 'react-router-dom';
import { serverUrl } from '../App';
import { ClipLoader } from 'react-spinners';

function ForgotPassword() {
  // 🎨 Premium Amber/Yellow & Clean White Palette
  const primaryColor = "#f59e0b"; 
  const hoverColor = "#d97706";
  const bgColor = "#fafafa";

  const [step, setStep] = useState(1)
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [err, setErr] = useState("")
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const handleSendOtp = async () => {
    setLoading(true)
    try {
      const result = await axios.post(`${serverUrl}/api/auth/send-otp`, { email }, { withCredentials: true })
      console.log(result)
      setErr("")
      setStep(2)
      setLoading(false)
    } catch (error) {
       setErr(error?.response?.data?.message || "Something went wrong")
       setLoading(false)
    }
  }

  const handleVerifyOtp = async () => {
    setLoading(true)
    try {
      const result = await axios.post(`${serverUrl}/api/auth/verify-otp`, { email, otp }, { withCredentials: true })
      console.log(result)
      setErr("")
      setStep(3)
      setLoading(false)
    } catch (error) {
        setErr(error?.response?.data?.message || "Invalid OTP")
        setLoading(false)
    }
  }

  const handleResetPassword = async () => {
    if (newPassword !== confirmPassword) {
      setErr("Passwords do not match!")
      return;
    }
    setLoading(true)
    try {
      const result = await axios.post(`${serverUrl}/api/auth/reset-password`, { email, newPassword }, { withCredentials: true })
      setErr("")
      console.log(result)
      setLoading(false)
      navigate("/signin")
    } catch (error) {
       setErr(error?.response?.data?.message || "Reset failed")
       setLoading(false)
    }
  }

  return (
    <div className='flex w-full items-center justify-center min-h-screen p-4 selection:bg-amber-200' style={{ backgroundColor: bgColor }}>
      
      {/* Main Auth Card Container */}
      <div className='bg-white rounded-3xl shadow-sm w-full max-w-md p-8 border border-slate-100 relative overflow-hidden transition-all duration-300 hover:shadow-md'>
        
        {/* Top decorative theme accent line */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-yellow-400 to-amber-500" />

        {/* Header Section */}
        <div className='flex items-center gap-3 mb-6'>
          <button 
            type="button"
            className='p-1 rounded-lg hover:bg-slate-100 transition-colors text-slate-800 cursor-pointer focus:outline-none'
            onClick={() => navigate("/signin")}
          >
            <IoIosArrowRoundBack size={28} />
          </button>
          <div>
            <h1 className='text-xl font-black tracking-tight text-slate-900'>Account Recovery</h1>
            <p className='text-[10px] font-bold text-slate-400 uppercase tracking-wider'>Step {step} of 3</p>
          </div>
        </div>

        {/* Global Error Banner */}
        {err && (
          <div className='p-3 bg-red-50 border border-red-100 text-red-600 font-bold text-xs rounded-xl text-center mb-4 transition-all duration-200'>
              *{err}
          </div>
        )}

        {/* STEP 1: Email Request */}
        {step === 1 && (
          <div className="space-y-4">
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
            
            <button 
              className='w-full font-black text-xs uppercase tracking-wider py-3 rounded-xl transition-all duration-200 shadow-sm active:scale-98 cursor-pointer flex items-center justify-center mt-2'
              style={{ backgroundColor: primaryColor, color: "#0f172a" }} 
              onClick={handleSendOtp} 
              disabled={loading}
            >
              {loading ? <ClipLoader size={18} color='#0f172a' /> : "Send OTP"}
            </button>
          </div>
        )}

        {/* STEP 2: OTP Verification */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label htmlFor="otp" className='block text-xs font-black text-slate-700 uppercase tracking-wide mb-1.5'>One-Time Password (OTP)</label>
              <input 
                type="text" 
                maxLength={6}
                className='w-full border border-slate-200 bg-slate-50/30 rounded-xl px-3.5 py-2.5 text-sm font-bold tracking-widest text-center focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white focus:border-transparent transition-all' 
                placeholder='••••••' 
                onChange={(e) => setOtp(e.target.value)} 
                value={otp} 
                required
              />
              <p className="text-[11px] text-slate-400 font-medium mt-1.5 text-center">We sent a verification code to your email.</p>
            </div>
            
            <button 
              className='w-full font-black text-xs uppercase tracking-wider py-3 rounded-xl transition-all duration-200 shadow-sm active:scale-98 cursor-pointer flex items-center justify-center mt-2'
              style={{ backgroundColor: primaryColor, color: "#0f172a" }} 
              onClick={handleVerifyOtp} 
              disabled={loading}
            >
              {loading ? <ClipLoader size={18} color='#0f172a' /> : "Verify Identity"}
            </button>
          </div>
        )}

        {/* STEP 3: Password Update Reset */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <label htmlFor="newPassword" className='block text-xs font-black text-slate-700 uppercase tracking-wide mb-1.5'>New Password</label>
              <input 
                type="password" 
                className='w-full border border-slate-200 bg-slate-50/30 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white focus:border-transparent transition-all' 
                placeholder='Enter new password' 
                onChange={(e) => setNewPassword(e.target.value)} 
                value={newPassword}
                required
              />
            </div>
            
            <div>
              <label htmlFor="confirmPassword" className='block text-xs font-black text-slate-700 uppercase tracking-wide mb-1.5'>Confirm Password</label>
              <input 
                type="password" 
                className='w-full border border-slate-200 bg-slate-50/30 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white focus:border-transparent transition-all' 
                placeholder='Confirm new password' 
                onChange={(e) => setConfirmPassword(e.target.value)} 
                value={confirmPassword} 
                required
              />
            </div>
            
            <button 
              className='w-full font-black text-xs uppercase tracking-wider py-3 rounded-xl transition-all duration-200 shadow-sm active:scale-98 cursor-pointer flex items-center justify-center mt-2'
              style={{ backgroundColor: primaryColor, color: "#0f172a" }} 
              onClick={handleResetPassword} 
              disabled={loading}
            >
              {loading ? <ClipLoader size={18} color='#0f172a' /> : "Reset Password"}
            </button>
          </div>
        )}

      </div>
    </div>
  )
}

export default ForgotPassword