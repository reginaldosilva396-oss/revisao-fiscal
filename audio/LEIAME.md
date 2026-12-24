# Áudio do Revisão Fiscal

Página: `audio/`. Faixas em `faixas/` (MP3 mono 32 kbps + texto sincronizado em JSON).

- `fonte/ep/*.txt`: roteiros das aulas. `P:` é a pergunta, `R:` a resposta. Primeira linha: título|matéria|aulas.
- `fonte/plan.py`: monta as faixas a partir dos roteiros e dos lotes de cartões.
- `fonte/norm.py`: transforma siglas, artigos, números e símbolos em texto falado.
- `fonte/synth.py`: grava (só regrava o que mudou). `fonte/publish.py`: copia para `faixas/` e gera o índice.

Vozes: Piper pt_BR faber e cadu (CC0).
