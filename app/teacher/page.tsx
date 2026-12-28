
"use client";

import { useEffect, useState, type FormEvent } from "react";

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
  course: string;
};

type Attendance = {
  id: number;
  studentId: number;
  date: string;
  status: string;
  student: Student;
};

type Exam = {
  id: number;
  studentId: number;
  subject: string;
  totalMarks: number;
  obtainedMarks: number;
  examDate: string;
  student: Student;
};

export default function TeacherDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [message, setMessage] = useState("");

  const [studentId, setStudentId] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(""
  );
  const [attendanceStatus, setAttendanceStatus] = useState("Present");

  const [examStudentId, setExamStudentId] = useState("");
  const [subject, setSubject] = useState("");
  const [totalMarks, setTotalMarks] = useState("");
  const [obtainedMarks, setObtainedMarks] = useState("");
  const [examDate, setExamDate] = useState("");

  async function loadData() {
    try {
      const [studentRes, attendanceRes, examRes] = await Promise.all([
        fetch("/api/students"),
        fetch("/api/attendance"),
        fetch("/api/exams"),
      ]);

      if (!studentRes.ok || !attendanceRes.ok || !examRes.ok) {
        throw new Error("Failed to load records.");
      }

      const studentData = await studentRes.json();
      const attendanceData = await attendanceRes.json();
      const examData = await examRes.json();

      setStudents(studentData);
      setAttendance(attendanceData);
      setExams(examData);
    } catch {
      setMessage("Records load zale nahit.");
    }
  }

  useEffect(() => {
    const savedUser = localStorage.getItem("eduUser");

    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);

      if (parsedUser.role !== "teacher") {
        window.location.href = "/login";
        return;
      }

      setUser(parsedUser);
      loadData();
    } else {
      window.location.href = "/login";
    }
  }, []);

  function logout() {
    localStorage.removeItem("eduUser");
    window.location.href = "/login";
  }

  async function addAttendance(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: Number(studentId),
          date: attendanceDate,
          status: attendanceStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Attendance add failed.");
      }

      setMessage("Attendance successfully added!");
      setStudentId("");
      await loadData();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    }
  }

  async function addExam(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: Number(examStudentId),
          subject,
          totalMarks: Number(totalMarks),
          obtainedMarks: Number(obtainedMarks),
          examDate,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Exam record add failed.");
      }

      setMessage("Exam record successfully added!");
      setExamStudentId("");
      setSubject("");
      setTotalMarks("");
      setObtainedMarks("");
      setExamDate("");
      await loadData();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    }
  }

  async function deleteAttendance(id: number) {
    if (!window.confirm("Delete this attendance record?")) return;

    const response = await fetch(`/api/attendance?id=${id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      setMessage("Attendance record deleted.");
      await loadData();
    } else {
      setMessage("Attendance delete failed.");
    }
  }

  async function deleteExam(id: number) {
    if (!window.confirm("Delete this exam record?")) return;

    const response = await fetch(`/api/exams?id=${id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      setMessage("Exam record deleted.");
      await loadData();
    } else {
      setMessage("Exam delete failed.");
    }
  }

  if (!user) return <p className="p-8">Loading...</p>;

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between bg-blue-700 px-8 py-5 text-white">
        <h1 className="text-2xl font-bold">EduManage</h1>
        <button
          onClick={logout}
          className="rounded-lg bg-white px-4 py-2 font-semibold text-blue-700"
        >
          Logout
        </button>
      </header>

      <section className="p-8">
        <h2 className="text-3xl font-bold text-slate-800">
          Teacher Dashboard
        </h2>

        <p className="mt-2 text-slate-600">Welcome, {user.name}</p>

        <div className="mt-6 rounded-xl bg-white p-6 shadow">
          <h3 className="mb-4 text-xl font-bold text-slate-800">
            Teacher Profile
          </h3>
          <p className="mb-2 text-slate-700">
            <strong>Name:</strong> {user.name}
          </p>
          <p className="mb-2 text-slate-700">
            <strong>Email:</strong> {user.email}
          </p>
          <p className="text-slate-700">
            <strong>Role:</strong> Teacher
          </p>
        </div>

        {message && (
          <p className="mt-5 rounded-lg bg-blue-100 p-3 text-blue-800">
            {message}
          </p>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl bg-white p-6 shadow">
            <h3 className="mb-4 text-xl font-bold text-slate-800">
              Attendance Management
            </h3>

            <form onSubmit={addAttendance} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Select Student
                </label>
                <select
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full rounded-lg border p-3"
                >
                  <option value="">Choose Student</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={attendanceDate}
                  onChange={(e) => setAttendanceDate(e.target.value)}
                  className="w-full rounded-lg border p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Attendance Status
                </label>
                <select
                  value={attendanceStatus}
                  onChange={(e) => setAttendanceStatus(e.target.value)}
                  className="w-full rounded-lg border p-3"
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                </select>
              </div>

              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white"
              >
                Add Attendance
              </button>
            </form>
          </div>

          <div className="rounded-xl bg-white p-6 shadow">
            <h3 className="mb-4 text-xl font-bold text-slate-800">
              Exam Management
            </h3>

            <form onSubmit={addExam} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Select Student
                </label>
                <select
                  required
                  value={examStudentId}
                  onChange={(e) => setExamStudentId(e.target.value)}
                  className="w-full rounded-lg border p-3"
                >
                  <option value="">Choose Student</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name}
                    </option>
                  ))}
                </select>
              </div>

              <input
                required
                placeholder="Subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-lg border p-3"
              />

              <input
                required
                type="number"
                min="1"
                placeholder="Total Marks"
                value={totalMarks}
                onChange={(e) => setTotalMarks(e.target.value)}
                className="w-full rounded-lg border p-3"
              />

              <input
                required
                type="number"
                min="0"
                placeholder="Obtained Marks"
                value={obtainedMarks}
                onChange={(e) => setObtainedMarks(e.target.value)}
                className="w-full rounded-lg border p-3"
              />

              <input
                required
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full rounded-lg border p-3"
              />

              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white"
              >
                Add Exam Record
              </button>
            </form>
          </div>
        </div>

        <div className="mt-8 rounded-xl bg-white p-6 shadow">
          <h3 className="mb-4 text-xl font-bold text-slate-800">
            Attendance Records
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-100">
                  <th className="p-3">Student</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((record) => (
                  <tr key={record.id} className="border-b">
                    <td className="p-3">{record.student?.name}</td>
                    <td className="p-3">
                      {new Date(record.date).toLocaleDateString()}
                    </td>
                    <td className="p-3">{record.status}</td>
                    <td className="p-3">
                      <button
                        onClick={() => deleteAttendance(record.id)}
                        className="rounded bg-red-600 px-3 py-1 text-white"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {attendance.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-4 text-center text-slate-500">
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
            Exam Records
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-100">
                  <th className="p-3">Student</th>
                  <th className="p-3">Subject</th>
                  <th className="p-3">Total</th>
                  <th className="p-3">Obtained</th>
                  <th className="p-3">Exam Date</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {exams.map((exam) => (
                  <tr key={exam.id} className="border-b">
                    <td className="p-3">{exam.student?.name}</td>
                    <td className="p-3">{exam.subject}</td>
                    <td className="p-3">{exam.totalMarks}</td>
                    <td className="p-3">{exam.obtainedMarks}</td>
                    <td className="p-3">
                      {new Date(exam.examDate).toLocaleDateString()}
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => deleteExam(exam.id)}
                        className="rounded bg-red-600 px-3 py-1 text-white"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {exams.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-slate-500">
                      No exam records found.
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
