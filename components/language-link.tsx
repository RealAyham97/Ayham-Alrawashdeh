import Link from "next/link";

const LABEL = { en: "Read this page in English", ar: "اقرأ هذه الصفحة بالعربية" };

/** Link to the same page in another language. `to` is the language it opens. */
export function LanguageLink({ href, to }: { href: string; to: "en" | "ar" }) {
  return (
    <Link
      href={href}
      lang={to}
      dir={to === "ar" ? "rtl" : "ltr"}
      className="t-mono-label mt-2 inline-flex min-h-[44px] items-center text-text-muted underline underline-offset-4 hover:text-text"
    >
      {LABEL[to]}
    </Link>
  );
}
