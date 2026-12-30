/**
 * THE PHRASES THAT SPEAK OF THE PLAYER IN THE FEMININE, and how each is said to a character of the player's own
 * (docs/design/creador-personajes.md §3). The texts are written for Doménica and stay as they are for her; the creator
 * keeps a body, not how someone wants to be spoken to, so the other wording fits anybody. A new text that speaks to
 * the player in the feminine adds its line here; the test sees that each phrase is still in the game.
 */
export const FRASES_NEUTRAS: readonly (readonly [deElla: string, neutra: string])[] = [
  // Letters and what others say.
  ["Querida Doménica", "Hola, Doménica"],
  ["Tú fuiste la última en sentarte a la mesa y la primera en ofrecerte a fregar.", "Nadie tardó más que tú en sentarse a la mesa ni menos en ofrecerse a fregar."],
  ["Bienvenida al grupo", "Te damos la bienvenida al grupo"],
  ["Bienvenida de vuelta", "Qué bien tenerte de vuelta"],
  // The Sun and the arrival on Earth.
  ["Eres Doménica, una ofanim", "Eres Doménica, del pueblo ofanim"],
  ["el lago la absorbe entera", "el lago absorbe todo su ser"],
  ["Doménica, ya humana", "Doménica, ya con cuerpo humano"],
  ["en la Tierra, ya humana", "en la Tierra, ya con cuerpo humano"],
  // The space: docking and spacewalks.
  ["Ya estás acoplada a", "Ya tienes hecho el acople con"],
  ["ya estás acoplada aquí", "ya tienes hecho el acople aquí"],
  ["y ella lo monta en", "y tú lo montas en"],
  ["y ella la cambia en", "y tú la cambias en"],
  ["ella monta los paneles", "tú montas los paneles"],
  ["ella saca la pieza atada y la cambia", "tú sacas la pieza atada y la cambias"],
  ["ella saca el panel atado y lo monta", "tú sacas el panel atado y lo montas"],
  ["yoga sobre ella y, sentada en loto", "yoga sobre ella y, en loto"],
  // The page's own words.
  ["Baja a por ella", "Baja a por ti"],
  ["donde está ella", "donde estás"],
  // Animals, spells and the infirmary.
  ["que eres amiga", "que vienes en son de paz"],
  ["Te quedas quieta", "Te quedas sin moverte"],
  ["Quédate quieta", "No te muevas"],
  ["y ella más tranquila", "y tú con más calma"],
  ["te sientes acompañada", "sientes compañía"],
  ["sentirte acompañada", "sentir compañía"],
  ["que trepan con ella y, en el duelo, bloquean solos mientras ella juega", "que trepan contigo y, en el duelo, bloquean solos mientras juegas"],
  ["Sentada en la camilla", "En la camilla"],
  ["te sientas erguida", "te sientas con la espalda recta"],
  ["sentarse erguida", "sentarse con la espalda recta"],
  ["te tumbas boca arriba, relajada", "te tumbas boca arriba, sin tensión"],
  ["colócate bien apoyada", "colócate con buen apoyo"],
  ["vuelve al trabajo descansada", "vuelve al trabajo con el descanso hecho"],
];
