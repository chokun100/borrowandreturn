"use client";

import { useState } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Switch } from "@heroui/switch";
import { Alert } from "@heroui/alert";
import { Settings, Save, Bell, Shield, Database, UserCog } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

export default function SettingsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [settings, setSettings] = useState({
    notifications: true,
    emailAlerts: true,
    autoBackup: false,
    maxBorrowDays: 14,
    maxBorrowItems: 3,
    lateFee: 20,
    systemTheme: "light"
  });
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSaveSettings = () => {
    // Logic to save settings would go here
    console.log("Saving settings:", settings);
    setAlertMessage("บันทึกการตั้งค่าสำเร็จ!");
    setShowAlert(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Topbar */}
      <Topbar onMenuClick={toggleSidebar} isSidebarOpen={isSidebarOpen} />
      
      <div className="flex">
        {/* Sidebar */}
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
        
        {/* Main content */}
        <main className={`flex-1 p-6 transition-all duration-300 ${
          isSidebarOpen ? 'lg:pl-64' : 'lg:pl-0'
        }`}>
          <div className="w-full max-w-4xl mx-auto px-6">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">ตั้งค่าระบบ</h1>
              <p className="text-gray-600">จัดการการตั้งค่าการทำงานของระบบยืม-คืนหนังสือ</p>
            </div>

            {/* Notification Settings */}
            <Card className="mb-6">
              <CardHeader className="flex flex-row items-center space-x-3">
                <Bell className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-semibold text-gray-800">การแจ้งเตือน</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">การแจ้งเตือนในระบบ</p>
                    <p className="text-sm text-gray-600">เปิด/ปิด การแจ้งเตือนทั้งหมด</p>
                  </div>
                  <Switch
                    isSelected={settings.notifications}
                    onValueChange={(value) => handleSettingChange('notifications', value)}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">การแจ้งเตือนทางอีเมล</p>
                    <p className="text-sm text-gray-600">ส่งอีเมลแจ้งเตือนเมื่อมีการยืม/คืน</p>
                  </div>
                  <Switch
                    isSelected={settings.emailAlerts}
                    onValueChange={(value) => handleSettingChange('emailAlerts', value)}
                  />
                </div>
              </CardBody>
            </Card>

            {/* System Settings */}
            <Card className="mb-6">
              <CardHeader className="flex flex-row items-center space-x-3">
                <Settings className="w-6 h-6 text-green-600" />
                <h2 className="text-xl font-semibold text-gray-800">การตั้งค่าระบบ</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      จำนวนวันยืมสูงสุด
                    </label>
                    <Input
                      type="number"
                      value={settings.maxBorrowDays.toString()}
                      onChange={(e) => handleSettingChange('maxBorrowDays', parseInt(e.target.value) || 14)}
                      min="1"
                      max="30"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      จำนวนหนังสือที่ยืมได้สูงสุด
                    </label>
                    <Input
                      type="number"
                      value={settings.maxBorrowItems.toString()}
                      onChange={(e) => handleSettingChange('maxBorrowItems', parseInt(e.target.value) || 3)}
                      min="1"
                      max="10"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ค่าปรับต่อวัน (บาท)
                    </label>
                    <Input
                      type="number"
                      value={settings.lateFee.toString()}
                      onChange={(e) => handleSettingChange('lateFee', parseInt(e.target.value) || 20)}
                      min="0"
                      max="100"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      โหมดการแสดงผล
                    </label>
                    <select
                      value={settings.systemTheme}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleSettingChange('systemTheme', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="light">โหมดสว่าง</option>
                      <option value="dark">โหมดมืด</option>
                      <option value="auto">อัตโนมัติ</option>
                    </select>
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Security & Backup */}
            <Card className="mb-6">
              <CardHeader className="flex flex-row items-center space-x-3">
                <Shield className="w-6 h-6 text-purple-600" />
                <h2 className="text-xl font-semibold text-gray-800">ความปลอดภัยและการสำรองข้อมูล</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">การสำรองข้อมูลอัตโนมัติ</p>
                    <p className="text-sm text-gray-600">สำรองข้อมูลทุกๆ 24 ชั่วโมง</p>
                  </div>
                  <Switch
                    isSelected={settings.autoBackup}
                    onValueChange={(value) => handleSettingChange('autoBackup', value)}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ความถี่ในการสำรองข้อมูล
                  </label>
                  <select
                    disabled={!settings.autoBackup}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                    defaultValue="daily"
                  >
                    <option value="daily">ทุกวัน</option>
                    <option value="weekly">ทุกสัปดาห์</option>
                    <option value="monthly">ทุกเดือน</option>
                  </select>
                </div>
              </CardBody>
            </Card>

            {/* Save Button */}
            <div className="flex justify-end">
              <Button
                color="primary"
                size="lg"
                startContent={<Save className="w-5 h-5" />}
                onClick={handleSaveSettings}
              >
                บันทึกการตั้งค่า
              </Button>
            </div>

            {/* Alert */}
            {showAlert && (
              <div className="fixed top-4 right-4 z-50">
                <Alert
                  variant="flat"
                  color="success"
                  onClose={() => setShowAlert(false)}
                  className="max-w-md"
                >
                  {alertMessage}
                </Alert>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}