"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type ContactWithDeals = {
  id: string;
  name: string;
  company: string | null;
  email: string | null;
  deals: { id: string }[];
};

export function ContactList({ contacts }: { contacts: ContactWithDeals[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (contact) =>
        contact.name.toLowerCase().includes(q) ||
        (contact.company ?? "").toLowerCase().includes(q)
    );
  }, [contacts, query]);

  return (
    <>
      <input
        type="search"
        placeholder="Search by name or company…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search contacts"
      />
      <ul className="contact-list">
        {filtered.map((contact) => (
          <li key={contact.id} className="card">
            <div className="contact-row">
              <Link href={`/contacts/${contact.id}`}>
                <strong>{contact.name}</strong>
              </Link>
              <span className="muted">{contact.deals.length} deal(s)</span>
            </div>
            <div className="muted">
              {contact.company ?? "—"} {contact.email ? `· ${contact.email}` : ""}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
