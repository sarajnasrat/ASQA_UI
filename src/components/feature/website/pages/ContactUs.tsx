import { useEffect, useState } from "react";
import axios from "axios";
import { Mail, MessageSquare, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { API_BASE_URL } from "../../../../config/api";

type ContactEntry = {
  id: number;
  name?: string;
  lastName?: string;
  organization?: string;
  phoneNumber?: string;
  email?: string;
};

export default function ContactUs() {
  const { t } = useTranslation();
  const [contacts, setContacts] = useState<ContactEntry[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    axios.get(`${API_BASE_URL.replace(/\/$/, "")}/contact-us/all`)
      .then(({ data }) => {
        if (cancelled) return;
        const records = data?.data?.data ?? data?.data ?? data;
        setContacts(Array.isArray(records) ? records : []);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => { cancelled = true; };
  }, [attempt]);

  return (
    <div className="min-h-screen bg-slate-50 pt-24">
      <header
        className="relative flex min-h-[420px] items-center overflow-hidden bg-slate-950 bg-cover bg-center px-5 py-24 text-white md:min-h-[500px]"
        style={{ backgroundImage: "linear-gradient(0deg, rgba(7, 25, 60, 0.93), rgba(7, 25, 60, 0.68)), url('/static/contact-directory-hero.png')" }}
      >
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-end justify-between gap-6">
          <div>
            <img
              src="/static/afghanistan-emirate-emblem.jpg"
              alt=""
              width={72}
              height={72}
              className="mb-4 size-[72px] rounded-lg bg-white object-contain p-1"
            />
            <h1 className="text-4xl font-bold sm:text-5xl">{t("contactDirectory.title")}</h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-blue-100 sm:text-lg">{t("contactDirectory.description")}</p>
          </div>
          <Link to="/contact" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 font-semibold text-blue-900 hover:bg-blue-50">
            <MessageSquare size={18} aria-hidden="true" />
            {t("website.contact.form.title")}
          </Link>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-10" aria-labelledby="contact-list-heading">
        <h2 id="contact-list-heading" className="mb-4 text-2xl font-bold text-slate-900">{t("contactDirectory.listTitle")}</h2>
        {contacts.length > 0 && <p className="mb-3 text-sm text-slate-600 sm:hidden">{t("contactDirectory.scrollHint")}</p>}
        {status === "loading" && <p role="status">{t("common.loading")}</p>}
        {status === "error" && (
          <div role="alert" className="rounded-xl bg-white p-6">
            <p>{t("common.error")}</p>
            <button type="button" className="mt-3 font-semibold text-blue-700 underline" onClick={() => {
              setStatus("loading");
              setAttempt((value) => value + 1);
            }}>{t("contactDirectory.retry")}</button>
          </div>
        )}
        {status === "ready" && contacts.length === 0 && <p role="status">{t("common.noData")}</p>}
        {contacts.length > 0 && (
          <div
            role="region"
            aria-labelledby="contact-list-heading"
            tabIndex={0}
            className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <table className="w-full min-w-[36rem] text-start text-sm">
              <thead className="border-b border-slate-200 bg-slate-100 text-slate-800">
                <tr>
                  <th scope="col" className="px-4 py-3 text-start">{t("contactUs.fullName")}</th>
                  <th scope="col" className="px-4 py-3 text-start">{t("contactUs.organization")}</th>
                  <th scope="col" className="px-4 py-3 text-start">{t("contactUs.phoneNumber")}</th>
                  <th scope="col" className="px-4 py-3 text-start">{t("contactUs.email")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {contacts.map((contact) => (
                  <tr key={contact.id} className="even:bg-slate-50 hover:bg-blue-50/60">
                    <th scope="row" className="px-4 py-3 text-start font-semibold text-slate-900">
                      {[contact.name, contact.lastName].filter(Boolean).join(" ") || "—"}
                    </th>
                    <td className="px-4 py-3">{contact.organization || "—"}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {contact.phoneNumber ? (
                        <a className="inline-flex items-center gap-2 text-blue-700 hover:underline" href={`tel:${contact.phoneNumber.replace(/[^+\d]/g, "")}`}>
                          <Phone size={15} aria-hidden="true" />
                          <bdi>{contact.phoneNumber}</bdi>
                        </a>
                      ) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      {contact.email ? (
                        <a className="inline-flex items-center gap-2 text-blue-700 hover:underline" href={`mailto:${contact.email}`}>
                          <Mail size={15} aria-hidden="true" className="shrink-0" />
                          <bdi className="wrap-anywhere">{contact.email}</bdi>
                        </a>
                      ) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
