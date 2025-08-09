
import React from 'react';
import { Outlet } from 'react-router-dom';
import { AdminSidebar } from '../../components/AdminSidebar';

export const AdminLayout: React.FC = () => {
  return (
    <div className="flex h-screen bg-slate-900 text-white">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto p-8">
        <Outlet />
      </main>
    </div>
  );
};