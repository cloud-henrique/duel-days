/**
 * Tipos dos dados da campanha montados pelo `scripts/copy_campaign_data.py`: o Tier 1 do app nativo (esquema do
 * `campaign.json`, `dialogue.json` e `packs.json` do duel-academy) mais os tiers do `tiers.json` e os decks do
 * `decks.json` (change `campanha-tiers`).
 */
import campaignJson from './campaign.json';
import dialogueJson from './dialogue.json';
import packsJson from './packs.json';
import outingsJson from './outings.json';
import storyJson from './story.json';

export type Expression = 'neutral' | 'happy' | 'sad' | 'angry' | 'surprised' | 'blushing';

export interface DeckEntry { id: number; count: number; comment?: string }
export interface CardRef { id: number; comment?: string }

/** Ponto do panorama onde uma cabeça pode aparecer (frações da largura e da altura). */
export interface MapPoint { x: number; y: number }
/** A cena do encontro: fundo (`public/campaign/bg-<bg>.jpg`) e o nome do lugar no topo. */
export interface SceneRef { bg: string; place: string }

export interface DuelistData {
  key: string;
  name: string;
  isBoss: boolean;
  /**
   * Duelo final (change tier4-finais): aparece depois do chefe do tier vencido, joga no perfil de chefe, não conta nos
   * comuns nem para fechar o tier, e entrega a assinatura na 1ª vitória.
   */
  isFinal?: boolean;
  /** Tem laço (corações, conversa, eventos, epílogo): só os do Tier 1. */
  bond: boolean;
  scene: SceneRef;
  signatureCard: CardRef;
  bondGift?: CardRef;
  /** Quantos eventos tem o laço e em qual sai a carta (change lacos-dos-rivais; padrão do `BALANCE`: 6 e 4). */
  bondEvents?: number;
  bondGiftEvent?: number;
  deck: { name: string; main: DeckEntry[]; extra: DeckEntry[] };
}

/** Coleção do tier: chega `offset` dias depois de o tier abrir. */
export interface PackRelease { key: string; offset: number }

export interface TierData {
  number: number;
  name: string;
  firstDay: number;
  lastDay: number;
  packs: PackRelease[];
  /** Vazio = tier sem conteúdo ainda (não abre). */
  duelists: DuelistData[];
}

export interface CampaignData {
  starterDeck: { name: string; main: DeckEntry[]; cut: DeckEntry[] };
  startingPacks: string[];
  mapPoints: MapPoint[];
  tiers: TierData[];
}

/** Uma fala. `speaker` é a chave do duelista ou "player"; no vovô, a fala não traz `speaker`. */
export interface Line { speaker?: string; expression: Expression; text: string }
export type Scene = Line[];

export interface Topic { liked: Scene; disliked?: Scene }

/**
 * Escolha de resposta no fim de um evento (change lacos-ate-o-fim): 2 ou 3 opções. O tom dá a afinidade (BALANCE);
 * `remember` toca no epílogo se a opção foi a escolhida.
 */
export type PickTone = 'good' | 'neutral' | 'bad';
export interface BondPickOption { label: string; tone: PickTone; then: Scene; remember?: Scene }
export interface BondPick { prompt?: string; options: BondPickOption[] }

/** Evento de laço (change lacos-so-amizade: só amizade, uma versão; todos terminam com uma resposta). */
export interface BondEvent { title: string; before: Scene; after: Scene; pick: BondPick }

export interface DuelistDialogue {
  greeting: Scene[];
  /** Saudação do primeiro encontro (Tier 2 em diante); sem ela, vale a comum. */
  firstGreeting?: Scene[];
  beforeDuel: Scene[];
  playerWins: Scene[];
  playerLoses: Scene[];
  firstWin: Scene;
  bossEntrance?: Scene;
  bossDefeat?: Scene;
  /** Só quem tem laço (Tier 1). */
  conversation?: { duels: Topic; school: Topic; hobbies: Topic; rumors: Topic };
  bondEvents?: BondEvent[];
  /** `close`: a partir de 2 corações; `friendship`: depois do 3º evento vencido. */
  bondGreetings?: { close: Scene[]; friendship: Scene[] };
  epilogue?: Scene;
}

export interface ShopkeeperDialogue {
  character: string;
  welcome: Line[];
  boughtPack: Line[];
  boughtBox: Line[];
  pulledUltra: Line[];
  noFunds: Line[];
}

export interface DialogueData {
  duelists: Record<string, DuelistDialogue>;
  shopkeeper: ShopkeeperDialogue;
  /** Cenas de campeão (change tier4-finais): a chave de cada amigo do Tier 1 e `generic`. */
  champion?: Record<string, Scene>;
}

export type Rarity = 'common' | 'rare' | 'super' | 'ultra';
export interface PackData {
  key: string;
  name: string;
  shortName?: string;
  /** Pacote de personagem: a chave do duelista dono. */
  duelist?: string;
  cards: { id: number; rarity: Rarity }[];
}

export const CAMPAIGN = campaignJson as unknown as CampaignData;
/** Os tiers com conteúdo e sem, em ordem. */
export const TIERS: readonly TierData[] = CAMPAIGN.tiers;
/** Todos os duelistas, na ordem dos tiers (a posição entra nos sorteios por duelista: o Tier 1 vem primeiro). */
export const DUELISTS: readonly DuelistData[] = TIERS.flatMap((t) => t.duelists);
const TIER_OF = new Map(TIERS.flatMap((t) => t.duelists.map((d) => [d.key, t] as const)));
export const duelistByKey = (key: string): DuelistData | undefined => DUELISTS.find((d) => d.key === key);
/** O tier a que o duelista pertence. */
export const tierOfDuelist = (key: string): TierData | undefined => TIER_OF.get(key);
export const tierByNumber = (n: number): TierData | undefined => TIERS.find((t) => t.number === n);
export const DIALOGUE = dialogueJson as unknown as DialogueData;
export const PACKS = packsJson as unknown as PackData[];

// --- Passeios, presentes e pedidos (change tempo-e-passeios; `outings.json`, escrito à mão e importado direto) ---

/** Gosto do amigo por um lugar ou presente. */
export type Taste = 'loves' | 'neutral' | 'dislikes';
/** Lugar do passeio: fundo (`bg-<bg>.jpg`) e os períodos em que abre (0 manhã, 1 tarde, 2 noite). */
export interface Place { key: string; name: string; bg: string; periods: number[] }
export interface Gift { key: string; name: string; price: number }
/** O que o amigo adora e o que não curte; o resto é "tanto faz". */
export interface Tastes { loves: string[]; dislikes: string[] }
interface RequestBase {
  /** O evento que o pedido destrava (vale depois do anterior vencido e respondido). */
  event: number;
  title: string;
  /** Como aparece nos Laços (o que fazer). */
  hint: string;
  /** A cena do pedido (no lugar da saudação, na primeira vez) e a do pedido cumprido. */
  ask: Scene;
  done: Scene;
}
export interface OutingRequest extends RequestBase { kind: 'outing'; place: string; periods: number[] }
export interface ItemRequest extends RequestBase { kind: 'item'; item: Gift }
export type FriendRequest = OutingRequest | ItemRequest;
export interface FriendOutings {
  places: Tastes;
  gifts: Tastes;
  /** Uma cena por lugar e uma reação por presente. */
  outings: Record<string, Scene>;
  giftLines: Record<string, Scene>;
  requests: FriendRequest[];
}
export interface OutingsData { places: Place[]; gifts: Gift[]; friends: Record<string, FriendOutings> }
export const OUTINGS = outingsJson as unknown as OutingsData;

// --- Cenas de grupo e mensagens (change cenas-e-mensagens; `story.json`, escrito à mão e importado direto) ---

/** A cena dos amigos ao abrir um tier: o fundo, as falas e a fala do amigo mais próximo (entra antes de `insertAt`). */
export interface TierScene { bg: string; place: string; lines: Scene; closest: Record<string, Scene>; insertAt: number }
export interface MessageReply { label: string; warm: boolean; then: string }
/** Mensagem do celular: `early` antes da metade dos eventos do laço, `late` depois. */
export interface StoryMessage { id: string; stage: 'early' | 'late'; lines: string[]; replies: MessageReply[] }
export interface StoryData { tierScenes: Record<string, TierScene>; messages: Record<string, StoryMessage[]> }
export const STORY = storyJson as unknown as StoryData;
