"use client";

import { Button } from "@heroui/button";
import { Menu, Bell, User } from "lucide-react";

interface TopbarProps {
  onMenuClick: () => void;
  isSidebarOpen?: boolean;
}

export default function Topbar({ onMenuClick, isSidebarOpen = false }: TopbarProps) {
  return (
    <header className={`bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40 lg:z-60 transition-all duration-300 ${
      isSidebarOpen ? 'lg:ml-64' : 'lg:ml-0'
    }`}>
      <div className="flex items-center justify-between p-4">
        {/* Left side - Menu button */}
        <div className="flex items-center space-x-4">
          <Button
            isIconOnly
            variant="light"
            className="lg:hidden"
            onClick={onMenuClick}
          >
            <Menu className="w-5 h-5" />
          </Button>
          <Button
            isIconOnly
            variant="light"
            className="hidden lg:flex"
            onClick={onMenuClick}
          >
            <Menu className="w-5 h-5" />
          </Button>
        </div>

        {/* Right side - Notifications and user */}
        <div className="flex items-center space-x-3">
          <Button
            isIconOnly
            variant="light"
            className="text-gray-600"
          >
            <Bell className="w-5 h-5" />
          </Button>
          
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-gray-800">ผู้ดูแลระบบ</p>
              <p className="text-xs text-gray-500">Admin</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}