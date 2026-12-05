"use client";

import { useState } from "react";
import type { Imagem } from "@/lib/modelo";

type Props = {
  titulo: string;
  valor: Imagem | null;
  alterar: (img: Imagem | null) => void;
  dica?: string;
  permitirCamera?: boolean;
};

/** Fotos tiradas por celulares podem exceder 5 MB. Reduzimos apenas fotos capturadas pela câmera. */
async function reduzirFotoCamera(arquivo: File): Promise<File> {
  if (["image/png", "image/jpeg"].includes(arquivo.type) && arquivo.size <= 5 * 1024 * 1024) return arquivo;
  const url = URL.createObjectURL(arquivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const fator = Math.min(1, 2200 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * fator));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * fator));
    const contexto = canvas.getContext("2d");
    if (!contexto) throw new Error("Não foi possível preparar a fotografia.");
    contexto.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error("Não foi possível compactar a foto.")), "image/jpeg", .82));
    return new File([blob], `foto-${Date.now()}.jpg`, { type: "image/jpeg" });
  } finally { URL.revokeObjectURL(url); }
}

export async function lerImagem(arquivo: File, daCamera = false): Promise<Imagem> {
  if (daCamera) arquivo = await reduzirFotoCamera(arquivo);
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

export default function CampoImagem({ titulo, valor, alterar, dica, permitirCamera = false }: Props) {
  const [erroImagem, setErroImagem] = useState("");
  const carregar = async (arquivo: File, daCamera: boolean) => {
    setErroImagem("");
    try { alterar(await lerImagem(arquivo, daCamera)); }
    catch (err) { setErroImagem(err instanceof Error ? err.message : "Erro ao carregar imagem"); }
  };
  return (
    <div className="file-section">
      <span className="field-label">{titulo}</span>
      {dica && <p className="field-help">{dica}</p>}
      {erroImagem && <p className="input-feedback-error" role="alert">{erroImagem}</p>}
      {valor && (
        <div className="file-preview">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={valor.dados} alt={valor.nome} />
          <div className="file-actions">
            <span className="small-muted">{valor.nome}</span>
            <button type="button" className="btn btn-secondary btn-small" onClick={() => alterar(null)}>Remover imagem</button>
          </div>
        </div>
      )}
      <div className="photo-input-actions">
          <label className="file-drop photo-upload">
            <span className="file-icon">＋</span>
            <strong>{valor ? "Substituir imagem" : "Inserir imagem"}</strong>
            <span>PNG ou JPG • até 5 MB</span>
            <input type="file" accept="image/png,image/jpeg" onChange={async e => {
              const arquivo = e.target.files?.[0]; e.target.value = "";
              if (arquivo) await carregar(arquivo, false);
            }} />
          </label>
          {permitirCamera && <label className="file-drop photo-upload photo-camera">
            <span className="file-icon" aria-hidden="true">📷</span>
            <strong>Tirar foto</strong>
            <span>Usar câmera do celular</span>
            <input type="file" accept="image/*" capture="environment" onChange={async e => {
              const arquivo = e.target.files?.[0]; e.target.value = "";
              if (arquivo) await carregar(arquivo, true);
            }} />
          </label>}
      </div>
    </div>
  );
}
