# Single source of truth: English voice-over (by clause) + Spanish translation (per clause).
# Each scene: (id, [(english clause, spanish subtitle), ...])
SCENES = [
 ("intro", [
  ("Why do cats stare into space?", "¿Por qué los gatos se quedan mirando al vacío?")]),
 ("hook", [
  ("Your cat freezes, eyes wide,", "Tu gato se congela, con los ojos muy abiertos,"),
  ("locked on an empty wall.", "fijos en una pared vacía."),
  ("You see nothing.", "Tú no ves nada."),
  ("So what is it looking at?", "Entonces, ¿qué está mirando?")]),
 ("hidden", [
  ("Not a ghost.", "No es un fantasma."),
  ("Cats sense a hidden world,", "Los gatos perciben un mundo oculto:"),
  ("with super hearing, motion radar,", "un súper oído, un radar de movimiento"),
  ("and the instincts of a hunter.", "y el instinto de un cazador.")]),
 ("hearing", [
  ("First, super hearing.", "Primero, el súper oído."),
  ("Cats pick up sounds more than three times higher than we can,", "Los gatos captan sonidos más de tres veces más agudos que nosotros,"),
  ("and each ear swivels like a satellite dish.", "y cada oreja gira como una antena parabólica.")]),
 ("wall", [
  ("That empty wall?", "¿Esa pared vacía?"),
  ("Behind it, there might be a mouse scratching,", "Detrás puede haber un ratón rascando,"),
  ("insects crawling,", "insectos arrastrándose"),
  ("or wires humming.", "o cables zumbando."),
  ("Your cat hears all of it.", "Tu gato lo oye todo.")]),
 ("motion", [
  ("Second, motion radar.", "Segundo, el radar de movimiento."),
  ("Cat eyes catch the tiniest movement:", "Sus ojos detectan el más mínimo movimiento:"),
  ("floating dust,", "polvo flotando,"),
  ("a flicker of light,", "un destello de luz,"),
  ("a bug on the ceiling.", "un bicho en el techo.")]),
 ("night", [
  ("In dim light, they win.", "Con poca luz, ellos ganan."),
  ("Cats need only a sixth of the light we do,", "Necesitan solo una sexta parte de la luz que nosotros,"),
  ("thanks to a mirror-like layer behind their eyes.", "gracias a una capa, como un espejo, detrás de sus ojos.")]),
 ("hunter", [
  ("Third, hunter mode.", "Tercero, el modo cazador."),
  ("Cats are ambush predators:", "Son depredadores de emboscada:"),
  ("freeze,", "se congelan,"),
  ("focus,", "enfocan,"),
  ("lock on.", "y fijan el objetivo."),
  ("That stare is a hunt, in slow motion.", "Esa mirada es una cacería en cámara lenta.")]),
 ("zen", [
  ("But sometimes, it's nothing at all.", "Pero a veces, no es nada."),
  ("Cats sleep twelve to sixteen hours a day,", "Los gatos duermen de 12 a 16 horas al día,"),
  ("and a blank stare can be pure relaxation.", "y una mirada perdida puede ser pura relajación.")]),
 ("vet", [
  ("When should you worry?", "¿Cuándo preocuparte?"),
  ("If staring comes with confusion,", "Si la mirada llega con confusión,"),
  ("crying at night,", "maullidos de noche"),
  ("or pressing their head against walls,", "o si presiona la cabeza contra la pared,"),
  ("call your vet, especially for older cats.", "llama a tu veterinario, sobre todo si es un gato mayor.")]),
 ("outro", [
  ("So next time your cat stares into space,", "Así que la próxima vez que tu gato mire al vacío,"),
  ("remember: it's not nothing.", "recuerda: no está mirando la nada."),
  ("It's a world you can't see.", "Está viendo un mundo que tú no puedes ver."),
  ("Follow for more cat secrets.", "Síguenos para más secretos felinos.")]),
]
