import React, { useState, useEffect, useCallback } from 'react';
import type { Employee, LeaveRequest } from './types';
import { LeaveStatus } from './types';
import { PageWrapper } from './components/common';
import LandingPage from './components/LandingPage';
import EmployeeView from './components/EmployeeView';
import SupervisorView from './components/SupervisorView';
import AreaSupervisorView from './components/AreaSupervisorView';
import { api } from './services/api';

type Portal = 'landing' | 'employee' | 'leave_supervisor' | 'area_supervisor' | 'supervisor_login';
type LoginType = 'employee' | 'area_supervisor';

const LoginView: React.FC<{ 
    title: string;
    onLogin: (nationalId: string) => void;
    onBack: () => void;
    employees: Employee[];
}> = ({ title, onLogin, onBack, employees }) => {
    const [nationalId, setNationalId] = useState('');
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedId = nationalId.trim();
        if (trimmedId) {
            const userExists = employees.some(e => e.id === trimmedId);
            if(userExists) {
                onLogin(trimmedId);
            } else {
                 alert('الرقم الوطني غير صحيح أو غير مسجل.');
            }
        } else {
            alert('الرجاء إدخال الرقم الوطني');
        }
    };
    
    return (
        <div className="max-w-md mx-auto bg-slate-800/60 backdrop-blur-md rounded-xl shadow-2xl p-8 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-center text-emerald-400 mb-6">{title}</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label htmlFor="nationalId" className="block text-sm font-medium text-slate-300 mb-2">الرقم الوطني</label>
                    <input
                        type="text"
                        id="nationalId"
                        value={nationalId}
                        onChange={(e) => setNationalId(e.target.value)}
                        className="w-full p-3 bg-slate-900 rounded-md border border-slate-600 focus:ring-emerald-500 focus:border-emerald-500 transition"
                        placeholder="أدخل رقمك الوطني"
                    />
                </div>
                <div className="flex items-center justify-between gap-4">
                    <button type="button" onClick={onBack} className="w-1/2 bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-4 rounded-lg transition">رجوع</button>
                    <button type="submit" className="w-1/2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-lg transition">دخول</button>
                </div>
            </form>
        </div>
    );
};

const SupervisorLoginView: React.FC<{
    onLogin: (password: string) => void;
    onBack: () => void;
}> = ({ onLogin, onBack }) => {
    const [password, setPassword] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onLogin(password);
    };

    return (
        <div className="max-w-md mx-auto bg-slate-800/60 backdrop-blur-md rounded-xl shadow-2xl p-8 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-center text-emerald-400 mb-6">دخول مشرف الإجازات</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-2">كلمة السر</label>
                    <input
                        type="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full p-3 bg-slate-900 rounded-md border border-slate-600 focus:ring-emerald-500 focus:border-emerald-500 transition"
                        placeholder="أدخل كلمة السر"
                    />
                </div>
                <div className="flex items-center justify-between gap-4">
                    <button type="button" onClick={onBack} className="w-1/2 bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-4 rounded-lg transition">رجوع</button>
                    <button type="submit" className="w-1/2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-lg transition">دخول</button>
                </div>
            </form>
        </div>
    );
};


const App: React.FC = () => {
    const [portal, setPortal] = useState<Portal>('landing');
    const [loginFor, setLoginFor] = useState<LoginType | null>(null);
    const [loggedInUser, setLoggedInUser] = useState<Employee | null>(null);
    
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
    
    const [isSupervisorAuthenticated, setIsSupervisorAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [emps, reqs] = await Promise.all([
                api.getEmployees(),
                api.getLeaveRequests()
            ]);
            setEmployees(emps);
            setLeaveRequests(reqs);
        } catch (error) {
            console.error("Failed to fetch data:", error);
            alert("حدث خطأ أثناء تحميل البيانات من الخادم.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);
    
    const handleSetPortal = (p: Exclude<Portal, 'landing' | 'supervisor_login'>) => {
        if (p === 'leave_supervisor') {
            setPortal('supervisor_login');
        } else {
            setLoginFor(p);
        }
    };
    
    const handleLogin = (nationalId: string) => {
        const user = employees.find(e => e.id === nationalId);
        if (user) {
            setLoggedInUser(user);
            if (loginFor) {
                setPortal(loginFor);
                setLoginFor(null);
            }
        }
    };

    const handleSupervisorLogin = (password: string) => {
        if (password === '0780299917') {
            setIsSupervisorAuthenticated(true);
            setPortal('leave_supervisor');
        } else {
            alert('كلمة السر غير صحيحة.');
        }
    };
    
    const handleLogout = () => {
        setLoggedInUser(null);
        setPortal('landing');
        setLoginFor(null);
        setIsSupervisorAuthenticated(false);
    };

    const submitLeaveRequest = async (request: Omit<LeaveRequest, 'id' | 'status' | 'requestDate'>) => {
        try {
            await api.submitLeaveRequest(request);
            await fetchData(); // Re-fetch all data to ensure sync
            alert('تم تقديم طلب الإجازة بنجاح.');
        } catch (error) {
            console.error("Failed to submit leave request:", error);
            alert("حدث خطأ أثناء تقديم طلب الإجازة.");
        }
    };

    const deleteLeaveRequest = async (requestId: string) => {
        if (window.confirm('هل أنت متأكد من حذف هذا الطلب؟')) {
             try {
                await api.deleteLeaveRequest(requestId);
                await fetchData();
            } catch (error) {
                console.error("Failed to delete leave request:", error);
                alert("حدث خطأ أثناء حذف الطلب.");
            }
        }
    };

    const updateRequestStatus = async (requestId: string, status: LeaveStatus.APPROVED | LeaveStatus.REJECTED) => {
        try {
            await api.updateLeaveRequestStatus(requestId, status);
            await fetchData();
            alert(`تم ${status === LeaveStatus.APPROVED ? 'الموافقة على' : 'رفض'} الطلب.`);
        } catch (error) {
            console.error("Failed to update request status:", error);
            alert("حدث خطأ أثناء تحديث حالة الطلب.");
        }
    };

    const addEmployee = async (employee: Employee) => {
         try {
            await api.addEmployee(employee);
            await fetchData();
        } catch (error: any) {
            console.error("Failed to add employee:", error);
            alert(`فشل إضافة الموظف: ${error.message}`);
        }
    };

    const updateEmployee = async (updatedEmployee: Employee) => {
        try {
            await api.updateEmployee(updatedEmployee);
            await fetchData();
        } catch (error) {
            console.error("Failed to update employee:", error);
            alert("حدث خطأ أثناء تحديث بيانات الموظف.");
        }
    };

    const upsertEmployeesBatch = async (importedEmployees: Employee[]) => {
       try {
            const result = await api.upsertEmployeesBatch(importedEmployees);
            await fetchData();
            return result;
        } catch (error) {
            console.error("Failed to import employees:", error);
            alert("حدث خطأ أثناء استيراد الموظفين.");
            throw error;
        }
    };


    const renderContent = () => {
        if (isLoading) {
            return <div className="text-center text-xl">جاري تحميل البيانات...</div>;
        }

        if (loginFor) {
            return <LoginView 
                title={loginFor === 'employee' ? 'دخول بوابة الموظفين' : 'دخول مشرف مساجد المنطقة'}
                onLogin={handleLogin}
                onBack={() => setLoginFor(null)}
                employees={employees}
            />;
        }

        switch (portal) {
            case 'landing':
                return <LandingPage setPortal={handleSetPortal} />;
            case 'supervisor_login':
                return <SupervisorLoginView onLogin={handleSupervisorLogin} onBack={() => setPortal('landing')} />;
            case 'employee':
                if (!loggedInUser) return <p>خطأ: لم يتم تسجيل الدخول.</p>;
                return <EmployeeView 
                    employee={loggedInUser} 
                    leaveRequests={leaveRequests.filter(r => r.employeeId === loggedInUser.id).sort((a, b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime())}
                    submitLeaveRequest={submitLeaveRequest}
                    deleteLeaveRequest={deleteLeaveRequest}
                />;
            case 'leave_supervisor':
                if (!isSupervisorAuthenticated) return <p>غير مصرح بالدخول.</p>;
                return <SupervisorView 
                    employees={employees}
                    leaveRequests={leaveRequests}
                    onUpdateEmployee={updateEmployee}
                    onAddEmployee={addEmployee}
                    onUpdateRequestStatus={updateRequestStatus}
                    onImportEmployees={upsertEmployeesBatch}
                />;
            case 'area_supervisor':
                 if (!loggedInUser) return <p>خطأ: لم يتم تسجيل الدخول.</p>;
                 return <AreaSupervisorView
                    employee={loggedInUser}
                    leaveRequests={leaveRequests.filter(r => r.employeeId === loggedInUser.id).sort((a, b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime())}
                 />;
            default:
                return <LandingPage setPortal={handleSetPortal} />;
        }
    };

    return (
        <PageWrapper>
            {portal !== 'landing' && !loginFor && !isLoading && (
                <div className="mb-4">
                    <button onClick={handleLogout} className="bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded-lg transition">
                        تسجيل الخروج
                    </button>
                </div>
            )}
            {renderContent()}
        </PageWrapper>
    );
};

export default App;