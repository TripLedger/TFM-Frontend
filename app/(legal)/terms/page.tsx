import type { Metadata } from "next";
import { LegalDocument, LegalSection } from "@/components/legal/LegalDocument";

export const metadata: Metadata = {
  title: "Terms of Service — Tabr",
  description: "Terms of Service for Tabr, the group expense and payments app.",
};

export default function TermsOfServicePage() {
  return (
    <LegalDocument title="Terms of Service">
      <LegalSection title="1. What Tabr Is">
        <p>
          Tabr is a group expense and payments tool that helps friends and
          travel companions split costs, see who owes whom, and settle up
          directly. Unlike a plain expense tracker, Tabr can move real
          money: settling a balance with another user is processed through
          Tabr&apos;s own ledger and licensed payment partners (see{" "}
          <a href="/about" className="text-[#F8F8FF] underline underline-offset-2">
            About Tabr
          </a>
          ), not just recorded as having happened elsewhere.
        </p>
      </LegalSection>

      <LegalSection title="2. Eligibility">
        <p>
          You must be at least 13 years old to use Tabr. By creating an
          account or using the service, you confirm that you meet this age
          requirement.
        </p>
      </LegalSection>

      <LegalSection title="3. Your Account">
        <p>
          You are responsible for keeping your account secure. Do not share
          your sign-in credentials, authentication codes, or sign-in links
          with anyone else. You are responsible for all activity that occurs
          under your account, including expenses and settlements recorded
          while you are signed in.
        </p>
      </LegalSection>

      <LegalSection title="4. Acceptable Use">
        <p>
          Use Tabr only for lawful purposes. You may not use Tabr to
          record fraudulent transactions, impersonate other people, access
          another person&apos;s account without permission, or manipulate
          another user&apos;s expense records without their knowledge. We may
          investigate and take action against accounts that abuse the
          service.
        </p>
      </LegalSection>

      <LegalSection title="5. Expense & Settlement Records">
        <p>
          Tabr stores expenses and settlements as entered by users. We do
          not independently verify amounts, payers, participants, or whether
          a real-world payment was made. You and your trip members are
          responsible for the accuracy of entries in your shared trips.
        </p>
      </LegalSection>

      <LegalSection title="6. Payments and Financial Liability">
        <p>
          Tabr is not a bank and does not hold a banking or payment
          service license. Where Tabr processes real money — wallet
          funding, settlements between users, or withdrawals to a bank
          account — this is carried out through regulated third-party
          payment service providers (currently Monnify). We are not liable
          for delays or failures caused by a payment provider outside our
          control, or for disputes between users over money owed, paid, or
          allegedly unpaid. Any financial disagreement between users is
          solely between the people involved.
        </p>
      </LegalSection>

      <LegalSection title="7. Intellectual Property">
        <p>
          The Tabr name, logo, product design, and software are owned by
          the Tabr team. You may not copy, reproduce, redistribute, or
          reverse-engineer any part of the product without our prior written
          permission, except as allowed by applicable law.
        </p>
      </LegalSection>

      <LegalSection title="8. Termination">
        <p>
          We reserve the right to suspend or terminate accounts that violate
          these terms, or that we reasonably believe pose a risk to the
          service or other users, without prior notice.
        </p>
      </LegalSection>

      <LegalSection title="9. Changes to These Terms">
        <p>
          We may update these terms from time to time. When we do, we will
          revise the &quot;Last updated&quot; date at the top of this page.
          Continued use of Tabr after changes take effect constitutes
          acceptance of the revised terms.
        </p>
      </LegalSection>

      <LegalSection title="10. Contact">
        <p>
          Questions about these terms? Reach us at{" "}
          <a
            href="mailto:tabr.info@gmail.com"
            className="text-[#F8F8FF] underline underline-offset-2"
          >
            tabr.info@gmail.com
          </a>
          .
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
