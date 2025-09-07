"use client";

import { useState, useEffect } from "react";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/lib/api";

export default function Login() {
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const toggleVisibility = () => setIsVisible(!isVisible);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    
    try {
      const success = await login(email, password);
      
      if (success) {
        // Redirect to admin dashboard after successful login
        window.location.href = '/admin/dashboard';
      } else {
        setError("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
      }
    } catch (error) {
      setError("เกิดข้อผิดพลาดในการเข้าสู่ระบบ");
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Test API connection on component mount
  useEffect(() => {
    const testApiConnection = async () => {
      try {
        const response = await apiClient.greet();
        console.log('API Connection Test:', response);
      } catch (error) {
        console.error('API Connection Failed:', error);
      }
    };
    
    testApiConnection();
  }, []);

  return (
    <div className="min-h-screen overflow-hidden relative">
      {/* Main background gradient that fills entire screen */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-100 via-indigo-100 to-purple-100"></div>
      
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-blue-200 rounded-full opacity-30 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-purple-200 rounded-full opacity-30 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-20 left-20 w-[300px] h-[300px] bg-indigo-200 rounded-full opacity-40 animate-bounce animation-delay-1000"></div>
        <div className="absolute bottom-20 right-20 w-[200px] h-[200px] bg-pink-200 rounded-full opacity-30 animate-ping animation-delay-3000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-blue-300/20 to-purple-300/20 rounded-full opacity-50 animate-pulse animation-delay-1500"></div>
      </div>

      {/* Flex container for centering the form only */}
      <div className="min-h-screen flex items-center justify-center p-4">
        <div 
          className={`w-full max-w-md transform transition-all duration-700 ease-out ${
            isMounted 
              ? 'translate-y-0 opacity-100 scale-100' 
              : 'translate-y-10 opacity-0 scale-95'
          }`}
        >
          <div className="bg-white/25 backdrop-blur-xl rounded-3xl shadow-2xl p-8 relative overflow-hidden">
            {/* Glassmorphism effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/15 to-white/5"></div>
            
            {/* Shine effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12 animate-shine"></div>
            
            <div className="relative z-10">
              <div className="flex flex-col items-center pb-8">
                <div className="mb-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <span className="text-white text-2xl font-bold">BR</span>
                  </div>
                </div>
                <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
                  เข้าสู่ระบบ
                </h1>
                <p className="text-gray-600 text-sm text-center">
                  กรอกข้อมูลเพื่อเข้าสู่ระบบ
                </p>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <Input
                  type="email"
                  label="อีเมล"
                  placeholder="กรอกอีเมล"
                  isRequired
                  variant="bordered"
                  value={email}
                  onValueChange={setEmail}
                  classNames={{
                    input: "bg-white/60 backdrop-blur-sm text-gray-800",
                    inputWrapper: "bg-white/40 backdrop-blur-sm border-white/50 hover:bg-white/50",
                    label: "text-gray-700 font-medium",
                  }}
                />
                
                <Input
                  label="รหัสผ่าน"
                  placeholder="กรอกรหัสผ่าน"
                  isRequired
                  variant="bordered"
                  type={isVisible ? "text" : "password"}
                  value={password}
                  onValueChange={setPassword}
                  classNames={{
                    input: "bg-white/60 backdrop-blur-sm text-gray-800",
                    inputWrapper: "bg-white/40 backdrop-blur-sm border-white/50 hover:bg-white/50",
                    label: "text-gray-700 font-medium",
                  }}
                  endContent={
                    <button
                      className="focus:outline-none transition-transform hover:scale-110 p-1"
                      type="button"
                      onClick={toggleVisibility}
                    >
                      {isVisible ? (
                        <EyeOff className="text-xl text-gray-600" />
                      ) : (
                        <Eye className="text-xl text-gray-600" />
                      )}
                    </button>
                  }
                />
                
                {error && (
                  <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-lg">
                    {error}
                  </div>
                )}
                
                <Button
                  type="submit"
                  color="primary"
                  className="w-full transform transition-all duration-300 hover:scale-105 hover:shadow-xl bg-gradient-to-r from-blue-500 to-purple-600 border-0"
                  isLoading={isLoading}
                  size="lg"
                >
                  {isLoading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Custom animations */}
      <style jsx>{`
        @keyframes shine {
          0% { transform: translateX(-100%) skewX(-12deg); }
          100% { transform: translateX(200%) skewX(-12deg); }
        }
        .animate-shine {
          animation: shine 3s ease-in-out infinite;
        }
        .animation-delay-1000 {
          animation-delay: 1s;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-3000 {
          animation-delay: 3s;
        }
      `}</style>
    </div>
  );
}
