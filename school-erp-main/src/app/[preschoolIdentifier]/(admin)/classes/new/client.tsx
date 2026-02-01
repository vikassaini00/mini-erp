import React, { useState } from "react";
import type { ClassData } from "@/lib/types/classTypes";
import type { AcademicYearOption, TeacherOption } from "@/lib/types/classTypes";

interface ClassFormProps {
  preschoolId: string;
  preschoolIdentifierFromUrl: string;
  academicYears: AcademicYearOption[];
  availableTeachers: TeacherOption[];
  classId?: string;
  mode?: "create" | "edit";
  initialData?: ClassData; // for editing pre-filled data
}

export default function ClassForm({
  preschoolId,
  academicYears,
  mode = "create",
  initialData,
}: ClassFormProps) {
  // Local state for controlled form inputs, initialize with initialData or defaults
  const [formState, setFormState] = useState<ClassData>({
    class_id: initialData?.class_id,
    preschool_id: preschoolId,
    academic_year_id: initialData?.academic_year_id || "",
    name: initialData?.name || "",
    section: initialData?.section || "",
    capacity: initialData?.capacity || undefined,
    room_number: initialData?.room_number || "",
    description: initialData?.description || "",
    is_active: initialData?.is_active ?? true,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormState((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Submit logic here (call your API or actions)
    console.log("Submitting form data:", formState);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-xl font-semibold">{mode === "create" ? "Create New Class" : "Edit Class"}</h2>

      <label>
        Name*:
        <input
          type="text"
          name="name"
          value={formState.name}
          onChange={handleChange}
          required
          maxLength={100}
        />
      </label>

      <label>
        Academic Year:
        <select
          name="academic_year_id"
          value={formState.academic_year_id || ""}
          onChange={handleChange}
        >
          <option value="">Select academic year</option>
          {academicYears.map((year) => (
            <option key={year.academic_year_id} value={year.academic_year_id}>
              {year.year_name}
            </option>
          ))}
        </select>
      </label>

      <label>
        Section:
        <input
          type="text"
          name="section"
          value={formState.section || ""}
          onChange={handleChange}
          maxLength={50}
        />
      </label>

      <label>
        Capacity:
        <input
          type="number"
          name="capacity"
          value={formState.capacity || ""}
          onChange={handleChange}
          min={1}
        />
      </label>

      <label>
        Room Number:
        <input
          type="text"
          name="room_number"
          value={formState.room_number || ""}
          onChange={handleChange}
          maxLength={50}
        />
      </label>

      <label>
        Description:
        <textarea
          name="description"
          value={formState.description || ""}
          onChange={handleChange}
          maxLength={1000}
        />
      </label>

      <label>
        Active:
        <input
          type="checkbox"
          name="is_active"
          checked={!!formState.is_active}
          onChange={(e) => setFormState(prev => ({ ...prev, is_active: e.target.checked }))}
        />
      </label>

      {/* You can add homeroom_teacher selection here if needed */}

      <button type="submit" className="btn-primary">
        {mode === "create" ? "Create Class" : "Save Changes"}
      </button>
    </form>
  );
}
