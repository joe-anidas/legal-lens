export default function LegalLensLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex-1 w-full">{children}</main>
  );
}
