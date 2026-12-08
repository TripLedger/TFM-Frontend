import type { Metadata } from "next";
import { LegalDocument, LegalSection } from "@/components/legal/LegalDocument";

export const metadata: Metadata = {
  title: "About Tabr",
  description:
    "What Tabr is, who runs it, and how it uses Monnify to move real money between users.",
};

export default function AboutPage() {
  return (
    <LegalDocument title="About Tabr">
      <LegalSection title="What Tabr Is">
        <p>
          Tabr is a group expense and payments app built for friends and
          groups in Nigeria. It helps people split shared costs — meals,
          trips, rent, recurring bills — track who owes what, and settle
          balances directly inside the app. A built-in debt simplification
          engine reduces a group&apos;s tangle of individual debts down to the
          smallest possible set of payments needed to clear everyone&apos;s
          balance.
        </p>
        <p>
          Tabr also includes a discovery feature that helps groups find
          places to go based on location, category, and budget, alongside
          crowdsourced ratings from the group&apos;s own past outings.
        </p>
      </LegalSection>

      <LegalSection title="The Company">
        <p>
          Tabr is operated by <strong>TABR LTD</strong>, a private company
          limited by shares, incorporated in Nigeria under the Companies and
          Allied Matters Act 2020.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>RC Number: 9911119</li>
          <li>Incorporated: 5 October 2026</li>
          <li>
            Registered address: No. 7, Gashash Road, Barnawa, Kaduna State,
            Nigeria
          </li>
          <li>Tax Identification Number: 2621894623736</li>
        </ul>
      </LegalSection>

      <LegalSection title="How Settlement Works">
        <p>
          When a user settles a balance with someone else in Tabr, that
          payment is processed through Tabr&apos;s own ledger and real
          payment rails — it is not just a record of a transfer that
          happened somewhere else. Two settlement paths exist:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Same-currency (NGN-to-NGN):</strong> funds move directly
            between the two users&apos; Tabr balances.
          </li>
          <li>
            <strong>Cross-currency:</strong> for cross-border settlement,
            Tabr uses its own treasury on the Celo and Stellar networks to
            deliver value directly to a recipient&apos;s wallet.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Our Integration with Monnify">
        <p>
          Tabr integrates with Monnify as its licensed Nigerian payment
          service provider for the parts of the product that touch real NGN
          bank rails:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Deposits:</strong> each user is issued a dedicated
            Monnify virtual account (NUBAN) for funding their Tabr balance
            by bank transfer.
          </li>
          <li>
            <strong>Disbursements:</strong> users can withdraw their Tabr
            balance back out to their own personal bank account via
            Monnify&apos;s single-transfer disbursement API, one
            user-initiated transfer at a time.
          </li>
        </ul>
        <p>
          Tabr is not a bank and does not hold a banking or payment service
          license itself. All real money movement described above is
          processed by Monnify, a company licensed by the Central Bank of
          Nigeria for this purpose.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Questions about Tabr or this integration? Reach us at{" "}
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
