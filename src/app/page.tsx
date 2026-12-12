import { redirect } from "next/navigation";
import { halamanAwal, penggunaSaatIni } from "@/lib/auth";

export default async function Beranda() {
  const pengguna = await penggunaSaatIni();
  redirect(pengguna ? halamanAwal(pengguna.peran) : "/masuk");
}
