import { Certificate } from "@/components/certificate/Certificate";

export const instant = false;

function toStringParam(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : "";
}

export default async function PrintCertificatePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;

  return (
    <Certificate
      recipientName={toStringParam(params.recipientName)}
      course={toStringParam(params.course)}
      date={toStringParam(params.date)}
      instructorName={toStringParam(params.instructorName)}
    />
  );
}
