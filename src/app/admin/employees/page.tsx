
"use client";

import {
    useEffect,
    useState,
    type FormEvent,
    type ChangeEvent,
} from "react";

type Employee = {
    id: string;
    fullName: string;
    fatherName: string;
    mobile: string;
    alternateMobile: string;
    dateOfBirth: string;
    gender: string;
    bloodGroup: string;
    address: string;
    village: string;
    district: string;
    state: string;
    pincode: string;
    designation: string;
    department: string;
    joiningDate: string;
    salary: string;
    emergencyContact: string;
    emergencyRelation: string;
    bankName: string;
    accountNumber: string;
    ifscCode: string;
    aadhaarNumber: string;
    hasPhoto: boolean;
    hasIdProof: boolean;
    createdAt: string;
};

const initialForm = {
    fullName: "",
    fatherName: "",
    mobile: "",
    alternateMobile: "",
    dateOfBirth: "",
    gender: "",
    bloodGroup: "",
    address: "",
    village: "",
    district: "",
    state: "Gujarat",
    pincode: "",
    designation: "",
    department: "",
    joiningDate: "",
    salary: "",
    emergencyContact: "",
    emergencyRelation: "",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
    aadhaarNumber: "",
};

type FormField = keyof typeof initialForm;
type DetailKey = keyof Employee;

const detailSections: {
    title: string;
    fields: [string, DetailKey][];
}[] = [
        {
            title: "Personal Information",
            fields: [
                ["Full Name", "fullName"],
                ["Father / Husband Name", "fatherName"],
                ["Mobile Number", "mobile"],
                ["Alternate Mobile", "alternateMobile"],
                ["Date of Birth", "dateOfBirth"],
                ["Gender", "gender"],
                ["Blood Group", "bloodGroup"],
            ],
        },
        {
            title: "Address Details",
            fields: [
                ["Full Address", "address"],
                ["Village / City", "village"],
                ["District", "district"],
                ["State", "state"],
                ["Pincode", "pincode"],
            ],
        },
        {
            title: "Employment Details",
            fields: [
                ["Designation / Role", "designation"],
                ["Department", "department"],
                ["Joining Date", "joiningDate"],
                ["Monthly Salary", "salary"],
            ],
        },
        {
            title: "Emergency Contact",
            fields: [
                ["Emergency Mobile", "emergencyContact"],
                ["Relation", "emergencyRelation"],
            ],
        },
        {
            title: "Bank & Identity Details",
            fields: [
                ["Bank Name", "bankName"],
                ["Account Number", "accountNumber"],
                ["IFSC Code", "ifscCode"],
                ["Aadhaar Number", "aadhaarNumber"],
            ],
        },
    ];

const formSections: {
    title: string;
    description: string;
    fields: {
        label: string;
        name: FormField;
        type?: string;
    }[];
}[] = [
        {
            title: "Personal Information",
            description: "Basic personal details of the employee.",
            fields: [
                { label: "Full Name", name: "fullName" },
                { label: "Father / Husband Name", name: "fatherName" },
                { label: "Mobile Number", name: "mobile", type: "tel" },
                { label: "Alternate Mobile", name: "alternateMobile", type: "tel" },
                { label: "Date of Birth", name: "dateOfBirth", type: "date" },
                { label: "Blood Group", name: "bloodGroup" },
            ],
        },
        {
            title: "Address Details",
            description: "Current residential address of the employee.",
            fields: [
                { label: "Village / City", name: "village" },
                { label: "District", name: "district" },
                { label: "State", name: "state" },
                { label: "Pincode", name: "pincode" },
            ],
        },
        {
            title: "Employment Details",
            description: "Factory and employment information.",
            fields: [
                { label: "Designation / Work Role", name: "designation" },
                { label: "Department", name: "department" },
                { label: "Joining Date", name: "joiningDate", type: "date" },
                { label: "Monthly Salary (₹)", name: "salary", type: "number" },
            ],
        },
        {
            title: "Emergency Contact",
            description: "Details of a person to contact in an emergency.",
            fields: [
                { label: "Emergency Mobile Number", name: "emergencyContact", type: "tel" },
                { label: "Relation", name: "emergencyRelation" },
            ],
        },
        {
            title: "Bank & Identity Details",
            description: "Confidential employee information.",
            fields: [
                { label: "Bank Name", name: "bankName" },
                { label: "Account Number", name: "accountNumber" },
                { label: "IFSC Code", name: "ifscCode" },
                { label: "Aadhaar Number", name: "aadhaarNumber" },
            ],
        },
    ];

export default function EmployeesPage() {
    const [form, setForm] = useState({ ...initialForm });
    const [photo, setPhoto] = useState<File | null>(null);
    const [idProof, setIdProof] = useState<File | null>(null);

    const [employees, setEmployees] = useState<Employee[]>([]);
    const [selectedEmployee, setSelectedEmployee] =
        useState<Employee | null>(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function loadEmployees() {
        setLoading(true);

        try {
            const response = await fetch("/api/admin/employees", {
                cache: "no-store",
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Unable to load employees.");
            }

            setEmployees(result.employees || []);
            setError("");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load employees."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadEmployees();
    }, []);

    function updateField(
        event: ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
    ) {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    function clearForm() {
        setForm({ ...initialForm });
        setPhoto(null);
        setIdProof(null);
        setError("");
        setSuccess("");

        const photoInput = document.getElementById(
            "employee-photo"
        ) as HTMLInputElement | null;

        const proofInput = document.getElementById(
            "employee-proof"
        ) as HTMLInputElement | null;

        if (photoInput) photoInput.value = "";
        if (proofInput) proofInput.value = "";
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (Object.values(form).some((value) => !value.trim())) {
            setError("Please fill in all employee details.");
            return;
        }

        if (!photo) {
            setError("Please upload the employee photograph.");
            return;
        }

        if (!idProof) {
            setError("Please upload the employee ID proof.");
            return;
        }

        if (photo.size > 5 * 1024 * 1024) {
            setError("Photo must be under 5 MB.");
            return;
        }

        if (idProof.size > 5 * 1024 * 1024) {
            setError("ID proof must be under 5 MB.");
            return;
        }

        setSaving(true);

        try {
            const data = new FormData();

            data.append("employeeData", JSON.stringify(form));
            data.append("photo", photo);
            data.append("idProof", idProof);

            const response = await fetch("/api/admin/employees", {
                method: "POST",
                body: data,
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Registration failed.");
            }

            clearForm();
            setSuccess("Employee registered successfully!");

            await loadEmployees();

            window.scrollTo({
                top: document.body.scrollHeight,
                behavior: "smooth",
            });
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Employee registration failed."
            );
        } finally {
            setSaving(false);
        }
    }

    // DELETE EMPLOYEE
    async function handleDeleteEmployee() {
        if (!selectedEmployee || deleting) return;

        const confirmed = window.confirm(
            `Are you sure you want to permanently delete ${selectedEmployee.fullName} and all their uploaded documents?`
        );

        if (!confirmed) return;

        setDeleting(true);
        setError("");
        setSuccess("");

        try {
            const response = await fetch(
                `/api/admin/employees?id=${encodeURIComponent(selectedEmployee.id)}`,
                { method: "DELETE" }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error || "Unable to delete employee."
                );
            }

            setSelectedEmployee(null);
            setSuccess("Employee deleted successfully.");

            await loadEmployees();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Employee deletion failed."
            );
        } finally {
            setDeleting(false);
        }
    }

    function formatDate(value?: string) {
        if (!value) return "—";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return value;

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
    }

    function getValue(employee: Employee, key: DetailKey) {
        const value = employee[key];

        if (value === null || value === undefined || value === "") {
            return "—";
        }

        if (key === "dateOfBirth" || key === "joiningDate") {
            return formatDate(String(value));
        }

        return String(value);
    }

    function renderInput(
        label: string,
        name: FormField,
        type = "text"
    ) {
        return (
            <label key={name} className="block">
                <span className="mb-2 block text-sm font-medium text-gray-700">
                    {label}
                    <span className="ml-1 text-pink-600">*</span>
                </span>

                <input
                    name={name}
                    type={type}
                    required
                    value={form[name]}
                    onChange={updateField}
                    min={type === "number" ? "0" : undefined}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
                />
            </label>
        );
    }

    return (
        <main className="min-h-screen bg-[#faf8fa] px-4 py-8 md:px-8">
            <div className="mx-auto max-w-7xl">

                {/* PAGE HEADER */}

                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-pink-600">
                            Bistar Water · Administration
                        </p>

                        <h1 className="mt-2 text-3xl font-bold text-gray-900">
                            Employee Management
                        </h1>

                        <p className="mt-2 text-sm text-gray-500">
                            Register and manage Bistar factory employees.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-pink-100 bg-white px-6 py-4 shadow-sm">
                        <p className="text-xs text-gray-500">
                            Total Employees
                        </p>

                        <p className="mt-1 text-3xl font-bold text-pink-600">
                            {employees.length}
                        </p>
                    </div>
                </div>

                {/* ALERTS */}

                {error && (
                    <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                        {success}
                    </div>
                )}

                {/* REGISTRATION FORM */}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {formSections.map((section) => (
                        <section
                            key={section.title}
                            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7"
                        >
                            <div className="mb-6">
                                <h2 className="text-lg font-semibold text-gray-900">
                                    {section.title}
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    {section.description}
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                                {section.fields.map((field) =>
                                    renderInput(
                                        field.label,
                                        field.name,
                                        field.type
                                    )
                                )}

                                {section.title === "Personal Information" && (
                                    <label className="block">
                                        <span className="mb-2 block text-sm font-medium text-gray-700">
                                            Gender
                                            <span className="ml-1 text-pink-600">*</span>
                                        </span>

                                        <select
                                            name="gender"
                                            required
                                            value={form.gender}
                                            onChange={updateField}
                                            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-pink-400"
                                        >
                                            <option value="">Select gender</option>
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </label>
                                )}

                                {section.title === "Address Details" && (
                                    <div className="md:col-span-2 lg:col-span-3">
                                        <label className="block">
                                            <span className="mb-2 block text-sm font-medium text-gray-700">
                                                Full Residential Address
                                                <span className="ml-1 text-pink-600">*</span>
                                            </span>

                                            <textarea
                                                name="address"
                                                required
                                                rows={3}
                                                value={form.address}
                                                onChange={updateField}
                                                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-pink-400"
                                            />
                                        </label>
                                    </div>
                                )}
                            </div>
                        </section>
                    ))}

                    {/* DOCUMENT UPLOAD */}

                    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
                        <div className="mb-6">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Documents & Photograph
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Upload employee photograph and identity proof.
                                Maximum file size: 5 MB each.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <label className="block">
                                <span className="mb-2 block text-sm font-medium text-gray-700">
                                    Employee Photograph
                                    <span className="ml-1 text-pink-600">*</span>
                                </span>

                                <input
                                    id="employee-photo"
                                    type="file"
                                    accept="image/jpeg,image/png"
                                    required
                                    onChange={(event) =>
                                        setPhoto(event.target.files?.[0] || null)
                                    }
                                    className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm"
                                />

                                <span className="mt-1 block text-xs text-gray-400">
                                    JPG or PNG format.
                                </span>
                            </label>

                            <label className="block">
                                <span className="mb-2 block text-sm font-medium text-gray-700">
                                    Employee ID Proof
                                    <span className="ml-1 text-pink-600">*</span>
                                </span>

                                <input
                                    id="employee-proof"
                                    type="file"
                                    accept="image/jpeg,image/png,application/pdf"
                                    required
                                    onChange={(event) =>
                                        setIdProof(event.target.files?.[0] || null)
                                    }
                                    className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm"
                                />

                                <span className="mt-1 block text-xs text-gray-400">
                                    PDF, JPG or PNG format.
                                </span>
                            </label>
                        </div>
                    </section>

                    {/* FORM BUTTONS */}

                    <div className="flex flex-wrap justify-end gap-3">
                        <button
                            type="button"
                            onClick={clearForm}
                            className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                        >
                            Clear Form
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-xl bg-pink-600 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-pink-200 transition hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? "Saving Employee..." : "Register Employee"}
                        </button>
                    </div>
                </form>

                {/* REGISTERED EMPLOYEES */}

                <section className="mt-12 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
                    <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900">
                                Registered Employees
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Select an employee to view their complete profile.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={loadEmployees}
                            disabled={loading}
                            className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                        >
                            {loading ? "Refreshing..." : "↻ Refresh"}
                        </button>
                    </div>

                    {loading ? (
                        <p className="py-10 text-center text-sm text-gray-500">
                            Loading employees...
                        </p>
                    ) : employees.length === 0 ? (
                        <p className="py-10 text-center text-sm text-gray-500">
                            No employees registered yet.
                        </p>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {employees.map((employee) => (
                                <button
                                    key={employee.id}
                                    type="button"
                                    onClick={() => setSelectedEmployee(employee)}
                                    className="group w-full overflow-hidden rounded-2xl border border-gray-200 bg-white text-left transition-all duration-300 hover:-translate-y-1 hover:border-pink-200 hover:shadow-xl"
                                >
                                    {/* PASSPORT SIZE PHOTO */}

                                    <div className="flex h-[190px] w-full items-center justify-center bg-white p-4">
                                        {employee.hasPhoto ? (
                                            <img
                                                src={`/api/admin/employees/${employee.id}/photo`}
                                                alt={employee.fullName}
                                                className="h-[160px] w-[120px] rounded-lg border border-gray-200 object-cover object-center shadow-sm"
                                            />
                                        ) : (
                                            <div className="flex h-[160px] w-[120px] items-center justify-center rounded-lg bg-pink-50 text-4xl font-bold text-pink-400">
                                                {employee.fullName?.charAt(0)?.toUpperCase() || "E"}
                                            </div>
                                        )}
                                    </div>

                                    {/* EMPLOYEE DETAILS */}

                                    <div className="flex min-h-[126px] items-center gap-3 border-t border-gray-100 p-4">
                                        <div className="min-w-0 flex-1">
                                            <h3 className="truncate text-lg font-bold text-gray-900">
                                                {employee.fullName}
                                            </h3>

                                            <p className="mt-1 truncate text-sm font-bold text-pink-600">
                                                {employee.designation || "Employee"}
                                            </p>

                                            <p className="mt-2 text-sm text-gray-600">
                                                {employee.mobile}
                                            </p>
                                        </div>

                                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-pink-50 text-3xl text-pink-600 transition-all duration-300 group-hover:bg-pink-600 group-hover:text-white">
                                            ›
                                        </span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* EMPLOYEE DETAILS POPUP */}

            {selectedEmployee && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm md:p-6"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !deleting) {
                            setSelectedEmployee(null);
                        }
                    }}
                >
                    <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

                        {/* POPUP HEADER */}

                        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-100 bg-white p-5 md:p-6">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-pink-600">
                                    Bistar Water · Employee Records
                                </p>

                                <h2 className="mt-1 text-xl font-bold text-gray-900">
                                    Employee Profile
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Complete employee information
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedEmployee(null)}
                                disabled={deleting}
                                aria-label="Close employee details"
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-lg text-gray-600 transition hover:bg-gray-200 disabled:opacity-50"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="p-5 md:p-7">

                            {/* EMPLOYEE IDENTITY */}

                            <div className="mb-8 flex flex-wrap items-center gap-5 rounded-2xl bg-[#faf8fa] p-5">
                                {selectedEmployee.hasPhoto ? (
                                    <img
                                        src={`/api/admin/employees/${selectedEmployee.id}/photo`}
                                        alt={selectedEmployee.fullName}
                                        className="h-[120px] w-[90px] rounded-lg border border-gray-200 object-cover object-center shadow-sm"
                                    />
                                ) : (
                                    <div className="flex h-[120px] w-[90px] items-center justify-center rounded-lg bg-pink-100 text-3xl font-bold text-pink-600">
                                        {selectedEmployee.fullName?.charAt(0)?.toUpperCase() || "E"}
                                    </div>
                                )}

                                <div className="min-w-0">
                                    <h3 className="text-2xl font-bold text-gray-900">
                                        {selectedEmployee.fullName}
                                    </h3>

                                    <p className="mt-1 font-semibold text-pink-600">
                                        {selectedEmployee.designation || "Employee"}
                                    </p>

                                    <p className="mt-1 text-sm text-gray-600">
                                        {selectedEmployee.mobile}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-400">
                                        {selectedEmployee.department || "Bistar Water"}
                                    </p>
                                </div>
                            </div>

                            {/* ALL EMPLOYEE DETAILS */}

                            {detailSections.map((section) => (
                                <div key={section.title} className="mb-8">
                                    <h4 className="mb-4 border-b border-gray-100 pb-3 text-base font-bold text-gray-900">
                                        {section.title}
                                    </h4>

                                    <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
                                        {section.fields.map(([label, key]) => (
                                            <div key={key}>
                                                <p className="text-xs font-medium text-gray-400">
                                                    {label}
                                                </p>

                                                <p className="mt-1 break-words text-sm font-semibold text-gray-900">
                                                    {getValue(selectedEmployee, key)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}

                            {/* DOCUMENT DETAILS */}

                            <div className="rounded-2xl border border-gray-100 bg-gray-50 p-5">
                                <h4 className="mb-4 font-bold text-gray-900">
                                    Uploaded Documents
                                </h4>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div className="rounded-xl bg-white p-4">
                                        <p className="text-xs text-gray-400">
                                            Employee Photograph
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-gray-800">
                                            {selectedEmployee.hasPhoto
                                                ? "Available ✓"
                                                : "Not uploaded"}
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-white p-4">
                                        <p className="text-xs text-gray-400">
                                            ID Proof
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-gray-800">
                                            {selectedEmployee.hasIdProof
                                                ? "Available ✓"
                                                : "Not uploaded"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* REGISTRATION DATE */}

                            <div className="mt-6 border-t border-gray-100 pt-5">
                                <p className="text-xs text-gray-400">
                                    Registered On
                                </p>

                                <p className="mt-1 text-sm font-semibold text-gray-700">
                                    {formatDate(selectedEmployee.createdAt)}
                                </p>
                            </div>

                            {/* DELETE AND CLOSE BUTTONS */}

                            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={handleDeleteEmployee}
                                    disabled={deleting}
                                    className="flex-1 rounded-xl border border-red-200 bg-red-50 px-6 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {deleting ? "Deleting..." : "Delete Employee"}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setSelectedEmployee(null)}
                                    disabled={deleting}
                                    className="flex-1 rounded-xl bg-pink-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-pink-700 disabled:opacity-50"
                                >
                                    Close Profile
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
