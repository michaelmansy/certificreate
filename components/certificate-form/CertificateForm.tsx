"use client";

import { useId, useState } from "react";
import { Certificate } from "@/components/certificate/Certificate";

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function Field({ label, value, onChange }: FieldProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-muted">
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
      />
    </div>
  );
}

export function CertificateForm() {
  const [recipientName, setRecipientName] = useState("");
  const [course, setCourse] = useState("");
  const [date, setDate] = useState("");
  const [instructorName, setInstructorName] = useState("");

  const downloadHref = `/api/export/png?${new URLSearchParams({
    recipientName,
    course,
    date,
    instructorName,
  }).toString()}`;

  return (
    <div className="flex w-full max-w-5xl flex-col gap-8 md:flex-row md:items-start">
      <div className="flex w-full flex-col gap-4 rounded-lg border border-border bg-surface p-6 md:w-80">
        <Field label="Recipient name" value={recipientName} onChange={setRecipientName} />
        <Field label="Course" value={course} onChange={setCourse} />
        <Field label="Date" value={date} onChange={setDate} />
        <Field label="Instructor" value={instructorName} onChange={setInstructorName} />
        <a
          href={downloadHref}
          download="certificate.png"
          className="mt-2 rounded-md bg-accent px-4 py-2 text-center text-sm font-medium text-accent-ink hover:bg-accent-hover"
        >
          Download PNG
        </a>
      </div>

      <div className="flex flex-1 items-center justify-center">
        <Certificate
          recipientName={recipientName}
          course={course}
          date={date}
          instructorName={instructorName}
        />
      </div>
    </div>
  );
}
