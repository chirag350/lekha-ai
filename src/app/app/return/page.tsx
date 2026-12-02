import { redirect } from "next/navigation";
import { defaultPeriod } from "@/engine/flows/returns";
export default function ReturnIndex() { redirect(`/app/return/${defaultPeriod()}`); }
