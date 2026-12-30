import dynamic from "next/dynamic";

const EstudioClient = dynamic(() => import("./EstudioClient"), {
  loading: () => (
    <div style={{ padding: "24px 0", color: "var(--rsd-tinta-2)" }}>
      Carregando adaptador...
    </div>
  ),
});

export default function EstudioPage() {
  return <EstudioClient />;
}
