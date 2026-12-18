import type { Metadata } from "next";
import DeleteAccountContent from "@/components/DeleteAccountContent";

export const metadata: Metadata = {
  title: "Delete your account",
  description: "How to delete your VALSYNC account and referral data.",
  alternates: { canonical: "/delete-account.html" },
};

export default function DeleteAccountPage() {
  return <DeleteAccountContent />;
}
