interface CertificateProps {
  recipientName: string;
  course: string;
  date: string;
  instructorName: string;
}

function CornerFlourish({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 60 60"
      fill="none"
      aria-hidden="true"
      className={`absolute h-[54px] w-[54px] ${className}`}
    >
      <path d="M6 54 V18 Q6 6 18 6 H54" stroke="currentColor" strokeWidth="1.6" />
      <path d="M6 32 Q6 20 18 20" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="6" cy="54" r="2.6" fill="currentColor" />
    </svg>
  );
}

export function Certificate({
  recipientName,
  course,
  date,
  instructorName,
}: CertificateProps) {
  return (
    <div
      id="certificate"
      className="relative aspect-[1.414] w-[760px] bg-cert-bg p-[34px] font-sans text-cert-ink"
    >
      <div className="absolute inset-[16px] border-[3px] border-cert-border-outer" />
      <div className="absolute inset-[24px] border border-cert-border-inner" />

      <CornerFlourish className="left-[10px] top-[10px] text-cert-flourish" />
      <CornerFlourish className="right-[10px] top-[10px] -scale-x-100 text-cert-flourish" />
      <CornerFlourish className="bottom-[10px] left-[10px] -scale-y-100 text-cert-flourish" />
      <CornerFlourish className="bottom-[10px] right-[10px] scale-[-1] text-cert-flourish" />

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-[54px] py-[36px] text-center">
        <p className="mb-[14px] text-[11.5px] uppercase tracking-[0.24em] text-cert-muted">
          Certificate of Completion
        </p>
        <h1 className="mb-[20px] font-serif text-[34px] font-bold">{course}</h1>
        <p className="text-[12.5px] text-cert-muted">This certifies that</p>
        <p className="my-[10px] mb-[18px] font-serif text-[30px] font-semibold italic">
          {recipientName}
        </p>
        <p className="mb-[30px] max-w-[480px] font-serif text-[19px] font-semibold">
          has successfully completed the course with distinction
        </p>

        <div className="mt-auto grid w-full grid-cols-[1fr_auto_1fr] items-end gap-4">
          <div className="text-center">
            <div className="mb-1 border-b border-cert-border-inner pb-1 font-serif text-[16px] italic">
              {instructorName}
            </div>
            <div className="text-[10px] uppercase tracking-[0.14em] text-cert-muted">
              Instructor
            </div>
          </div>

          <div className="flex h-[58px] w-[58px] items-center justify-center rounded-full border-2 border-cert-border-outer font-serif text-[20px] font-bold text-cert-border-outer">
            C
          </div>

          <div className="text-center">
            <div className="mb-1 border-b border-cert-border-inner pb-1 font-sans text-[14px]">
              {date}
            </div>
            <div className="text-[10px] uppercase tracking-[0.14em] text-cert-muted">
              Date
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
