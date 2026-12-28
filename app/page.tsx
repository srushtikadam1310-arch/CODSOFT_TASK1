"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type Student = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  course: string;
};
type Fee = {
  id: number;
  studentId: number;
  amount: number;
  paidAmount: number;
  dueDate: string | null;
  status: string;
  student: Student;
};
export default function Home() {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [fees, setFees] = useState<Fee[]>([]);
  const [showFeeForm, setShowFeeForm] = useState(false);
  const [feeForm, setFeeForm] = useState({
  studentId: "",
  amount: "",
  paidAmount: "0",
  dueDate: "",
});
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    course: "",
  });

  const loadStudents = useCallback(async () => {
    try {
      const response = await fetch("/api/students");

      if (!response.ok) {
        throw new Error("Failed to load students");
      }

      const data = await response.json();
      setStudents(data);
    } catch {
      setMessage("Could not load students.");
    } finally {
      setLoading(false);
    }
  }, []);
      const loadFees = useCallback(async () => {
      try {
      const response = await fetch("/api/fees");

      if (!response.ok) {
      throw new Error("Failed to load fees");
    }

      const data = await response.json();
      setFees(data);
    } catch {
    setMessage("Could not load fees.");
  }
}, []);
  useEffect(() => {
  void loadStudents();
  void loadFees();
}, [loadStudents, loadFees]);
  const resetFeeForm = () => {
  setFeeForm({
    studentId: "",
    amount: "",
    paidAmount: "0",
    dueDate: "",
  });
};

const saveFee = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  try {
    const response = await fetch("/api/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId: Number(feeForm.studentId),
        amount: Number(feeForm.amount),
        paidAmount: Number(feeForm.paidAmount),
        dueDate: feeForm.dueDate || null,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to add fee");
    }

    setShowFeeForm(false);
    resetFeeForm();
    setMessage("Fee added successfully.");
    await loadFees();
  } catch {
    setMessage("Could not add fee.");
  }
};
const updateFeePayment = async (fee: Fee) => {
  const paidAmount = prompt("Enter updated paid amount:", String(fee.paidAmount));

  if (paidAmount === null) return;

  const value = Number(paidAmount);

  if (!Number.isFinite(value) || value < 0 || value > fee.amount) {
    setMessage("Enter a valid paid amount.");
    return;
  }

  try {
    const response = await fetch("/api/fees", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: fee.id,
        amount: fee.amount,
        paidAmount: value,
        dueDate: fee.dueDate?.slice(0, 10) || null,
      }),
    });

    if (!response.ok) throw new Error();

    setMessage("Fee updated successfully.");
    await loadFees();
  } catch {
    setMessage("Could not update fee.");
  }
};

const deleteFee = async (id: number) => {
  if (!confirm("Are you sure you want to delete this fee?")) return;

  try {
    const response = await fetch(`/api/fees?id=${id}`, {
      method: "DELETE",
    });

    if (!response.ok) throw new Error();

    setMessage("Fee deleted successfully.");
    await loadFees();
  } catch {
    setMessage("Could not delete fee.");
  }
};
  function resetForm() {
    setEditingId(null);
    setForm({
      name: "",
      email: "",
      phone: "",
      course: "",
    });
  }

  function openAddForm() {
    resetForm();
    setMessage("");
    setShowForm(true);
  }

  function cancelForm() {
    resetForm();
    setShowForm(false);
    setMessage("");
  }

  function startEdit(student: Student) {
    setEditingId(student.id);

    setForm({
      name: student.name,
      email: student.email,
      phone: student.phone || "",
      course: student.course,
    });

    setMessage("");
    setShowForm(true);
  }

  async function addStudent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch("/api/students", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not add student");
      }

      resetForm();
      setShowForm(false);
      setMessage("Student added successfully!");

      await loadStudents();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong"
      );
    }
  }

  async function updateStudent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch("/api/students", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          id: editingId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not update student");
      }

      resetForm();
      setShowForm(false);
      setMessage("Student updated successfully!");

      await loadStudents();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Update failed"
      );
    }
  }

  async function deleteStudent(id: number) {
    if (!window.confirm("Delete this student?")) {
      return;
    }

    setMessage("");

    try {
      const response = await fetch(`/api/students?id=${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Could not delete student");
      }

      setMessage("Student deleted successfully!");
      await loadStudents();
    } catch {
      setMessage("Delete failed. Please try again.");
    }
  }

  const filteredStudents = students.filter((student) =>
    `${student.name} ${student.email} ${student.course}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-slate-100 text-slate-800">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 bg-slate-900 p-6 text-white md:block">
          <h1 className="text-2xl font-bold">
            Edu<span className="text-blue-400">Manage</span>
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Student Management System
          </p>

          <nav className="mt-12 space-y-3">
            <div className="rounded-lg bg-blue-600 px-4 py-3">
              🏠 Dashboard
            </div>

            <div className="rounded-lg px-4 py-3 text-slate-300">
              👨‍🎓 Students
            </div>

            <div className="rounded-lg px-4 py-3 text-slate-300">
              📚 Courses
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <section className="flex-1 p-5 md:p-10">

          {/* Header */}
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold">Dashboard</h2>

              <p className="mt-1 text-sm text-slate-500">
                Welcome to EduManage!
              </p>
            </div>

            <div className="rounded-full bg-white px-5 py-3 shadow-sm">
              👤 Admin
            </div>
          </header>

          {/* Dashboard Cards */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                Total Students
              </p>

              <h3 className="mt-3 text-3xl font-bold">
                {students.length}
              </h3>

              <p className="mt-2 text-sm text-blue-600">
                👨‍🎓 Registered Students
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                Total Courses
              </p>

              <h3 className="mt-3 text-3xl font-bold">
                {new Set(students.map((s) => s.course)).size}
              </h3>

              <p className="mt-2 text-sm text-green-600">
                📚 Courses Registered
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                System Status
              </p>

              <h3 className="mt-3 text-3xl font-bold">
                Active
              </h3>

              <p className="mt-2 text-sm text-green-600">
                ● Connected Dashboard
              </p>
            </div>

          </div>

          {/* Student Management */}
          <div className="mt-10 rounded-2xl bg-white p-6 shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold">
                  Student Management
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Manage your registered students.
                </p>
              </div>

              <button
                type="button"
                onClick={openAddForm}
                className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
              >
                + Add Student
              </button>
            </div>

            {/* Message */}
            {message && (
              <p className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                {message}
              </p>
            )}

            {/* Add / Edit Form */}
            {showForm && (
              <form
                onSubmit={editingId !== null ? updateStudent : addStudent}
                className="mt-6 grid gap-4 rounded-xl bg-slate-50 p-5 sm:grid-cols-2"
              >

                <input
                  required
                  placeholder="Student Name"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className="rounded-lg border p-3"
                />

                <input
                  required
                  type="email"
                  placeholder="Email Address"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  className="rounded-lg border p-3"
                />

                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={form.phone}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value })
                  }
                  className="rounded-lg border p-3"
                />

                <input
                  required
                  placeholder="Course"
                  value={form.course}
                  onChange={(e) =>
                    setForm({ ...form, course: e.target.value })
                  }
                  className="rounded-lg border p-3"
                />

                <button
                  type="submit"
                  className="rounded-lg bg-green-600 p-3 font-medium text-white hover:bg-green-700"
                >
                  {editingId !== null ? "Update Student" : "Save Student"}
                </button>

                <button
                  type="button"
                  onClick={cancelForm}
                  className="rounded-lg bg-slate-300 p-3 hover:bg-slate-400"
                >
                  Cancel
                </button>

              </form>
            )}

            {/* Search */}
            <input
              type="text"
              placeholder="🔍 Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="mt-6 w-full rounded-lg border p-3"
            />

            {/* Students Table */}
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm">

                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Phone</th>
                    <th className="p-4">Course</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center">
                        Loading students...
                      </td>
                    </tr>
                  ) : filteredStudents.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="p-8 text-center text-slate-400"
                      >
                        No students found.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student) => (
                      <tr key={student.id} className="border-b">

                        <td className="p-4 font-medium">
                          {student.name}
                        </td>

                        <td className="p-4">
                          {student.email}
                        </td>

                        <td className="p-4">
                          {student.phone || "-"}
                        </td>

                        <td className="p-4">
                          {student.course}
                        </td>

                        <td className="p-4 whitespace-nowrap">

                          <button
                            type="button"
                            onClick={() => startEdit(student)}
                            className="mr-3 font-medium text-blue-600 hover:text-blue-800"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteStudent(student.id)}
                            className="font-medium text-red-600 hover:text-red-800"
                          >
                            Delete
                          </button>

                        </td>
                      </tr>
                    ))
                  )}
                </tbody>

              </table>
            </div>

          </div>
  {/* Fee Management */}
<div className="mt-8 rounded-xl bg-white p-6 shadow">
  <div className="mb-5 flex items-center justify-between">
    <h2 className="text-2xl font-bold">Fee Management</h2>

    <button
      type="button"
      onClick={() => setShowFeeForm(!showFeeForm)}
      className="rounded-lg bg-blue-600 px-4 py-2 text-white"
    >
      {showFeeForm ? "Cancel" : "Add Fee"}
    </button>
  </div>

  {showFeeForm && (
    <form onSubmit={saveFee} className="mb-6 grid gap-4 md:grid-cols-2">
      <select
        required
        value={feeForm.studentId}
        onChange={(e) =>
          setFeeForm({ ...feeForm, studentId: e.target.value })
        }
        className="rounded-lg border p-3"
      >
        <option value="">Select Student</option>
        {students.map((student) => (
          <option key={student.id} value={student.id}>
            {student.name}
          </option>
        ))}
      </select>

      <input
        type="number"
        required
        min="1"
        placeholder="Total Fee Amount"
        value={feeForm.amount}
        onChange={(e) =>
          setFeeForm({ ...feeForm, amount: e.target.value })
        }
        className="rounded-lg border p-3"
      />

      <input
        type="number"
        min="0"
        placeholder="Paid Amount"
        value={feeForm.paidAmount}
        onChange={(e) =>
          setFeeForm({ ...feeForm, paidAmount: e.target.value })
        }
        className="rounded-lg border p-3"
      />

      <input
        type="date"
        value={feeForm.dueDate}
        onChange={(e) =>
          setFeeForm({ ...feeForm, dueDate: e.target.value })
        }
        className="rounded-lg border p-3"
      />

      <button
        type="submit"
        className="rounded-lg bg-green-600 px-4 py-3 text-white md:col-span-2"
      >
        Save Fee
      </button>
    </form>
  )}

  <div className="overflow-x-auto">
    <table className="w-full text-left">
      <thead className="bg-slate-100">
        <tr>
          <th className="p-3">Student</th>
          <th className="p-3">Total Fee</th>
          <th className="p-3">Paid</th>
          <th className="p-3">Due Date</th>
          <th className="p-3">Status</th>
          <th className="p-3">Actions</th>
        </tr>
      </thead>

      <tbody>
        {fees.map((fee) => (
          <tr key={fee.id} className="border-b">
            <td className="p-3">{fee.student.name}</td>
            <td className="p-3">₹{fee.amount}</td>
            <td className="p-3">₹{fee.paidAmount}</td>
            <td className="p-3">
              {fee.dueDate
                ? new Date(fee.dueDate).toLocaleDateString()
                : "-"}
            </td>
            <td className="p-3">{fee.status}</td>
            <td className="p-3 whitespace-nowrap">
              <button
                type="button"
                onClick={() => updateFeePayment(fee)}
                className="mr-3 text-blue-600"
              >
                Edit
              </button>

              <button
                type="button"
                onClick={() => deleteFee(fee.id)}
                className="text-red-600"
              >
                Delete
              </button>
            </td>
          </tr>
        ))}

        {fees.length === 0 && (
          <tr>
            <td colSpan={6} className="p-4 text-center text-slate-500">
              No fee records found.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
</div>
          {/* Footer */}
          <footer className="mt-8 text-center text-sm text-slate-400">
            © 2026 EduManage. All Rights Reserved.
          </footer>

        </section>
      </div>
    </main>
  );
}