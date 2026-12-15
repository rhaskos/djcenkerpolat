import Link from 'next/link';

export default function PendingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/monogram.svg" alt="" className="h-10 w-10" />
      <h1 className="text-xl font-bold">Hesabınız onay bekliyor</h1>
      <p className="max-w-md text-sm text-zinc-400">Kariyer yöneticisi size bir rol atadığında panele erişebilirsiniz.</p>
      <Link href="/admin/login" className="text-sm text-[#C39A73] hover:underline">Giriş sayfasına dön</Link>
    </main>
  );
}
