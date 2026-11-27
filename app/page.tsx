import { Certificate } from "@/components/certificate/Certificate";

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center bg-background p-10">
      <Certificate
        recipientName="Jordan Ellis"
        course="Advanced React Patterns"
        date="November 24, 2026"
        instructorName="Brad Traversy"
      />
    </main>
  );
}
