"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@heroui/button";
import Link from "next/link";
import { 
  Users, 
  BookOpen, 
  Clock, 
  CheckCircle, 
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const router = useRouter();

  const handleLogout = () => {
    // Here you would typically clear authentication tokens, cookies, etc.
    console.log("Logging out...");
    // Redirect to login page or home page
    router.push("/");
  };

  const menuItems = [
    { id: 1, label: "แดชบอร์ด", icon: BarChart3, href: "/admin/dashboard" },
    { id: 2, label: "จัดการผู้ใช้", icon: Users, href: "/admin/manageUsers" },
    { id: 3, label: "จัดการหนังสือ", icon: BookOpen, href: "/admin/books" },
    { id: 4, label: "การยืมหนังสือ", icon: Clock, href: "/admin/borrows" },
    { id: 5, label: "ประวัติการยืมคืน", icon: CheckCircle, href: "/admin/returns" },
    { id: 6, label: "ตั้งค่า", icon: Settings, href: "/admin/settings" },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 backdrop-blur-sm bg-white/30 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed top-0 left-0 h-screen w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out z-50
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">BR</span>
            </div>
            <h1 className="text-lg font-bold text-gray-800">Borrow & Return</h1>
          </div>
          <Button
            isIconOnly
            variant="light"
            size="sm"
            className="lg:hidden"
            onClick={onClose}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.id} href={item.href} className="block">
                <Button
                  variant="light"
                  className="w-full justify-start text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                  startContent={<Icon className="w-5 h-5" />}
                >
                  {item.label}
                </Button>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <Button
            variant="light"
            color="danger"
            className="w-full justify-start text-red-600"
            startContent={<LogOut className="w-5 h-5" />}
            onClick={handleLogout}
          >
            ออกจากระบบ
          </Button>
        </div>
      </div>
    </>
  );
}