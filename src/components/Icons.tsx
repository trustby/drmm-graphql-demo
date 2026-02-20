interface IconProps {
  className?: string;
}

export function RefreshIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M16 10A6 6 0 1 1 14.24 5.76" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M16 3.8V6.8H13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SaveIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M4 3.5H13L16.5 7V16.5H4V3.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M6 3.5V8H12V3.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M7 13H13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function ResetIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M15.5 10A5.5 5.5 0 1 1 13.9 6.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M14 3.8H16.8V6.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PatchesIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M7.2 4.5L9.2 2.5L11 4.3L13.3 2L15.7 4.4L13.4 6.7L15.2 8.5L13.2 10.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12.8 15.5L10.8 17.5L9 15.7L6.7 18L4.3 15.6L6.6 13.3L4.8 11.5L6.8 9.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.8 13.2L13.2 6.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function PolicyIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M5 4.5H15V15.5H5V4.5Z" stroke="currentColor" strokeWidth="1.6" />
      <path d="M7.4 8H12.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M7.4 11H12.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M7.4 14H10.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function CloseIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M5 5L15 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function ClearIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M5 6H15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M7 6V15.5H13V6" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M8.5 4H11.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
