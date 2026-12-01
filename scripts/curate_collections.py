#!/usr/bin/env python3
"""Propõe as listas curadas das coleções para o Speed Duel (change pool-e-economia). Só propõe: a lista que vale é a do
src/campaign/data/colecoes.json, ajustada à mão a partir desta proposta.

Nota de cada carta do booster:
  +3  usada em algum deck da campanha (oponentes);
  +2  monstro de efeito, de Fusão ou de Ritual, ou Magia/Armadilha;
  +1  monstro Normal com ATK >= 1600, ou citado no texto de uma Fusão/Ritual da mesma coleção (material);
  -2  monstro Normal fraco (ATK < 1600) sem uso.
Pela nota: as 4 melhores Ultra, as 6 melhores Super e as 10 melhores Raras; das comuns, as de maior nota até a coleção
ter 40 cartas. No empate, o maior ATK. As icônicas que ficarem de fora entram à mão no colecoes.json.

Uso: python3 scripts/curate_collections.py [--json]   (com --json, grava raw/import/colecoes-proposta.json)
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'src/campaign/data'
MONSTER, SPELL, TRAP, NORMAL, EFFECT, FUSION, RITUAL = 0x1, 0x2, 0x4, 0x10, 0x20, 0x40, 0x80
TARGET, MIN_COMMONS, ULTRAS, SUPERS, RARES = 40, 12, 4, 6, 10


def main():
    cards = json.loads((ROOT / 'public/data/cards.json').read_text())
    packs = json.loads((DATA / 'packs.json').read_text())
    campaign = json.loads((DATA / 'campaign.json').read_text())
    try:
        curated = json.loads((DATA / 'colecoes.json').read_text())
    except FileNotFoundError:
        curated = {}
    used = {e['id'] for t in campaign['tiers'] for d in t['duelists'] for e in d['deck']['main'] + d['deck']['extra']}
    # A lista inteira do booster: o packs.json já pode estar curado, então o booster vem do boosters.json.
    boosters = {b['key']: b for b in json.loads((ROOT / 'public/data/boosters.json').read_text())}
    out = {}
    for pack in packs:
        if pack.get('duelist'):
            continue
        key = pack['key']
        full = [c for c in boosters[key]['cards']] if key in boosters else pack['cards']
        names_in_extra = ' '.join(cards.get(str(c['id']), {}).get('desc', '') for c in full
                                  if cards.get(str(c['id']), {}).get('type', 0) & (FUSION | RITUAL))

        def score(c):
            card = cards.get(str(c['id']), {})
            ty, atk = card.get('type', 0), card.get('attack', 0)
            s = 3 if c['id'] in used else 0
            if ty & (SPELL | TRAP) or ty & (EFFECT | FUSION | RITUAL):
                s += 2
            elif ty & NORMAL:
                material = card.get('name', '') and card['name'] in names_in_extra
                s += 1 if atk >= 1600 or material else (-2 if c['id'] not in used else 0)
            return (s, atk)

        by = {r: sorted([c for c in full if c['rarity'] == r], key=score, reverse=True) for r in ('ultra', 'super', 'rare', 'common')}
        pick = by['ultra'][:ULTRAS] + by['super'][:SUPERS] + by['rare'][:RARES]
        commons = max(MIN_COMMONS, TARGET - len(pick))
        pick += by['common'][:commons]
        out[key] = [c['id'] for c in pick]
        counts = {r: sum(1 for c in pick if c['rarity'] == r) for r in ('common', 'rare', 'super', 'ultra')}
        now = len(curated.get(key, []))
        print(f"{key:4} booster {len(full):3} → proposta {len(pick):2} {counts}" + (f" | colecoes.json: {now}" if now else ''))
    if '--json' in sys.argv:
        dest = ROOT / 'raw/import/colecoes-proposta.json'
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(json.dumps(out, indent=1) + '\n')
        print(f'proposta gravada em {dest.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
