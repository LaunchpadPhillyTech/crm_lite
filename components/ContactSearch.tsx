"use client";

import { useState } from "react";
import { ContactList } from "@/components/ContactList";

type ContactWithDeals = {
  id: string;
  name: string;
  company: string | null;
  email: string | null;
  deals: { id: string }[];
};

export function ContactSearch({ contacts }: { contacts: ContactWithDeals[] }) {
  const [search, setSearch] = useState("");

  const filtered = contacts.filter((contact) =>
    contact.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <input
        type="text"
        placeholder="Search contacts by name..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <ContactList contacts={filtered} />
    </>
  );
}
