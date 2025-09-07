"use client";

import { useEffect, useState } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@heroui/button";
import { Users, BookOpen, Clock, CheckCircle } from "lucide-react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

export default function AdminDashboard() {
  const [isMounted, setIsMounted] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Mock data for dashboard
  const stats = [
    {
      title: "ผู้ใช้ทั้งหมด",
      value: "1,234",
      icon: Users,
      color: "bg-blue-500",
      change: "+12% จากเดือนที่แล้ว"
    },
    {
      title: "หนังสือทั้งหมด",
      value: "5,678",
      icon: BookOpen,
      color: "bg-green-500",
      change: "+8% จากเดือนที่แล้ว"
    },
    {
      title: "กำลังยืม",
      value: "89",
      icon: Clock,
      color: "bg-yellow-500",
      change: "-3% จากเดือนที่แล้ว"
    },
    {
      title: "คืนแล้ว",
      value: "1,045",
      icon: CheckCircle,
      color: "bg-purple-500",
      change: "+15% จากเดือนที่แล้ว"
    }
  ];

  const recentActivities = [
    { id: 1, user: "สมชาย ใจดี", action: "ยืมหนังสือ", book: "การโปรแกรม Python", time: "2 นาทีที่แล้ว" },
    { id: 2, user: "สุนิสา เก่งเลข", action: "คืนหนังสือ", book: "คณิตศาสตร์ขั้นสูง", time: "5 นาทีที่แล้ว" },
    { id: 3, user: "ประพันธ์ สร้างสรรค์", action: "ยืมหนังสือ", book: "ศิลปะการออกแบบ", time: "10 นาทีที่แล้ว" },
    { id: 4, user: "ณัฐพล เทคโนโลยี", action: "ลงทะเบียน", book: "สมาชิกใหม่", time: "15 นาทีที่แล้ว" }
  ];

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
          <div className="w-full max-w-7xl mx-auto px-6">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">แผงควบคุมผู้ดูแลระบบ</h1>
              <p className="text-gray-600">ข้อมูลสรุปและการจัดการระบบยืม-คืนหนังสือ</p>
            </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Card
              key={index}
              className={`transform transition-all duration-300 hover:scale-105 ${
                isMounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              <CardBody className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 font-medium">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                    <p className="text-xs text-gray-500 mt-1">{stat.change}</p>
                  </div>
                  <div className={`p-3 rounded-full ${stat.color} text-white`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>

        {/* Recent Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="col-span-1">
            <CardHeader>
              <h2 className="text-xl font-semibold text-gray-800">กิจกรรมล่าสุด</h2>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{activity.user}</p>
                        <p className="text-sm text-gray-600">
                          {activity.action} - {activity.book}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-gray-500">{activity.time}</span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card className="col-span-1">
            <CardHeader>
              <h2 className="text-xl font-semibold text-gray-800">การจัดการด่วน</h2>
            </CardHeader>
            <CardBody>
              <div className="space-y-3">
                <Link href="/admin/manageUsers" className="block">
                  <Button className="w-full justify-start" variant="flat">
                    จัดการผู้ใช้
                  </Button>
                </Link>
                <Link href="/admin/books" className="block">
                  <Button className="w-full justify-start" variant="flat">
                    จัดการหนังสือ
                  </Button>
                </Link>
                <Link href="/admin/borrows" className="block">
                  <Button className="w-full justify-start" variant="flat">
                    ดูรายการยืม
                  </Button>
                </Link>
                <Link href="/admin/returns" className="block">
                  <Button className="w-full justify-start" variant="flat">
                    ดูรายการคืน
                  </Button>
                </Link>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </main>
      </div>
    </div>
  );
}