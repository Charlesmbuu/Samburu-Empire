'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/Providers';
import { supabase } from '@/lib/supabase';
import { Profile, Employee } from '@/types';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function HRDashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/sign-in');
      return;
    }

    const userRole = Array.isArray(user?.role) ? user.role[0] : user?.role;
    if (userRole !== 'hr' && userRole !== 'founder') {
      router.push('/');
      toast.error('Access denied');
      return;
    }

    const fetchEmployees = async () => {
      try {
        const { data: employeesData, error: employeesError } = await supabase
          .from('employees')
          .select('*')
          .order('hire_date', { ascending: false });

        if (employeesError) throw employeesError;

        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('*');

        if (profilesError) throw profilesError;

        setEmployees(employeesData || []);
        setProfiles(profilesData || []);
      } catch (error) {
        console.error('Error fetching employees:', error);
        toast.error('Failed to load employees');
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, [isAuthenticated, user?.role, router]);

  const getProfileName = (userId: string) => {
    return profiles.find((p) => p.id === userId)?.full_name || 'Unknown';
  };

  const totalPayroll = employees.reduce((sum, emp) => sum + emp.salary, 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">HR Dashboard</h1>
          <p className="text-gray-600">Manage employees and payroll</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="bg-white rounded-lg shadow-md p-6">
            <p className="text-gray-600 text-sm font-semibold mb-2">Total Employees</p>
            <p className="text-4xl font-bold text-gray-900">{employees.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <p className="text-gray-600 text-sm font-semibold mb-2">Monthly Payroll</p>
            <p className="text-4xl font-bold text-gray-900">${totalPayroll.toFixed(2)}</p>
          </div>
        </div>

        {/* Employees Table */}
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Employees</h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Position</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Monthly Salary</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Hire Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {employees.length > 0 ? (
                  employees.map((employee) => (
                    <tr key={employee.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="py-3 px-4">{getProfileName(employee.user_id)}</td>
                      <td className="py-3 px-4 text-sm">{employee.position}</td>
                      <td className="py-3 px-4 font-semibold">${employee.salary.toFixed(2)}</td>
                      <td className="py-3 px-4 text-sm">
                        {new Date(employee.hire_date).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          employee.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {employee.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-600">
                      No employees yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Payroll Info */}
          <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-bold text-blue-900 mb-2">💡 Payroll Summary</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Monthly payroll total: ${totalPayroll.toFixed(2)}</li>
              <li>• Annual payroll: ${(totalPayroll * 12).toFixed(2)}</li>
              <li>• Active employees: {employees.filter((e) => e.is_active).length}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
