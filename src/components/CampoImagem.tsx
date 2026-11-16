"use client";

import type { Imagem } from "@/lib/modelo";

type Props = {
  titulo: string;
  valor: Imagem | null;
  alterar: (img: Imagem | null) => void;
  dica?: string;
};

export async function lerImagem(arquivo: File): Promise<Imagem> {
  if (!["image/png", "image/jpeg"].includes(arquivo.type)) throw new Error("Escolha uma imagem PNG ou JPG.");
  if (arquivo.size > 5 * 1024 * 1024) throw new Error("Cada imagem deve ter no máximo 5 MB nesta primeira versão.");
  const dados = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    reader.readAsDataURL(arquivo);
  });
  const img = new window.Image();
  img.src = dados;
  await img.decode();
  return { id: crypto.randomUUID(), nome: arquivo.name, dados, largura: img.naturalWidth, altura: img.naturalHeight };
}

export default function CampoImagem({ titulo, valor, alterar, dica }: Props) {
  return (
    <div className="file-section">
      <span className="field-label">{titulo}</span>
      {dica && <p className="field-help">{dica}</p>}
      {valor ? (
        <div className="file-preview">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={valor.dados} alt={valor.nome} />
          <div className="file-actions">
            <span className="small-muted">{valor.nome}</span>
            <button type="button" className="btn btn-secondary btn-small" onClick={() => alterar(null)}>Remover imagem</button>
          </div>
        </div>
      ) : (
        <label className="file-drop">
          <span className="file-icon">＋</span>
          <strong>Adicionar imagem</strong>
          <span>PNG ou JPG • máximo de 5 MB</span>
          <input type="file" accept="image/png,image/jpeg" onChange={async e => {
            const arquivo = e.target.files?.[0];
            if (!arquivo) return;
            try { alterar(await lerImagem(arquivo)); } catch (err) { alert(err instanceof Error ? err.message : "Erro ao carregar imagem"); }
            e.target.value = "";
          }} />
        </label>
      )}
    </div>
  );
}
