
"use client";

import { useEffect, useState } from "react";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
};

type Student = {
  id: number;
  name: string;
  email: string;
};

type Attendance = {
  id: number;
  date: string;
  status: string;
  student: Student;
};

type Exam = {
  id: number;
  subject: string;
  totalMarks: number;
  obtainedMarks: number;
  examDate: string;
  student: Student;
};

type Fee = {
  id: number;
  amount: number;
  paidAmount: number;
  dueDate: string | null;
  status: string;
  student: Student;
};

export default function StudentDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [fees, setFees] = useState<Fee[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const savedUser = localStorage.getItem("eduUser");

    if (!savedUser) {
      window.location.href = "/login";
      return;
    }

    const parsedUser: User = JSON.parse(savedUser);

    if (parsedUser.role !== "student") {
      window.location.href = "/login";
      return;
    }

    setUser(parsedUser);

    async function loadRecords() {
      try {
        const [attendanceRes, examsRes, feesRes] = await Promise.all([
          fetch("/api/attendance"),
          fetch("/api/exams"),
          fetch("/api/fees"),
        ]);

        if (!attendanceRes.ok || !examsRes.ok || !feesRes.ok) {
          throw new Error("Failed to load records");
        }

        const attendanceData: Attendance[] = await attendanceRes.json();
        const examData: Exam[] = await examsRes.json();
        const feeData: Fee[] = await feesRes.json();

        setAttendance(
          attendanceData.filter(
            (record) => record.student?.email === parsedUser.email
          )
        );

        setExams(
          examData.filter(
            (record) => record.student?.email === parsedUser.email
          )
        );

        setFees(
          feeData.filter(
            (record) => record.student?.email === parsedUser.email
          )
        );
      } catch {
        setMessage("Records load zale nahit. Please refresh the page.");
      }
    }

    loadRecords();
  }, []);

  function logout() {
    localStorage.removeItem("eduUser");
    window.location.href = "/login";
  }

  const totalFees = fees.reduce((sum, fee) => sum + fee.amount, 0);
  const totalPaid = fees.reduce((sum, fee) => sum + fee.paidAmount, 0);
  const pendingFees = totalFees - totalPaid;

  if (!user) return <p className="p-8">Loading...</p>;

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between bg-violet-700 px-8 py-5 text-white">
        <h1 className="text-2xl font-bold">EduManage</h1>
        <button
          onClick={logout}
          className="rounded-lg bg-white px-4 py-2 font-semibold text-violet-700"
        >
          Logout
        </button>
      </header>

      <section className="p-8">
        <h2 className="text-3xl font-bold text-slate-800">
          Student Dashboard
        </h2>

        <p className="mt-2 text-slate-600">Welcome, {user.name}</p>

        {message && (
          <p className="mt-4 rounded-lg bg-red-100 p-3 text-red-700">
            {message}
          </p>
        )}

        <div className="mt-8 rounded-xl bg-white p-6 shadow">
          <h3 className="mb-4 text-xl font-bold text-slate-800">
            Student Profile
          </h3>
          <p className="mb-2 text-slate-700">
            <strong>Name:</strong> {user.name}
          </p>
          <p className="mb-2 text-slate-700">
            <strong>Email:</strong> {user.email}
          </p>
          <p className="text-slate-700">
            <strong>Role:</strong> Student
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow">
            <h3 className="font-semibold text-slate-700">Attendance Records</h3>
            <p className="mt-3 text-3xl font-bold text-violet-700">
              {attendance.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow">
            <h3 className="font-semibold text-slate-700">Exam Records</h3>
            <p className="mt-3 text-3xl font-bold text-violet-700">
              {exams.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow">
            <h3 className="font-semibold text-slate-700">Pending Fees</h3>
            <p className="mt-3 text-3xl font-bold text-violet-700">
              ₹{pendingFees}
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-xl bg-white p-6 shadow">
          <h3 className="mb-4 text-xl font-bold text-slate-800">
            My Attendance
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-100">
                  <th className="p-3">Date</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((record) => (
                  <tr key={record.id} className="border-b">
                    <td className="p-3">
                      {new Date(record.date).toLocaleDateString()}
                    </td>
                    <td className="p-3">{record.status}</td>
                  </tr>
                ))}
                {attendance.length === 0 && (
                  <tr>
                    <td colSpan={2} className="p-4 text-center text-slate-500">
                      No attendance records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8 rounded-xl bg-white p-6 shadow">
          <h3 className="mb-4 text-xl font-bold text-slate-800">
            My Exam Results
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-100">
                  <th className="p-3">Subject</th>
                  <th className="p-3">Total Marks</th>
                  <th className="p-3">Obtained Marks</th>
                  <th className="p-3">Exam Date</th>
                </tr>
              </thead>
              <tbody>
                {exams.map((exam) => (
                  <tr key={exam.id} className="border-b">
                    <td className="p-3">{exam.subject}</td>
                    <td className="p-3">{exam.totalMarks}</td>
                    <td className="p-3">{exam.obtainedMarks}</td>
                    <td className="p-3">
                      {new Date(exam.examDate).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                {exams.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-4 text-center text-slate-500">
                      No exam records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8 rounded-xl bg-white p-6 shadow">
          <h3 className="mb-4 text-xl font-bold text-slate-800">
            My Fees
          </h3>

          <div className="mb-5 grid gap-4 md:grid-cols-3">
            <p className="rounded-lg bg-slate-100 p-4">
              Total Fees: <strong>₹{totalFees}</strong>
            </p>
            <p className="rounded-lg bg-slate-100 p-4">
              Paid: <strong>₹{totalPaid}</strong>
            </p>
            <p className="rounded-lg bg-slate-100 p-4">
              Pending: <strong>₹{pendingFees}</strong>
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-100">
                  <th className="p-3">Total Amount</th>
                  <th className="p-3">Paid Amount</th>
                  <th className="p-3">Due Amount</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {fees.map((fee) => (
                  <tr key={fee.id} className="border-b">
                    <td className="p-3">₹{fee.amount}</td>
                    <td className="p-3">₹{fee.paidAmount}</td>
                    <td className="p-3">₹{fee.amount - fee.paidAmount}</td>
                    <td className="p-3">{fee.status}</td>
                  </tr>
                ))}
                {fees.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-4 text-center text-slate-500">
                      No fee records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
